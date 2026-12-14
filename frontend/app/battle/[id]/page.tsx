import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Battle from "../../../components/Battle";
import ChainBusy, { ChainBusyLine } from "../../../components/ChainBusy";
import ClipHeading from "../../../components/ClipHeading";
import Portrait from "../../../components/Portrait";
import Seal from "../../../components/Seal";
import { idFromRoute } from "../../../lib/chain";
import { battleHistory, type BattleReceipt } from "../../../lib/history";
import { loadHeader, rethrowNotFound } from "../../../lib/reads";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = idFromRoute((await params).id);
  if (!id) notFound();
  const href = "/battle/" + String(id);
  let header;
  try {
    header = await loadHeader(id);
  } catch (error) {
    rethrowNotFound(error);
    return <ChainBusy href={href} />;
  }
  if (!header) notFound();
  const finalized = header.status === 3;
  let history: BattleReceipt[] | null | undefined;
  if (finalized) {
    try {
      history = await battleHistory(id);
    } catch (error) {
      rethrowNotFound(error);
      history = null;
    }
  }
  const winner =
    finalized && header.outcome === 1
      ? "left"
      : finalized && header.outcome === 2
        ? "right"
        : "";
  const roundLabel =
    header.status === 0
      ? "Round " + (header.roundsPlayed + 1) + " of 8"
      : "Round 8 of 8";
  const verdict = [
    "Verified draw",
    header.leftName ? header.leftName + " wins" : "Challenger wins",
    header.autonomous ? header.rightName + " wins" : "Ghost wins",
  ][header.outcome];
  return (
    <section className="page">
      <p className="kicker">
        {header.autonomous ? "Ghost vs Ghost" : "Player vs Ghost"} · Sepolia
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
            kind={header.autonomous ? "ghost" : "challenger"}
            flip={header.autonomous}
          />
          <figcaption>
            {winner === "left" && <span className="sr">Winner. </span>}
            <span className="role">
              {header.autonomous ? "Ghost" : "Challenger"}
            </span>
            {header.leftName ?? "Challenger"}
            {header.autonomous && (
              <span className="num"> v{header.leftVersion}</span>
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
            aria-label={String(header.roundsPlayed) + " of 8 rounds played"}
          >
            {Array.from({ length: 8 }, (_, index) => {
              const n = index + 1;
              const done = n <= header.roundsPlayed;
              const now = header.status === 0 && n === header.roundsPlayed + 1;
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
          {header.status === 3 ? (
            <p className="verdict-line">{verdict}</p>
          ) : header.status === 0 ? (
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
            {header.rightName}
            <span className="num"> v{header.rightVersion}</span>
          </figcaption>
        </figure>
      </div>
      <p className="sealed">
        Each fighter can decrypt only their own health and energy.
      </p>
      <Battle
        autonomous={header.autonomous}
        id={String(id)}
        left={header.leftOwner}
        right={header.rightOwner}
        rounds={header.roundsPlayed}
        status={header.status}
        handle={header.resultHandle}
      />
      <h2 className="section-title">Receipts</h2>
      {finalized ? (
        history ? (
          <ReceiptList rows={history} />
        ) : (
          <ChainBusyLine href={href} />
        )
      ) : (
        <Suspense fallback={<p>Receipts are loading.</p>}>
          <LiveReceipts id={String(id)} />
        </Suspense>
      )}
    </section>
  );
}

function ReceiptList({ rows }: { rows: BattleReceipt[] }) {
  return (
    <ul className="receipts">
      {rows.map((row) => (
        <li key={row.hash + row.index}>
          <span>{row.label}</span>
          <a href={"https://sepolia.etherscan.io/tx/" + row.hash}>
            Block {row.block}
          </a>
        </li>
      ))}
    </ul>
  );
}

async function LiveReceipts({ id }: { id: string }) {
  try {
    const rows = await battleHistory(BigInt(id));
    return <ReceiptList rows={rows} />;
  } catch (error) {
    rethrowNotFound(error);
    return <ChainBusyLine href={"/battle/" + id} />;
  }
}
