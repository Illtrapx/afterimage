import type { DeployFunction } from "hardhat-deploy/types";

const deployAfterimage: DeployFunction = async (hre) => {
  const live =
    hre.network.name === "sepolia" &&
    (await hre.ethers.provider.getNetwork()).chainId === 11155111n;
  if (!live && (hre.network.name !== "hardhat" || !hre.fhevm.isMock)) {
    throw new Error("Unsupported deployment network.");
  }
  const { deployer } = await hre.getNamedAccounts();
  const deployment = await hre.deployments.deploy("Afterimage", {
    from: deployer,
    log: true,
  });
  console.log(
    `${live ? "SEPOLIA" : "MOCK"} | Afterimage: ${deployment.address}`,
  );
};

deployAfterimage.tags = ["Afterimage"];
export default deployAfterimage;
