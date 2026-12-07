// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {GhostRegistry} from "./GhostRegistry.sol";
import {CombatEngine} from "./libraries/CombatEngine.sol";
import {StrategyEngine} from "./libraries/StrategyEngine.sol";

contract Afterimage is GhostRegistry {
    uint8 public constant MAX_ROUNDS = 8;

    enum Status { Active, AwaitingRequest, AwaitingProof, Finalized }
    enum Outcome { Draw, Left, Right, Undecided }

    struct Battle {
        address leftOwner;
        address rightOwner;
        uint256 leftGhost; // Zero identifies a human challenger.
        uint256 rightGhost;
        uint256 leftVersion;
        uint256 rightVersion;
        uint8 roundsPlayed;
        Status status;
        Outcome outcome;
        euint8 resultHandle;
    }

    struct BattleState {
        CombatEngine.Fighter left;
        CombatEngine.Fighter right;
    }

    uint256 public battleCount;
    mapping(uint256 => Battle) private _battles;
    mapping(uint256 => BattleState) private _states;

    error UnknownBattle();
    error SameOwner();
    error NotParticipant();
    error WrongMode();
    error WrongStatus();
    error WrongRound();

    event BattleCreated(uint256 indexed battleId, uint256 indexed leftGhost, uint256 indexed rightGhost);
    event RoundResolved(uint256 indexed battleId, uint8 round);

    function createBattle(uint256 rightGhostId) external returns (uint256) {
        return _createBattle(msg.sender, 0, 0, rightGhostId);
    }

    function createGhostBattle(uint256 leftGhostId, uint256 rightGhostId) external returns (uint256) {
        Ghost storage leftGhost = _ghost(leftGhostId);
        if (leftGhost.owner != msg.sender) revert NotOwner();
        return _createBattle(msg.sender, leftGhostId, leftGhost.version, rightGhostId);
    }

    function getBattle(uint256 id) external view returns (Battle memory) {
        return _battle(id);
    }

    function getOwnBattleState(uint256 id) external view returns (CombatEngine.Fighter memory) {
        Battle storage battle = _battle(id);
        if (msg.sender == battle.leftOwner) return _states[id].left;
        if (msg.sender == battle.rightOwner) return _states[id].right;
        revert NotParticipant();
    }

    /// @param expectedRound The 1-based round this transaction is intended to resolve.
    function submitMove(uint256 id, uint8 expectedRound, externalEuint8 input, bytes calldata proof) external {
        Battle storage battle = _activeRound(id, expectedRound);
        if (battle.leftGhost != 0) revert WrongMode();
        if (msg.sender != battle.leftOwner) revert NotParticipant();
        if (proof.length == 0) revert MissingInputProof();
        euint8 move = StrategyEngine.normalizeAction(FHE.fromExternal(input, proof));
        _resolveRound(id, battle, move);
    }

    function advanceGhostBattle(uint256 id, uint8 expectedRound) external {
        Battle storage battle = _activeRound(id, expectedRound);
        if (battle.leftGhost == 0) revert WrongMode();
        BattleState storage state = _states[id];
        euint8 move = StrategyEngine.choose(
            _strategies[battle.leftGhost][battle.leftVersion],
            state.left.health,
            state.left.energy,
            state.right.previousAction
        );
        _resolveRound(id, battle, move);
    }

    function _createBattle(address leftOwner, uint256 leftGhost, uint256 leftVersion, uint256 rightGhost)
        private returns (uint256 id)
    {
        Ghost storage right = _ghost(rightGhost);
        if (leftOwner == right.owner) revert SameOwner();
        id = ++battleCount;
        _battles[id] = Battle(
            leftOwner, right.owner, leftGhost, rightGhost, leftVersion, right.version,
            0, Status.Active, Outcome.Undecided, euint8.wrap(bytes32(0))
        );
        _saveState(id, _battles[id], _initialFighter(id, 0), _initialFighter(id, 1));
        emit BattleCreated(id, leftGhost, rightGhost);
    }

    function _initialFighter(uint256 id, uint8 side) private returns (CombatEngine.Fighter memory) {
        // The initial values are public. Salt their handles per deployment, battle, side and field
        // so persistent ACLs on an equal-valued field cannot carry into a different context.
        return CombatEngine.Fighter(
            _initialField(id, side, 0, 100),
            _initialField(id, side, 1, 2),
            _initialField(id, side, 2, CombatEngine.NONE)
        );
    }

    function _initialField(uint256 id, uint8 side, uint8 field, uint8 value) private returns (euint8) {
        uint256 domain = uint256(keccak256(abi.encode(address(this), id, side, field))) & ~uint256(255);
        // Casting to euint8 retains the known initial value and creates a distinct handle.
        return FHE.asEuint8(FHE.asEuint256(domain | value));
    }

    function _battle(uint256 id) private view returns (Battle storage battle) {
        battle = _battles[id];
        if (battle.leftOwner == address(0)) revert UnknownBattle();
    }

    function _activeRound(uint256 id, uint8 expectedRound) private view returns (Battle storage battle) {
        battle = _battle(id);
        if (battle.status != Status.Active) revert WrongStatus();
        if (expectedRound != battle.roundsPlayed + 1) revert WrongRound();
    }

    function _resolveRound(uint256 id, Battle storage battle, euint8 leftMove) private {
        BattleState storage state = _states[id];
        euint8 rightMove = StrategyEngine.choose(
            _strategies[battle.rightGhost][battle.rightVersion],
            state.right.health,
            state.right.energy,
            state.left.previousAction
        );
        (CombatEngine.Fighter memory left, CombatEngine.Fighter memory right) =
            CombatEngine.resolve(state.left, state.right, leftMove, rightMove);
        _saveState(id, battle, left, right);
        uint8 round = ++battle.roundsPlayed;
        if (round == MAX_ROUNDS) battle.status = Status.AwaitingRequest;
        emit RoundResolved(id, round);
    }

    function _saveState(
        uint256 id,
        Battle storage battle,
        CombatEngine.Fighter memory left,
        CombatEngine.Fighter memory right
    ) private {
        _states[id] = BattleState(left, right);
        _grantPrivate(left.health, battle.leftOwner);
        _grantPrivate(left.energy, battle.leftOwner);
        _grantPrivate(left.previousAction, battle.leftOwner);
        _grantPrivate(right.health, battle.rightOwner);
        _grantPrivate(right.energy, battle.rightOwner);
        _grantPrivate(right.previousAction, battle.rightOwner);
    }
}
