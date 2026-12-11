import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/instrument-sans/latin-400.css";
import "@fontsource/instrument-sans/latin-500.css";
import "@fontsource/instrument-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import { Providers, WalletButton } from "../components/Wallet";
import SiteNav from "../components/SiteNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "AFTERIMAGE · Ghost Arena",
  description:
    "Write three private rules, leave a Ghost on Sepolia, and fight without showing the strategy.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <a className="skip" href="#content">
            Skip to content
          </a>
          <div className="topbar">
            <header>
              <Link className="brand" href="/">
                AFTERIMAGE
              </Link>
              <SiteNav />
              <WalletButton />
            </header>
          </div>
          <main id="content">{children}</main>
          <div className="footbar">
            <footer>
              <div className="foot-main">
                <span className="wordmark">AFTERIMAGE</span>
                <p className="disclaimer">
                  This project is not audited, endorsed or operated by Zama. Use
                  at your own risk.
                </p>
              </div>
              <p className="foot-links">
                <a href="https://github.com/Illtrapx/afterimage">Repo</a>
                <a href="https://github.com/Illtrapx/afterimage/tree/main/docs">
                  Docs
                </a>
              </p>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
