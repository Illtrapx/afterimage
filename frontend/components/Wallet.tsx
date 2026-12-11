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
function arenaTheme() {
  const theme = darkTheme({
    accentColor: "#e5482d",
    accentColorForeground: "#0e0d0c",
    borderRadius: "small",
    fontStack: "system",
    overlayBlur: "none",
  });
  theme.fonts.body = '"Instrument Sans", sans-serif';
  theme.colors.modalBackground = "#151413";
  theme.colors.modalBorder = "#2a2724";
  theme.colors.modalText = "#e8e2d6";
  theme.colors.modalTextSecondary = "#8f877b";
  theme.colors.modalTextDim = "#8f877b";
  theme.colors.generalBorder = "#2a2724";
  theme.colors.generalBorderDim = "#2a2724";
  theme.colors.menuItemBackground = "#1c1a18";
  theme.colors.closeButton = "#e8e2d6";
  theme.colors.closeButtonBackground = "#1c1a18";
  theme.colors.profileForeground = "#1c1a18";
  theme.colors.connectButtonBackground = "#e5482d";
  theme.colors.connectButtonText = "#0e0d0c";
  theme.colors.connectButtonInnerBackground = "#c73d24";
  theme.colors.connectionIndicator = "#7f9a78";
  theme.radii.connectButton = "2px";
  theme.shadows.connectButton = "none";
  theme.shadows.dialog = "none";
  return theme;
}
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
        <RainbowKitProvider theme={arenaTheme()}>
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
