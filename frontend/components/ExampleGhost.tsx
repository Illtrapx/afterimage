export default function ExampleGhost() {
  return (
    <aside className="preview" aria-labelledby="preview-title">
      <div>
        <p className="preview-label">Example Ghost (simulated preview)</p>
        <h2 id="preview-title">Three rules, then a fallback</h2>
        <ol className="preview-rules">
          <li>
            <span className="step-no">01</span>
            <span>Health below 30</span>
            <span className="preview-then">Shield</span>
          </li>
          <li>
            <span className="step-no">02</span>
            <span>Opponent last used Heavy</span>
            <span className="preview-then">Shield</span>
          </li>
          <li>
            <span className="step-no">03</span>
            <span>Energy below 2</span>
            <span className="preview-then">Charge</span>
          </li>
          <li>
            <span className="step-no">Else</span>
            <span>Fallback</span>
            <span className="preview-then">Strike</span>
          </li>
        </ol>
      </div>
      <div className="preview-resolve">
        <h3>How one round resolves</h3>
        <p>
          Health 44, energy 1, and the opponent’s previous move was Heavy.
        </p>
        <ol>
          <li>Health below 30 misses. 44 is above the line.</li>
          <li>Opponent last used Heavy matches, so the Ghost shields.</li>
          <li>Energy below 2 and the Strike fallback do not supply the move.</li>
        </ol>
        <p className="preview-note">
          Incoming attack damage is blocked for that round. Onchain, all three
          rules are still compared, in this order, every round. This panel is a
          static illustration stored in the page, with sample numbers separate
          from every Ghost on Sepolia.
        </p>
      </div>
    </aside>
  );
}
