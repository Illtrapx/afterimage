import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";
import { ethers, fhevm } from "hardhat";

describe("MOCK encrypted storage", function () {
  it("lets the owner decrypt a stored input and denies a second account the same handle", async function () {
    expect(fhevm.isMock).to.equal(true);
    const [owner, outsider] = await ethers.getSigners();
    const slot = await ethers.deployContract("EncryptedSlot");
    const address = await slot.getAddress();
    const input = await fhevm.createEncryptedInput(address, owner.address).add8(37).encrypt();
    await (await slot.store(input.handles[0], input.inputProof)).wait();
    const handle = await slot.slots(owner.address);
    expect(await fhevm.userDecryptEuint(FhevmType.euint8, handle, address, owner)).to.equal(37n);
    let reason = "";
    try {
      await fhevm.userDecryptEuint(FhevmType.euint8, handle, address, outsider);
    } catch (error) {
      reason = String(error);
    }
    expect(reason).to.match(/not (allowed|authori[sz]ed)|permission|ACL/i);
  });
});
