# Architecture

## Round feasibility (MOCK)

The benchmark in `test/spike/RoundSpike.ts` submits two independent encrypted three-rule strategies to `RoundSpike`. It snapshots the initialized match, executes each batch from the same state, counts executor events in the receipt, and asks the official Hardhat plugin for total HCU and maximum sequential HCU depth. Each round evaluates both complete strategies, resolves both actions and masks terminal state. Each transaction persists both final states and renews their ACL grants. Registration, input encryption, contract deployment and result verification are outside the measured transaction.

| Rounds per transaction | Executor operations | Total HCU | Maximum HCU depth | EVM gas |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 171 | 7,609,448 | 1,085,000 | 2,353,255 |
| 2 | 342 | 15,218,896 | 2,170,000 | 4,220,917 |
| 3 | Transaction reverted | Global HCU limit exceeded | — | — |

A single round emits 48 equality comparisons, 14 less-than, 6 greater-than, 2 inequality, 25 AND, 24 OR, 28 selects, 14 trivial encryptions, 2 additions, 4 minima and 4 subtractions. Total and sequential HCU must stay below 20,000,000 and 5,000,000 respectively in the pinned mock host contract. HCU measures coprocessor work. EVM gas measures execution on the host chain. [Pinned host metering contract](https://cdn.jsdelivr.net/npm/@fhevm/host-contracts@0.10.0/contracts/HCULimit.sol)

**Decision.** Advance one round per transaction. Each player move can use feedback from the preceding round. The same granularity works for autonomous matches and leaves headroom for input verification and match bookkeeping. Two-round autonomous batches can be reconsidered after Sepolia measurements. **SEPOLIA** has no deployment, gas measurement or latency sample in this run.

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
