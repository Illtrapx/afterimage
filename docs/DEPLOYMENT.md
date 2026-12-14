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

Deploy with `npx hardhat deploy --network sepolia --tags Afterimage`. The live demo runner is `node scripts/sepolia-match.mjs`. It resumes confirmed and pending transactions from the local deployment directory. Keep that directory between runs. A local MOCK transaction hash only identifies data inside the local test process.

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

The public judge URL is [afterimage-lake.vercel.app](https://afterimage-lake.vercel.app). Production is the Evidence Room UI from commit `d656a869b97a45023ebc07c6a7d3bb7204eb93c5`. The Vercel project is set to Node.js 26.x. Local Hardhat runs and frontend builds were checked with Node.js 22, which satisfies the repository engine pin (`>=22`). A signed-out browser can open the Arena and the hosted Battle #2 proof. The public RPC route reports Sepolia chain 11155111. [Vercel deployment](https://vercel.com/kartiks-projects-ec075105/afterimage/2S1RNhZiGi418MrFEUiwKvQjEB7g) · [Battle #2 proof](https://afterimage-lake.vercel.app/proof/2)

For a Git import, set **Root Directory** to `frontend`, **Framework Preset** to Next.js, **Node.js** to 26.x to match the live project, **Install Command** to `npm ci`, and **Build Command** to `npm run build`. Keep the framework's output-directory default. The app serves dynamic routes and a server-side RPC endpoint. For a CLI upload from inside `frontend/`, that folder is already the project root. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build)

The only required app environment variable is `ALCHEMY_API_KEY`. Set it as a sensitive server variable in Production and in any Preview used for rehearsal. Redeploy after changing it. Local development reads `frontend/.env.local`. The browser receives the public Sepolia chain ID, contract address, ABI and same-origin RPC path. Deployment signer keys belong only in local Hardhat vars. [Vercel environment settings](https://vercel.com/docs/environment-variables)

| Connection | Required capabilities |
| --- | --- |
| Browser → same-origin `POST /api/rpc` | Single JSON-RPC reads. The allowlist covers `eth_chainId`, `eth_blockNumber`, `eth_getBlockByNumber`, `eth_getTransactionReceipt`, `eth_getTransactionByHash`, `eth_getBalance`, `eth_getCode`, and `eth_call` to the game address. |
| Browser → injected wallet | Connect, switch to chain 11155111, query Sepolia and FHE contracts, sign scoped typed data for private decryption, and estimate and broadcast user-approved transactions. Writes require Sepolia ETH. |
| Browser → Zama services | HTTPS access to the testnet relayer, encryption parameters and SDK assets. Allow time for input proofs and public/private decryption. |
| Next.js server → Alchemy | Ethereum Sepolia state reads. Battle and proof history walks deployment block 12291021 onward, then reads a short log window. Calls are paced and retried when the node is rate limited. A finalized match is cached, because its receipts do not change. |

To rehearse locally, build and run from `frontend/` with `npm run build && npm start`. For a CLI release, authenticate with `vercel login`, then run `vercel link` inside `frontend/`, configure the server variable in that project and run `vercel deploy --prod`. The local upload excludes env files. Verify public access in a signed-out window, open `/proof/2`, and compare the finalization hash with the Battle #2 table below. Then follow the live-match steps in the [demo script](DEMO_SCRIPT.md).

The local production build passed after each of the three additional pages. Using the owner of Ghost #1, Chrome decrypted its registered strategy into the editor and simulated an encrypted version update. The wallet declined broadcast. Chrome also read its finalized loss from the Leaderboard. [Registration receipt](https://sepolia.etherscan.io/tx/0xa6054a7ead319dffe2ebbb71997e537e5f753a2f73c2449d08dae205d5230a3b) · [Finalization receipt](https://sepolia.etherscan.io/tx/0x9c976b30a71153843cc3b76a4ec41a7d10afa24cdf4f97d1c530e9890a5e0987)

A byte scan of `.next/static` and `public/` found no configured Alchemy credential, private RPC URL or demo signer key.


## SEPOLIA hosted match · Battle #2

The Vercel production frontend submitted the entire Player vs Ghost match against the existing Ghost #1, Night Signal. Headless Chrome used an injected Sepolia test wallet. The browser built all eight encrypted moves and obtained the public decryption proof. After round 1, the challenger signed a scoped authorization and decrypted its own feedback in the browser. After round 8, the contract accepted the proof and finalized outcome 2, a win for Night Signal. The hosted Proof Inspector showed all 11 match receipts. [Battle #2](https://afterimage-lake.vercel.app/battle/2) · [Proof Inspector](https://afterimage-lake.vercel.app/proof/2)

All 11 receipts succeeded on Sepolia. Each round used 119 executor events and 3,581,859–3,582,109 gas. Total HCU and depth are calculated from the executor events using the pinned metering schedule.

| Step | Transaction | Block | Gas used | Executor events | Calculated HCU | Calculated depth |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Create battle | [0x9dabe0bd3a112dcb15acd4eb321abb3cf3e717bb9cf07dfa7af76872dfd1c059](https://sepolia.etherscan.io/tx/0x9dabe0bd3a112dcb15acd4eb321abb3cf3e717bb9cf07dfa7af76872dfd1c059) | 12315146 | 2821190 | 10 | 718000 | 191000 |
| Round 1 | [0xd1347e95bc0b9a5026a8bc471a97be72b58936885e16a0d10a27d14a69728cf8](https://sepolia.etherscan.io/tx/0xd1347e95bc0b9a5026a8bc471a97be72b58936885e16a0d10a27d14a69728cf8) | 12315148 | 3581871 | 119 | 5419448 | 1085000 |
| Round 2 | [0xcf93e1ec2d0be35dbf4b2ae66d55696a91bdf705a07c76118cffae0ff43595c4](https://sepolia.etherscan.io/tx/0xcf93e1ec2d0be35dbf4b2ae66d55696a91bdf705a07c76118cffae0ff43595c4) | 12315150 | 3581859 | 119 | 5419448 | 1085000 |
| Round 3 | [0x1f0d4522a3892dc47a8fd4cb23c5d5c3355b71281c7fb31d961b44bf745fd6ec](https://sepolia.etherscan.io/tx/0x1f0d4522a3892dc47a8fd4cb23c5d5c3355b71281c7fb31d961b44bf745fd6ec) | 12315152 | 3581859 | 119 | 5419448 | 1085000 |
| Round 4 | [0x68a5945975c4c30d29d62610b156a45758c0235b706782cf0037fdd7b93b3a02](https://sepolia.etherscan.io/tx/0x68a5945975c4c30d29d62610b156a45758c0235b706782cf0037fdd7b93b3a02) | 12315153 | 3581883 | 119 | 5419448 | 1085000 |
| Round 5 | [0xa3da3574ed00fe2ba194559877411208b8a395b2fa746b348160d017e4292f18](https://sepolia.etherscan.io/tx/0xa3da3574ed00fe2ba194559877411208b8a395b2fa746b348160d017e4292f18) | 12315155 | 3581883 | 119 | 5419448 | 1085000 |
| Round 6 | [0xbdce619d9b72c2c3117b984f28de95a338dcfe89ca697f1c9e736a9b2b9795c2](https://sepolia.etherscan.io/tx/0xbdce619d9b72c2c3117b984f28de95a338dcfe89ca697f1c9e736a9b2b9795c2) | 12315156 | 3581871 | 119 | 5419448 | 1085000 |
| Round 7 | [0x21d1b371d9fca0d72fd06f64146c0df7cc42c6687f18d3491119cadcc02f242b](https://sepolia.etherscan.io/tx/0x21d1b371d9fca0d72fd06f64146c0df7cc42c6687f18d3491119cadcc02f242b) | 12315158 | 3581879 | 119 | 5419448 | 1085000 |
| Round 8 | [0xdf7ac55dd29261f09215ba4a32b93d2717ae17d678b151fa58d180f554e3ba21](https://sepolia.etherscan.io/tx/0xdf7ac55dd29261f09215ba4a32b93d2717ae17d678b151fa58d180f554e3ba21) | 12315159 | 3582109 | 119 | 5419448 | 1085000 |
| Request result | [0x9c9d34e60b6fe62bd8f1c55a9219103ff596bccb936cf09d7b6a2185f71cb363](https://sepolia.etherscan.io/tx/0x9c9d34e60b6fe62bd8f1c55a9219103ff596bccb936cf09d7b6a2185f71cb363) | 12315161 | 527305 | 7 | 228096 | 169000 |
| Finalize result | [0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc](https://sepolia.etherscan.io/tx/0x9c4d2984149d055403bb34e846545b3c71780789e4349b2914bd1868f6ec01dc) | 12315162 | 490563 | 0 | 0 | 0 |

## SEPOLIA two-owner Ghosts and Battle #5

These four transactions were sent from CLI scripts with two owner wallets. They were not sent from the browser UI. Browser Ghost creation, a browser strategy publish, and browser Ghost vs Ghost controls are still untested on Sepolia.

| Step | What happened | Transaction | Block |
| --- | --- | --- | ---: |
| Create Ghost #2 | Owner `0x37F6904834384cB9a8FAF5BDd69b60794ed9040a` registered Ember Warden | [0x49052341986f1cbad337873d6e937fead3d1f78a635ba98bba9baeec03068e8a](https://sepolia.etherscan.io/tx/0x49052341986f1cbad337873d6e937fead3d1f78a635ba98bba9baeec03068e8a) | 12336193 |
| Update Ghost #2 | Ember Warden strategy became version 2 | [0xddf2813abfed3bcc01448ac7662ff9d95ce34c8222e21d1c02d879127408318f](https://sepolia.etherscan.io/tx/0xddf2813abfed3bcc01448ac7662ff9d95ce34c8222e21d1c02d879127408318f) | 12336194 |
| Create Ghost #3 | Owner `0x5A927515944E8514Da8FDD787f02b93A6eC83D54` registered Tidebreaker | [0x44b712ca57b0bc9ae6bdfd2942d9b531d8851ef47662edb7a4dff0b36490847a](https://sepolia.etherscan.io/tx/0x44b712ca57b0bc9ae6bdfd2942d9b531d8851ef47662edb7a4dff0b36490847a) | 12336195 |
| Create Battle #5 | Ghost vs Ghost, Ember Warden v2 against Tidebreaker v1 | [0xc46a1e200b96bbd44168f273a5039a675e7edd68544c61d87acf6b324890418a](https://sepolia.etherscan.io/tx/0xc46a1e200b96bbd44168f273a5039a675e7edd68544c61d87acf6b324890418a) | 12336196 |
| Finalize Battle #5 | Eight rounds, then a verified decryption proof. Tidebreaker, the right-side Ghost, won | [0x29da4fde13f1802dfbba712bd5aa224b176d73f3967ea97a6bcc1e801030697b](https://sepolia.etherscan.io/tx/0x29da4fde13f1802dfbba712bd5aa224b176d73f3967ea97a6bcc1e801030697b) | 12336264 |

Battle #5 is public at [/battle/5](https://afterimage-lake.vercel.app/battle/5) and [/proof/5](https://afterimage-lake.vercel.app/proof/5). Gas, executor events, and calculated HCU for this autonomous match are not in the table above. The receipts do not include a directly metered HCU total.
