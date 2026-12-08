"use client";
import { useState } from "react";
import { encodeFunctionData, parseEventLogs } from "viem";
import { useZamaSDK } from "@zama-fhe/react-sdk";
import { abi, gameAddress } from "../lib/game";
import { Guard } from "./Wallet";
import PrivateSession from "./PrivateSession";
import { useGameTx } from "./useGameTx";
const actions = ["Strike", "Heavy", "Shield", "Charge"];
const conditions = [
  "Health below",
  "Energy below",
  "Opponent previously used",
  "Health above",
  "Always",
];
function Options({ items }: { items: string[] }) {
  return items.map((x, i) => (
    <option value={i} key={x}>
      {x}
    </option>
  ));
}
function Builder() {
  const sdk = useZamaSDK(),
    tx = useGameTx("lab");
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
        const cap = [100, 4, 3, 100, 0][next[0]];
        next[1] = Math.min(cap, Math.max(0, next[1]));
        return next;
      }),
    );
  }
  const valid =
    name.trim().length > 0 &&
    new TextEncoder().encode(name.trim()).length <= 64;
  return (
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
          const receipt = await send(
            encodeFunctionData({
              abi,
              functionName: "createGhost",
              args: [
                name.trim(),
                [a, b, c, d, e, f, g, h, i, j],
                encrypted.inputProof,
              ],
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
      <label>
        Public Ghost name
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={64}
          placeholder="Name your Ghost"
        />
      </label>
      {rules.map(([condition, threshold, action], i) => (
        <fieldset key={i} disabled={tx.busy}>
          <legend>Rule {i + 1}</legend>
          <div className="row">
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
              condition !== 4 && (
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
      <label>
        Otherwise
        <select value={fallback} onChange={(e) => setFallback(+e.target.value)}>
          <Options items={actions} />
        </select>
      </label>
      <details className="panel">
        <summary>Preview private strategy</summary>
        {rules.map(([c, t, a], i) => (
          <p key={i}>
            {i + 1}. {conditions[c]} {c === 2 ? actions[t] : c === 4 ? "" : t} →{" "}
            {actions[a]}
          </p>
        ))}
        <p>Otherwise → {actions[fallback]}</p>
      </details>
      <button disabled={!valid || tx.busy}>Encrypt &amp; deploy</button>
      <p role="status" className="notice">
        {tx.message}
      </p>
      {tx.hash && (
        <a href={"https://sepolia.etherscan.io/tx/" + tx.hash}>
          View submission ↗
        </a>
      )}
      {id && (
        <p>
          Ghost #{id} registered. <a href="/arena">Open Arena</a>
        </p>
      )}
    </form>
  );
}
export default function Lab() {
  return (
    <Guard>
      <PrivateSession>
        <Builder />
      </PrivateSession>
    </Guard>
  );
}
