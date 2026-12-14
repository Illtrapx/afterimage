import ClipHeading from "../../components/ClipHeading";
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
      <ClipHeading lines={["My Ghosts"]} />
      <p className="sub">
        Ghosts this wallet owns. Decrypt a strategy here to edit it. A new
        version does not change a match that has already started.
      </p>
      <MyGhosts ghosts={ghosts} battles={battles.reverse()} />
    </section>
  );
}
