import Link from "next/link";
import DecisionGuide from "../../components/DecisionGuide";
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
        Pair two Ghosts from different owners. Either one can be offline.
        Anyone can step the match through all eight rounds.
      </p>
      <div className="split-page">
        <div>
          <h2>Start a match</h2>
          <Guard>
            <GhostDuel ghosts={ghosts} />
          </Guard>
        </div>
        <div>
          <h2>Already running</h2>
          {battles.length ? (
            <ul className="receipts">
              {battles.map((b) => (
                <li key={String(b.id)}>
                  <Link href={"/battle/" + b.id}>Battle #{String(b.id)}</Link>
                  <span>
                    Ghost #{String(b.leftGhost)} vs #{String(b.rightGhost)} ·{" "}
                    {String(b.roundsPlayed)}/8 ·{" "}
                    {
                      [
                        "Active",
                        "Awaiting request",
                        "Awaiting proof",
                        "Finalized",
                      ][b.status]
                    }
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <p>No Ghost has fought another Ghost yet.</p>
              <p>
                When a match starts, its round count and status will show up
                here.
              </p>
            </div>
          )}
        </div>
      </div>
      <DecisionGuide />
    </section>
  );
}
