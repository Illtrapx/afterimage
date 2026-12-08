# AGENTS.md: AFTERIMAGE

## Project
AFTERIMAGE is a confidential autonomous combat game on the Zama Protocol (FHEVM). Players create "Ghosts" with encrypted, programmable decision trees. Challengers fight a Ghost while its owner is offline. The strategy is never revealed. Only the verified winner is public.

Tagline: "Intelligence is your weapon. Confidentiality is your armour."

Competition: Zama Developer Program Mainnet Season 5. Deadline: December 14, 2026, 23:59 AOE.

## Hard rules
- Never invent SDK methods, FHE operations, contract addresses or package versions. Verify against official docs or installed packages, and record findings in `docs/VERIFIED_FACTS.md` with source URLs.
- Use the current `@zama-fhe/sdk` and `@zama-fhe/react-sdk`. Do NOT use the deprecated Relayer SDK.
- No mock encryption or plaintext execution in production code. The mock FHEVM is allowed only inside the Hardhat test environment.
- Never branch (`if`, `require`, ternary, loops with encrypted bounds) on encrypted values. Use `FHE.select` and a fixed computation structure.
- Do not claim testnet functionality without a real Sepolia transaction hash. Label every result MOCK or SEPOLIA in docs, tests and reports.
- Do not fabricate deployment addresses, test results or working features.
- No secrets in git. Use `.env.example` and Hardhat vars. Never ask for private keys or seed phrases.
- Do not include "Zama" in the project name.
- No token economy, NFT marketplace, machine learning or unrelated features before the core game works. The MVP is free-to-play, so ERC-7984 is not needed.
- Use a backend only if clearly needed. The authoritative game engine is onchain.
- If a credential, funded wallet or network access is required and missing, explain exactly what to provide and continue with other work.

## Required disclaimer
Include verbatim in README.md and the website footer:

> This project is not audited, endorsed or operated by Zama. Use at your own risk.

## Official resources
- https://docs.zama.org/protocol
- https://docs.zama.org/protocol/solidity-guides/getting-started/quick-start-tutorial
- https://docs.zama.org/protocol/sdk
- https://github.com/zama-ai/sdk
- https://github.com/zama-ai/fhevm-hardhat-template
- https://docs.zama.org/protocol/solidity-guides/smart-contract/operations/random
- https://docs.zama.org/protocol/solidity-guides/smart-contract/acl
- https://docs.zama.org/protocol/solidity-guides/smart-contract/oracle
- https://docs.zama.org/protocol/examples/
- https://docs.zama.org/protocol/protocol-apps/addresses/testnet/sepolia

## Stack
- Contracts: Solidity, Zama FHEVM, official FHEVM Hardhat template, Hardhat, TypeScript tests.
- Frontend: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Wagmi, Viem, RainbowKit, `@zama-fhe/sdk`, `@zama-fhe/react-sdk`, TanStack Query.
- Deployment: Ethereum Sepolia (chain ID 11155111), Vercel.
- Use compatible, stable, pinned versions. Commit lockfiles.

## Repository structure
```
afterimage/
  contracts/
    Afterimage.sol
    libraries/{CombatEngine.sol, StrategyEngine.sol}
    interfaces/IAfterimage.sol
  frontend/
  test/
  deploy/
  scripts/
  docs/
  README.md
  AGENTS.md
  .gitignore
```
Adapt the contract layout if the template or FHE execution limits require it, and document why in `docs/ARCHITECTURE.md`.

## Game rules (authoritative)
Each Ghost starts a battle with 100 health and 2 energy. Max energy is 4. Max battle length is 8 rounds.

| Action | Effect | Energy cost |
|---|---|---|
| STRIKE | 20 damage | 1 |
| HEAVY | 35 damage | 2 |
| SHIELD | blocks all incoming attack damage this round | 0 |
| CHARGE | +2 energy (cap 4) | 0 |

Resolution (both actions are simultaneous):
1. Energy fallback: an attack with insufficient energy becomes CHARGE (deterministic, documented).
2. Compute damage from the post-fallback actions. SHIELD fully negates the opponent's damage this round.
3. Apply damage with saturating subtraction. Health never underflows.
4. Apply energy changes (cost, then gain), capped at 4. Energy never overflows.
5. Once a fighter reaches 0 health, freeze further combat effects. Keep the fixed 8-round schedule with encrypted terminal-state masking so the death round is not revealed.
6. After round 8, higher health wins. Equal health is a draw.

Combat is deterministic for the MVP. Add Zama onchain encrypted randomness only if it provides clear gameplay value.

In round 1, "opponent's previous action" is NONE, a sentinel that matches no real action. See `docs/GAMEPLAY.md` for the action encoding.

## Ghost strategy
A Ghost has three ordered rules plus one default action. Each rule has an encrypted condition type, encrypted threshold and encrypted action.

Conditions:
- Own health below threshold
- Own energy below threshold
- Opponent's previous action equals a selected action
- Own health above threshold
- Always true

Requirements:
- The first matching rule wins (priority order).
- All rules are evaluated every time with the same operation structure, so no execution path reveals a rule type.
- Normalise out-of-range condition IDs, action IDs and thresholds without revealing which inputs were invalid.
- Strategies are versioned. A battle pins a strategy version immutably, so an owner cannot change the intelligence mid-match.
- The intelligence is a programmable decision system, not an LLM or neural network.

Example:
```
IF own health < 30 THEN SHIELD
ELSE IF opponent previous action == HEAVY THEN SHIELD
ELSE IF own energy < 2 THEN CHARGE
ELSE STRIKE
```

## Confidentiality
Encrypted onchain: condition types, thresholds, actions, default action, battle health and energy, player moves, Ghost moves, intermediate calculations.

Public: Ghost ID, owner, name, strategy version, battle ID, participants, current round, match status, verified winner, wins/losses/draws.

Rules:
- The contract keeps persistent ACL access to every ciphertext it needs for future computation.
- The Ghost owner can decrypt their own strategy.
- Players can decrypt only their own authorised battle information.
- An opponent must never receive decryption permission for another Ghost's strategy.
- Never publicly decrypt a strategy, including after a battle ends.
- Do not store strategies in localStorage, analytics, server logs, plaintext events or plaintext transaction arguments.
- No admin access to private strategies or battle outcomes.
- `docs/CONFIDENTIALITY.md` must state the Zama Protocol's confidentiality assumptions and explain that repeated observation of a Ghost's behaviour can allow opponents to infer its strategy, even though ciphertexts cannot be inspected directly.

## Result verification
- Derive an encrypted winner identifier onchain.
- Make only that outcome publicly decryptable.
- Verify the decryption proof onchain using the current official API.
- Never trust a plaintext winner supplied by the frontend.
- Finalise exactly once. Reject stale or replayed results and invalid proofs.

## Contract API
Suggested names, not mandatory signatures: `createGhost`, `updateGhostStrategy`, `getGhost`, `getOwnStrategyHandles`, `createBattle`, `submitMove`, `advanceGhostBattle`, `requestBattleResult`, `finalizeBattle`, `getBattle`, `getOwnBattleState`, `getLeaderboardStats`.

Must prevent:
- Unauthorised strategy modification or decryption
- Invalid battle progression
- Duplicate round execution
- Repeated finalisation
- Invalid decryption proofs
- Strategy changes during ongoing battles
- Health and energy underflow or overflow
- Replay of stale battle results

Use official Zama encrypted input verification.

## Game modes
1. **Player vs Ghost (build first).** The player submits one encrypted action per round. The contract evaluates the Ghost's confidential intelligence, resolves combat and updates encrypted state. The player gets private feedback. The winner is publicly verified after the final round.
2. **Ghost vs Ghost.** Two deployed Ghosts fight using their encrypted strategies. Anyone can advance rounds, so owners need not be online. Optimise batching only after measuring FHEVM operation limits and Sepolia performance.

## Test matrix
Cover each of these, using the official FHEVM Hardhat testing environment:
- Ghost creation with encrypted strategy
- Strategy ownership
- Authorised strategy decryption
- Rejection of unauthorised decryption
- Rule evaluation and priority
- Every combat action
- Insufficient energy fallback
- Health and energy boundaries
- Simultaneous resolution
- Winner calculation
- Draws
- Early defeat and terminal-state masking
- Ghost vs Ghost execution
- Strategy version immutability
- Invalid inputs
- Battle progression permissions
- Repeated finalisation
- Decryption proof verification

Clearly separate mock-environment results from real Sepolia results.

## Frontend design (Phase 3+)
Premium futuristic strategy game, not a generic blockchain dashboard. Dark cyberpunk, minimal, cinematic, holographic combat UI, restrained neon, smooth animation, strong hierarchy, responsive desktop and mobile.

Colours:
- Background `#0B0814`
- Primary violet `#8B5CF6`
- Cyan accent `#5EEAD4`
- Foreground `#EDE9FE`

Avoid excessive gradients, generic card grids, heavy glassmorphism, oversized headings and decorative blockchain jargon.

Pages:
- **Landing:** branding, cinematic hero, short explanation, connect wallet, Enter Arena, Create Ghost, why encrypted intelligence matters.
- **Ghost Lab:** visual IF/THEN builder with dropdowns, strategy preview, Encrypt & Deploy button, encryption and transaction progress, actionable errors.
- **Ghost Arena:** browse registered Ghosts (name, owner, record, win rate, encrypted-intelligence status) and challenge them.
- **Battle:** two animated fighters, own health and energy, opponent's encrypted health status, round, actions, private feedback, progress states, history, verified result.
- **My Ghosts:** owned Ghosts, authorised strategy decryption, edit and version update, battle history.
- **Leaderboard:** verified onchain stats.
- **Proof Inspector:** ciphertext handles, contract address, transaction hashes, Sepolia explorer links, verified results, and what remains confidential.

Never fake blockchain outcomes or use frontend randomness in real game mode.

## Wallet and network handling
Support MetaMask and other compatible wallets on Sepolia (11155111). Handle: disconnected wallet, wrong network and switching, insufficient testnet funds, rejected signatures, pending transactions, FHE computation delays, decryption failures, account changes mid-session, recovery after refresh.

## Phases
1. **Foundation:** inspect environment, verify official docs, scaffold from the official template, create docs, compile a minimal FHE contract, test encrypted input plus authorised decryption.
2. **Core engine:** strategy engine, combat resolution, Ghost registry, versioning, Player vs Ghost, result verification, comprehensive tests.
3. **Frontend:** design system, wallet integration, Ghost Lab, Arena, Battle, real encryption and decryption, real contract calls.
4. **Autonomous battles:** Ghost vs Ghost, onchain stats, leaderboard, Proof Inspector, full flow tests.
5. **Deployment:** deploy to Sepolia once credentials and funds exist, verify real transactions, end-to-end testnet testing, Vercel, final docs and submission materials.

## Required documentation
`README.md`, `AGENTS.md`, and in `docs/`: `ARCHITECTURE.md` (with Mermaid diagram), `GAMEPLAY.md`, `CONFIDENTIALITY.md`, `SECURITY.md`, `DEPLOYMENT.md`, `ROADMAP.md` (progress checklist), `DEMO_SCRIPT.md`, `SUBMISSION_CHECKLIST.md`, `VERIFIED_FACTS.md`.

Document setup commands, dependency versions, deployment steps, design decisions, limitations and security assumptions. Keep docs current as implementation progresses.

## Working style
- Inspect existing files and the environment before coding.
- Work in small, testable phases with small commits.
- Run compile and tests after each significant change.
- Fix root causes rather than bypassing errors.
- Stop and report instead of guessing when docs conflict, a required API is missing, FHE per-transaction limits make the design infeasible, or a secret or funded wallet is needed.
- Optimise for the judging criteria: gameplay, confidentiality, fairness, functionality, code quality, demo quality.

## Commands
Fill in once verified (do not guess):
- Install: `npm ci`
- Compile: `npx hardhat compile`
- Test: `npx hardhat test` (MOCK)
- Typecheck: `npm run typecheck`
- Deploy (MOCK): `npx hardhat deploy --tags Afterimage`
- Deploy (SEPOLIA): `npx hardhat deploy --network sepolia --tags Afterimage`
- Frontend (from `frontend/`): `npm ci`, `npm run dev`, `npm run build`, `npm start`.
