# Architecture

## Round feasibility (MOCK)

The benchmark in `test/spike/RoundSpike.ts` submits two independent encrypted three-rule strategies to `RoundSpike`. It snapshots the initialized match, executes each batch from the same state, counts executor events in the receipt, and asks the official Hardhat plugin for total HCU and maximum sequential HCU depth. Each round evaluates both complete strategies, resolves both actions and masks terminal state. Each transaction persists both final states and renews their ACL grants. Registration, input encryption, contract deployment and result verification are outside the measured transaction.

| Rounds per transaction | Executor operations | Total HCU | Maximum HCU depth | EVM gas |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 171 | 7,609,448 | 1,085,000 | 2,353,255 |
| 2 | 342 | 15,218,896 | 2,170,000 | 4,220,917 |
| 3 | Transaction reverted | Global HCU limit exceeded | — | — |

A single round emits 48 equality comparisons, 14 less-than, 6 greater-than, 2 inequality, 25 AND, 24 OR, 28 selects, 14 trivial encryptions, 2 additions, 4 minima and 4 subtractions. Total and sequential HCU must stay below 20,000,000 and 5,000,000 respectively in the pinned mock host contract. HCU measures coprocessor work. EVM gas measures execution on the host chain. [Pinned host metering contract](https://cdn.jsdelivr.net/npm/@fhevm/host-contracts@0.10.0/contracts/HCULimit.sol)

**Decision.** Advance one round per transaction. Each player move can use feedback from the preceding round. The same granularity works for autonomous matches and leaves headroom for input verification and match bookkeeping. Two-round autonomous batches can be reconsidered after Sepolia measurements. The subsequent [SEPOLIA run](DEPLOYMENT.md) confirmed all eight rounds in separate transactions.

## Contract and client boundaries

```mermaid
flowchart LR
    Owner[Ghost owner] -->|encrypted rules and input proof| Game[Afterimage]
    Player[Challenger] -->|encrypted action and input proof| Game
    Caller[Any caller] -->|advance autonomous match| Game
    Game -->|pinned version| Strategy[StrategyEngine]
    Strategy -->|encrypted action| Combat[CombatEngine]
    Combat -->|encrypted state| Game
    Game -->|contract and participant grants| ACL[Protocol ACL]
    Game -->|publish final outcome handle| KMS[Protocol public decryption]
    KMS -->|clear outcome and proof| Finalizer[Any finalizer]
    Finalizer -->|verify and record once| Game
```

## Game contract

`GhostRegistry.sol` owns the registry and immutable strategy versions. `Afterimage.sol` owns battles, round progression, result verification and public records. Both internal libraries are shared by the game and the measurement fixture. The split keeps ownership and encrypted input validation separate from combat, with a single deployed game contract and ABI.

The ten encrypted strategy inputs are three ordered triples of condition, threshold and action, followed by the default action. Battles pin the participating Ghost versions when created. The API expects a 1-based round number for each advance, so retries intended for an already resolved round revert. The public status progresses from active to awaiting a result request, awaiting a proof and finalized. Anyone can request or finalize a result once the status permits it.

At creation, the game derives a fresh encrypted zero from a protocol-generated handle for each fighter. It adds the known initial values to that zero. The values are always 100 health, 2 energy and the NONE action. The fresh handles isolate ACL grants and bind the derived outcome to the match. This use of encrypted randomness has no effect on combat decisions or values. Each masked round carries the previous fighter state into its selections. The two final health handles become operands in the outcome comparisons, preserving the battle association for proof verification.

### Game contract samples (MOCK)

These first-round samples include the game contract's state writes and ACL grants. Player vs Ghost includes verification and normalization of one encrypted player input. Gas is the receipt value for one sample.

| Mode | Executor events | Total HCU | Maximum HCU depth | EVM gas |
| --- | ---: | ---: | ---: | ---: |
| Player vs Ghost | 119 | 5,419,448 | 1,085,000 | 1,813,176 |
| Ghost vs Ghost | 171 | 7,609,448 | 1,085,000 | 2,372,724 |

The integration suite checks the event count for all eight rounds, including rounds after a knockout. [Battle tests](../test/Battles.ts)
