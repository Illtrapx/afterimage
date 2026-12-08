# Roadmap

## Progress

- [x] Phase 1. Verify the official sources and pins, scaffold Hardhat, compile and exercise encrypted input and owner ACLs in MOCK.
- [x] Feasibility. Measure full two-Ghost rounds and confirm the enforced batch limit in MOCK.
- [x] Phase 2. Encrypted strategy selection and simultaneous combat, immutable Ghost versions, eight-round Player vs Ghost, private feedback and proof-verified results in MOCK.
- [x] Phase 3 Player vs Ghost client. The production build includes the landing page, wallet guard, Ghost Lab, Arena, battle screen and Proof Inspector. SEPOLIA browser checks exercised live reads, real SDK encryption with a simulated contract call, and signed private decryption.
- [x] Phase 4 contract components exercised early in MOCK. Autonomous Ghost vs Ghost progression and onchain win, loss and draw counters.
- [ ] Phase 4 client work. My Ghosts, Leaderboard and Ghost vs Ghost UI. Revisit autonomous batching after live measurements.
- [x] SEPOLIA deployment and complete eight-round CLI match. All transaction receipts and the outcome are recorded.
- [ ] Deploy the frontend to Vercel and prepare the submission.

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
