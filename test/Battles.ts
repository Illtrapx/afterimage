import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";
import { ethers, fhevm } from "hardhat";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import type { Afterimage } from "../types";

const [STRIKE, HEAVY, SHIELD, CHARGE, NONE] = [0, 1, 2, 3, 4];
const [ACTIVE, AWAITING_REQUEST, AWAITING_PROOF, FINALIZED] = [0n, 1n, 2n, 3n];
const [DRAW, LEFT_WINS, RIGHT_WINS, UNDECIDED] = [0n, 1n, 2n, 3n];

describe("MOCK | Afterimage battles", function () {
  let game: Afterimage;
  let address: string;
  let left: HardhatEthersSigner;
  let right: HardhatEthersSigner;
  let observer: HardhatEthersSigner;

  beforeEach(async function () {
    expect(fhevm.isMock).to.equal(true);
    [left, right, observer] = await ethers.getSigners();
    game = await ethers.deployContract("Afterimage");
    await game.waitForDeployment();
    address = await game.getAddress();
  });

  async function encrypt(owner: HardhatEthersSigner, values: number[], contractAddress = address) {
    const input = fhevm.createEncryptedInput(contractAddress, owner.address);
    for (const value of values) input.add8(value);
    return input.encrypt();
  }

  async function strategy(owner: HardhatEthersSigner, fallback: number) {
    return encrypt(owner, [255, 0, STRIKE, 255, 0, STRIKE, 255, 0, STRIKE, fallback]);
  }

  async function createGhost(owner: HardhatEthersSigner, fallback: number) {
    const input = await strategy(owner, fallback);
    await (await game.connect(owner).createGhost("Cipher", input.handles, input.inputProof)).wait();
    return game.ghostCount();
  }

  function decrypt(handle: string, signer: HardhatEthersSigner) {
    return fhevm.userDecryptEuint(FhevmType.euint8, handle, address, signer);
  }

  async function expectDenied(decryption: Promise<unknown>) {
    let error: unknown;
    try {
      await decryption;
    } catch (caught) {
      error = caught;
    }
    expect(String(error)).to.match(/not (allowed|authori[sz]ed)|permission|ACL/i);
  }

  async function readState(id: bigint, owner: HardhatEthersSigner) {
    const handles = await game.connect(owner).getOwnBattleState(id);
    const values: bigint[] = [];
    for (const handle of [handles.health, handles.energy, handles.previousAction]) {
      values.push(await decrypt(handle, owner));
    }
    return values.map(Number);
  }

  async function submit(id: bigint, round: number, move: number) {
    const input = await encrypt(left, [move]);
    return game.connect(left).submitMove(id, round, input.handles[0], input.inputProof);
  }

  async function requestResult(id: bigint) {
    await (await game.connect(observer).requestBattleResult(id)).wait();
    const battle = await game.getBattle(id);
    expect(battle.status).to.equal(AWAITING_PROOF);
    expect(battle.outcome).to.equal(UNDECIDED);
    return fhevm.publicDecrypt([battle.resultHandle]);
  }

  async function playGhostRounds(id: bigint, measureFirstRound = false) {
    for (let round = 1; round <= 8; ++round) {
      const receipt = await (await game.connect(observer).advanceGhostBattle(id, round)).wait();
      if (!receipt) throw new Error("Missing Ghost vs Ghost round receipt");
      const ops = fhevm.parseCoprocessorEvents([...receipt.logs]);
      expect(ops).to.have.length(171);
      if (measureFirstRound && round === 1) {
        const { globalHCU, maxHCUDepth } = fhevm.computeTransactionHCU(receipt);
        console.log(`MOCK game Ghost vs Ghost round 1: ${ops.length} ops, ${globalHCU} HCU, ${maxHCUDepth} depth, ${receipt.gasUsed} gas`);
      }
    }
  }

  it("registers encrypted strategy and grants personal decryption only to its owner", async function () {
    const id = await createGhost(right, HEAVY);
    const ghost = await game.getGhost(id);
    expect([ghost.owner, ghost.name, ghost.version]).to.deep.equal([right.address, "Cipher", 1n]);
    const handles = await game.connect(right).getOwnStrategyHandles(id, 1);
    expect(await decrypt(handles.defaultAction, right)).to.equal(BigInt(HEAVY));
    expect(await decrypt(handles.rules[0].condition, right)).to.equal(5n);
    expect(await decrypt(handles.rules[0].threshold, right)).to.equal(0n);
    expect(await decrypt(handles.rules[0].action, right)).to.equal(BigInt(STRIKE));
    await expectDenied(decrypt(handles.defaultAction, observer));
    await expect(game.connect(observer).getOwnStrategyHandles(id, 1)).to.be.revertedWithCustomError(game, "NotOwner");
    await expect(game.connect(right).getOwnStrategyHandles(id, 2)).to.be.revertedWithCustomError(game, "UnknownVersion");

    const replacement = await strategy(observer, SHIELD);
    await expect(game.connect(observer).updateGhostStrategy(id, replacement.handles, replacement.inputProof))
      .to.be.revertedWithCustomError(game, "NotOwner");
  });

  it("rejects missing proofs, proofs for another user or contract, and handles of the wrong type", async function () {
    const original = await strategy(right, HEAVY);
    await expect(game.connect(right).createGhost("Cipher", original.handles, "0x"))
      .to.be.revertedWithCustomError(game, "MissingInputProof");
    await expect(game.connect(left).createGhost("Cipher", original.handles, original.inputProof)).to.be.reverted;
    const foreignContract = await ethers.deployContract("Afterimage");
    const foreign = await encrypt(right, Array<number>(10).fill(HEAVY), await foreignContract.getAddress());
    await expect(game.connect(right).createGhost("Cipher", foreign.handles, foreign.inputProof)).to.be.reverted;
    const wrongType = fhevm.createEncryptedInput(address, right.address);
    for (let i = 0; i < 10; ++i) wrongType.add16(0);
    const encrypted = await wrongType.encrypt();
    await expect(game.connect(right).createGhost("Cipher", encrypted.handles, encrypted.inputProof)).to.be.reverted;
    expect(await game.ghostCount()).to.equal(0n);
  });

  it("pins a Ghost version and keeps equal-valued fighter and rematch handles isolated", async function () {
    const id = await createGhost(right, HEAVY);
    await (await game.connect(left).createBattle(id)).wait();
    const battle = await game.battleCount();
    const ownHandles = await game.connect(left).getOwnBattleState(battle);
    const enemyHandles = await game.connect(right).getOwnBattleState(battle);
    expect(await readState(battle, left)).to.deep.equal([100, 2, NONE]);
    expect(await readState(battle, right)).to.deep.equal([100, 2, NONE]);
    expect(ownHandles.health).not.to.equal(enemyHandles.health);
    await expectDenied(decrypt(enemyHandles.health, left));
    await expectDenied(decrypt(ownHandles.energy, right));
    await expect(game.connect(observer).getOwnBattleState(battle)).to.be.revertedWithCustomError(game, "NotParticipant");

    const replacement = await strategy(right, SHIELD);
    await (await game.connect(right).updateGhostStrategy(id, replacement.handles, replacement.inputProof)).wait();
    expect((await game.getGhost(id)).version).to.equal(2n);
    const oldHandles = await game.connect(right).getOwnStrategyHandles(id, 1);
    expect(await decrypt(oldHandles.defaultAction, right)).to.equal(BigInt(HEAVY));
    expect((await game.getBattle(battle)).rightVersion).to.equal(1n);

    await (await game.connect(observer).createBattle(id)).wait();
    const rematch = await game.battleCount();
    const rematchHandles = await game.connect(observer).getOwnBattleState(rematch);
    expect((await game.getBattle(rematch)).rightVersion).to.equal(2n);
    expect(rematchHandles.health).not.to.equal(ownHandles.health);
    await expectDenied(decrypt(rematchHandles.health, left));
    await (await submit(battle, 1, CHARGE)).wait();
    expect(await readState(battle, left)).to.deep.equal([65, 4, CHARGE]);
    const enemyAfter = await game.connect(right).getOwnBattleState(battle);
    await expectDenied(decrypt(enemyAfter.energy, left));
  });

  it("lets only the challenger advance the intended Player vs Ghost round", async function () {
    const id = await createGhost(right, STRIKE);
    await expect(game.connect(right).createBattle(id)).to.be.revertedWithCustomError(game, "SameOwner");
    await (await game.connect(left).createBattle(id)).wait();
    const battle = await game.battleCount();
    const strangerInput = await encrypt(observer, [SHIELD]);
    await expect(game.connect(observer).submitMove(battle, 1, strangerInput.handles[0], strangerInput.inputProof))
      .to.be.revertedWithCustomError(game, "NotParticipant");
    await expect(game.connect(observer).advanceGhostBattle(battle, 1)).to.be.revertedWithCustomError(game, "WrongMode");
    const input = await encrypt(left, [255]);
    await expect(game.connect(left).submitMove(battle, 1, input.handles[0], "0x"))
      .to.be.revertedWithCustomError(game, "MissingInputProof");
    await expect(game.connect(left).submitMove(battle, 2, input.handles[0], input.inputProof))
      .to.be.revertedWithCustomError(game, "WrongRound");
    await (await game.connect(left).submitMove(battle, 1, input.handles[0], input.inputProof)).wait();
    expect(await readState(battle, left)).to.deep.equal([80, 4, CHARGE]);
    expect((await game.getBattle(battle)).status).to.equal(ACTIVE);
    await expect(game.connect(left).submitMove(battle, 1, input.handles[0], input.inputProof))
      .to.be.revertedWithCustomError(game, "WrongRound");
  });

  it("continues to round eight after a knockout and verifies the right-side winner once", async function () {
    const ghost = await createGhost(right, HEAVY);
    await (await game.connect(left).createBattle(ghost)).wait();
    const id = await game.battleCount();
    await expect(game.requestBattleResult(id)).to.be.revertedWithCustomError(game, "WrongStatus");
    for (let round = 1; round <= 8; ++round) {
      const receipt = await (await submit(id, round, CHARGE)).wait();
      if (!receipt) throw new Error("Missing Player vs Ghost round receipt");
      const ops = fhevm.parseCoprocessorEvents([...receipt.logs]);
      expect(ops).to.have.length(119);
      if (round === 1) {
        const { globalHCU, maxHCUDepth } = fhevm.computeTransactionHCU(receipt);
        console.log(`MOCK game Player vs Ghost round 1: ${ops.length} ops, ${globalHCU} HCU, ${maxHCUDepth} depth, ${receipt.gasUsed} gas`);
      }
      const battle = await game.getBattle(id);
      expect(battle.roundsPlayed).to.equal(BigInt(round));
      expect(battle.status).to.equal(round === 8 ? AWAITING_REQUEST : ACTIVE);
      expect(battle.resultHandle).to.equal(ethers.ZeroHash);
      if (round >= 5) {
        expect(await readState(id, left)).to.deep.equal([0, 4, CHARGE]);
        expect(await readState(id, right)).to.deep.equal([100, 0, HEAVY]);
      }
    }
    await expect(submit(id, 9, HEAVY)).to.be.revertedWithCustomError(game, "WrongStatus");
    const proof = await requestResult(id);
    expect(Object.values(proof.clearValues)).to.deep.equal([RIGHT_WINS]);
    const privateState = await game.connect(left).getOwnBattleState(id);
    const strategyHandles = await game.connect(right).getOwnStrategyHandles(ghost, 1);
    await expectDenied(fhevm.publicDecrypt([privateState.health]));
    await expectDenied(fhevm.publicDecrypt([strategyHandles.defaultAction]));
    await expect(game.requestBattleResult(id)).to.be.revertedWithCustomError(game, "WrongStatus");

    const wrongValue = ethers.AbiCoder.defaultAbiCoder().encode(["uint8"], [LEFT_WINS]);
    await expect(game.finalizeBattle(id, wrongValue, proof.decryptionProof)).to.be.reverted;
    await expect(game.finalizeBattle(id, proof.abiEncodedClearValues, "0x")).to.be.reverted;
    expect((await game.getBattle(id)).status).to.equal(AWAITING_PROOF);
    expect([...(await game.getLeaderboardStats(ghost))]).to.deep.equal([0n, 0n, 0n]);

    await expect(game.connect(observer).finalizeBattle(id, proof.abiEncodedClearValues, proof.decryptionProof))
      .to.emit(game, "BattleFinalized").withArgs(id, RIGHT_WINS);
    expect((await game.getBattle(id)).status).to.equal(FINALIZED);
    expect((await game.getBattle(id)).outcome).to.equal(RIGHT_WINS);
    await expect(game.finalizeBattle(id, proof.abiEncodedClearValues, proof.decryptionProof))
      .to.be.revertedWithCustomError(game, "WrongStatus");
    expect([...(await game.getLeaderboardStats(ghost))]).to.deep.equal([1n, 0n, 0n]);
  });

  it("lets an observer advance both Ghosts and rejects a valid proof from an identical prior match", async function () {
    const attacker = await createGhost(left, HEAVY);
    const idle = await createGhost(right, CHARGE);
    await expect(game.connect(observer).createGhostBattle(attacker, idle))
      .to.be.revertedWithCustomError(game, "NotOwner");
    await (await game.connect(left).createGhostBattle(attacker, idle)).wait();
    const first = await game.battleCount();
    await expect(submit(first, 1, HEAVY)).to.be.revertedWithCustomError(game, "WrongMode");
    await playGhostRounds(first, true);
    const firstProof = await requestResult(first);
    const firstResult = await game.getBattle(first);
    expect(Object.values(firstProof.clearValues)).to.deep.equal([LEFT_WINS]);
    await (await game.finalizeBattle(first, firstProof.abiEncodedClearValues, firstProof.decryptionProof)).wait();
    expect([...(await game.getLeaderboardStats(attacker))]).to.deep.equal([1n, 0n, 0n]);
    expect([...(await game.getLeaderboardStats(idle))]).to.deep.equal([0n, 1n, 0n]);

    await (await game.connect(left).createGhostBattle(attacker, idle)).wait();
    const second = await game.battleCount();
    await playGhostRounds(second);
    const secondProof = await requestResult(second);
    const secondResult = await game.getBattle(second);
    expect(secondResult.resultHandle).not.to.equal(firstResult.resultHandle);
    expect(secondProof.abiEncodedClearValues).to.equal(firstProof.abiEncodedClearValues);
    await expect(game.finalizeBattle(second, firstProof.abiEncodedClearValues, firstProof.decryptionProof))
      .to.be.reverted;
    await (await game.finalizeBattle(second, secondProof.abiEncodedClearValues, secondProof.decryptionProof)).wait();
    expect([...(await game.getLeaderboardStats(attacker))]).to.deep.equal([2n, 0n, 0n]);
    expect([...(await game.getLeaderboardStats(idle))]).to.deep.equal([0n, 2n, 0n]);
  });

  it("verifies a simultaneous knockout as a draw and records it for both Ghosts", async function () {
    const a = await createGhost(left, HEAVY);
    const b = await createGhost(right, HEAVY);
    await (await game.connect(left).createGhostBattle(a, b)).wait();
    const id = await game.battleCount();
    await playGhostRounds(id);
    expect(await readState(id, left)).to.deep.equal([0, 0, HEAVY]);
    expect(await readState(id, right)).to.deep.equal([0, 0, HEAVY]);
    const proof = await requestResult(id);
    await (await game.finalizeBattle(id, proof.abiEncodedClearValues, proof.decryptionProof)).wait();
    expect((await game.getBattle(id)).outcome).to.equal(DRAW);
    expect([...(await game.getLeaderboardStats(a))]).to.deep.equal([0n, 0n, 1n]);
    expect([...(await game.getLeaderboardStats(b))]).to.deep.equal([0n, 0n, 1n]);
  });
});
