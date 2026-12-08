import "@fhevm/hardhat-plugin";
import "@nomicfoundation/hardhat-chai-matchers";
import "@nomicfoundation/hardhat-ethers";
import "@typechain/hardhat";
import "hardhat-deploy";
import type { HardhatUserConfig } from "hardhat/config";

import { vars } from "hardhat/config";

const live =
  process.env.HARDHAT_NETWORK === "sepolia" || process.argv.includes("sepolia");
const config: HardhatUserConfig = {
  defaultNetwork: "hardhat",
  networks: {
    hardhat: { chainId: 31337 },
    ...(live
      ? {
          sepolia: {
            chainId: 11155111,
            url: vars.get("SEPOLIA_RPC_URL"),
            accounts: [
              "SEPOLIA_DEPLOYER_PRIVATE_KEY",
              "SEPOLIA_CHALLENGER_PRIVATE_KEY",
            ].map((name) => "0x" + vars.get(name).replace(/^0x/, "")),
          },
        }
      : {}),
  },
  namedAccounts: { deployer: 0 },
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: { enabled: true, runs: 800 },
      evmVersion: "cancun",
      metadata: { bytecodeHash: "none" },
    },
  },
  typechain: { outDir: "types", target: "ethers-v6" },
};

export default config;
