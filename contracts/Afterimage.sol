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

    struct Record {
        uint256 wins;
        uint256 losses;
        uint256 draws;
    }

    uint256 public battleCount;
    mapping(uint256 => Battle) private _battles;
    mapping(uint256 => BattleState) private _states;
    mapping(uint256 => Record) private _records;

    error UnknownBattle();
    error SameOwner();
    error NotParticipant();
    error WrongMode();
    error WrongStatus();
    error WrongRound();
    error InvalidResult();

    event BattleCreated(uint256 indexed battleId, uint256 indexed leftGhost, uint256 indexed rightGhost);
    event RoundResolved(uint256 indexed battleId, uint8 round);
    event BattleResultRequested(uint256 indexed battleId, bytes32 resultHandle);
    event BattleFinalized(uint256 indexed battleId, Outcome outcome);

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

    /// @notice Releases only the outcome after all eight rounds have resolved.
    function requestBattleResult(uint256 id) external returns (bytes32 handle) {
        Battle storage battle = _battle(id);
        if (battle.status != Status.AwaitingRequest) revert WrongStatus();
        BattleState storage state = _states[id];
        euint8 rightOrDraw = FHE.select(
            FHE.gt(state.right.health, state.left.health),
            FHE.asEuint8(uint8(Outcome.Right)),
            FHE.asEuint8(uint8(Outcome.Draw))
        );
        euint8 outcome = FHE.select(
            FHE.gt(state.left.health, state.right.health),
            FHE.asEuint8(uint8(Outcome.Left)),
            rightOrDraw
        );
        // The two health handles are bound to this deployment, battle and side.
        // Both comparisons incorporate them into the outcome's handle.
        battle.resultHandle = outcome;
        battle.status = Status.AwaitingProof;
        FHE.allowThis(outcome);
        FHE.makePubliclyDecryptable(outcome);
        handle = FHE.toBytes32(outcome);
        emit BattleResultRequested(id, handle);
    }

    function finalizeBattle(uint256 id, bytes calldata clearValues, bytes calldata proof) external {
        Battle storage battle = _battle(id);
        if (battle.status != Status.AwaitingProof) revert WrongStatus();
        if (clearValues.length != 32) revert InvalidResult();
        bytes32[] memory handles = new bytes32[](1);
        handles[0] = FHE.toBytes32(battle.resultHandle);
        FHE.checkSignatures(handles, clearValues, proof);

        uint8 value = abi.decode(clearValues, (uint8));
        if (value > uint8(Outcome.Right)) revert InvalidResult();
        Outcome outcome = Outcome(value);
        battle.outcome = outcome;
        battle.status = Status.Finalized;
        if (battle.leftGhost != 0) _record(battle.leftGhost, outcome, Outcome.Left);
        _record(battle.rightGhost, outcome, Outcome.Right);
        emit BattleFinalized(id, outcome);
    }

    function getLeaderboardStats(uint256 ghostId) external view returns (Record memory) {
        _ghost(ghostId);
        return _records[ghostId];
    }

    function _record(uint256 ghostId, Outcome outcome, Outcome side) private {
        Record storage record = _records[ghostId];
        if (outcome == Outcome.Draw) ++record.draws;
        else if (outcome == side) ++record.wins;
        else ++record.losses;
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
        _saveState(id, _battles[id], _initialFighter(), _initialFighter());
        emit BattleCreated(id, leftGhost, rightGhost);
    }

    function _initialFighter() private returns (CombatEngine.Fighter memory) {
        // Trivial encryption has reproducible handles. A fresh, contract-only handle
        // keeps each fighter's ACL grants separate, even when the starting values are equal.
        euint8 zero = FHE.min(FHE.randEuint8(), 0);
        return CombatEngine.Fighter(
            FHE.add(zero, 100),
            FHE.add(zero, 2),
            FHE.add(zero, CombatEngine.NONE)
        );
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
