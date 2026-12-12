import Link from "next/link";
import Portrait from "../components/Portrait";
import { chain, game } from "../lib/chain";
import { readIds } from "../lib/registry";

export const dynamic = "force-dynamic";

async function registryCounts() {
  try {
    const rpc = chain();
    const [ghosts, battles] = await Promise.all([
      rpc.readContract({ ...game, functionName: "ghostCount" }),
      rpc.readContract({ ...game, functionName: "battleCount" }),
    ]);
    const rows = await readIds(battles, (id) =>
      rpc.readContract({
        ...game,
        functionName: "getBattle",
        args: [id],
      }),
    );
    const proven = BigInt(
      rows.filter((row) => Number(row.status) === 3).length,
    );
    return { ghosts, battles, proven };
  } catch {
    return null;
  }
}

function countLabel(value: bigint, one: string, many: string) {
  return String(value) + " " + (value === 1n ? one : many);
}

export default async function Home() {
  const counts = await registryCounts();
  return (
    <>
      <section className="hero">
        <p className="kicker">
          {counts ? (
            <>
              <i className="live" aria-hidden="true" />
              Sepolia · {countLabel(counts.ghosts, "Ghost", "Ghosts")} ·{" "}
              {countLabel(counts.battles, "battle", "battles")} ·{" "}
              {String(counts.proven)} proven
            </>
          ) : (
            "Ethereum Sepolia · Chain 11155111"
          )}
        </p>
        <h1>
          Write a fighter.
          <br />
          Let it fight in the dark.
        </h1>
        <div className="hero-row">
        <div>
          <hr className="mark" />
          <p className="lead">
            Pick three rules and a fallback. Anyone can fight your Ghost while
            you're offline. Nobody, including the challenger, ever sees the
            rules.
          </p>
          <div className="buttons">
            <Link className="button" href="/arena">
              Enter Arena
            </Link>
            <Link className="secondary" href="/lab">
              Create Ghost
            </Link>
          </div>
        </div>
        <div className="pair">
          <figure className="side-player">
            <Portrait kind="challenger" />
            <figcaption>
              <span className="role">Challenger</span>
              Submits each move
            </figcaption>
          </figure>
          <figure className="side-ghost">
            <Portrait kind="ghost" />
            <figcaption>
              <span className="role">Ghost</span>
              Rules stay sealed
            </figcaption>
          </figure>
        </div>
        </div>
      </section>
      <ol className="steps">
        <li>
          <span className="step-no">01</span>
          <h2>Write three rules</h2>
          <p>
            Check your health, your energy, or the opponent’s last move. The
            first match is the action. A fallback covers everything else.
          </p>
        </li>
        <li>
          <span className="step-no">02</span>
          <h2>Leave it on Sepolia</h2>
          <p>
            The browser encrypts the rules before the transaction. The chain
            keeps the name and the ciphertext handles.
          </p>
        </li>
        <li>
          <span className="step-no">03</span>
          <h2>Fight eight rounds</h2>
          <p>
            Both sides act at the same time. Shield blocks that round. An
            attack you cannot afford becomes Charge.
          </p>
        </li>
        <li>
          <span className="step-no">04</span>
          <h2>Publish one result</h2>
          <p>
            After round 8 the contract checks a decryption proof, then records
            a win or a draw.{" "}
            <Link href="/proof/2">Read a finished match</Link>
          </p>
        </li>
      </ol>
    </>
  );
}
