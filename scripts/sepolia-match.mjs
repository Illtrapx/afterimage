import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, renameSync } from "node:fs";
import { randomInt } from "node:crypto";
import { Contract, JsonRpcProvider, Wallet } from "ethers";
import { ZamaSDK } from "@zama-fhe/sdk";
import { createConfig } from "@zama-fhe/sdk/ethers";
import { node, sepolia } from "@zama-fhe/sdk/node";

const setting = (key) =>
  execFileSync("./node_modules/.bin/hardhat", ["vars", "get", key], {
    encoding: "utf8",
  }).trim();
const rpc = setting("SEPOLIA_RPC_URL");
const provider = new JsonRpcProvider(rpc);
const owner = new Wallet(setting("SEPOLIA_DEPLOYER_PRIVATE_KEY"), provider);
const player = new Wallet(setting("SEPOLIA_CHALLENGER_PRIVATE_KEY"), provider);
const deployment = JSON.parse(
  readFileSync("deployments/sepolia/Afterimage.json"),
);
const game = new Contract(deployment.address, deployment.abi, player);
const chain = { ...sepolia, network: rpc };
const sdk = new ZamaSDK(
  createConfig({
    chains: [chain],
    signer: player,
    relayers: { [chain.id]: node() },
  }),
);
const file = "deployments/sepolia/demo-" + deployment.address + ".json";
const journal = existsSync(file) ? JSON.parse(readFileSync(file)) : {};
function save() {
  writeFileSync(file + ".tmp", JSON.stringify(journal, null, 2));
  renameSync(file + ".tmp", file);
}
async function transaction(step, send) {
  if (!journal[step]) {
    const tx = await send();
    journal[step] = { hash: tx.hash };
    save();
  }
  const r = await provider.waitForTransaction(journal[step].hash, 1, 180000);
  if (!r || r.status !== 1) throw new Error(step + " receipt unsuccessful");
  Object.assign(journal[step], {
    gas: r.gasUsed.toString(),
    block: r.blockNumber,
  });
  save();
  console.log("SEPOLIA", step, r.hash, r.gasUsed.toString());
  return r;
}
function eventId(receipt, name) {
  for (const log of receipt.logs)
    if (log.address.toLowerCase() === deployment.address.toLowerCase()) {
      const item = game.interface.parseLog(log);
      if (item?.name === name) return item.args[0];
    }
  throw new Error("Missing event " + name);
}
function encrypt(signer, bytes) {
  return sdk.encrypt({
    contractAddress: deployment.address,
    userAddress: signer.address,
    values: bytes.map((b) => ({ type: "euint8", value: BigInt(b) })),
  });
}
try {
  if ((await provider.getNetwork()).chainId !== 11155111n)
    throw new Error("Wrong chain");
  const ghostReceipt = await transaction("Create Ghost", async () => {
    // The demo authors a fresh private strategy in memory. Combat remains deterministic.
    const enc = await encrypt(owner, [
      0,
      randomInt(20, 60),
      2,
      1,
      2,
      3,
      2,
      randomInt(4),
      randomInt(4),
      randomInt(2),
    ]);
    return game
      .connect(owner)
      .createGhost("Night Signal", enc.encryptedValues, enc.inputProof);
  });
  const ghost = eventId(ghostReceipt, "GhostCreated");
  const battle = eventId(
    await transaction("Create battle", () => game.createBattle(ghost)),
    "BattleCreated",
  );
  for (let round = 1; round <= 8; round++) {
    await transaction("Round " + round, async () => {
      const enc = await encrypt(player, [randomInt(4)]);
      return game.submitMove(
        battle,
        round,
        enc.encryptedValues[0],
        enc.inputProof,
      );
    });
  }
  await transaction("Request result", () => game.requestBattleResult(battle));
  await transaction("Finalize result", async () => {
    const { resultHandle } = await game.getBattle(battle);
    const proof = await sdk.decryption.decryptPublicValues([resultHandle]);
    return game.finalizeBattle(
      battle,
      proof.abiEncodedClearValues,
      proof.decryptionProof,
    );
  });
  const state = await game.getBattle(battle);
  if (state.status !== 3n) throw Error("Result not finalized");
  console.log(
    "Verified outcome",
    state.outcome.toString(),
    "battle",
    battle.toString(),
  );
} catch (e) {
  for (let x = e; x; x = x.cause)
    console.error(
      x.name,
      String(x.shortMessage ?? x.message)
        .replace(/https?:\/\/[^\s"]+/g, "[endpoint]")
        .replace(/0x[0-9a-f]{64,}/gi, "[hex]")
        .slice(0, 500),
      x.data?.slice?.(0, 10) ?? "",
    );
  process.exitCode = 1;
} finally {
  provider.destroy();
}
