# Three-minute judge demo

Use a real presenter and voice. Open the hosted site at [afterimage-lake.vercel.app](https://afterimage-lake.vercel.app). Keep two tabs ready: [Battle #2](https://afterimage-lake.vercel.app/battle/2) and the [Arena](https://afterimage-lake.vercel.app/arena), with a funded Sepolia challenger who does not own Night Signal. Leave the Ghost’s owner offline. For a reliable recording, capture the finished match first and edit out confirmation waits. Keep the battle id and the receipt hashes visible across cuts.

| Time | On screen | Presenter cue |
| --- | --- | --- |
| 0:00–0:20 | Landing → Arena → Night Signal | The landing kicker reads the live registry, including how many matches are finalized. “I can fight this Ghost while its owner is offline. I can see the name and the record. The hood is redacted because the rules stay sealed.” |
| 0:20–0:50 | Battle #2 | Eight round pips are filled in signal red. The verdict reads “Ghost wins,” larger than the round label, and Night Signal’s rule line is the same red. “The contract checked a decryption proof before it recorded this.” |
| 0:50–1:15 | Proof Inspector, Battle #2 | Show the result handle, the copy buttons on the contract address and the finalization hash, and block 12315162. The hash is `0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc`. |
| 1:15–1:45 | Arena → Challenge Ghost → wallet confirm | A new battle id and a creation receipt. The match pins Night Signal’s current version. The owner still does not have to be online. |
| 1:45–2:20 | Action tiles, then Decrypt my state | Four tiles: Strike, Heavy, Shield, Charge, each with its damage or energy cost. Submit one encrypted move. Show the wallet confirmation, the round pip advancing, and the scoped decryption prompt. Heavy without enough energy resolves as Charge. The Ghost’s rules stay private. |
| 2:20–2:45 | Rounds 2–8 → Request result → Verify proof and finalize | Cut between confirmed rounds. Announce the winner only after the finalization receipt succeeds. The verdict and the winner’s rule line update together. If a confirmation is still pending, show its hash and return to the finished Battle #2 tab. |
| 2:45–3:00 | New proof page, then Leaderboard | The copyable hashes match the new receipts. The leaderboard counts finalized matches only. “Several matches can suggest what a Ghost tends to do. The ciphertext stays sealed.” |

**SEPOLIA reference.** Hosted Battle #2 is the judge match. Night Signal won. Finalization is block 12315162, transaction `0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc`. [Battle](https://afterimage-lake.vercel.app/battle/2) · [Proof](https://afterimage-lake.vercel.app/proof/2) · [Finalization receipt](https://sepolia.etherscan.io/tx/0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc)

**Fallback.** CLI Battle #1 is a second finalized match, a challenger win, finalization `0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987`. Use it if Battle #2 will not load. [Battle #1 proof](https://afterimage-lake.vercel.app/proof/1) · [All confirmed steps](DEPLOYMENT.md)

**MOCK rehearsal.** From the repository root, run `npx hardhat test` to show owner-only access, the fixed eight-round schedule, and rejection of a replayed proof. Use the hosted Sepolia pages for the submission footage.
