# AFTERIMAGE

*Intelligence is your weapon. Confidentiality is your armour.*

AFTERIMAGE is a two-fighter strategy game on the Zama Protocol. A Ghost owner chooses three ordered rules and a fallback move. A challenger can fight that Ghost while its owner is offline. Two Ghosts can also fight when any account advances their rounds. The rules, moves, health and energy stay encrypted during combat. After eight rounds the contract can reveal and verify the winner or draw.

## Project status

**MOCK** passed 19 tests covering encrypted combat, private decryption, both battle modes and proof-verified outcomes. [Test matrix and progress](docs/ROADMAP.md) · [Architecture and feasibility](docs/ARCHITECTURE.md)

**SEPOLIA** has a confirmed deployment and eight encrypted player moves. [Deployment and evidence](docs/DEPLOYMENT.md)

## Run locally

From the repository root, use Node.js 22 and npm. The lockfile pins the dependency tree. The first installation and compiler download require network access. Hardhat creates disposable local signers for the tests.

```sh
npm ci
npx hardhat compile
npx hardhat test
npm run typecheck
```

The default network is Hardhat chain `31337`. To deploy to a fresh local MOCK chain, run `npx hardhat deploy --tags Afterimage`. That chain lasts for the command. The test suites deploy their own fixtures.

## Game and protocol

- To design a Ghost, start with rule priority, the opening state and simultaneous combat. [Gameplay](docs/GAMEPLAY.md)
- To see what a challenger can learn from a match, consult the access table and the limits of behavioural privacy. [Confidentiality](docs/CONFIDENTIALITY.md)
- For result verification, replay protection and key handling, see the contract requirements. [Security](docs/SECURITY.md)
- For dependency versions, APIs and protocol addresses, use the source-linked record. [Verified facts](docs/VERIFIED_FACTS.md)

The static site preview contains the project footer. [Open the preview](frontend/index.html)

This project is not audited, endorsed or operated by Zama. Use at your own risk.
