"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccount } from "@wagmi/core";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { parseEventLogs, type Hex, type TransactionReceipt } from "viem";
import { sepolia } from "viem/chains";
import { gameAddress, abi } from "../lib/game";
import { config } from "./Wallet";
export function readableError(error: unknown) {
  const msg = String(error);
  if (/reject|denied|4001/i.test(msg))
    return "Wallet request declined. Retry when ready.";
  if (/insufficient funds|exceeds the balance/i.test(msg))
    return "Fund your wallet with Sepolia ETH for gas, then retry.";
  if (/chain|network mismatch/i.test(msg))
    return "Check that your wallet is on Ethereum Sepolia, then refresh.";
  if (/session changed/i.test(msg))
    return "The wallet account changed. Start again with the connected account.";
  if (/revert|simulation/i.test(msg))
    return "The contract rejected this action. Refresh the current match or Ghost and try again.";
  if (/decrypt|permit|relayer|encrypt|proof|timeout/i.test(msg))
    return "The FHE service could not finish. Check wallet permissions and retry after the encrypted state is ready.";
  return "Request failed. Check the wallet and network, then retry.";
}
export function useGameTx(scope: string) {
  const router = useRouter();
  const { address } = useAccount();
  const { data: wallet } = useWalletClient();
  const client = usePublicClient({ chainId: sepolia.id });
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [hash, setHash] = useState<Hex>();
  const key = "afterimage:receipt:" + address + ":" + scope;
  const locked = useRef(false);
  const [restoring, setRestoring] = useState(true),
    [createdBattle, setCreatedBattle] = useState("");
  useEffect(() => {
    let current = true;
    const last = sessionStorage.getItem(key);
    if (!client || !last?.match(/^0x[\da-f]{64}$/i)) {
      setRestoring(false);
      return;
    }
    const previous = last as Hex;
    setHash(previous);
    setRestoring(true);
    setMessage("Checking your previous transaction…");
    client
      .waitForTransactionReceipt({ hash: previous, timeout: 180000 })
      .then((receipt) => {
        if (!current) return;
        const battle = parseEventLogs({
          abi,
          eventName: "BattleCreated",
          logs: receipt.logs,
        })[0];
        if (receipt.status === "success") router.refresh();
        if (battle) setCreatedBattle(String(battle.args.battleId));
        setMessage(
          receipt.status === "success"
            ? "Previous transaction confirmed on Sepolia."
            : "Previous transaction reverted. You can retry.",
        );
      })
      .catch(() => {
        if (current)
          setMessage(
            "Receipt unavailable. Check the submitted hash before retrying.",
          );
      })
      .finally(() => {
        if (current) setRestoring(false);
      });
    return () => {
      current = false;
    };
  }, [key, client, router]);
  function check() {
    const a = getAccount(config);
    if (a.address !== address || a.chainId !== sepolia.id)
      throw Error("Session changed");
  }
  async function run(
    action: (
      progress: (s: string) => void,
      send: (data: Hex) => Promise<TransactionReceipt>,
    ) => Promise<void>,
  ) {
    if (locked.current || !wallet || !address || !client) return;
    locked.current = true;
    setBusy(true);
    setMessage("Preparing…");
    try {
      check();
      await action(setMessage, async (data) => {
        check();
        setMessage("Confirm the transaction in your wallet.");
        const tx = await wallet.sendTransaction({
          account: address,
          to: gameAddress,
          data,
          chain: sepolia,
        });
        setHash(tx);
        sessionStorage.setItem(key, tx);
        setMessage("Submitted. Waiting for Sepolia confirmation…");
        const receipt = await client.waitForTransactionReceipt({
          hash: tx,
          timeout: 180000,
        });
        if (receipt.status !== "success") throw Error("reverted");
        check();
        setMessage("Transaction confirmed on Sepolia.");
        return receipt;
      });
    } catch (e) {
      setMessage(readableError(e));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return {
    address,
    client,
    run,
    busy: busy || restoring || !wallet,
    message,
    hash,
    createdBattle,
  };
}
