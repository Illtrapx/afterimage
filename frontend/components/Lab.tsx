"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { encodeFunctionData, parseEventLogs } from "viem";
import { useZamaSDK } from "@zama-fhe/react-sdk";
import { abi, gameAddress } from "../lib/game";
import { Guard } from "./Wallet";
import PrivateSession from "./PrivateSession";
import Seal from "./Seal";
import { useGameTx } from "./useGameTx";
const actions = ["Strike", "Heavy", "Shield", "Charge"];
const conditions = [
  "Health below",
  "Energy below",
  "Opponent previously used",
  "Health above",
  "Always",
  "Disabled",
];
function Options({ items }: { items: string[] }) {
  return items.map((x, i) => (
    <option value={i} key={x}>
      {x}
    </option>
  ));
}
type Props = { ghost?: { id: string; version: string } };
function Builder({ ghost }: Props) {
  const router = useRouter();
  const [revealed, setRevealed] = useState(false);
  const sdk = useZamaSDK(),
    tx = useGameTx(ghost ? "strategy-" + ghost.id : "lab");
  const [name, setName] = useState(""),
    [rules, setRules] = useState([
      [0, 30, 2],
      [2, 1, 2],
      [1, 2, 3],
    ]),
    [fallback, setFallback] = useState(0),
    [id, setId] = useState("");
  function change(index: number, field: number, value: number) {
    setRules((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        const next = [...r];
        next[field] = value;
        const cap = [100, 4, 3, 100, 100, 100][next[0]];
        next[1] = Math.min(cap, Math.max(0, next[1]));
        return next;
      }),
    );
  }
  if (ghost && !revealed)
    return (
      <div className="panel">
        <Seal
          kicker="Strategy sealed"
          cipher="condition · threshold · action"
          foot="Decrypt to read these rules on this device."
        />
        <button
          disabled={tx.busy}
          onClick={() =>
            void tx.run(async (progress) => {
              progress("Waiting for owner authorization…");
              const strategy = await tx.client!.readContract({
                address: gameAddress,
                abi,
                functionName: "getOwnStrategyHandles",
                args: [BigInt(ghost.id), BigInt(ghost.version)],
                account: tx.address,
              });
              const handles = strategy.rules
                .flatMap((r) => [r.condition, r.threshold, r.action])
                .concat(strategy.defaultAction);
              const values = await sdk.decryption.decryptValues(
                [...new Set(handles)].map((encryptedValue) => ({
                  encryptedValue,
                  contractAddress: gameAddress,
                })),
              );
              const fields = handles.map((handle) => {
                if (values[handle] === undefined)
                  throw Error("Incomplete decryption");
                return Number(values[handle]);
              });
              setRules([
                fields.slice(0, 3),
                fields.slice(3, 6),
                fields.slice(6, 9),
              ]);
              setFallback(fields[9]);
              setRevealed(true);
              progress("Strategy decrypted on this device.");
            })
          }
        >
          Decrypt strategy
        </button>
        <p role="status" className="notice">
          {tx.message}
        </p>
        {tx.hash && (
          <a href={"https://sepolia.etherscan.io/tx/" + tx.hash}>
            View submission ↗
          </a>
        )}
      </div>
    );
  const valid =
    !!ghost ||
    (name.trim().length > 0 &&
      new TextEncoder().encode(name.trim()).length <= 64);
  return (
    <div className="composer">
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        void tx.run(async (progress, send) => {
          progress("Encrypting ten strategy fields on this device…");
          const encrypted = await sdk.encrypt({
            contractAddress: gameAddress,
            userAddress: tx.address!,
            values: [...rules.flat(), fallback].map((n) => ({
              type: "euint8",
              value: BigInt(n),
            })),
          });
          const [a, b, c, d, e, f, g, h, i, j] = encrypted.encryptedValues;
          const inputs = [a, b, c, d, e, f, g, h, i, j] as const;
          if (ghost) {
            await send(
              encodeFunctionData({
                abi,
                functionName: "updateGhostStrategy",
                args: [BigInt(ghost.id), inputs, encrypted.inputProof],
              }),
            );
            setRevealed(false);
            router.refresh();
            return;
          }
          const receipt = await send(
            encodeFunctionData({
              abi,
              functionName: "createGhost",
              args: [name.trim(), inputs, encrypted.inputProof],
            }),
          );
          const event = parseEventLogs({
            abi,
            eventName: "GhostCreated",
            logs: receipt.logs,
          })[0];
          setId(String(event.args.ghostId));
        });
      }}
    >
      {!ghost && (
        <label>
          Name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={64}
            placeholder="Shown in the arena"
          />
        </label>
      )}
      {rules.map(([condition, threshold, action], i) => (
        <fieldset key={i} disabled={tx.busy}>
          <legend>Rule {i + 1}</legend>
          <div className="rule">
            <label>
              If
              <select
                value={condition}
                onChange={(e) => change(i, 0, +e.target.value)}
              >
                <Options items={conditions} />
              </select>
            </label>
            {condition === 2 ? (
              <label>
                Previous action
                <select
                  value={threshold}
                  onChange={(e) => change(i, 1, +e.target.value)}
                >
                  <Options items={actions} />
                </select>
              </label>
            ) : (
              condition < 4 && (
                <label>
                  Threshold
                  <input
                    type="number"
                    required
                    min={0}
                    max={condition === 1 ? 4 : 100}
                    value={threshold}
                    onChange={(e) => change(i, 1, Math.trunc(+e.target.value))}
                  />
                </label>
              )
            )}
            <label>
              Then
              <select
                value={action}
                onChange={(e) => change(i, 2, +e.target.value)}
              >
                <Options items={actions} />
              </select>
            </label>
          </div>
        </fieldset>
      ))}
      <label className="fallback">
        Fallback
        <select value={fallback} onChange={(e) => setFallback(+e.target.value)}>
          <Options items={actions} />
        </select>
      </label>
      <button disabled={!valid || tx.busy}>
        {ghost ? "Encrypt and publish new version" : "Encrypt and deploy"}
      </button>
      <p role="status" className="notice">
        {tx.message}
      </p>
      {tx.hash && (
        <a href={"https://sepolia.etherscan.io/tx/" + tx.hash}>
          View submission
        </a>
      )}
      {id && (
        <p>
          Ghost #{id} registered. <a href="/arena">Open Arena</a>
        </p>
      )}
    </form>
    <aside className="dossier" aria-label="Strategy draft">
      <Seal
        kicker="Draft on this device"
        cipher="Not sealed yet"
        lifted
      />
      <ol>
        {rules.map(([c, t, a], i) => (
          <li key={i}>
            {i + 1}. {conditions[c]} {c === 2 ? actions[t] : c >= 4 ? "" : t}
            {" → "}
            {actions[a]}
          </li>
        ))}
        <li>Fallback → {actions[fallback]}</li>
      </ol>
      <p className="hint">
        This draft stays in the browser until you encrypt it.
      </p>
    </aside>
    </div>
  );
}
export default function Lab({ ghost }: Props) {
  return (
    <Guard>
      <PrivateSession>
        <Builder
          key={ghost ? ghost.id + "-" + ghost.version : "new"}
          ghost={ghost}
        />
      </PrivateSession>
    </Guard>
  );
}
