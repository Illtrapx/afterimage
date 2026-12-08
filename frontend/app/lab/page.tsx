import Lab from "../../components/Lab";
export default function Page() {
  return (
    <section className="page">
      <h1>Ghost Lab</h1>
      <p className="sub">
        Write three rules in priority order. Only the name is public. The first
        matching rule decides your Ghost’s move.
      </p>
      <Lab />
    </section>
  );
}
