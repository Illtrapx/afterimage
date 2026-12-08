"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useZamaSDK } from "@zama-fhe/react-sdk";
import { useAccount } from "wagmi";
import { encodeFunctionData, type Hex } from "viem";
import { Guard } from "./Wallet";
import PrivateSession from "./PrivateSession";
import { abi, gameAddress } from "../lib/game";
import { useGameTx } from "./useGameTx";
type Props = {
  id: string;
  autonomous: boolean;
  left: string;
  right: string;
  rounds: number;
  status: number;
  handle: Hex;
};
const moves = ["Strike", "Heavy", "Shield", "Charge"];
const effects = [
  "20 damage · 1 energy",
  "35 damage · 2 energy",
  "Block attacks · free",
  "+2 energy · free",
];
function Controls(p: Props) {
  const sdk = useZamaSDK(),
    router = useRouter(),
    tx = useGameTx("battle-" + p.id);
  const [privateState, setPrivateState] = useState<number[]>();
  const left = tx.address?.toLowerCase() === p.left.toLowerCase(),
    participant = left || tx.address?.toLowerCase() === p.right.toLowerCase();
  async function feedback() {
    await tx.run(async (progress) => {
      progress("Waiting for wallet authorization and private decryption…");
      const state = await tx.client!.readContract({
        address: gameAddress,
        abi,
        functionName: "getOwnBattleState",
        account: tx.address,
        args: [BigInt(p.id)],
      });
      const handles = [state.health, state.energy, state.previousAction];
      const values = await sdk.decryption.decryptValues(
        handles.map((encryptedValue) => ({
          encryptedValue,
          contractAddress: gameAddress,
        })),
      );
      setPrivateState(handles.map((h) => Number(values[h])));
      progress("Your private feedback is ready.");
    });
  }
  function submit(move: number) {
    void tx.run(async (progress, send) => {
      progress("Encrypting your move…");
      const encrypted = await sdk.encrypt({
        values: [{ type: "euint8", value: BigInt(move) }],
        userAddress: tx.address!,
        contractAddress: gameAddress,
      });
      await send(
        encodeFunctionData({
          abi,
          functionName: "submitMove",
          args: [
            BigInt(p.id),
            p.rounds + 1,
            encrypted.encryptedValues[0],
            encrypted.inputProof,
          ],
        }),
      );
      setPrivateState(undefined);
      router.refresh();
    });
  }
  function advance() {
    void tx.run(async (_, send) => {
      await send(
        encodeFunctionData({
          abi,
          functionName: "advanceGhostBattle",
          args: [BigInt(p.id), p.rounds + 1],
        }),
      );
      router.refresh();
    });
  }
  function result() {
    void tx.run(async (progress, send) => {
      if (p.status === 1)
        await send(
          encodeFunctionData({
            abi,
            functionName: "requestBattleResult",
            args: [BigInt(p.id)],
          }),
        );
      else if (p.status === 2) {
        progress("Waiting for the public decryption proof…");
        const proof = await sdk.decryption.decryptPublicValues([p.handle]);
        await send(
          encodeFunctionData({
            abi,
            functionName: "finalizeBattle",
            args: [
              BigInt(p.id),
              proof.abiEncodedClearValues,
              proof.decryptionProof,
            ],
          }),
        );
      }
      router.refresh();
    });
  }
  return (
    <section className="panel">
      {participant && (
        <>
          <h2>Your fighter</h2>
          <p>
            {privateState
              ? `Health ${privateState[0]} / 100 · Energy ${privateState[1]} / 4 · Last action ${moves[privateState[2]] ?? "None"}`
              : "Health and energy are encrypted."}
          </p>
          <button className="alt" disabled={tx.busy} onClick={feedback}>
            Decrypt my state
          </button>
        </>
      )}
      {p.status === 0 &&
        (p.autonomous ? (
          <button disabled={tx.busy} onClick={advance}>
            Advance round {p.rounds + 1}
          </button>
        ) : left ? (
          <>
            <h3>Choose your move for round {p.rounds + 1}</h3>
            <div className="moves">
              {moves.map((m, i) => (
                <button disabled={tx.busy} key={m} onClick={() => submit(i)}>
                  {m}
                  <small>{effects[i]}</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <p>Waiting for the challenger’s encrypted move.</p>
        ))}
      {(p.status === 1 || p.status === 2) && (
        <button disabled={tx.busy} onClick={result}>
          {p.status === 1 ? "Request result" : "Verify proof and finalize"}
        </button>
      )}
      <p role="status" className="notice">
        {tx.message}
      </p>
      {tx.hash && (
        <a href={"https://sepolia.etherscan.io/tx/" + tx.hash}>
          View submitted transaction ↗
        </a>
      )}
    </section>
  );
}
export default function Battle(p: Props) {
  const { address } = useAccount();
  if (!address && p.status === 3) return null;
  return (
    <Guard>
      <PrivateSession>
        <Controls key={p.id + "-" + p.rounds + "-" + p.status} {...p} />
      </PrivateSession>
    </Guard>
  );
}
