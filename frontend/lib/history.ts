import "server-only";
import { unstable_cache } from "next/cache";
import { decodeFunctionData, parseEventLogs, type Hex } from "viem";
import { game } from "./chain";
import { firstBlock, gameAddress } from "./game";
import { ChainRpcError, pace, remember, rpcClient } from "./pacedRpc";
import { latestBattle, tipBlock } from "./reads";

const YEAR = 365 * 24 * 60 * 60 * 1000;
const CALL = 26;
const LOGS = 60;
const TX = 17;
const WINDOW = 96n;

export type BattleReceipt = {
  label: string;
  hash: Hex;
  block: string;
  index: number;
  note: string;
  handle: string;
};

let logSpan = 10n;

function progress(status: number, roundsPlayed: number) {
  return roundsPlayed + (status >= 2 ? 1 : 0) + (status === 3 ? 1 : 0);
}

async function firstWhere(
  lo: bigint,
  hi: bigint,
  predicate: (block: bigint) => Promise<boolean>,
) {
  while (lo < hi) {
    const mid = (lo + hi) / 2n;
    if (await predicate(mid)) hi = mid;
    else lo = mid + 1n;
  }
  return lo;
}

function countAt(block: bigint) {
  return remember("count:" + block.toString(), YEAR, () =>
    pace(CALL, () =>
      rpcClient().readContract({
        ...game,
        functionName: "battleCount",
        blockNumber: block,
      }),
    ),
  );
}

function progressAt(id: bigint, block: bigint) {
  return remember("prog:" + id.toString() + ":" + block.toString(), YEAR, async () => {
    const battle = await pace(CALL, () =>
      rpcClient().readContract({
        ...game,
        functionName: "getBattle",
        args: [id],
        blockNumber: block,
      }),
    );
    return progress(battle.status, battle.roundsPlayed);
  });
}

async function logsIn(from: bigint, to: bigint) {
  const found = [];
  let cursor = from;
  while (cursor <= to) {
    let end = cursor + logSpan - 1n;
    if (end > to) end = to;
    try {
      const logs = await remember(
        "logs:" + cursor.toString() + ":" + end.toString(),
        YEAR,
        () =>
          pace(LOGS, () =>
            rpcClient().getLogs({
              address: gameAddress,
              fromBlock: cursor,
              toBlock: end,
            }),
          ),
      );
      found.push(...logs);
      cursor = end + 1n;
    } catch (error) {
      if (error instanceof ChainRpcError && error.kind === "range" && end > cursor) {
        logSpan = logSpan > 2n ? logSpan / 2n : 1n;
        continue;
      }
      throw error;
    }
  }
  return found;
}

function rowsFrom(
  logs: Awaited<ReturnType<typeof logsIn>>,
  id: bigint,
): BattleReceipt[] {
  return parseEventLogs({ abi: game.abi, logs }).flatMap((log) => {
    if (!("battleId" in log.args) || log.args.battleId !== id) return [];
    if (log.blockNumber == null || !log.transactionHash) return [];
    const label =
      log.eventName === "RoundResolved"
        ? "Round " + log.args.round
        : log.eventName === "BattleCreated"
          ? "Battle created"
          : log.eventName === "BattleResultRequested"
            ? "Result requested"
            : "Result finalized";
    return [
      {
        label,
        hash: log.transactionHash,
        block: String(log.blockNumber),
        index: Number(log.logIndex ?? 0),
        note: "",
        handle: "",
      },
    ];
  });
}

async function noteFor(hash: Hex) {
  return remember("tx:" + hash, YEAR, async () => {
    const tx = await pace(TX, () => rpcClient().getTransaction({ hash }));
    const call = decodeFunctionData({ abi: game.abi, data: tx.input });
    if (call.functionName === "submitMove" && typeof call.args[2] === "string")
      return { note: "Encrypted move handle", handle: call.args[2] };
    if (
      call.functionName === "finalizeBattle" &&
      typeof call.args[2] === "string"
    )
      return {
        note: "Decryption proof · " + (call.args[2].length - 2) / 2 + " bytes",
        handle: "",
      };
    return { note: "", handle: "" };
  });
}

async function locate(
  id: bigint,
  status: number,
  roundsPlayed: number,
  tip: bigint,
): Promise<{ from: bigint; to: bigint }[]> {
  if (id === 1n && status === 3) return [{ from: 12291030n, to: 12291042n }];
  const birth = await firstWhere(
    firstBlock,
    tip,
    async (block) => (await countAt(block)) >= id,
  );
  const target = progress(status, roundsPlayed);
  const done =
    target === 0
      ? birth
      : await firstWhere(
          birth,
          tip,
          async (block) => (await progressAt(id, block)) >= target,
        );
  if (done - birth <= WINDOW) return [{ from: birth, to: done }];
  const blocks = [birth];
  let lo = birth;
  for (let step = 1; step <= target; step++) {
    lo = await firstWhere(
      lo,
      done,
      async (block) => (await progressAt(id, block)) >= step,
    );
    blocks.push(lo);
  }
  return merge(blocks);
}

async function buildRecord(
  id: bigint,
  known?: Awaited<ReturnType<typeof latestBattle>>,
) {
  const battle = known ?? (await latestBattle(id));
  const tip = await tipBlock();
  const ranges = await locate(id, battle.status, battle.roundsPlayed, tip);
  const logs: Awaited<ReturnType<typeof logsIn>> = [];
  for (const range of ranges) logs.push(...(await logsIn(range.from, range.to)));
  const rows = rowsFrom(logs, id).sort(
    (a, b) => Number(BigInt(a.block) - BigInt(b.block)) || a.index - b.index,
  );
  for (const row of rows) {
    if (!row.label.startsWith("Round ") && row.label !== "Result finalized")
      continue;
    const note = await noteFor(row.hash);
    row.note = note.note;
    row.handle = note.handle;
  }
  if (battle.status === 3) {
    const labels = new Set(rows.map((row) => row.label));
    if (!labels.has("Battle created") || !labels.has("Result finalized"))
      throw new ChainRpcError("other");
  }
  return rows;
}

function merge(blocks: bigint[]) {
  const sorted = [...new Set(blocks.map((block) => block.toString()))]
    .map(BigInt)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const ranges: { from: bigint; to: bigint }[] = [];
  for (const block of sorted) {
    const last = ranges[ranges.length - 1];
    if (last && last.to + 1n === block) last.to = block;
    else ranges.push({ from: block, to: block });
  }
  return ranges;
}

const finalRecord = unstable_cache(
  async (id: string) => buildRecord(BigInt(id)),
  ["afterimage-final-battle-v1"],
  { revalidate: false },
);

export function battleHistory(id: bigint) {
  return remember(
    "record:" + id.toString(),
    (pack) => (pack.final ? YEAR : 0),
    async () => {
      const battle = await latestBattle(id);
      const final = battle.status === 3;
      const rows = final
        ? await finalRecord(id.toString()).catch((error: unknown) => {
            if (error instanceof ChainRpcError) throw error;
            return buildRecord(id, battle);
          })
        : await buildRecord(id, battle);
      return { final, rows };
    },
  ).then((pack) => pack.rows);
}
