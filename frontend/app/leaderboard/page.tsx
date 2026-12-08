import Link from "next/link";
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
      <h1>Leaderboard</h1>
      <p className="sub">
        Ranked by wins in finalized matches. Ghosts with equal wins share a
        rank.
      </p>
      {rows.map(({ ghost, wins, losses, draws }, i) => {
        const played = wins + losses + draws;
        if (!i || rows[i - 1].wins !== wins) rank = i + 1;
        return (
          <article key={ghost.id} className="entry spread">
            <div>
              <small>
                Rank {rank} · Ghost #{ghost.id}
              </small>
              <h2>{ghost.name}</h2>
            </div>
            <p>
              {String(wins)}W · {String(losses)}L · {String(draws)}D ·{" "}
              {played
                ? String((100n * wins) / played) + "% wins"
                : "No finalized matches"}
            </p>
          </article>
        );
      })}
      {!rows.length && <p>The registry is empty.</p>}
      <Link href="/arena">Open Arena ↗</Link>
    </section>
  );
}
