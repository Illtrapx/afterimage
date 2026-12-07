import { expect } from "chai";
import { ContractTransactionReceipt } from "ethers";
import { ethers, fhevm } from "hardhat";

function report(receipt: ContractTransactionReceipt, rounds: number) {
  const operations = fhevm.parseCoprocessorEvents([...receipt.logs]);
  const { globalHCU, maxHCUDepth } = fhevm.computeTransactionHCU(receipt);
  const counts: Record<string, number> = {};
  for (const operation of operations) {
    counts[operation.eventName] = (counts[operation.eventName] ?? 0) + 1;
  }
  console.log(
    `MOCK ${rounds} round(s): ${operations.length} operations, ${globalHCU} HCU, ` +
      `${maxHCUDepth} max depth, ${receipt.gasUsed} gas. ${JSON.stringify(counts)}`,
  );
  expect(operations.length).to.equal(171 * rounds);
  expect(globalHCU).to.be.greaterThan(0).and.lessThan(20_000_000);
  expect(maxHCUDepth).to.be.greaterThan(0).and.lessThan(5_000_000);
}

describe("MOCK | full round feasibility", function () {
  it("measures one round and a two-round batch from identical starting state", async function () {
    expect(fhevm.isMock).to.equal(true);
    const [left, right] = await ethers.getSigners();
    const spike = await ethers.deployContract("RoundSpike");
    await spike.waitForDeployment();
    const address = await spike.getAddress();
    const strategies = [
      [0, 30, 2, 2, 1, 2, 1, 2, 3, 1],
      [3, 80, 0, 1, 1, 3, 0, 25, 2, 0],
    ];
    for (const [index, signer] of [left, right].entries()) {
      const input = fhevm.createEncryptedInput(address, signer.address);
      for (const value of strategies[index]) input.add8(value);
      const encrypted = await input.encrypt();
      await (await spike.connect(signer).join(encrypted.handles, encrypted.inputProof)).wait();
    }

    for (const rounds of [1, 2]) {
      const snapshot = await ethers.provider.send("evm_snapshot", []);
      const receipt = await (await spike.advance(rounds)).wait();
      if (!receipt) throw new Error("Missing round receipt");
      report(receipt, rounds);
      expect(await spike.round()).to.equal(rounds);
      await ethers.provider.send("evm_revert", [snapshot]);
    }
    await expect(spike.advance(3)).to.be.revertedWithCustomError(
      ...fhevm.revertedWithCustomErrorArgs("HCULimit", "HCUTransactionLimitExceeded"),
    );
  });
});
