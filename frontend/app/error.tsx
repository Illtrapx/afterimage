"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <section className="page">
      <h1>
        <span className="clip">
          <span>Connection interrupted</span>
        </span>
      </h1>
      <p className="sub">
        Sepolia data could not be loaded. Check your connection and retry.
      </p>
      <button onClick={reset}>Retry</button>
    </section>
  );
}
