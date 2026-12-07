// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, ebool, euint8} from "@fhevm/solidity/lib/FHE.sol";

library CombatEngine {
    uint8 internal constant STRIKE = 0;
    uint8 internal constant HEAVY = 1;
    uint8 internal constant SHIELD = 2;
    uint8 internal constant CHARGE = 3;
    uint8 internal constant NONE = 4;

    struct Fighter {
        euint8 health;
        euint8 energy;
        euint8 previousAction;
    }

    struct Intent {
        euint8 action;
        euint8 damage;
        euint8 nextEnergy;
        ebool shield;
    }

    function plan(euint8 requested, euint8 energy) private returns (Intent memory intent) {
        euint8 zero = FHE.asEuint8(0);
        euint8 cost = FHE.select(FHE.eq(requested, STRIKE), FHE.asEuint8(1), zero);
        cost = FHE.select(FHE.eq(requested, HEAVY), FHE.asEuint8(2), cost);
        ebool insufficient = FHE.lt(energy, cost);
        intent.action = FHE.select(insufficient, FHE.asEuint8(CHARGE), requested);
        euint8 paid = FHE.select(insufficient, zero, cost);
        euint8 charged = FHE.min(FHE.add(energy, 2), 4);
        intent.nextEnergy = FHE.select(FHE.eq(intent.action, CHARGE), charged, FHE.sub(energy, paid));
        intent.damage = FHE.select(FHE.eq(intent.action, STRIKE), FHE.asEuint8(20), zero);
        intent.damage = FHE.select(FHE.eq(intent.action, HEAVY), FHE.asEuint8(35), intent.damage);
        intent.shield = FHE.eq(intent.action, SHIELD);
    }

    function applyIntent(Fighter memory beforeRound, Intent memory own, euint8 incoming, ebool active)
        private returns (Fighter memory)
    {
        euint8 damage = FHE.select(own.shield, FHE.asEuint8(0), incoming);
        euint8 nextHealth = FHE.sub(beforeRound.health, FHE.min(beforeRound.health, damage));
        return Fighter(
            FHE.select(active, nextHealth, beforeRound.health),
            FHE.select(active, own.nextEnergy, beforeRound.energy),
            FHE.select(active, own.action, beforeRound.previousAction)
        );
    }

    function resolve(Fighter memory left, Fighter memory right, euint8 leftAction, euint8 rightAction)
        internal returns (Fighter memory, Fighter memory)
    {
        ebool active = FHE.and(FHE.ne(left.health, 0), FHE.ne(right.health, 0));
        Intent memory leftIntent = plan(leftAction, left.energy);
        Intent memory rightIntent = plan(rightAction, right.energy);
        return (
            applyIntent(left, leftIntent, rightIntent.damage, active),
            applyIntent(right, rightIntent, leftIntent.damage, active)
        );
    }
}
