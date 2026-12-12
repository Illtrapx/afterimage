import Link from "next/link";

const rules = [
  ["01", "Health below 30", "Shield"],
  ["02", "Opponent last used Heavy", "Shield"],
  ["03", "Energy below 2", "Charge"],
  ["Else", "Fallback", "Strike"],
];

export default function DecisionGuide() {
  return (
    <section className="guide" aria-labelledby="guide-title">
      <div className="guide-head">
        <h2 id="guide-title">How a Ghost decides</h2>
        <Link href="/proof/2">Read the verified match</Link>
      </div>
      <ol className="guide-rules">
        {rules.map(([step, test, action]) => (
          <li key={step}>
            <span className="step-no">{step}</span>
            <span>{test}</span>
            <span className="guide-then">{action}</span>
          </li>
        ))}
      </ol>
      <p>
        The earliest match is the move. The contract runs the same comparisons
        every round, so a challenger still cannot tell which rule fired, and
        the owner can be offline.{" "}
        <Link href="/proof/2">Battle #2</Link> is the hosted match Night Signal
        won.
      </p>
    </section>
  );
}
