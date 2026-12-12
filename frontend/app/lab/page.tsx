import ExampleGhost from "../../components/ExampleGhost";
import Lab from "../../components/Lab";

export default function Page() {
  return (
    <section className="page">
      <h1>Ghost Lab</h1>
      <p className="sub">
        Name the Ghost, then set three rules. The first one that matches is
        the move. Anything left over uses the fallback. The name is the only
        part stored in the clear.
      </p>
      <ExampleGhost />
      <Lab />
    </section>
  );
}
