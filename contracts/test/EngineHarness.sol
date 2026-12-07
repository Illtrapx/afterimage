// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {CombatEngine} from "../libraries/CombatEngine.sol";
import {StrategyEngine} from "../libraries/StrategyEngine.sol";

/// @dev MOCK-only unit-test fixture. Its caller owns both fighters and all synthetic inputs.
contract EngineHarness is ZamaEthereumConfig {
    euint8[6] public outputs;

    constructor() {
        require(block.chainid == 31337, "local test network only");
    }

    function save(uint256 index, euint8 value) private {
        outputs[index] = value;
        FHE.allowThis(value);
        FHE.allow(value, msg.sender);
    }

    function normalize(externalEuint8[4] calldata inputs, bytes calldata proof) external {
        StrategyEngine.Rule memory rule = StrategyEngine.normalizeRule(
            FHE.fromExternal(inputs[0], proof),
            FHE.fromExternal(inputs[1], proof),
            FHE.fromExternal(inputs[2], proof)
        );
        save(0, rule.condition);
        save(1, rule.threshold);
        save(2, rule.action);
        save(3, StrategyEngine.normalizeAction(FHE.fromExternal(inputs[3], proof)));
    }

    function choose(externalEuint8[13] calldata inputs, bytes calldata proof) external {
        StrategyEngine.Strategy memory strategy;
        for (uint256 i = 0; i < 3; ++i) {
            strategy.rules[i] = StrategyEngine.normalizeRule(
                FHE.fromExternal(inputs[3 * i], proof),
                FHE.fromExternal(inputs[3 * i + 1], proof),
                FHE.fromExternal(inputs[3 * i + 2], proof)
            );
        }
        strategy.defaultAction = StrategyEngine.normalizeAction(FHE.fromExternal(inputs[9], proof));
        save(0, StrategyEngine.choose(
            strategy, FHE.fromExternal(inputs[10], proof),
            FHE.fromExternal(inputs[11], proof), FHE.fromExternal(inputs[12], proof)
        ));
    }

    function resolve(externalEuint8[8] calldata inputs, bytes calldata proof) external {
        euint8[8] memory values;
        for (uint256 i = 0; i < 8; ++i) values[i] = FHE.fromExternal(inputs[i], proof);
        runRound(
            CombatEngine.Fighter(values[0], values[1], values[2]),
            CombatEngine.Fighter(values[3], values[4], values[5]),
            values[6], values[7]
        );
    }

    function advance(externalEuint8[2] calldata inputs, bytes calldata proof) external {
        runRound(
            CombatEngine.Fighter(outputs[0], outputs[1], outputs[2]),
            CombatEngine.Fighter(outputs[3], outputs[4], outputs[5]),
            FHE.fromExternal(inputs[0], proof),
            FHE.fromExternal(inputs[1], proof)
        );
    }

    function runRound(
        CombatEngine.Fighter memory left, CombatEngine.Fighter memory right,
        euint8 leftAction, euint8 rightAction
    ) private {
        (left, right) = CombatEngine.resolve(left, right, leftAction, rightAction);
        save(0, left.health);
        save(1, left.energy);
        save(2, left.previousAction);
        save(3, right.health);
        save(4, right.energy);
        save(5, right.previousAction);
    }
}
