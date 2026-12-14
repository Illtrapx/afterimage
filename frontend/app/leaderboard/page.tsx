import Link from "next/link";
import ClipHeading from "../../components/ClipHeading";
import Seal from "../../components/Seal";
import { readIds, registrySnapshot } from "../../lib/registry";

export const dynamic = "force-dynamic";

export default async function Leaderboard() {
  const { rpc, at, ghosts } = await registrySnapshot();
  const rows = await readIds(BigInt(ghosts.length), async (id) => {
    const stats = await rpc.readContract({
      ...at,
      functionName: "getLeaderboardStats",
      args: [id],
    });
    return { ghost: ghosts[Number(id - 1n)], ...stats };
  });
  rows.sort((a, b) => (a.wins === b.wins ? 0 : a.wins > b.wins ? -1 : 1));
  let rank = 0;
  return (
    <section className="page">
      <ClipHeading lines={["Leaderboard"]} />
      <p className="sub">
        Wins from finalized matches only. Equal wins share a rank. Losses and
        draws are listed beside them.
      </p>
      <Seal
        className="seal-inline"
        kicker="Published record"
        cipher="finalized matches"
        lifted
        stamp="Verified"
      />
      {!!rows.length && (
      <div className="board">
        {rows.map(({ ghost, wins, losses, draws }, i) => {
          const played = wins + losses + draws;
          if (!i || rows[i - 1].wins !== wins) rank = i + 1;
          return (
            <article
              key={ghost.id}
              className="board-row"
              style={{ animationDelay: Math.min(i, 11) * 50 + "ms" }}
            >
              <span className="num rank">{rank}</span>
              <div>
                <h2>{ghost.name}</h2>
                <p className="label">Ghost #{ghost.id}</p>
              </div>
              <p className="stats">
                <span>
                  <i>W</i>
                  {String(wins)}
                </span>
                <span>
                  <i>L</i>
                  {String(losses)}
                </span>
                <span>
                  <i>D</i>
                  {String(draws)}
                </span>
                <span>
                  <i>Win</i>
                  {played ? String((100n * wins) / played) + "%" : "—"}
                </span>
              </p>
            </article>
          );
        })}
      </div>
      )}
      {!rows.length && <p className="empty">The registry is empty.</p>}
      <p className="section-title">
        <Link href="/arena">Open the Arena</Link>
      </p>
    </section>
  );
}
