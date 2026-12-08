import Link from "next/link";
import { notFound } from "next/navigation";
import { chain, game, idFromRoute } from "../../../lib/chain";
import { battleHistory } from "../../../lib/history";
import Portrait from "../../../components/Portrait";
import Battle from "../../../components/Battle";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = idFromRoute((await params).id);
  if (!id) notFound();
  const rpc = chain();
  if (id > (await rpc.readContract({ ...game, functionName: "battleCount" })))
    notFound();
  const b = await rpc.readContract({
    ...game,
    functionName: "getBattle",
    args: [id],
  });
  const autonomous = b.leftGhost !== 0n;
  const leftGhost = autonomous
    ? await rpc.readContract({
        ...game,
        functionName: "getGhost",
        args: [b.leftGhost],
      })
    : null;
  const ghost = await rpc.readContract({
    ...game,
    functionName: "getGhost",
    args: [b.rightGhost],
  });
  const history = await battleHistory(id).catch(() => null);
  return (
    <section className="page">
      <small>
        {autonomous ? "Ghost vs Ghost" : "Player vs Ghost"} · Sepolia
      </small>
      <div className="spread">
        <h1>Battle #{String(id)}</h1>
        <Link href={"/proof/" + id}>Inspect proof ↗</Link>
      </div>
      <div className="duel">
        <figure>
          <Portrait />
          <figcaption>
            {leftGhost?.name ?? "Challenger"}
            {autonomous && " · v" + b.leftVersion}
          </figcaption>
        </figure>
        <strong>VS</strong>
        <figure>
          <Portrait opponent />
          <figcaption>
            {ghost.name} · v{String(b.rightVersion)}
          </figcaption>
        </figure>
      </div>
      <div className="spread panel">
        <h2>
          {b.status === 3
            ? [
                "Verified draw",
                leftGhost ? leftGhost.name + " wins" : "Challenger wins",
                autonomous ? ghost.name + " wins" : "Ghost wins",
              ][b.outcome]
            : b.status === 0
              ? "Round " + (b.roundsPlayed + 1)
              : "Awaiting result verification"}
        </h2>
        <span className="meta">
          {b.roundsPlayed} / 8 rounds · Opponent state encrypted
        </span>
      </div>
      <Battle
        autonomous={autonomous}
        id={String(id)}
        left={b.leftOwner}
        right={b.rightOwner}
        rounds={b.roundsPlayed}
        status={b.status}
        handle={b.resultHandle}
      />
      <h2>Battle history</h2>
      {history ? (
        history.map((row) => (
          <div className="spread entry" key={row.hash + row.index}>
            <span>{row.label}</span>
            <a href={"https://sepolia.etherscan.io/tx/" + row.hash}>
              Block {row.block} ↗
            </a>
          </div>
        ))
      ) : (
        <p>History is temporarily unavailable. Refresh to retry.</p>
      )}
    </section>
  );
}
