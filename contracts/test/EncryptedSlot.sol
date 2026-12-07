// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, euint8, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @dev Foundation fixture. Tests exercise permissions through the official FHEVM plugin.
contract EncryptedSlot is ZamaEthereumConfig {
    mapping(address => euint8) public slots;

    function store(externalEuint8 input, bytes calldata proof) external {
        euint8 value = FHE.fromExternal(input, proof);
        slots[msg.sender] = value;
        FHE.allowThis(value);
        FHE.allow(value, msg.sender);
    }
}
