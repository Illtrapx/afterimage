import Link from "next/link";
import { chain, game, idFromRoute } from "../../lib/chain";
import { shortHash } from "../../lib/format";
import Challenge from "../../components/Challenge";
import ClipHeading from "../../components/ClipHeading";
import DecisionGuide from "../../components/DecisionGuide";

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
      <div className="page-head">
        <ClipHeading lines={["Ghost Arena"]} />
        <div className="page-actions">
          <Link className="secondary" href="/ghost-battles">
            Ghost vs Ghost
          </Link>
          <Link className="button" href="/lab">
            Create Ghost
          </Link>
        </div>
      </div>
      <p className="sub">
        Pick a Ghost and start a match on Sepolia. The owner does not have to
        be online, and you do not get to read the rules.
      </p>
      {!data ? (
        <p role="alert">
          Couldn’t load the Sepolia registry. <Link href="/arena">Retry</Link>
        </p>
      ) : (
        <>
          <div className="roster">
            {data.rows.map(({ id, ghost, stats }, index) => {
              const total = stats.wins + stats.losses + stats.draws;
              return (
                <article
                  key={String(id)}
                  className="ghost-card"
                  style={{ animationDelay: Math.min(index, 11) * 50 + "ms" }}
                >
                  <p className="label">
                    Ghost #{String(id)} · Strategy v{String(ghost.version)}
                  </p>
                  <h2>{ghost.name}</h2>
                  <p>
                    Owner{" "}
                    <a
                      className="num"
                      href={
                        "https://sepolia.etherscan.io/address/" + ghost.owner
                      }
                      title={ghost.owner}
                    >
                      {shortHash(ghost.owner)}
                    </a>
                  </p>
                  <p className="record num">
                    {String(stats.wins)}W · {String(stats.losses)}L ·{" "}
                    {String(stats.draws)}D
                    {total
                      ? " · " + String((stats.wins * 100n) / total) + "% wins"
                      : " · No finalized matches"}
                  </p>
                  <div className="redact">
                    <span className="cipher">condition · threshold · action</span>
                    <i className="bar" aria-hidden="true" />
                  </div>
                  <p className="sr">Rules stay sealed.</p>
                  <div className="challenge">
                    <Challenge id={String(id)} owner={ghost.owner} />
                  </div>
                </article>
              );
            })}
          </div>
          {!data.rows.length && <p className="empty">No Ghosts on this page.</p>}
          <div className="buttons">
            {page > 1n && (
              <Link className="secondary" href={"/arena?page=" + (page - 1n)}>
                Newer Ghosts
              </Link>
            )}
            {page * 12n < data.count && (
              <Link className="secondary" href={"/arena?page=" + (page + 1n)}>
                Older Ghosts
              </Link>
            )}
          </div>
        </>
      )}
      <DecisionGuide />
    </section>
  );
}
