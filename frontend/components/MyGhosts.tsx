"use client";
import Link from "next/link";
import { useAccount } from "wagmi";
import { Guard } from "./Wallet";
import Lab from "./Lab";

type Props = {
  ghosts: { id: string; owner: string; name: string; version: bigint }[];
  battles: { id: string; left: string; right: string }[];
};
export default function MyGhosts({ ghosts, battles }: Props) {
  const { address } = useAccount();
  const owned = ghosts.filter(
    (g) => g.owner.toLowerCase() === address?.toLowerCase(),
  );
  return (
    <Guard>
      {!owned.length && (
        <p>
          You have no Ghosts yet. <Link href="/lab">Create a Ghost</Link>
        </p>
      )}
      {owned.map((g) => {
        const matches = battles.filter(
          (b) => b.left === g.id || b.right === g.id,
        );
        return (
          <article className="entry" key={g.id}>
            <small>
              Ghost #{g.id} · Version {String(g.version)}
            </small>
            <h2>{g.name}</h2>
            <Lab ghost={{ id: g.id, version: String(g.version) }} />
            <h3>Battle history</h3>
            {matches.length ? (
              matches.map((b) => (
                <p key={b.id}>
                  <Link href={"/battle/" + b.id}>Battle #{b.id} ↗</Link>
                </p>
              ))
            ) : (
              <p>No battles yet.</p>
            )}
          </article>
        );
      })}
    </Guard>
  );
}
