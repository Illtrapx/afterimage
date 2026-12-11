"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { encodeFunctionData, parseEventLogs } from "viem";
import { abi } from "../lib/game";
import { useGameTx } from "./useGameTx";

type Ghost = { id: string; name: string; owner: string };

export default function GhostDuel({ ghosts }: { ghosts: Ghost[] }) {
  const router = useRouter();
  const tx = useGameTx("ghost-duel");
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const owned = ghosts.filter(
    (g) => g.owner.toLowerCase() === tx.address?.toLowerCase(),
  );
  const opponents = ghosts.filter(
    (g) => g.owner.toLowerCase() !== tx.address?.toLowerCase(),
  );

  if (!owned.length)
    return (
      <div className="empty">
        <p>
          <Link href="/lab">Create a Ghost</Link> before starting a match.
        </p>
      </div>
    );
  if (!opponents.length)
    return (
      <div className="empty">
        <p>You need a Ghost owned by someone else.</p>
        <p>Ask another wallet to register one, then come back.</p>
      </div>
    );
  const leftId = left || owned[0].id;
  const rightId = right || opponents[0].id;
  function options(rows: Ghost[]) {
    return rows.map((g) => (
      <option key={g.id} value={g.id}>
        {g.name} · #{g.id}
      </option>
    ));
  }
  return (
    <div className="panel">
      <div className="row">
        <label>
          Your Ghost
          <select value={leftId} onChange={(e) => setLeft(e.target.value)}>
            {options(owned)}
          </select>
        </label>
        <label>
          Opponent
          <select value={rightId} onChange={(e) => setRight(e.target.value)}>
            {options(opponents)}
          </select>
        </label>
      </div>
      <button
        disabled={tx.busy}
        onClick={() =>
          void tx.run(async (_, send) => {
            const receipt = await send(
              encodeFunctionData({
                abi,
                functionName: "createGhostBattle",
                args: [BigInt(leftId), BigInt(rightId)],
              }),
            );
            const [event] = parseEventLogs({
              abi,
              eventName: "BattleCreated",
              logs: receipt.logs,
            });
            router.push("/battle/" + event.args.battleId);
          })
        }
      >
        Start the match
      </button>
      <p role="status">{tx.message}</p>
      {tx.hash && (
        <a href={"https://sepolia.etherscan.io/tx/" + tx.hash}>
          View submitted transaction
        </a>
      )}
      {tx.createdBattle && (
        <p>
          <Link href={"/battle/" + tx.createdBattle}>
            Resume battle #{tx.createdBattle}
          </Link>
        </p>
      )}
    </div>
  );
}
