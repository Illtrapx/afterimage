"use client";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { createConfig } from "@zama-fhe/sdk/viem";
import { ZamaProvider } from "@zama-fhe/react-sdk";
import { MemoryStorage, type ZamaConfig } from "@zama-fhe/sdk";
import { web } from "@zama-fhe/sdk/web";
import { sepolia } from "@zama-fhe/sdk/chains";
import {
  createPublicClient,
  createWalletClient,
  custom,
  type EIP1193Provider,
  type Address,
} from "viem";
import { sepolia as host } from "viem/chains";

export default function PrivateSession({
  children,
}: {
  children: React.ReactNode;
}) {
  const { connector, address } = useAccount();
  const [session, setSession] = useState<ZamaConfig>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    async function start() {
      const network = (await connector?.getProvider()) as
        EIP1193Provider | undefined;
      if (!network) throw Error();
      const chain = { ...sepolia, network };
      const next = createConfig({
        chains: [chain],
        publicClient: createPublicClient({
          chain: host,
          transport: custom(network),
        }),
        walletClient: createWalletClient({
          account: address as Address,
          chain: host,
          transport: custom(network),
        }),
        storage: new MemoryStorage(),
        relayers: { [chain.id]: web() },
      });
      if (current) setSession(next);
    }
    start().catch(() => {
      if (current) setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [connector, address]);
  if (failed)
    return (
      <p role="alert">
        Wallet initialization failed. Reconnect your wallet and reload.
      </p>
    );
  return session ? (
    <ZamaProvider config={session}>{children}</ZamaProvider>
  ) : (
    <p role="status">Preparing private session…</p>
  );
}
