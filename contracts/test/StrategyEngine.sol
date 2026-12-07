// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, ebool, euint8} from "@fhevm/solidity/lib/FHE.sol";

library StrategyEngine {
    uint8 internal constant HEALTH_BELOW = 0;
    uint8 internal constant ENERGY_BELOW = 1;
    uint8 internal constant PREVIOUS_EQUALS = 2;
    uint8 internal constant HEALTH_ABOVE = 3;
    uint8 internal constant ALWAYS = 4;
    uint8 internal constant DISABLED = 5;

    struct Rule {
        euint8 condition;
        euint8 threshold;
        euint8 action;
    }

    struct Strategy {
        Rule[3] rules;
        euint8 defaultAction;
    }

    function normalizeAction(euint8 action) internal returns (euint8) {
        // The last valid action is CHARGE (3), also the fallback for invalid IDs.
        return FHE.min(action, 3);
    }

    function normalizeRule(euint8 condition, euint8 threshold, euint8 action) internal returns (Rule memory) {
        euint8 cap = FHE.select(FHE.eq(condition, ENERGY_BELOW), FHE.asEuint8(4), FHE.asEuint8(100));
        cap = FHE.select(FHE.eq(condition, PREVIOUS_EQUALS), FHE.asEuint8(3), cap);
        return Rule(FHE.min(condition, DISABLED), FHE.min(threshold, cap), normalizeAction(action));
    }

    function choose(Strategy memory strategy, euint8 health, euint8 energy, euint8 opponentPreviousAction)
        internal returns (euint8 action)
    {
        action = strategy.defaultAction;
        // Lower indexes override later matches. Every condition is evaluated for every rule.
        for (uint256 i = 3; i > 0; --i) {
            Rule memory rule = strategy.rules[i - 1];
            ebool belowHealth = FHE.and(FHE.eq(rule.condition, HEALTH_BELOW), FHE.lt(health, rule.threshold));
            ebool belowEnergy = FHE.and(FHE.eq(rule.condition, ENERGY_BELOW), FHE.lt(energy, rule.threshold));
            ebool previous = FHE.and(FHE.eq(rule.condition, PREVIOUS_EQUALS), FHE.eq(opponentPreviousAction, rule.threshold));
            ebool aboveHealth = FHE.and(FHE.eq(rule.condition, HEALTH_ABOVE), FHE.gt(health, rule.threshold));
            ebool matched = FHE.or(FHE.or(belowHealth, belowEnergy), FHE.or(previous, aboveHealth));
            matched = FHE.or(matched, FHE.eq(rule.condition, ALWAYS));
            action = FHE.select(matched, rule.action, action);
        }
    }
}
