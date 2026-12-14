import "server-only";
import { unstable_cache } from "next/cache";
import type { Hex } from "viem";
import { game } from "./chain";
import { ChainRpcError, pace, remember, rpcClient } from "./pacedRpc";

const YEAR = 365 * 24 * 60 * 60 * 1000;
const CALL = 26;
const BLOCK = 10;

export type BattleHeader = {
  leftOwner: Hex;
  rightOwner: Hex;
  leftGhost: string;
  rightGhost: string;
  leftVersion: string;
  rightVersion: string;
  roundsPlayed: number;
  status: number;
  outcome: number;
  resultHandle: Hex;
  autonomous: boolean;
  leftName: string | null;
  rightName: string;
};

export function rethrowNotFound(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith(
      "NEXT_HTTP_ERROR_FALLBACK;404",
    )
  ) {
    throw error;
  }
}

export function tipBlock() {
  return remember("tip", 0, () =>
    pace(BLOCK, () => rpcClient().getBlockNumber()),
  );
}

export function latestCount() {
  return remember("battle-count", 2_000, () =>
    pace(CALL, () =>
      rpcClient().readContract({ ...game, functionName: "battleCount" }),
    ),
  );
}

export function latestBattle(id: bigint) {
  return remember(
    "battle-tip:" + id.toString(),
    (battle) => (battle.status === 3 ? YEAR : 0),
    () =>
      pace(CALL, () =>
        rpcClient().readContract({
          ...game,
          functionName: "getBattle",
          args: [id],
        }),
      ),
  );
}

function ghost(id: bigint) {
  return remember("ghost:" + id.toString(), 60_000, () =>
    pace(CALL, () =>
      rpcClient().readContract({
        ...game,
        functionName: "getGhost",
        args: [id],
      }),
    ),
  );
}

async function toHeader(
  battle: Awaited<ReturnType<typeof latestBattle>>,
): Promise<BattleHeader> {
  const autonomous = battle.leftGhost !== 0n;
  const right = await ghost(battle.rightGhost);
  const left = autonomous ? await ghost(battle.leftGhost) : null;
  return {
    leftOwner: battle.leftOwner,
    rightOwner: battle.rightOwner,
    leftGhost: battle.leftGhost.toString(),
    rightGhost: battle.rightGhost.toString(),
    leftVersion: battle.leftVersion.toString(),
    rightVersion: battle.rightVersion.toString(),
    roundsPlayed: battle.roundsPlayed,
    status: battle.status,
    outcome: battle.outcome,
    resultHandle: battle.resultHandle,
    autonomous,
    leftName: left?.name ?? null,
    rightName: right.name,
  };
}

const finalHeader = unstable_cache(
  async (id: string) => toHeader(await latestBattle(BigInt(id))),
  ["afterimage-final-header-v1"],
  { revalidate: false },
);

export function loadHeader(id: bigint) {
  return remember(
    "header:" + id.toString(),
    (header) => (header && header.status === 3 ? YEAR : 0),
    async () => {
      const count = await latestCount();
      if (id > count) return null;
      const battle = await latestBattle(id);
      if (battle.status === 3) {
        try {
          return await finalHeader(id.toString());
        } catch (error) {
          if (error instanceof ChainRpcError) throw error;
          return toHeader(battle);
        }
      }
      return toHeader(battle);
    },
  );
}
