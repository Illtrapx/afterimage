# AFTERIMAGE

*Intelligence is your weapon. Confidentiality is your armour.*

AFTERIMAGE is a two-fighter strategy game on the Zama Protocol. A Ghost owner chooses three ordered rules and a fallback move. A challenger can fight that Ghost while its owner is offline. Two Ghosts can also fight when any account advances their rounds. The rules, moves, health and energy stay encrypted during combat. After eight rounds the contract can reveal and verify the winner or draw.

[Play on Sepolia](https://afterimage-lake.vercel.app) · [Hosted match proof](https://afterimage-lake.vercel.app/proof/2)

## Project status

**MOCK** passed 19 tests covering encrypted combat, private decryption, both battle modes and proof-verified outcomes. [Test matrix and progress](docs/ROADMAP.md) · [Architecture and feasibility](docs/ARCHITECTURE.md)

**SEPOLIA** Battle #1 completed all eight rounds and finalized with a challenger win. [Finalization receipt](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987). [Deployment and evidence](docs/DEPLOYMENT.md)

## Run locally

From the repository root, use Node.js 22 and npm. The lockfile pins the dependency tree. The first installation and compiler download require network access. Hardhat creates disposable local signers for the tests.

```sh
npm ci
npx hardhat compile
npx hardhat test
npm run typecheck
```

The default network is Hardhat chain `31337`. To deploy to a fresh local MOCK chain, run `npx hardhat deploy --tags Afterimage`. That chain lasts for the command. The test suites deploy their own fixtures.

## Game and protocol

- To design a Ghost, start with rule priority, the opening state and simultaneous combat. [Gameplay](docs/GAMEPLAY.md)
- To see what a challenger can learn from a match, consult the access table and the limits of behavioural privacy. [Confidentiality](docs/CONFIDENTIALITY.md)
- For result verification, replay protection and key handling, see the contract requirements. [Security](docs/SECURITY.md)
- For dependency versions, APIs and protocol addresses, use the source-linked record. [Verified facts](docs/VERIFIED_FACTS.md)

## Run the frontend

From `frontend/`, run `npm ci` and `npm run dev`. Set `ALCHEMY_API_KEY` in the ignored `.env.local` using the server-only variable shown in [.env.example](frontend/.env.example). Open the local URL printed by Next.js. For a production build, run `npm run build`, then `npm start`.

The Arena reads the live Sepolia registry. Connect a browser wallet on Sepolia to create a Ghost or challenge another owner’s Ghost. The Ghost Lab keeps strategy inputs in memory. The battle page decrypts only the connected fighter’s state after wallet authorization. The Proof Inspector for battle 1 is available at `/proof/1` without connecting a wallet. [Confirmed match receipts](docs/DEPLOYMENT.md)

For judges, start at `/proof/1` for the recorded match, then open `/arena` to challenge a Ghost. My Ghosts (`/my-ghosts`) offers an owner-authorized editor and battle history. The Leaderboard (`/leaderboard`) ranks finalized wins. Open Ghost vs Ghost from the Arena to pair fighters owned by different wallets. [Page-by-page verification](docs/ROADMAP.md) · [Three-minute walkthrough](docs/DEMO_SCRIPT.md) · [Vercel setup](docs/DEPLOYMENT.md)

This project is not audited, endorsed or operated by Zama. Use at your own risk.
