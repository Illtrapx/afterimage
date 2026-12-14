# Submission checklist

Use the current coverage and deployment records when preparing the competition submission. Applications close December 14, 2026 at 23:59 AoE. [Official Season 5 requirements](https://www.zama.org/post/zama-developer-program-mainnet-season-5-confidential-gaming)

The live judge site is the Evidence Room UI, commit `d656a869b97a45023ebc07c6a7d3bb7204eb93c5`, at [afterimage-lake.vercel.app](https://afterimage-lake.vercel.app). Hosted Battle #2 is the match to open. The pitch video, the X post, and the final submission form are still open.

- [ ] Identify the exact source commit and reproduce the build and test suite from its lockfile.
- [x] Report passing MOCK tests, measured FHE costs and any gaps. [Roadmap](ROADMAP.md) · [Architecture](ARCHITECTURE.md)
- [x] Record the SEPOLIA deployment and match transaction hashes and check them against their receipts. [Deployment](DEPLOYMENT.md)
- [x] Record the CLI two-owner Ghosts and Battle #5. Ember Warden, its strategy update to v2, Tidebreaker, and the eight-round Ghost vs Ghost were sent from CLI scripts with two owner wallets, not from the browser. Tidebreaker won. [Battle #5](DEPLOYMENT.md#sepolia-two-owner-ghosts-and-battle-5)
- [ ] Browser Ghost creation on Sepolia is still untested. A browser strategy publish and browser Ghost vs Ghost controls are untested too.
- [x] Verify a production build after each missing UI feature and scan public assets for configured credentials. [Hosting settings](DEPLOYMENT.md)
- [x] Audit all eight pages and distinguish live reads, simulated writes and confirmed transactions. [Page audit](ROADMAP.md)
- [x] Publish the Vercel production URL and check that judges can open Battle #2 and its proof without a wallet or a hosting login. [Battle #2 proof](https://afterimage-lake.vercel.app/proof/2)
- [x] Play a fresh Player vs Ghost match from the hosted UI and record its creation, eight moves, request and finalization receipts. [Battle #2 proof](https://afterimage-lake.vercel.app/proof/2)
- [ ] Demonstrate a private strategy, an offline owner, an eight-round battle and proof-verified finalisation, with the correct environment label. [Demo script](DEMO_SCRIPT.md)
- [x] Link the delivered site and confirm its footer and README carry the required disclaimer. [Judge site](https://afterimage-lake.vercel.app)
- [ ] Record a three-minute pitch with a real person presenting and speaking.
- [ ] Publish an X post introducing AFTERIMAGE.
- [ ] Verify that submission media reveal only intended public data or deliberately disclosed demo fixtures.
- [ ] Review the competition submission fields and deadline against the organiser’s current instructions before submitting.
