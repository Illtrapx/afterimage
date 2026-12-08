import MyGhosts from "../../components/MyGhosts";
import { registrySnapshot, readIds } from "../../lib/registry";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { rpc, at, ghosts } = await registrySnapshot();
  const count = await rpc.readContract({ ...at, functionName: "battleCount" });
  const battles = await readIds(count, async (id) => {
    const b = await rpc.readContract({
      ...at,
      functionName: "getBattle",
      args: [id],
    });
    return {
      id: String(id),
      left: String(b.leftGhost),
      right: String(b.rightGhost),
    };
  });
  return (
    <section className="page">
      <h1>My Ghosts</h1>
      <MyGhosts ghosts={ghosts} battles={battles.reverse()} />
    </section>
  );
}
