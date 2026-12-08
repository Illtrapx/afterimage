"use client";
import { useState } from "react";
import {
  createConfig,
  http,
  useAccount,
  useSwitchChain,
  WagmiProvider,
} from "wagmi";
import { injected } from "wagmi/connectors";
import { sepolia } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RainbowKitProvider,
  ConnectButton,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
export const config = createConfig({
  chains: [sepolia],
  ssr: true,
  connectors: [injected()],
  transports: { [sepolia.id]: http("/api/rpc") },
});
export function Providers({ children }: { children: React.ReactNode }) {
  const [query] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
      }),
  );
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={query}>
        <RainbowKitProvider
          theme={darkTheme({ accentColor: "#8b5cf6", borderRadius: "small" })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
export function WalletButton() {
  return (
    <ConnectButton
      accountStatus="address"
      showBalance={false}
      chainStatus="icon"
    />
  );
}
export function Guard({ children }: { children: React.ReactNode }) {
  const { address, chainId } = useAccount();
  const { switchChain, isPending, error } = useSwitchChain();
  if (!address)
    return (
      <div className="panel">
        <p>Connect a Sepolia wallet to play.</p>
        <WalletButton />
      </div>
    );
  if (chainId !== sepolia.id)
    return (
      <div className="panel">
        <p>Your wallet needs Ethereum Sepolia.</p>
        <button
          disabled={isPending}
          onClick={() => switchChain({ chainId: sepolia.id })}
        >
          Switch to Sepolia
        </button>
        {error && (
          <p role="alert">
            Switch rejected or unavailable. Select Sepolia in your wallet and
            retry.
          </p>
        )}
      </div>
    );
  return <Session key={address + chainId}>{children}</Session>;
}
function Session({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
