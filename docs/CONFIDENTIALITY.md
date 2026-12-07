# Confidentiality

## Who may learn what

| Game data | Intended access |
| --- | --- |
| Ghost ID, owner, name and strategy version | Public. Choose a name suitable for publication. |
| Rule conditions, thresholds, actions and default | The Ghost owner can decrypt their strategy. The game contract can compute with it across transactions. |
| Moves, health and energy | Encrypted in combat. Each participant can receive authorised feedback about their own fighter. |
| Intermediate rule matches, damage, effective opponent actions and terminal mask | Available to the game for computation. Opponents receive no decryption grants for these intermediates. |
| Battle ID, participants, current round and match status | Public. Transaction senders, timing, fees, handles and protocol operation types are also visible. |
| Final outcome and aggregate records | Only the final outcome is released through public decryption. The verified outcome can update public win, loss and draw counts. |

The contract needs a persistent permission for each handle it uses in a later transaction. Private user decryption also requires the relevant user permission. Once public decryption is granted, anyone can request that value indefinitely. Reading a handle from calldata, an event or storage does not grant decryption rights. [Protocol ACL](https://docs.zama.org/protocol/solidity-guides/smart-contract/acl)

The contract evaluates every rule and keeps the same public round schedule after an early defeat. Those choices protect the matching rule and defeat round from direct disclosure through control flow. Repeated observations can still reveal strategy. A challenger who pays for HEAVY and repeatedly sees their own health change in a particular pattern can test a hypothesis about the Ghost’s response. Knowledge of one's own moves, private feedback and public outcomes makes inference possible even though an opponent cannot inspect the encrypted strategy directly.

## Protocol and client assumptions

The host chain records computation requests and permissions. Coprocessors check proofs for encrypted inputs, evaluate encrypted operations and synchronise ACL updates with the Gateway. The protocol documentation describes a majority-honest coprocessor assumption for result correctness. The application relies on the selected chain and protocol contracts enforcing the expected permissions. [Host contracts](https://docs.zama.org/protocol/protocol/overview/hostchain) · [Coprocessors](https://docs.zama.org/protocol/protocol/overview/coprocessor)

The key-management service shares the decryption key across multiple parties. Confidentiality depends on the FHE scheme, the threshold key protocol and protection of enough key shares. Authorised user decryption returns a result encrypted to that user. Final outcome availability also depends on protocol operators processing the public decryption request. [Key management](https://docs.zama.org/protocol/protocol/overview/kms) · [Public decryption](https://docs.zama.org/protocol/solidity-guides/smart-contract/oracle)

A Ghost owner necessarily sees their rules while composing them, and any authorised reader can share their own plaintext. The planned client must keep strategy plaintext in memory only and exclude it from localStorage, analytics, crash reports, server logs, public events and transaction arguments. A compromised device, wallet or browser can expose data at entry or after decryption.

**MOCK** runs model contract permissions using the official Hardhat test environment. The local test operator can inspect fixtures and simulated values. Use invented strategies for tests. **SEPOLIA** requires separate verification with real transactions and real protocol services. [Deployment status](DEPLOYMENT.md)
