// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {StrategyEngine} from "./libraries/StrategyEngine.sol";

abstract contract GhostRegistry is ZamaEthereumConfig {
    struct Ghost {
        address owner;
        string name;
        uint256 version;
    }

    uint256 public ghostCount;
    mapping(uint256 => Ghost) private _ghosts;
    mapping(uint256 => mapping(uint256 => StrategyEngine.Strategy)) internal _strategies;

    error UnknownGhost();
    error UnknownVersion();
    error NotOwner();
    error InvalidName();
    error MissingInputProof();

    event GhostCreated(uint256 indexed ghostId, address indexed owner, string name);
    event StrategyVersionCreated(uint256 indexed ghostId, uint256 indexed version);

    /// @param inputs Three ordered (condition, threshold, action) triples, then the default action.
    function createGhost(string calldata name, externalEuint8[10] calldata inputs, bytes calldata proof)
        external returns (uint256 id)
    {
        if (bytes(name).length == 0 || bytes(name).length > 64) revert InvalidName();
        id = ++ghostCount;
        _ghosts[id] = Ghost(msg.sender, name, 1);
        _writeStrategy(id, 1, inputs, proof);
        emit GhostCreated(id, msg.sender, name);
    }

    function updateGhostStrategy(uint256 id, externalEuint8[10] calldata inputs, bytes calldata proof)
        external returns (uint256 version)
    {
        Ghost storage ghost = _ghost(id);
        if (ghost.owner != msg.sender) revert NotOwner();
        version = ++ghost.version;
        _writeStrategy(id, version, inputs, proof);
    }

    function getGhost(uint256 id) external view returns (Ghost memory) {
        return _ghost(id);
    }

    function getOwnStrategyHandles(uint256 id, uint256 version) external view returns (StrategyEngine.Strategy memory) {
        Ghost storage ghost = _ghost(id);
        if (msg.sender != ghost.owner) revert NotOwner();
        if (version == 0 || version > ghost.version) revert UnknownVersion();
        return _strategies[id][version];
    }

    function _ghost(uint256 id) internal view returns (Ghost storage ghost) {
        ghost = _ghosts[id];
        if (ghost.owner == address(0)) revert UnknownGhost();
    }

    function _grantPrivate(euint8 value, address viewer) internal {
        FHE.allowThis(value);
        FHE.allow(value, viewer);
    }

    function _writeStrategy(uint256 id, uint256 version, externalEuint8[10] calldata inputs, bytes calldata proof)
        private
    {
        if (proof.length == 0) revert MissingInputProof();
        StrategyEngine.Strategy storage strategy = _strategies[id][version];
        for (uint256 i = 0; i < 3; ++i) {
            StrategyEngine.Rule memory rule = StrategyEngine.normalizeRule(
                FHE.fromExternal(inputs[3 * i], proof),
                FHE.fromExternal(inputs[3 * i + 1], proof),
                FHE.fromExternal(inputs[3 * i + 2], proof)
            );
            strategy.rules[i] = rule;
            _grantPrivate(rule.condition, msg.sender);
            _grantPrivate(rule.threshold, msg.sender);
            _grantPrivate(rule.action, msg.sender);
        }
        strategy.defaultAction = StrategyEngine.normalizeAction(FHE.fromExternal(inputs[9], proof));
        _grantPrivate(strategy.defaultAction, msg.sender);
        emit StrategyVersionCreated(id, version);
    }
}
