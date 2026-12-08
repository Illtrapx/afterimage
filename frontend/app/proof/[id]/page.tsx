import Link from "next/link";
import { notFound } from "next/navigation";
import { decodeFunctionData, zeroHash } from "viem";
import { chain, game, idFromRoute } from "../../../lib/chain";
import { battleHistory } from "../../../lib/history";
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
      let detail = "";
      if (row.label.startsWith("Round ") || row.label === "Result finalized") {
        const tx = await rpc.getTransaction({ hash: row.hash });
        const call = decodeFunctionData({ abi: game.abi, data: tx.input });
        if (call.functionName === "submitMove")
          detail = "Encrypted move handle · " + call.args[2];
        if (call.functionName === "finalizeBattle")
          detail =
            "Submitted decryption proof · " +
            (call.args[2].length - 2) / 2 +
            " bytes";
      }
      return { ...row, detail };
    }),
  );
  return (
    <section className="page">
      <small>Ethereum Sepolia · Chain 11155111</small>
      <div className="spread">
        <h1>Proof Inspector</h1>
        <Link href={"/battle/" + id}>Open battle #{String(id)} ↗</Link>
      </div>
      <div className="panel">
        <h2>
          {b.status === 3
            ? [
                "Verified draw",
                b.leftGhost
                  ? "Verified win for Ghost #" + b.leftGhost
                  : "Verified challenger win",
                "Verified win for Ghost #" + b.rightGhost,
              ][b.outcome]
            : "Result pending"}
        </h2>
        <p>
          Contract{" "}
          <a className="hash" href={explorer + "/address/" + game.address}>
            {game.address}
          </a>
        </p>
        <p>
          Result handle{" "}
          <code>
            {b.resultHandle === zeroHash
              ? "Available after the result request"
              : b.resultHandle}
          </code>
        </p>
      </div>
      <p className="sub">
        Handles identify encrypted values. The Ghost’s rules, moves and health
        stay private. Only the final outcome is released for public decryption.
      </p>
      <h2>Transaction evidence</h2>
      {evidence.map((row) => (
        <article className="entry" key={row.hash + row.index}>
          <div className="spread">
            <h3>{row.label}</h3>
            <small>Block {row.block}</small>
          </div>
          <a className="hash" href={explorer + "/tx/" + row.hash}>
            {row.hash} ↗
          </a>
          {row.detail && <p className="hash">{row.detail}</p>}
        </article>
      ))}
    </section>
  );
}
