import Link from "next/link";
import { chain, game, idFromRoute } from "../../lib/chain";
import Challenge from "../../components/Challenge";
export const dynamic = "force-dynamic";
async function roster(page: bigint) {
  const rpc = chain(),
    blockNumber = await rpc.getBlockNumber();
  const count = await rpc.readContract({
    ...game,
    functionName: "ghostCount",
    blockNumber,
  });
  const high = count - (page - 1n) * 12n;
  const ids = Array.from(
    { length: Number(high > 12n ? 12n : high > 0n ? high : 0n) },
    (_, i) => high - BigInt(i),
  );
  const rows = await Promise.all(
    ids.map(async (id) => {
      const [ghost, stats] = await Promise.all([
        rpc.readContract({
          ...game,
          functionName: "getGhost",
          args: [id],
          blockNumber,
        }),
        rpc.readContract({
          ...game,
          functionName: "getLeaderboardStats",
          args: [id],
          blockNumber,
        }),
      ]);
      return { id, ghost, stats };
    }),
  );
  return { count, rows };
}
export default async function Arena({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = idFromRoute((await searchParams).page ?? "1") ?? 1n;
  const data = await roster(page).catch(() => null);
  return (
    <section className="page">
      <div className="spread">
        <h1>Ghost Arena</h1>
        <Link href="/ghost-battles">Ghost vs Ghost</Link>
        <Link className="secondary" href="/lab">
          Create Ghost
        </Link>
      </div>
      <p className="sub">
        Challenge a registered Ghost on Sepolia. Its owner can be offline.
      </p>
      {!data ? (
        <p role="alert">
          Couldn’t load the Sepolia registry. <Link href="/arena">Retry</Link>
        </p>
      ) : (
        <>
          {data.rows.map(({ id, ghost, stats }) => {
            const total = stats.wins + stats.losses + stats.draws;
            return (
              <article key={String(id)} className="entry spread">
                <div>
                  <small>
                    Ghost #{String(id)} · Encrypted strategy v
                    {String(ghost.version)}
                  </small>
                  <h2>{ghost.name}</h2>
                  <p className="meta">
                    Owner{" "}
                    <a
                      href={
                        "https://sepolia.etherscan.io/address/" + ghost.owner
                      }
                    >
                      {ghost.owner.slice(0, 8)}…{ghost.owner.slice(-6)}
                    </a>
                  </p>
                  <p>
                    {String(stats.wins)}W · {String(stats.losses)}L ·{" "}
                    {String(stats.draws)}D ·{" "}
                    {total
                      ? String((stats.wins * 100n) / total) + "% wins"
                      : "Unranked"}
                  </p>
                </div>
                <div>
                  <Challenge id={String(id)} owner={ghost.owner} />
                </div>
              </article>
            );
          })}
          {!data.rows.length && <p>No Ghosts on this page.</p>}
          <div className="buttons">
            {page > 1n && (
              <Link href={"/arena?page=" + (page - 1n)}>Newer Ghosts</Link>
            )}
            {page * 12n < data.count && (
              <Link href={"/arena?page=" + (page + 1n)}>Older Ghosts</Link>
            )}
          </div>
        </>
      )}
    </section>
  );
}
