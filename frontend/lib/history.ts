import "server-only";
import { chain, game } from "./chain";
import { firstBlock, gameAddress } from "./game";
import { parseEventLogs } from "viem";

export async function battleHistory(id: bigint) {
  const rpc = chain();
  const tip = await rpc.getBlockNumber();
  const battle = await rpc.readContract({
    ...game,
    functionName: "getBattle",
    args: [id],
    blockNumber: tip,
  });
  // For the confirmed demo, start from its recorded receipt range. Later matches
  // can span many blocks; locate transitions using logarithmic historical reads.
  let end = tip;
  if (id === 1n && battle.status === 3) end = 12291042n;
  async function first(
    lo: bigint,
    hi: bigint,
    predicate: (n: bigint) => Promise<boolean>,
  ) {
    while (lo < hi) {
      const mid = (lo + hi) / 2n;
      if (await predicate(mid)) hi = mid;
      else lo = mid + 1n;
    }
    return lo;
  }
  const blocks = new Set<bigint>();
  if (id === 1n && end === 12291042n) {
    for (let b = 12291030n; b <= end; b++) blocks.add(b);
  } else {
    const birth = await first(
      firstBlock,
      end,
      async (b) =>
        (await rpc.readContract({
          ...game,
          functionName: "battleCount",
          blockNumber: b,
        })) >= id,
    );
    blocks.add(birth);
    const progress = new Map<bigint, Promise<number>>();
    function step(b: bigint) {
      let pending = progress.get(b);
      if (!pending) {
        pending = rpc
          .readContract({
            ...game,
            functionName: "getBattle",
            args: [id],
            blockNumber: b,
          })
          .then(
            (s) =>
              s.roundsPlayed +
              (s.status >= 2 ? 1 : 0) +
              (s.status === 3 ? 1 : 0),
          );
        progress.set(b, pending);
      }
      return pending;
    }
    let lo = birth;
    const steps =
      battle.roundsPlayed +
      (battle.status >= 2 ? 1 : 0) +
      (battle.status === 3 ? 1 : 0);
    for (let n = 1; n <= steps; n++) {
      lo = await first(lo, end, async (b) => (await step(b)) >= n);
      blocks.add(lo);
    }
  }
  const groups = await Promise.all(
    [...blocks].map(async (block) => {
      const logs = await rpc.getLogs({
        address: gameAddress,
        fromBlock: block,
        toBlock: block,
      });
      return parseEventLogs({ abi: game.abi, logs }).flatMap((log) => {
        if (!("battleId" in log.args) || log.args.battleId !== id) return [];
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
            block: String(block),
            index: log.logIndex,
          },
        ];
      });
    }),
  );
  return groups
    .flat()
    .sort(
      (a, b) => Number(BigInt(a.block) - BigInt(b.block)) || a.index - b.index,
    );
}
