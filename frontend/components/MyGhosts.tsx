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
          <article className="ghost-file" key={g.id}>
            <div>
              <p className="label">
                Ghost #{g.id} · Version {String(g.version)}
              </p>
              <h2>{g.name}</h2>
              <div className="redact">
                <span className="cipher">strategy ciphertext</span>
                <i className="bar" aria-hidden="true" />
              </div>
            </div>
            <div className="matches">
              <h3>Matches</h3>
              {matches.length ? (
                matches.map((b) => (
                  <Link key={b.id} href={"/battle/" + b.id}>
                    Battle #{b.id}
                  </Link>
                ))
              ) : (
                <p>No matches yet.</p>
              )}
            </div>
            <div className="editor">
              <Lab ghost={{ id: g.id, version: String(g.version) }} />
            </div>
          </article>
        );
      })}
    </Guard>
  );
}
