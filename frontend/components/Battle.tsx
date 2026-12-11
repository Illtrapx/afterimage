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
const moves = [
  {
    name: "Strike",
    cost: "1 energy",
    effect: "20 damage",
    mark: "strike" as const,
  },
  {
    name: "Heavy",
    cost: "2 energy",
    effect: "35 damage",
    mark: "heavy" as const,
  },
  {
    name: "Shield",
    cost: "Free",
    effect: "Blocks this round",
    mark: "shield" as const,
  },
  {
    name: "Charge",
    cost: "Free",
    effect: "+2 energy",
    mark: "charge" as const,
  },
];
function Mark({ kind }: { kind: (typeof moves)[number]["mark"] }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 18 18",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    "aria-hidden": true as const,
  };
  if (kind === "strike")
    return (
      <svg {...props}>
        <path d="M4 14 L14 4" />
      </svg>
    );
  if (kind === "heavy")
    return (
      <svg {...props}>
        <path d="M3 13 L11 5" />
        <path d="M7 15 L15 7" />
      </svg>
    );
  if (kind === "shield")
    return (
      <svg {...props}>
        <path d="M9 2.5 L14.5 4.5 V9.2c0 3-2.3 5.2-5.5 6.3C5.8 14.4 3.5 12.2 3.5 9.2V4.5Z" />
      </svg>
    );
  return (
    <svg {...props}>
      <path d="M9 14 V4" />
      <path d="M5 8 L9 4 L13 8" />
    </svg>
  );
}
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
  const health = privateState
    ? Math.max(0, Math.min(100, privateState[0]))
    : 0;
  const energy = privateState ? Math.max(0, Math.min(4, privateState[1])) : 0;
  return (
    <section className="controls">
      {participant && (
        <>
          <h2>Your state</h2>
          {privateState ? (
            <div className="vitals">
              <div className="vital">
                <span>Health</span>
                <span
                  className="track"
                  role="meter"
                  aria-label="Your health"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={health}
                >
                  <i
                    className={health <= 30 ? "low" : undefined}
                    style={{ width: health + "%" }}
                  />
                </span>
                <span className="num">{health} / 100</span>
              </div>
              <div className="vital">
                <span>Energy</span>
                <span
                  className="segments"
                  role="meter"
                  aria-label="Your energy"
                  aria-valuemin={0}
                  aria-valuemax={4}
                  aria-valuenow={energy}
                >
                  {[0, 1, 2, 3].map((pip) => (
                    <i key={pip} className={pip < energy ? "on" : undefined} />
                  ))}
                </span>
                <span className="num">{energy} / 4</span>
              </div>
              <p>
                Last action · {moves[privateState[2]]?.name ?? "None"}
              </p>
            </div>
          ) : (
            <p>
              Health and energy stay sealed until you decrypt them on this
              device.
            </p>
          )}
          <button className="alt" disabled={tx.busy} onClick={feedback}>
            {privateState ? "Decrypt again" : "Decrypt my state"}
          </button>
        </>
      )}
      {p.status === 0 &&
        (p.autonomous ? (
          <button disabled={tx.busy} onClick={advance}>
            Resolve round {p.rounds + 1}
          </button>
        ) : left ? (
          <>
            <h3>Round {p.rounds + 1} move</h3>
            <div className="moves">
              {moves.map((move, i) => (
                <button
                  className="move"
                  disabled={tx.busy}
                  key={move.name}
                  onClick={() => submit(i)}
                >
                  <Mark kind={move.mark} />
                  <span className="move-name">{move.name}</span>
                  <span className="move-effect">{move.effect}</span>
                  <span className="move-cost">{move.cost}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <p>Waiting for the challenger to submit an encrypted move.</p>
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
          View submitted transaction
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
