import type { DeployFunction } from "hardhat-deploy/types";

const deployAfterimage: DeployFunction = async (hre) => {
  if (hre.network.name !== "hardhat" || !hre.fhevm.isMock) {
    throw new Error("This release script is configured for the local FHEVM mock.");
  }
  const { deployer } = await hre.getNamedAccounts();
  const deployment = await hre.deployments.deploy("Afterimage", { from: deployer, log: true });
  console.log(`MOCK | Afterimage: ${deployment.address}`);
};

deployAfterimage.tags = ["Afterimage"];
export default deployAfterimage;
