# Deployment

**SEPOLIA** has no recorded AFTERIMAGE deployment address, transaction receipt or explorer-verified battle. Protocol infrastructure addresses belong to the network and do not identify a deployment of this game. [Protocol address verification](VERIFIED_FACTS.md)

## Local deployment (MOCK)

Run `npx hardhat deploy --tags Afterimage` from the root. The script deploys to an ephemeral Hardhat chain and labels the printed address MOCK.

## Sepolia release procedure

1. Record the release commit and reproduce the MOCK compile, test and operation-limit checks. Use the build instructions and coverage checklist. [Project setup](../README.md) · [Roadmap](ROADMAP.md)
2. The release operator needs a Sepolia RPC connection and a locally controlled signer funded with Sepolia ETH. Configure them locally using the release’s verified Hardhat configuration. Keep signer credentials, seed phrases and private RPC tokens outside this repository and chat.
3. Confirm that the RPC reports chain ID `11155111`. Check the pinned FHEVM configuration against the official Sepolia host addresses before broadcasting. [Sepolia host infrastructure](https://docs.zama.org/protocol/solidity-guides/smart-contract/configure/contract_addresses)
4. Deploy the tested game artifact and record the successful receipt, contract address, transaction hash, block number, commit and compiler version. Verify the deployed bytecode against the build.
5. Use two separate accounts to exercise strategy creation, authorised private decryption, all eight battle rounds and proof-verified finalisation. Record the real transaction hashes and an explorer link for each claimed SEPOLIA result. Keep strategies, moves and decrypted private state out of public logs.

The application deployment command and Vercel site URL belong here once verified for the deployment phase. A local MOCK transaction hash only identifies data inside the local test process.
