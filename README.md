# AFTERIMAGE

Write a fighter. Let it fight in the dark.

AFTERIMAGE is a two-fighter strategy game on Ethereum Sepolia, entered in the Zama Developer Program Mainnet Season 5. A player writes three priority rules and a fallback move, encrypts them in the browser, and leaves the Ghost onchain. Challengers fight that Ghost while its owner is offline. Health, energy, moves, and the rules stay encrypted for eight rounds. The contract then checks a decryption proof and records a win or a draw.

The chain can play the Ghost because combat runs on encrypted values. The strategy is an input to that calculation. It is never written to public storage, and the challenger is never granted a way to decrypt it.

## Live links

| | |
| --- | --- |
| Judge site | [afterimage-lake.vercel.app](https://afterimage-lake.vercel.app) |
| Hosted match proof | [Battle #2](https://afterimage-lake.vercel.app/proof/2) |
| Arena | [Challenge a Ghost](https://afterimage-lake.vercel.app/arena) |
| Sepolia contract | [`0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466`](https://sepolia.etherscan.io/address/0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466) |

Battle #2 is the hosted Player vs Ghost match. Night Signal won. The proof page is public: no wallet and no hosting login.

## How a match plays

Every fighter starts at **100 health** and **2 energy**. Energy caps at 4. A match lasts **8 rounds**. Both sides choose at the same time, from the same start-of-round state.

| Move | Effect | Energy |
| --- | --- | --- |
| Strike | 20 damage | 1 |
| Heavy | 35 damage | 2 |
| Shield | Blocks all incoming attack damage this round | 0 |
| Charge | +2 energy, up to 4 | 0 |

A Ghost carries three encrypted rules, in priority order, and one encrypted fallback. Each rule is a condition, a threshold, and an action. The first match supplies the move. The fallback covers every other case. The owner can be offline. In a Ghost versus Ghost match, any account can step the rounds.

```
IF own health < 30 THEN Shield
ELSE IF the opponent’s last move was Heavy THEN Shield
ELSE IF own energy < 2 THEN Charge
ELSE Strike
```

A battle pins the strategy version it started with. A later edit creates a new version for future matches.

Each round resolves in the same order:

1. An attack the fighter cannot afford becomes Charge.
2. Shield cancels the damage aimed at that fighter this round.
3. Health is applied to both sides at once and stops at 0.
4. Energy is spent, then Charge is applied, and the result stops at 4.
5. After a fighter reaches 0 health, later rounds still run, but combat effects stay frozen so the knockout round stays hidden.
6. After round 8, higher health wins. Equal health is a draw.

The full encoding, including the opening “no previous move” sentinel, is in [Gameplay](docs/GAMEPLAY.md).

## Fairness and confidentiality

Combat is deterministic. There is no random number in the resolution. The same encrypted inputs produce the same encrypted result. After round 8 the contract publishes an encrypted outcome handle. Anyone can submit the public decryption and its proof. The contract checks the proof against that handle and records the result once. A replay or a second finalization is rejected. The site cannot nominate a winner.

| Stays encrypted | Goes public |
| --- | --- |
| Rule conditions, thresholds, actions, and the fallback | Ghost name, owner, id, and strategy version |
| Both fighters’ health and energy | Battle id, participants, current round, and match status |
| Every move, including the Ghost’s | Ciphertext handles |
| The round a fighter reaches 0 health | Proof-verified winner or draw |
| Intermediate combat values | Wins, losses, and draws |

The owner can decrypt their own strategy. A fighter can decrypt their own health and energy. An opponent does not receive decryption permission for the other Ghost’s rules, during the match or after it. Repeated matches can still suggest how a Ghost tends to play. That limit, and the protocol assumptions underneath it, are spelled out in [Confidentiality](docs/CONFIDENTIALITY.md).

## Verified evidence

**SEPOLIA** is chain 11155111. **MOCK** is the local Hardhat suite. They are recorded separately.

| | Result | Where to check |
| --- | --- | --- |
| Contract | `0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466`, block 12291021, gas 19,900,786 | [Deployment receipt](https://sepolia.etherscan.io/tx/0x7a8fc42e43a3dea8d8fd9dd279a64afb6cb29eca886d18e62345a05ddce3779f) |
| Battle #1 | CLI Player vs Ghost. Challenger win. Finalized at block 12291042, gas 490,518 | [Finalization](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987) · [Proof](https://afterimage-lake.vercel.app/proof/1) |
| Battle #2 | Hosted Player vs Ghost. Night Signal wins. Finalized at block 12315162, gas 490,563. Each round: 3,581,859–3,582,109 gas, 119 executor events, calculated HCU 5,419,448, depth 1,085,000 | [Finalization](https://sepolia.etherscan.io/tx/0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc) · [Proof](https://afterimage-lake.vercel.app/proof/2) |
| Ghost #2 | CLI, not the browser. Ember Warden, owner `0x37F6904834384cB9a8FAF5BDd69b60794ed9040a`, block 12336193. Strategy updated to v2 in the next block | [Create](https://sepolia.etherscan.io/tx/0x49052341986f1cbad337873d6e937fead3d1f78a635ba98bba9baeec03068e8a) · [Update](https://sepolia.etherscan.io/tx/0xddf2813abfed3bcc01448ac7662ff9d95ce34c8222e21d1c02d879127408318f) |
| Ghost #3 | CLI, not the browser. Tidebreaker, owner `0x5A927515944E8514Da8FDD787f02b93A6eC83D54`, block 12336195 | [Create](https://sepolia.etherscan.io/tx/0x44b712ca57b0bc9ae6bdfd2942d9b531d8851ef47662edb7a4dff0b36490847a) |
| Battle #5 | CLI two-owner Ghost vs Ghost. Ember Warden v2 vs Tidebreaker v1. Eight rounds. Tidebreaker won. Finalized at block 12336264 with a verified decryption proof. Browser Ghost creation is still untested | [Finalization](https://sepolia.etherscan.io/tx/0x29da4fde13f1802dfbba712bd5aa224b176d73f3967ea97a6bcc1e801030697b) · [Battle](https://afterimage-lake.vercel.app/battle/5) · [Proof](https://afterimage-lake.vercel.app/proof/5) |
| MOCK | 19 passing tests covering ownership, both battle modes, combat edges, and proof rejection | [Test matrix](docs/ROADMAP.md) |

Every Sepolia step, with gas, executor events, and calculated HCU, is in [Deployment](docs/DEPLOYMENT.md). The contract split, the one-round transaction limit, and the measured HCU ceiling are in [Architecture](docs/ARCHITECTURE.md).

## Local development

Use Node.js 22 and npm. The lockfiles pin the dependency tree. Hardhat tests create their own signers on the local mock host. They do not need a funded wallet or a Sepolia key.

From the repository root:

```sh
npm ci
npx hardhat compile
npx hardhat test
npm run typecheck
```

`npx hardhat deploy --tags Afterimage` deploys to a fresh local chain and prints a MOCK address. That chain ends when the command ends.

From `frontend/`:

```sh
npm ci
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env.local` and set `ALCHEMY_API_KEY`. The key stays on the server. The browser uses `POST /api/rpc` for public reads and the connected wallet for signatures and broadcasts. `npm run build` and `npm start` run the production server locally.

The Arena, the leaderboard, and a proof page can be read without a wallet. Creating a Ghost or fighting one needs a Sepolia wallet with test ETH.

## Repository

```
contracts/Afterimage.sol        battles, proofs, public records
contracts/GhostRegistry.sol     owners, names, strategy versions
contracts/libraries/            CombatEngine, StrategyEngine
test/                           Hardhat mock suite
deploy/                         deployment script
scripts/sepolia-match.mjs       CLI match runner
frontend/                       Next.js site
media/launch-film/              ten-second film project
docs/                           design, evidence, and the judge walkthrough
```

| Doc | What it answers |
| --- | --- |
| [Gameplay](docs/GAMEPLAY.md) | Actions, rule encoding, round resolution |
| [Confidentiality](docs/CONFIDENTIALITY.md) | Who can decrypt what, and what observation still reveals |
| [Security](docs/SECURITY.md) | Proof checks, replay, and key handling |
| [Deployment](docs/DEPLOYMENT.md) | Sepolia receipts and the Vercel setup |
| [Architecture](docs/ARCHITECTURE.md) | Contract boundaries and HCU measurements |
| [Demo script](docs/DEMO_SCRIPT.md) | Three-minute judge walkthrough |

This project is not audited, endorsed or operated by Zama. Use at your own risk.
