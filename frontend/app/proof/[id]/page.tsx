import Link from "next/link";
import { notFound } from "next/navigation";
import { zeroHash } from "viem";
import ChainBusy, { ChainBusyLine } from "../../../components/ChainBusy";
import ClipHeading from "../../../components/ClipHeading";
import CopyButton from "../../../components/CopyButton";
import { game, idFromRoute } from "../../../lib/chain";
import { shortHash } from "../../../lib/format";
import { battleHistory, type BattleReceipt } from "../../../lib/history";
import { loadHeader, rethrowNotFound } from "../../../lib/reads";

export const dynamic = "force-dynamic";
const explorer = "https://sepolia.etherscan.io";

export default async function Proof({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = idFromRoute((await params).id);
  if (!id) notFound();
  const href = "/proof/" + String(id);
  let header;
  try {
    header = await loadHeader(id);
  } catch (error) {
    rethrowNotFound(error);
    return <ChainBusy href={href} />;
  }
  if (!header) notFound();
  let history: BattleReceipt[] | null;
  try {
    history = await battleHistory(id);
  } catch (error) {
    rethrowNotFound(error);
    history = null;
  }
  const final = header.status === 3;
  const title = final
    ? [
        "Verified draw",
        header.autonomous
          ? "Ghost #" + header.leftGhost + " wins"
          : "Challenger wins",
        "Ghost #" + header.rightGhost + " wins",
      ][header.outcome]
    : "Result not published";
  const outcome = final
    ? [
        "Draw",
        header.autonomous ? "Ghost #" + header.leftGhost : "Challenger",
        "Ghost #" + header.rightGhost,
      ][header.outcome]
    : "Pending";
  return (
    <section className="page">
      <div className={"verdict" + (final ? " is-final" : "")}>
        <p className="verdict-kicker">
          {final ? "Verified on Sepolia" : "Proof Inspector"}
        </p>
        {final ? <p className="stamp stamp-flow">Verified</p> : null}
        <div className="page-head">
          <ClipHeading lines={[title]} />
          <Link href={"/battle/" + id}>Open battle #{String(id)}</Link>
        </div>
        <p className="explain">
          This page shows only what the chain published: handles, receipts, and
          one decryption proof.
        </p>
      </div>
      <dl className="strip">
        <div>
          <dt>Battle</dt>
          <dd>#{String(id)}</dd>
        </div>
        <div>
          <dt>Rounds</dt>
          <dd>{String(header.roundsPlayed)} / 8</dd>
        </div>
        <div>
          <dt>Outcome</dt>
          <dd>{outcome}</dd>
        </div>
        <div>
          <dt>Proof</dt>
          <dd className={final ? "ok" : undefined}>
            {final ? "Verified" : "Pending"}
          </dd>
        </div>
      </dl>
      <p>
        Contract{" "}
        <a
          className="hash"
          href={explorer + "/address/" + game.address}
          title={game.address}
        >
          {shortHash(game.address)}
        </a>{" "}
        <CopyButton value={game.address} label="contract address" />
      </p>
      <p className="hashline">
        <span>Result handle </span>
        {header.resultHandle === zeroHash ? (
          <span className="redact redact-inline">
            <span className="cipher">after the result request</span>
            <i className="bar" aria-hidden="true" />
          </span>
        ) : (
          <>
            <span className="redact redact-inline">
              <code title={header.resultHandle}>
                {shortHash(header.resultHandle)}
              </code>
              <i className={final ? "bar lifted" : "bar"} aria-hidden="true" />
            </span>
            <CopyButton value={header.resultHandle} label="result handle" />
          </>
        )}
      </p>
      <h2 className="section-title">Receipts</h2>
      {history ? (
        <ol className="timeline">
          {history.map((row) => (
            <li key={row.hash + row.index}>
              <div className="spread">
                <h3>{row.label}</h3>
                <span className="num">Block {row.block}</span>
              </div>
              <p className="hashline">
                <a href={explorer + "/tx/" + row.hash} title={row.hash}>
                  {shortHash(row.hash)}
                </a>
                <CopyButton value={row.hash} label="transaction hash" />
              </p>
              {row.note && (
                <p className="hashline">
                  <span>{row.note}</span>
                  {row.handle && (
                    <>
                      <code title={row.handle}>{shortHash(row.handle)}</code>
                      <CopyButton value={row.handle} label="move handle" />
                    </>
                  )}
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <ChainBusyLine href={href} />
      )}
    </section>
  );
}
