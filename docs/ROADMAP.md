# Roadmap

## Progress

- [x] Phase 1. Verify the official sources and pins, scaffold Hardhat, compile and exercise encrypted input and owner ACLs in MOCK.
- [x] Feasibility. Measure full two-Ghost rounds and confirm the enforced batch limit in MOCK.
- [x] Phase 2. Encrypted strategy selection and simultaneous combat, immutable Ghost versions, eight-round Player vs Ghost, private feedback and proof-verified results in MOCK.
- [x] Phase 3 Player vs Ghost client. The production build includes the landing page, wallet guard, Ghost Lab, Arena, battle screen and Proof Inspector. SEPOLIA browser checks exercised live reads, real SDK encryption with a simulated contract call, and signed private decryption.
- [x] Phase 4 contract components exercised early in MOCK. Autonomous Ghost vs Ghost progression and onchain win, loss and draw counters.
- [x] Build the My Ghosts editor, onchain Leaderboard, and Ghost vs Ghost creation and round controls.
- [x] Two-owner CLI match. Ghost #2 Ember Warden (created, then updated to strategy v2) and Ghost #3 Tidebreaker were registered from CLI scripts, not the browser. Battle #5 is their eight-round Ghost vs Ghost. Tidebreaker won. Finalized with a verified decryption proof at block 12336264. [Receipts](DEPLOYMENT.md#sepolia-two-owner-ghosts-and-battle-5)
- [ ] Browser Ghost creation, a browser strategy publish, and browser Ghost vs Ghost controls are still untested on Sepolia.
- [ ] Revisit batching after live autonomous HCU measurements. Battle #5 confirms the match can finish. Its receipts do not include a metered HCU total.
- [x] SEPOLIA deployment and complete eight-round CLI match. All transaction receipts and the outcome are recorded.
- [x] Publish the Vercel production URL and confirm a full Player vs Ghost match from the hosted frontend. [Battle #2 receipts](DEPLOYMENT.md#sepolia-hosted-match--battle-2)
- [x] Evidence Room frontend redesign, live in production from commit `d656a869b97a45023ebc07c6a7d3bb7204eb93c5`. Warm ink palette, distinct fighter drawings, and proof-first battle and proof pages.
- [ ] Prepare submission media and complete the submission.

## Page audit

The initial audit found My Ghosts, Leaderboard and Ghost vs Ghost missing. All eight views now build. “UI only” below also covers transaction paths with a working implementation and a simulation but no confirmed browser broadcast. The Evidence Room redesign is the live production frontend at commit `d656a869b97a45023ebc07c6a7d3bb7204eb93c5`. Hosted verification covers Arena challenge creation, eight encrypted moves, private feedback and proof-verified finalization for Battle #2. Night Signal’s public record after that match is 1 win and 1 loss. [Hosted proof](https://afterimage-lake.vercel.app/proof/2)

| Page | Current status | Evidence and limits |
| --- | --- | --- |
| Landing `/` | Live registry kicker; static introduction | The kicker reads the Sepolia Ghost count, battle count, and how many matches are finalized. Chrome mobile check at 390 px. |
| Ghost Lab `/lab` | UI only for a live browser deploy; static example always visible | Real browser encryption and a successful Sepolia call simulation. A labelled simulated preview shows three sample rules, a fallback, and one resolution without a wallet. Ghost #1, Ember Warden, and Tidebreaker were registered through CLI scripts. Browser Ghost creation on Sepolia is still untested. [Ghost #1](https://sepolia.etherscan.io/tx/0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b) · [Ember Warden](https://sepolia.etherscan.io/tx/0x49052341986f1cbad337873d6e937fead3d1f78a635ba98bba9baeec03068e8a) · [Tidebreaker](https://sepolia.etherscan.io/tx/0x44b712ca57b0bc9ae6bdfd2942d9b531d8851ef47662edb7a4dff0b36490847a) |
| Arena `/arena` | Working against Sepolia | Night Signal is listed. Hosted Battle #2 was created from this page. [Battle #2 creation](https://sepolia.etherscan.io/tx/0x9dabe0bd3a112dcb15acd4eb321abb3cf3e717bb9cf07dfa7af76872dfd1c059) |
| Battle `/battle/2` | Working against Sepolia | Hosted Player vs Ghost. Eight encrypted moves, private feedback after round 1, and a Night Signal win. [Finalization](https://sepolia.etherscan.io/tx/0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc). CLI Battle #1 remains at `/battle/1`. |
| My Ghosts `/my-ghosts` | Working against Sepolia for owner decryption; UI only for a browser publish | The registered owner decrypted Ghost #1 into the editor. Its re-encrypted version update passed a live call simulation and was not broadcast. Ghost #2’s strategy update to v2 was sent from a CLI script by owner `0x37F6904834384cB9a8FAF5BDd69b60794ed9040a`, not from this page. [Ghost #2 update](https://sepolia.etherscan.io/tx/0xddf2813abfed3bcc01448ac7662ff9d95ce34c8222e21d1c02d879127408318f) |
| Leaderboard `/leaderboard` | Working against Sepolia | Night Signal reads 1W 1L after Battle #1 (challenger win) and Battle #2 (Ghost win). Battle #5 adds a win for Tidebreaker and a loss for Ember Warden. [Battle #5 finalization](https://sepolia.etherscan.io/tx/0x29da4fde13f1802dfbba712bd5aa224b176d73f3967ea97a6bcc1e801030697b) |
| Proof Inspector `/proof/2` | Working against Sepolia | Hosted Battle #2: result handle, copyable receipts, and a verified Ghost win. [Finalization](https://sepolia.etherscan.io/tx/0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc). CLI Battle #1 remains at `/proof/1`. |
| Ghost vs Ghost `/ghost-battles` | Reads Battle #5; browser creation and advance still untested | The page lists autonomous matches from Sepolia, including Battle #5 (Ember Warden v2 vs Tidebreaker v1, Tidebreaker won). That match was created, stepped, and finalized from CLI scripts with two owner wallets, not from this page. [Creation](https://sepolia.etherscan.io/tx/0xc46a1e200b96bbd44168f273a5039a675e7edd68544c61d87acf6b324890418a) · [Finalization](https://sepolia.etherscan.io/tx/0x29da4fde13f1802dfbba712bd5aa224b176d73f3967ea97a6bcc1e801030697b) |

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
