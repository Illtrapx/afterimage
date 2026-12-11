# Roadmap

## Progress

- [x] Phase 1. Verify the official sources and pins, scaffold Hardhat, compile and exercise encrypted input and owner ACLs in MOCK.
- [x] Feasibility. Measure full two-Ghost rounds and confirm the enforced batch limit in MOCK.
- [x] Phase 2. Encrypted strategy selection and simultaneous combat, immutable Ghost versions, eight-round Player vs Ghost, private feedback and proof-verified results in MOCK.
- [x] Phase 3 Player vs Ghost client. The production build includes the landing page, wallet guard, Ghost Lab, Arena, battle screen and Proof Inspector. SEPOLIA browser checks exercised live reads, real SDK encryption with a simulated contract call, and signed private decryption.
- [x] Phase 4 contract components exercised early in MOCK. Autonomous Ghost vs Ghost progression and onchain win, loss and draw counters.
- [x] Build the My Ghosts editor, onchain Leaderboard, and Ghost vs Ghost creation and round controls.
- [ ] Collect browser-broadcast receipts for a strategy update and a two-owner autonomous match. Revisit batching after live autonomous measurements.
- [x] SEPOLIA deployment and complete eight-round CLI match. All transaction receipts and the outcome are recorded.
- [x] Publish the Vercel production URL and confirm a full Player vs Ghost match from the hosted frontend. [Battle #2 receipts](DEPLOYMENT.md#sepolia-hosted-match--battle-2)
- [ ] Prepare submission media and complete the submission.

## Page audit

The initial audit found My Ghosts, Leaderboard and Ghost vs Ghost missing. All eight views now build. “UI only” below also covers transaction paths with a working implementation and a simulation but no confirmed browser broadcast. The page audit below records the initial local production checks. Hosted verification now covers Arena challenge creation, eight encrypted moves, private feedback and proof-verified finalization for Battle #2. [Hosted proof](https://afterimage-lake.vercel.app/proof/2)

| Page | Current status | Evidence and limits |
| --- | --- | --- |
| Landing `/` | UI only | Static introduction, wallet entry and navigation. Chrome mobile check at 390 px. |
| Ghost Lab `/lab` | UI only for submission | Real browser encryption and a successful Sepolia call simulation. Ghost #1 was registered through the CLI. [Creation receipt](https://sepolia.etherscan.io/tx/0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b) |
| Arena `/arena` | Working against Sepolia for reads | Chrome displayed Night Signal and recovered the recorded challenge after refresh. Browser creation still needs a broadcast. [Battle creation](https://sepolia.etherscan.io/tx/0x4e809f8a01e3b42a99d638832a070d50afd9eccf97894a2876c7710b267e6b7b) |
| Battle `/battle/1` | Working against Sepolia for reads and private feedback | The challenger authorized decryption of its state. History covers eight real rounds. Move, request and finalize receipts are from the CLI. [Finalization](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987) |
| My Ghosts `/my-ghosts` | Working against Sepolia for owner decryption; UI only for publishing | The registered owner decrypted Ghost #1 into the editor. Its re-encrypted version update passed a live call simulation. No update was broadcast. [Ghost registration](https://sepolia.etherscan.io/tx/0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b) |
| Leaderboard `/leaderboard` | Working against Sepolia | The UI read 0 wins, 1 loss and 0 draws for Night Signal after Battle #1. [Record-changing receipt](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987) |
| Proof Inspector `/proof/1` | Working against Sepolia | Chrome displayed the onchain result, move handles and transaction history. [Finalization](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987) |
| Ghost vs Ghost `/ghost-battles` | UI only for creation and advancement | Built owner pairing, public battle list, permissionless advance, result request and finalization. The live registry had one owner during verification, so the browser showed the empty state. Autonomous combat has MOCK coverage. |

## Test matrix

All checks below run in the official Hardhat environment. **MOCK** passed 19 tests with zero skipped. **SEPOLIA** has a confirmed deployment and live transaction receipts. [Deployment status](DEPLOYMENT.md)

| Requirement | MOCK coverage |
| --- | --- |
| Ghost creation with encrypted strategy | `Battles.ts` registers and decrypts stored rule fields and default. |
| Strategy ownership | `Battles.ts` rejects another signer's strategy update. |
| Authorised strategy decryption | `Battles.ts` decrypts the strategy as its owner. `Foundation.ts` independently exercises encrypted storage ACLs. |
| Rejection of unauthorised decryption | `Battles.ts` tests outsider and public strategy denial, and participant isolation at initialization and after a round. `Foundation.ts` tests a second signer against the same handle. |
| Rule evaluation and priority | `Engine.ts` covers all five conditions, strict comparisons, the first matching rule, the default and the opening sentinel. |
| Every combat action | `Engine.ts` verifies STRIKE, HEAVY, SHIELD and CHARGE. |
| Insufficient energy fallback | `Engine.ts` verifies both attack fallbacks and the resulting CHARGE as the previous action. |
| Health and energy boundaries | `Engine.ts` verifies health saturation, zero energy and capped charging. |
| Simultaneous resolution | `Engine.ts` verifies competing attacks and mutual defeat. |
| Winner calculation | `Battles.ts` verifies both sides can win and only the result handle is made public. |
| Draws | `Battles.ts` completes a double knockout, verifies the draw and increments both records. |
| Early defeat and terminal-state masking | `Engine.ts` compares all frozen fields. `Battles.ts` checks eight public rounds, fixed operation counts and post-knockout state. |
| Ghost vs Ghost execution | `Battles.ts` completes autonomous matches via an independent caller. |
| Strategy version immutability | `Battles.ts` updates a Ghost and verifies the pinned former version in the existing battle and the new version in a later match. |
| Invalid inputs | `Battles.ts` rejects empty proofs, wrong senders, wrong contracts and wrong types. `Engine.ts` checks normalization of encrypted IDs and thresholds. |
| Battle progression permissions | `Battles.ts` covers outsiders, wrong modes, early result requests, stale rounds and attempts after round eight. |
| Repeated finalisation | `Battles.ts` checks a second finalisation reverts and leaves stats intact. |
| Decryption proof verification | `Battles.ts` accepts authentic proofs and rejects a modified value, absent proof and a proof from an identical prior match. |

The MOCK matrix has coverage for every listed requirement. SEPOLIA gas, executor events and calculated HCU for the live demo are recorded in [Deployment](DEPLOYMENT.md).
