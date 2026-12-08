import "server-only";
import { chain, game } from "./chain";

export async function readIds<T>(
  count: bigint,
  read: (id: bigint) => Promise<T>,
) {
  const rows: T[] = [];
  for (let start = 1n; start <= count; start += 12n) {
    const remaining = count - start + 1n;
    const size = Number(remaining < 12n ? remaining : 12n);
    rows.push(
      ...(await Promise.all(
        Array.from({ length: size }, (_, i) => read(start + BigInt(i))),
      )),
    );
  }
  return rows;
}

export async function registrySnapshot() {
  const rpc = chain();
  const blockNumber = await rpc.getBlockNumber();
  const at = { ...game, blockNumber };
  const count = await rpc.readContract({ ...at, functionName: "ghostCount" });
  const ghosts = await readIds(count, async (id) => ({
    id: String(id),
    ...(await rpc.readContract({
      ...at,
      functionName: "getGhost",
      args: [id],
    })),
  }));
  return { rpc, at, ghosts };
}
