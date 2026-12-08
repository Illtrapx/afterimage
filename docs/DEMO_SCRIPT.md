# Three-minute judge demo

Use a real presenter and voice. Prepare two tabs, one on Battle #1 and the other on the Arena with a funded Sepolia challenger who does not own the opponent. Keep the owner offline. For a reliable recording, capture the live match first and edit out confirmation waits. Keep its battle ID and receipt hashes visible across cuts. The same walkthrough runs against a local production build until a public URL is confirmed.

| Time | On screen | Presenter cue |
| --- | --- | --- |
| 0:00–0:20 | Landing → Arena → Night Signal | “I can fight this Ghost while its owner is offline. Its owner chose three rules in priority order and a fallback. I can see its record and challenge it without seeing the rules.” |
| 0:20–0:50 | Battle #1 → Proof Inspector → Finalize result | Show eight rounds, the challenger win, the result handle and the successful finalization transaction. Explain that the contract checked a decryption proof against this battle’s outcome before updating the record. |
| 0:50–1:20 | Return to Arena, choose Challenge Ghost and confirm in the wallet | Show the newly issued battle ID and creation receipt. Explain that the match pins the Ghost’s current version. |
| 1:20–2:05 | Submit one encrypted move, then select Decrypt my state | Show the wallet confirmation, the round receipt and scoped decryption prompt. Use a deliberately disclosed demo fighter if showing its feedback. Explain how choosing HEAVY with insufficient energy becomes CHARGE. The opponent’s rules stay private. |
| 2:05–2:40 | Same live match, rounds 2–8 → Request result → Verify proof and finalize | Cut between confirmed rounds. Show the actual outcome, which can be a draw. Only announce the winner after the finalization receipt succeeds. If presenting live and a confirmation is pending, show its hash and return to the confirmed Battle #1 tab. |
| 2:40–3:00 | Open the new Proof Inspector and Leaderboard | Show the matching finalized record. Explain that repeated matches can teach an opponent about behaviour even though the strategy ciphertext stays private. |

**SEPOLIA reference.** Battle #1 was sent by the CLI runner and finalized with outcome 1. The recorded finalization hash is `0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987`. The fresh match needs its own receipts. [Battle #1 proof](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987) · [All confirmed steps](DEPLOYMENT.md)

**MOCK rehearsal.** From the repository root, run `npx hardhat test` to demonstrate owner-only access, fixed eight-round combat and rejection of replayed proofs. Use the Sepolia views for the submission footage.
