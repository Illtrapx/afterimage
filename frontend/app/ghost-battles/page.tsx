import Link from "next/link";
import GhostDuel from "../../components/GhostDuel";
import { Guard } from "../../components/Wallet";
import { readIds, registrySnapshot } from "../../lib/registry";

export const dynamic = "force-dynamic";
export default async function GhostBattles() {
  const { rpc, at, ghosts } = await registrySnapshot();
  const count = await rpc.readContract({ ...at, functionName: "battleCount" });
  const battles = (
    await readIds(count, async (id) => ({
      id,
      ...(await rpc.readContract({
        ...at,
        functionName: "getBattle",
        args: [id],
      })),
    }))
  )
    .filter((b) => b.leftGhost !== 0n)
    .reverse();
  return (
    <section className="page">
      <h1>Ghost vs Ghost</h1>
      <p className="sub">
        Start a duel with your Ghost. Anyone can advance its eight rounds, even
        while both owners are offline.
      </p>
      <Guard>
        <GhostDuel ghosts={ghosts} />
      </Guard>
      <h2>Autonomous battles</h2>
      {battles.length ? (
        battles.map((b) => (
          <article className="entry spread" key={String(b.id)}>
            <Link href={"/battle/" + b.id}>Battle #{String(b.id)} ↗</Link>
            <span>
              Ghost #{String(b.leftGhost)} vs #{String(b.rightGhost)} ·{" "}
              {b.roundsPlayed}/8 rounds ·{" "}
              {
                ["Active", "Awaiting request", "Awaiting proof", "Finalized"][
                  b.status
                ]
              }
            </span>
          </article>
        ))
      ) : (
        <p>No autonomous battles have been created yet.</p>
      )}
    </section>
  );
}
