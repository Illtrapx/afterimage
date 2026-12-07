// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {StrategyEngine} from "../libraries/StrategyEngine.sol";
import {CombatEngine} from "../libraries/CombatEngine.sol";

/// @dev Benchmark fixture. Each participant submits an independent encrypted strategy once.
contract RoundSpike is ZamaEthereumConfig {
    StrategyEngine.Strategy[2] private strategies;
    CombatEngine.Fighter[2] private fighters;
    address[2] private owners;
    uint8 private participants;
    uint8 public round;

    function join(externalEuint8[10] calldata inputs, bytes calldata proof) external {
        require(participants < 2);
        uint8 side = participants++;
        owners[side] = msg.sender;
        StrategyEngine.Strategy storage strategy = strategies[side];
        for (uint256 i = 0; i < 3; ++i) {
            StrategyEngine.Rule memory rule = StrategyEngine.normalizeRule(
                FHE.fromExternal(inputs[i * 3], proof),
                FHE.fromExternal(inputs[i * 3 + 1], proof),
                FHE.fromExternal(inputs[i * 3 + 2], proof)
            );
            strategy.rules[i] = rule;
            grant(rule.condition, msg.sender);
            grant(rule.threshold, msg.sender);
            grant(rule.action, msg.sender);
        }
        strategy.defaultAction = StrategyEngine.normalizeAction(FHE.fromExternal(inputs[9], proof));
        grant(strategy.defaultAction, msg.sender);
        save(side, CombatEngine.Fighter(FHE.asEuint8(100), FHE.asEuint8(2), FHE.asEuint8(4)));
    }

    function grant(euint8 value, address owner) private {
        FHE.allowThis(value);
        FHE.allow(value, owner);
    }

    function save(uint8 side, CombatEngine.Fighter memory fighter) private {
        fighters[side] = fighter;
        grant(fighter.health, owners[side]);
        grant(fighter.energy, owners[side]);
        grant(fighter.previousAction, owners[side]);
    }

    function advance(uint8 rounds) external {
        require(participants == 2 && rounds >= 1 && rounds <= 3 && round + rounds <= 8);
        CombatEngine.Fighter memory left = fighters[0];
        CombatEngine.Fighter memory right = fighters[1];
        for (uint8 i = 0; i < rounds; ++i) {
            euint8 leftAction = StrategyEngine.choose(strategies[0], left.health, left.energy, right.previousAction);
            euint8 rightAction = StrategyEngine.choose(strategies[1], right.health, right.energy, left.previousAction);
            (left, right) = CombatEngine.resolve(left, right, leftAction, rightAction);
        }
        save(0, left);
        save(1, right);
        round += rounds;
    }
}
