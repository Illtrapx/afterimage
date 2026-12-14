import Link from "next/link";
import { notFound } from "next/navigation";
import { decodeFunctionData, zeroHash } from "viem";
import { chain, game, idFromRoute } from "../../../lib/chain";
import { battleHistory } from "../../../lib/history";
import { shortHash } from "../../../lib/format";
import CopyButton from "../../../components/CopyButton";
import ClipHeading from "../../../components/ClipHeading";

export const dynamic = "force-dynamic";
const explorer = "https://sepolia.etherscan.io";

export default async function Proof({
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
  const history = await battleHistory(id);
  const evidence = await Promise.all(
    history.map(async (row) => {
      let note = "";
      let handle = "";
      if (row.label.startsWith("Round ") || row.label === "Result finalized") {
        const tx = await rpc.getTransaction({ hash: row.hash });
        const call = decodeFunctionData({ abi: game.abi, data: tx.input });
        if (call.functionName === "submitMove") {
          note = "Encrypted move handle";
          handle = call.args[2];
        }
        if (call.functionName === "finalizeBattle")
          note =
            "Decryption proof · " + (call.args[2].length - 2) / 2 + " bytes";
      }
      return { ...row, note, handle };
    }),
  );
  const final = b.status === 3;
  const title = final
    ? [
        "Verified draw",
        b.leftGhost
          ? "Ghost #" + b.leftGhost + " wins"
          : "Challenger wins",
        "Ghost #" + b.rightGhost + " wins",
      ][b.outcome]
    : "Result not published";
  const outcome = final
    ? [
        "Draw",
        b.leftGhost ? "Ghost #" + b.leftGhost : "Challenger",
        "Ghost #" + b.rightGhost,
      ][b.outcome]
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
          <dd>{String(b.roundsPlayed)} / 8</dd>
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
        {b.resultHandle === zeroHash ? (
          <span className="redact redact-inline">
            <span className="cipher">after the result request</span>
            <i className="bar" aria-hidden="true" />
          </span>
        ) : (
          <>
            <span className="redact redact-inline">
              <code title={b.resultHandle}>{shortHash(b.resultHandle)}</code>
              <i className={final ? "bar lifted" : "bar"} aria-hidden="true" />
            </span>
            <CopyButton value={b.resultHandle} label="result handle" />
          </>
        )}
      </p>
      <h2 className="section-title">Receipts</h2>
      <ol className="timeline">
        {evidence.map((row) => (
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
    </section>
  );
}
