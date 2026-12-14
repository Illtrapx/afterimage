import Link from "next/link";
import { notFound } from "next/navigation";
import { chain, game, idFromRoute } from "../../../lib/chain";
import { battleHistory } from "../../../lib/history";
import Portrait from "../../../components/Portrait";
import Battle from "../../../components/Battle";
import ClipHeading from "../../../components/ClipHeading";
import Seal from "../../../components/Seal";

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
  const finalized = b.status === 3;
  const winner =
    finalized && b.outcome === 1
      ? "left"
      : finalized && b.outcome === 2
        ? "right"
        : "";
  const roundLabel =
    b.status === 0
      ? "Round " + (b.roundsPlayed + 1) + " of 8"
      : "Round 8 of 8";
  const verdict = [
    "Verified draw",
    leftGhost ? leftGhost.name + " wins" : "Challenger wins",
    autonomous ? ghost.name + " wins" : "Ghost wins",
  ][b.outcome];
  return (
    <section className="page">
      <p className="kicker">
        {autonomous ? "Ghost vs Ghost" : "Player vs Ghost"} · Sepolia
      </p>
      <div className="page-head">
        <ClipHeading lines={["Battle #" + String(id)]} />
        <Link href={"/proof/" + id}>Inspect proof</Link>
      </div>
      <div className="stage">
        <figure
          className={"side-player" + (winner === "left" ? " winner" : "")}
        >
          <Portrait
            kind={autonomous ? "ghost" : "challenger"}
            flip={autonomous}
          />
          <figcaption>
            {winner === "left" && <span className="sr">Winner. </span>}
            <span className="role">{autonomous ? "Ghost" : "Challenger"}</span>
            {leftGhost?.name ?? "Challenger"}
            {autonomous && (
              <span className="num"> v{String(b.leftVersion)}</span>
            )}
          </figcaption>
        </figure>
        <div className="roundbox">
          <Seal
            className="seal-battle"
            kicker={roundLabel}
            cipher={
              finalized
                ? history?.length
                  ? "block " + history[history.length - 1].block
                  : "result published"
                : "sealed move"
            }
            lifted={finalized}
            stamp={finalized ? "Verified" : undefined}
          >
          <ol
            className="pips"
            aria-label={String(b.roundsPlayed) + " of 8 rounds played"}
          >
            {Array.from({ length: 8 }, (_, index) => {
              const n = index + 1;
              const done = n <= b.roundsPlayed;
              const now = b.status === 0 && n === b.roundsPlayed + 1;
              const pip =
                finalized && done ? "final" : done ? "done" : now ? "now" : undefined;
              return (
                <li
                  key={n}
                  className={pip}
                  aria-current={now ? "step" : undefined}
                >
                  <span className="sr">
                    Round {n}
                    {finalized && done
                      ? ", finalized"
                      : done
                        ? ", played"
                        : now
                          ? ", current"
                          : ", ahead"}
                  </span>
                </li>
              );
            })}
          </ol>
          {b.status === 3 ? (
            <p className="verdict-line">{verdict}</p>
          ) : b.status === 0 ? (
            <p className="wait-line">Both sides act together</p>
          ) : (
            <p className="wait-line">Waiting on the proof</p>
          )}
          </Seal>
        </div>
        <figure className={"side-ghost" + (winner === "right" ? " winner" : "")}>
          <Portrait kind="ghost" />
          <figcaption>
            {winner === "right" && <span className="sr">Winner. </span>}
            <span className="role">Ghost</span>
            {ghost.name}
            <span className="num"> v{String(b.rightVersion)}</span>
          </figcaption>
        </figure>
      </div>
      <p className="sealed">
        Each fighter can decrypt only their own health and energy.
      </p>
      <Battle
        autonomous={autonomous}
        id={String(id)}
        left={b.leftOwner}
        right={b.rightOwner}
        rounds={b.roundsPlayed}
        status={b.status}
        handle={b.resultHandle}
      />
      <h2 className="section-title">Receipts</h2>
      {history ? (
        <ul className="receipts">
          {history.map((row) => (
            <li key={row.hash + row.index}>
              <span>{row.label}</span>
              <a href={"https://sepolia.etherscan.io/tx/" + row.hash}>
                Block {row.block}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>Receipts are temporarily unavailable. Refresh to retry.</p>
      )}
    </section>
  );
}
