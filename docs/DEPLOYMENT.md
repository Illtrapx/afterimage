# Deployment

**SEPOLIA** confirmed on chain 11155111. Contract [0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466](https://sepolia.etherscan.io/address/0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466). [Deployment transaction](https://sepolia.etherscan.io/tx/0x7a8fc42e43a3dea8d8fd9dd279a64afb6cb29eca886d18e62345a05ddce3779f), block 12291021, gas 19900786. Runtime bytecode matched the compiled artifact, keccak256 `0x7c31b857de98ffe8a9e0e1252171ab34dcf6567e19d5143ff367f70b4573a8d3`.

## Local deployment (MOCK)

Run `npx hardhat deploy --tags Afterimage` from the root. The script deploys to an ephemeral Hardhat chain and labels the printed address MOCK.

## Sepolia release procedure

1. Record the release commit and reproduce the MOCK compile, test and operation-limit checks. Use the build instructions and coverage checklist. [Project setup](../README.md) · [Roadmap](ROADMAP.md)
2. The release operator needs a Sepolia RPC connection and a locally controlled signer funded with Sepolia ETH. Configure them locally using the release’s verified Hardhat configuration. Keep signer credentials, seed phrases and private RPC tokens outside this repository and chat.
3. Confirm that the RPC reports chain ID `11155111`. Check the pinned FHEVM configuration against the official Sepolia host addresses before broadcasting. [Sepolia host infrastructure](https://docs.zama.org/protocol/solidity-guides/smart-contract/configure/contract_addresses)
4. Deploy the tested game artifact and record the successful receipt, contract address, transaction hash, block number, commit and compiler version. Verify the deployed bytecode against the build.
5. Use two separate accounts to exercise strategy creation, authorised private decryption, all eight battle rounds and proof-verified finalisation. Record the real transaction hashes and an explorer link for each claimed SEPOLIA result. Keep strategies, moves and decrypted private state out of public logs.

Deploy with `npx hardhat deploy --network sepolia --tags Afterimage`. The live demo runner is `node scripts/sepolia-match.mjs`. It resumes confirmed and pending transactions from the local deployment directory. Keep that directory between runs. The Vercel URL is pending. A local MOCK transaction hash only identifies data inside the local test process.

## SEPOLIA Player vs Ghost demo

Battle 1 reached Finalized after eight rounds. Outcome 1 identifies the challenger. Every receipt below succeeded. Gas and executor event counts come from Sepolia receipts. Total and sequential HCU are reconstructed from those events with the operator schedule in the pinned Hardhat tooling. The receipts do not include a directly metered HCU total. All eight rounds fit the live transaction limits.

| Step | Transaction | Block | Gas used | Executor events | Calculated HCU | Calculated depth |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Create Ghost | [0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b](https://sepolia.etherscan.io/tx/0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b) | 12291030 | 4886118 | 41 | 1605288 | 284000 |
| Create battle | [0x4e809f8a01e3b42a99d638832a070d50afd9eccf97894a2876c7710b267e6b7b](https://sepolia.etherscan.io/tx/0x4e809f8a01e3b42a99d638832a070d50afd9eccf97894a2876c7710b267e6b7b) | 12291031 | 2919110 | 10 | 718000 | 191000 |
| Round 1 | [0xe2eed74548fe67cb0cde01897465c631ac5e247b94f68955b572f702f05cb976](https://sepolia.etherscan.io/tx/0xe2eed74548fe67cb0cde01897465c631ac5e247b94f68955b572f702f05cb976) | 12291032 | 3581883 | 119 | 5419448 | 1085000 |
| Round 2 | [0xf8653da136e069619dfd8db8cb98c787b813e3435c293397d4beb244d178cc60](https://sepolia.etherscan.io/tx/0xf8653da136e069619dfd8db8cb98c787b813e3435c293397d4beb244d178cc60) | 12291033 | 3581831 | 119 | 5419448 | 1085000 |
| Round 3 | [0xf80e0ce129d6379c626dc7bfc22037ede10a5c1ca4d8d405ca65b8011f6c92a0](https://sepolia.etherscan.io/tx/0xf80e0ce129d6379c626dc7bfc22037ede10a5c1ca4d8d405ca65b8011f6c92a0) | 12291034 | 3581883 | 119 | 5419448 | 1085000 |
| Round 4 | [0x4715f8e9b4a47774cd93b40810558b6d4a816074a17e9646fd3f7f53ed382b98](https://sepolia.etherscan.io/tx/0x4715f8e9b4a47774cd93b40810558b6d4a816074a17e9646fd3f7f53ed382b98) | 12291035 | 3581883 | 119 | 5419448 | 1085000 |
| Round 5 | [0x063530408f36b05261fecd3d559a800496d8330fbda50751f3c6a69c7895d020](https://sepolia.etherscan.io/tx/0x063530408f36b05261fecd3d559a800496d8330fbda50751f3c6a69c7895d020) | 12291036 | 3581871 | 119 | 5419448 | 1085000 |
| Round 6 | [0x74a91bc21d09627c9a258a085acd8ccd6e75877327e9dd679d1b93f84aab4a5a](https://sepolia.etherscan.io/tx/0x74a91bc21d09627c9a258a085acd8ccd6e75877327e9dd679d1b93f84aab4a5a) | 12291037 | 3581871 | 119 | 5419448 | 1085000 |
| Round 7 | [0xc513b6895a21d80b41ac3eee84cfa0fd8ba1980f123a3aa6263ea39881ea35d2](https://sepolia.etherscan.io/tx/0xc513b6895a21d80b41ac3eee84cfa0fd8ba1980f123a3aa6263ea39881ea35d2) | 12291038 | 3581859 | 119 | 5419448 | 1085000 |
| Round 8 | [0x11a68da6b4892b31f1b6395b2f985b6787a1e13aafc755da65053360cd00693e](https://sepolia.etherscan.io/tx/0x11a68da6b4892b31f1b6395b2f985b6787a1e13aafc755da65053360cd00693e) | 12291039 | 3582113 | 119 | 5419448 | 1085000 |
| Request result | [0x538e2657f4086b32217db1b0513736044eba3f623b5b32ac2b5b8caf280eb484](https://sepolia.etherscan.io/tx/0x538e2657f4086b32217db1b0513736044eba3f623b5b32ac2b5b8caf280eb484) | 12291040 | 527309 | 7 | 228096 | 169000 |
| Finalize result | [0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987) | 12291042 | 490518 | 0 | 0 | 0 |

## Browser verification

**SEPOLIA** was tested from a local production build in Chrome. The Arena returned the registered Ghost. The battle and proof pages showed the finalized outcome and transaction history. An injected test wallet submitted browser-encrypted Lab inputs for an `eth_call` simulation against the live contract and declined the subsequent broadcast. A scoped EIP-712 signature from the challenger enabled private decryption of its actual battle state. The table above contains the live transactions sent by the Node demo runner.

For a Vercel release, select `frontend` as the root, use the Next.js preset, and configure the server-only `ALCHEMY_API_KEY`. The client uses a read-only RPC route for public game reads. The selected wallet handles signatures and broadcasts. Wallet keys stay with their owners.

The final Chrome run also recovered battle 1 after reloading the Arena with its confirmed creation receipt in session storage. The mobile landing page fit a 390-pixel viewport. The configured Alchemy credential was absent from the public build assets.

## Vercel hosting

For a Git import, set **Root Directory** to `frontend`, **Framework Preset** to Next.js, **Node.js** to 22.x, **Install Command** to `npm ci`, and **Build Command** to `npm run build`. Keep the framework's output-directory default. The app serves dynamic routes and a server-side RPC endpoint. For a CLI upload from inside `frontend/`, that folder is already the project root. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build)

The only required app environment variable is `ALCHEMY_API_KEY`. Set it as a sensitive server variable in Production and in any Preview used for rehearsal. Redeploy after changing it. Local development reads `frontend/.env.local`. The browser receives the public Sepolia chain ID, contract address, ABI and same-origin RPC path. Deployment signer keys belong only in local Hardhat vars. [Vercel environment settings](https://vercel.com/docs/environment-variables)

| Connection | Required capabilities |
| --- | --- |
| Browser → same-origin `POST /api/rpc` | Single JSON-RPC reads. The allowlist covers `eth_chainId`, `eth_blockNumber`, `eth_getBlockByNumber`, `eth_getTransactionReceipt`, `eth_getTransactionByHash`, `eth_getBalance`, `eth_getCode`, and `eth_call` to the game address. |
| Browser → injected wallet | Connect, switch to chain 11155111, query Sepolia and FHE contracts, sign scoped typed data for private decryption, and estimate and broadcast user-approved transactions. Writes require Sepolia ETH. |
| Browser → Zama services | HTTPS access to the testnet relayer, encryption parameters and SDK assets. Allow time for input proofs and public/private decryption. |
| Next.js server → Alchemy | Ethereum Sepolia state reads, historical contract calls from deployment block 12291021 onward, per-block event logs and transaction lookup for battle history and proof inspection. |

To rehearse locally, build and run from `frontend/` with `npm run build && npm start`. For a CLI release, authenticate with `vercel login`, then run `vercel link` inside `frontend/`, configure the server variable in that project and run `vercel deploy --prod`. The local upload excludes env files. Verify public access in a signed-out window, open `/proof/1`, compare the finalization hash with the table above, then run the live-match steps in the [demo script](DEMO_SCRIPT.md). Record the production URL and new receipts here after confirmation.

The local production build passed after each of the three additional pages. Using the owner of Ghost #1, Chrome decrypted its registered strategy into the editor and simulated an encrypted version update. The wallet declined broadcast. Chrome also read its finalized loss from the Leaderboard. [Registration receipt](https://sepolia.etherscan.io/tx/0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b) · [Finalization receipt](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987)

A byte scan of `.next/static` and `public/` found no configured Alchemy credential, private RPC URL or demo signer key. Hosting and a wallet broadcast through the hosted origin still need verification.
