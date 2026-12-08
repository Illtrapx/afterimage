"use client";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { encodeFunctionData, parseEventLogs } from "viem";
import { abi } from "../lib/game";
import { Guard } from "./Wallet";
import { useGameTx } from "./useGameTx";
function ChallengeAction({ id, owner }: { id: string; owner: string }) {
  const router = useRouter(),
    tx = useGameTx("challenge-" + id);
  if (owner.toLowerCase() === tx.address?.toLowerCase())
    return <p>Your Ghost · choose another opponent</p>;
  return (
    <>
      <button
        disabled={tx.busy}
        onClick={() =>
          void tx.run(async (_, send) => {
            const r = await send(
              encodeFunctionData({
                abi,
                functionName: "createBattle",
                args: [BigInt(id)],
              }),
            );
            const [event] = parseEventLogs({
              abi,
              eventName: "BattleCreated",
              logs: r.logs,
            });
            router.push("/battle/" + event.args.battleId);
          })
        }
      >
        Challenge Ghost
      </button>
      <p role="status" className="notice">
        {tx.message}
      </p>
      {tx.createdBattle && (
        <p>
          <a href={"/battle/" + tx.createdBattle}>
            Resume battle #{tx.createdBattle}
          </a>
        </p>
      )}
      {tx.hash && (
        <a href={"https://sepolia.etherscan.io/tx/" + tx.hash}>
          Battle creation receipt ↗
        </a>
      )}
    </>
  );
}
export default function Challenge(props: { id: string; owner: string }) {
  const { isConnected } = useAccount();
  return isConnected ? (
    <Guard>
      <ChallengeAction {...props} />
    </Guard>
  ) : (
    <p className="meta">Connect your wallet to challenge.</p>
  );
}
