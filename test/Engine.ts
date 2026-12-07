import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";
import { ethers, fhevm } from "hardhat";
import type { EngineHarness } from "../types";

const [STRIKE, HEAVY, SHIELD, CHARGE, NONE] = [0, 1, 2, 3, 4];
const [HEALTH_BELOW, ENERGY_BELOW, PREVIOUS_EQUALS, HEALTH_ABOVE, ALWAYS] = [0, 1, 2, 3, 4];
type Rule = [number, number, number];
type Fighter = [number, number, number];

describe("MOCK | encrypted strategy and combat engines", function () {
  let engine: EngineHarness;
  let address: string;

  before(async function () {
    expect(fhevm.isMock).to.equal(true);
    engine = await ethers.deployContract("EngineHarness");
    await engine.waitForDeployment();
    address = await engine.getAddress();
  });

  async function encrypt(values: number[]) {
    const [owner] = await ethers.getSigners();
    const input = fhevm.createEncryptedInput(address, owner.address);
    for (const value of values) input.add8(value);
    return input.encrypt();
  }

  async function read(count: number) {
    const [owner] = await ethers.getSigners();
    const values: number[] = [];
    for (let i = 0; i < count; i++) {
      const handle = await engine.outputs(i);
      values.push(Number(await fhevm.userDecryptEuint(FhevmType.euint8, handle, address, owner)));
    }
    return values;
  }

  async function choose(rules: [Rule, Rule, Rule], fallback: number, state: Fighter) {
    const input = await encrypt([...rules.flat(), fallback, ...state]);
    await (await engine.choose(input.handles, input.inputProof)).wait();
    const [action] = await read(1);
    return action;
  }

  async function resolve(left: Fighter, right: Fighter, a: number, b: number) {
    const input = await encrypt([...left, ...right, a, b]);
    await (await engine.resolve(input.handles, input.inputProof)).wait();
    return read(6);
  }

  async function advance(a: number, b: number) {
    const input = await encrypt([a, b]);
    const [left, right] = input.handles;
    await (await engine.advance([left, right], input.inputProof)).wait();
    return read(6);
  }

  it("selects the first matching rule in priority order, then the default if all miss", async function () {
    const rules: [Rule, Rule, Rule] = [
      [HEALTH_BELOW, 30, SHIELD], [PREVIOUS_EQUALS, HEAVY, STRIKE], [ENERGY_BELOW, 2, CHARGE],
    ];
    expect(await choose(rules, HEAVY, [29, 1, HEAVY])).to.equal(SHIELD);
    expect(await choose(rules, HEAVY, [30, 1, HEAVY])).to.equal(STRIKE);
    expect(await choose(rules, HEAVY, [30, 1, NONE])).to.equal(CHARGE);
    expect(await choose(rules, HEAVY, [30, 2, NONE])).to.equal(HEAVY);
  });

  it("uses strict health-above, ignores the threshold for ALWAYS and skips disabled rules", async function () {
    const rules: [Rule, Rule, Rule] = [
      [255, 255, CHARGE], [HEALTH_ABOVE, 60, HEAVY], [ALWAYS, 255, SHIELD],
    ];
    expect(await choose(rules, STRIKE, [61, 4, NONE])).to.equal(HEAVY);
    expect(await choose(rules, STRIKE, [60, 4, NONE])).to.equal(SHIELD);
  });

  it("caps thresholds by condition type and maps invalid actions and defaults to CHARGE", async function () {
    for (const [condition, expectedCondition, expectedThreshold] of [
      [HEALTH_BELOW, HEALTH_BELOW, 100], [HEALTH_ABOVE, HEALTH_ABOVE, 100],
      [ENERGY_BELOW, ENERGY_BELOW, 4], [PREVIOUS_EQUALS, PREVIOUS_EQUALS, 3],
      [ALWAYS, ALWAYS, 100], [255, 5, 100],
    ]) {
      const input = await encrypt([condition, 255, 255, 4]);
      const [conditionHandle, threshold, action, fallback] = input.handles;
      await (await engine.normalize([conditionHandle, threshold, action, fallback], input.inputProof)).wait();
      expect(await read(4)).to.deep.equal([expectedCondition, expectedThreshold, CHARGE, CHARGE]);
    }
  });

  it("the opening NONE sentinel misses all playable previous-action conditions", async function () {
    for (const action of [STRIKE, HEAVY, SHIELD, CHARGE]) {
      const disabled: Rule = [255, 0, STRIKE];
      expect(await choose([[PREVIOUS_EQUALS, action, STRIKE], disabled, disabled], SHIELD, [100, 2, NONE]))
        .to.equal(SHIELD);
    }
  });

  it("resolves an affordable STRIKE and HEAVY simultaneously down to zero energy", async function () {
    expect(await resolve([100, 1, NONE], [100, 2, NONE], STRIKE, HEAVY))
      .to.deep.equal([65, 0, STRIKE, 80, 0, HEAVY]);
  });

  it("SHIELD blocks HEAVY and STRIKE and the attacker pays the full cost", async function () {
    for (const [attack, cost] of [[HEAVY, 2], [STRIKE, 1]]) {
      expect(await resolve([40, 4, STRIKE], [70, 2, HEAVY], SHIELD, attack))
        .to.deep.equal([40, 4, SHIELD, 70, 2 - cost, attack]);
    }
  });

  it("resolves unaffordable attacks as CHARGE and records that effective action", async function () {
    expect(await resolve([100, 1, NONE], [100, 0, NONE], HEAVY, STRIKE))
      .to.deep.equal([100, 3, CHARGE, 100, 2, CHARGE]);
    expect(await resolve([100, 1, NONE], [100, 1, NONE], HEAVY, STRIKE))
      .to.deep.equal([80, 3, CHARGE, 100, 0, STRIKE]);
  });

  it("caps energy when CHARGE starts one below the cap or at the cap", async function () {
    expect(await resolve([82, 3, HEAVY], [97, 4, SHIELD], CHARGE, CHARGE))
      .to.deep.equal([82, 4, CHARGE, 97, 4, CHARGE]);
  });

  it("applies both attacks on a knockout and freezes health, energy and both previous actions", async function () {
    const terminal = [0, 0, STRIKE, 80, 0, HEAVY];
    expect(await resolve([10, 1, NONE], [100, 2, NONE], STRIKE, HEAVY)).to.deep.equal(terminal);
    expect(await advance(CHARGE, SHIELD)).to.deep.equal(terminal);
  });

  it("saturates a simultaneous double knockout and keeps the draw state frozen", async function () {
    const terminal = [0, 0, HEAVY, 0, 0, HEAVY];
    expect(await resolve([35, 2, NONE], [20, 2, NONE], HEAVY, HEAVY)).to.deep.equal(terminal);
    expect(await advance(CHARGE, CHARGE)).to.deep.equal(terminal);
  });
});
