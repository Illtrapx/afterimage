import type { Metadata } from "next";
import { Providers, WalletButton } from "../components/Wallet";
import Link from "next/link";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/space-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "AFTERIMAGE · Ghost Arena",
  description:
    "Program a confidential fighter and compete on Ethereum Sepolia.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header>
            <Link className="brand" href="/">
              ◈ AFTERIMAGE
            </Link>
            <nav>
              <Link href="/lab">Ghost Lab</Link>
              <Link href="/arena">Arena</Link>
              <Link href="/my-ghosts">My Ghosts</Link>
              <Link href="/leaderboard">Leaderboard</Link>
              <Link href="/proof/1">Proof Inspector</Link>
            </nav>
            <WalletButton />
          </header>
          <main>{children}</main>
          <footer>
            <span>AFTERIMAGE</span>This project is not audited, endorsed or
            operated by Zama. Use at your own risk.
          </footer>
        </Providers>
      </body>
    </html>
  );
}
