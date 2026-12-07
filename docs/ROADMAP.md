# Roadmap

## Progress

- [x] Phase 1. Verify the official sources and pins, scaffold Hardhat, compile and exercise encrypted input and owner ACLs in MOCK.
- [x] Feasibility. Measure full two-Ghost rounds and confirm the enforced batch limit in MOCK.
- [x] Phase 2. Encrypted strategy selection and simultaneous combat, immutable Ghost versions, eight-round Player vs Ghost, private feedback and proof-verified results in MOCK.
- [ ] Phase 3. Build the playable Next.js client, configure wallets, wire up the current SDK and test encryption and decryption in the browser.
- [x] Phase 4 contract components exercised early in MOCK. Autonomous Ghost vs Ghost progression and onchain win, loss and draw counters.
- [ ] Phase 4 client work. Leaderboard, Proof Inspector and browser end-to-end tests. Revisit autonomous batching after live measurements.
- [ ] Phase 5. Fund a release signer, set up Sepolia RPC and deployment configuration, deploy, and record transaction evidence. Deploy the client to Vercel and prepare the submission.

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

The MOCK matrix has coverage for every listed requirement. The frontend, live protocol behavior and Sepolia costs remain open.
