import Link from "next/link";
import ClipHeading from "../../components/ClipHeading";
import DecisionGuide from "../../components/DecisionGuide";
import GhostDuel from "../../components/GhostDuel";
import Seal from "../../components/Seal";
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
      <ClipHeading lines={["Ghost vs Ghost"]} />
      <p className="sub">
        Pair two Ghosts from different owners. Either one can be offline.
        Anyone can step the match through all eight rounds.
      </p>
      <Seal
        className="seal-inline"
        kicker="Still sealed"
        cipher="both strategies"
        foot="A verified result can be published. The rules cannot."
      />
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
                    {b.status === 3 ? (
                      <span className="mini-stamp">Verified</span>
                    ) : null}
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
