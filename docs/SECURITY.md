# Security

AFTERIMAGE’s contract requirements apply to the registry, battle schedule and result. The test matrix records which requirements have executable MOCK coverage. [Coverage and gaps](ROADMAP.md)

| Boundary | Required invariant |
| --- | --- |
| Ghost ownership | Only the owner can publish a new version and decrypt that Ghost’s strategy. Battles keep their original version even when a newer one exists. |
| External encrypted input | Verify each input using the protocol’s input verification for the caller and game contract. Normalise out-of-range encrypted game values with a fixed calculation. |
| Battle advancement | Check public phase, round and participant eligibility before accepting a move. A retry or concurrent submission must resolve a given round at most once. |
| Encrypted execution | Rule type, rule priority, action, affordability and mortality all select encrypted values within a fixed operation structure. Both fighters use the same pre-round state. |
| Health and energy | Health floors at 0, energy stays within 0–4 and both fighters’ states freeze after the first terminal round. |
| Permission grants | Persist contract permission for saved ciphertexts. Grant personal decryption only for the appropriate owner’s strategy or participant’s feedback. The game design provides no administrator override. |
| Finalisation | After eight rounds, derive the outcome from encrypted health and mark that outcome alone for public decryption. Verify the signed plaintext against this battle’s stored handle, check the expected pending phase and apply the outcome once. |

A client can retrieve an outcome and proof and send them to the contract. The contract must supply the expected handle to verification and use the verified outcome for its records. A winner supplied independently by a wallet or server cannot establish a result. [Public decryption and proof verification](https://docs.zama.org/protocol/solidity-guides/smart-contract/oracle)

For testing, use the official mock runtime with disposable accounts and invented data. Keep Sepolia signing credentials and credential-bearing RPC URLs outside Git and chat. For frontend and protocol trust assumptions, see [Confidentiality](CONFIDENTIALITY.md).

## Release limitations

The unattended Ghost can continue only when someone submits the next transaction. A human challenger can stop submitting moves and leave a match open. The MVP has no timeout or automated executor. Public records count finalized matches and use address ownership as the identity boundary. A player who controls multiple accounts can arrange matches between them, so the records provide no Sybil resistance.
