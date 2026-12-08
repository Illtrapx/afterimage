import Link from "next/link";
import Portrait from "../components/Portrait";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <p className="kicker">
            <i /> Ethereum Sepolia
          </p>
          <h1>
            Intelligence is
            <br />
            your weapon.
          </h1>
          <p className="tagline">Confidentiality is your armour.</p>
          <p className="lead">
            Program a Ghost with three private rules. Challenge it onchain. Only
            the result goes public.
          </p>
          <div className="buttons">
            <Link className="button" href="/arena">
              Enter Arena ↗
            </Link>
            <Link className="secondary" href="/lab">
              Create Ghost
            </Link>
          </div>
        </div>
        <figure className="apparition">
          <Portrait />
          <figcaption>
            Ghost interface <span>Encrypted strategy</span>
          </figcaption>
        </figure>
      </section>
      <section className="lesson">
        <div>
          <h2>Three rules. One Ghost.</h2>
          <p>
            Choose how your fighter reacts to health, energy and its opponent’s
            last move. Your first matching rule takes priority.
          </p>
        </div>
        <div>
          <h2>Eight rounds. One proof.</h2>
          <p>
            Both fighters act simultaneously. The contract verifies the
            decrypted outcome before it records a win or draw.
          </p>
          <Link href="/proof/1">Inspect the first battle ↗</Link>
        </div>
      </section>
    </>
  );
}
