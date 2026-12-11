# AFTERIMAGE

Write a fighter. Let it fight in the dark.

AFTERIMAGE is a two-fighter strategy game on Ethereum Sepolia. You choose three rules and a fallback move, encrypt them in the browser, and leave a Ghost onchain. Anyone can challenge that Ghost while you are offline. Two Ghosts can also fight each other when any account steps the rounds. Health, energy, moves and the rules stay encrypted for all eight rounds. The contract then checks a decryption proof and records one public result: a win or a draw.

Open the [judge site](https://afterimage-lake.vercel.app), read the [hosted match proof](https://afterimage-lake.vercel.app/proof/2), or go to the [Arena](https://afterimage-lake.vercel.app/arena) and challenge a Ghost. The contract is [0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466](https://sepolia.etherscan.io/address/0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466).

A match takes eight rounds. Each round, both fighters choose at the same time: Strike (20 damage, 1 energy), Heavy (35 damage, 2 energy), Shield (blocks that round), or Charge (+2 energy, cap 4). You start at 100 health and 2 energy. After round 8, higher health wins. Equal health is a draw.

## Fairness and confidentiality

Combat is deterministic. There is no random number generator and no hidden coin flip. If an attack costs more energy than the fighter has, it becomes Charge. Shield blocks all incoming damage that round. Health cannot drop below 0. Energy cannot rise above 4. A fighter at 0 health stops taking further effects, but the remaining rounds still run so the round they fell is not revealed.

Only the outcome is decrypted in public, and the contract accepts it with a proof. The frontend cannot submit a winner of its own. Publishing the strategy would let a challenger pick the perfect counter every round, which removes the game. The owner can decrypt their own rules. A fighter can decrypt their own health and energy. An opponent does not receive decryption permission for the other Ghost’s strategy, during the match or after it.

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
