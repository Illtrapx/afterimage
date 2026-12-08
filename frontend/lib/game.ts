export const gameAddress = "0xB98cbFb3F9170B7DeEbBEc7f2d749f2943404466" as const;
export const firstBlock = 12291021n;
export const abi = [
  {
    "inputs": [],
    "name": "InvalidKMSSignatures",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidName",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidResult",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "MissingInputProof",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotOwner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotParticipant",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "SameOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "handle",
        "type": "bytes32"
      },
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      }
    ],
    "name": "SenderNotAllowedToUseHandle",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnknownBattle",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnknownGhost",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "UnknownVersion",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongMode",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongRound",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "WrongStatus",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ZamaProtocolUnsupported",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "battleId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "leftGhost",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "rightGhost",
        "type": "uint256"
      }
    ],
    "name": "BattleCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "battleId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "enum Afterimage.Outcome",
        "name": "outcome",
        "type": "uint8"
      }
    ],
    "name": "BattleFinalized",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "battleId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "resultHandle",
        "type": "bytes32"
      }
    ],
    "name": "BattleResultRequested",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "ghostId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "name",
        "type": "string"
      }
    ],
    "name": "GhostCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "bytes32[]",
        "name": "handlesList",
        "type": "bytes32[]"
      },
      {
        "indexed": false,
        "internalType": "bytes",
        "name": "abiEncodedCleartexts",
        "type": "bytes"
      }
    ],
    "name": "PublicDecryptionVerified",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "battleId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint8",
        "name": "round",
        "type": "uint8"
      }
    ],
    "name": "RoundResolved",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "ghostId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "version",
        "type": "uint256"
      }
    ],
    "name": "StrategyVersionCreated",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "MAX_ROUNDS",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "",
        "type": "uint8"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "uint8",
        "name": "expectedRound",
        "type": "uint8"
      }
    ],
    "name": "advanceGhostBattle",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "battleCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "confidentialProtocolId",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "rightGhostId",
        "type": "uint256"
      }
    ],
    "name": "createBattle",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "externalEuint8[10]",
        "name": "inputs",
        "type": "bytes32[10]"
      },
      {
        "internalType": "bytes",
        "name": "proof",
        "type": "bytes"
      }
    ],
    "name": "createGhost",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "leftGhostId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "rightGhostId",
        "type": "uint256"
      }
    ],
    "name": "createGhostBattle",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "clearValues",
        "type": "bytes"
      },
      {
        "internalType": "bytes",
        "name": "proof",
        "type": "bytes"
      }
    ],
    "name": "finalizeBattle",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "name": "getBattle",
    "outputs": [
      {
        "components": [
          {
            "internalType": "address",
            "name": "leftOwner",
            "type": "address"
          },
          {
            "internalType": "address",
            "name": "rightOwner",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "leftGhost",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "rightGhost",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "leftVersion",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "rightVersion",
            "type": "uint256"
          },
          {
            "internalType": "uint8",
            "name": "roundsPlayed",
            "type": "uint8"
          },
          {
            "internalType": "enum Afterimage.Status",
            "name": "status",
            "type": "uint8"
          },
          {
            "internalType": "enum Afterimage.Outcome",
            "name": "outcome",
            "type": "uint8"
          },
          {
            "internalType": "euint8",
            "name": "resultHandle",
            "type": "bytes32"
          }
        ],
        "internalType": "struct Afterimage.Battle",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "name": "getGhost",
    "outputs": [
      {
        "components": [
          {
            "internalType": "address",
            "name": "owner",
            "type": "address"
          },
          {
            "internalType": "string",
            "name": "name",
            "type": "string"
          },
          {
            "internalType": "uint256",
            "name": "version",
            "type": "uint256"
          }
        ],
        "internalType": "struct GhostRegistry.Ghost",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "ghostId",
        "type": "uint256"
      }
    ],
    "name": "getLeaderboardStats",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "wins",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "losses",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "draws",
            "type": "uint256"
          }
        ],
        "internalType": "struct Afterimage.Record",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "name": "getOwnBattleState",
    "outputs": [
      {
        "components": [
          {
            "internalType": "euint8",
            "name": "health",
            "type": "bytes32"
          },
          {
            "internalType": "euint8",
            "name": "energy",
            "type": "bytes32"
          },
          {
            "internalType": "euint8",
            "name": "previousAction",
            "type": "bytes32"
          }
        ],
        "internalType": "struct CombatEngine.Fighter",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "version",
        "type": "uint256"
      }
    ],
    "name": "getOwnStrategyHandles",
    "outputs": [
      {
        "components": [
          {
            "components": [
              {
                "internalType": "euint8",
                "name": "condition",
                "type": "bytes32"
              },
              {
                "internalType": "euint8",
                "name": "threshold",
                "type": "bytes32"
              },
              {
                "internalType": "euint8",
                "name": "action",
                "type": "bytes32"
              }
            ],
            "internalType": "struct StrategyEngine.Rule[3]",
            "name": "rules",
            "type": "tuple[3]"
          },
          {
            "internalType": "euint8",
            "name": "defaultAction",
            "type": "bytes32"
          }
        ],
        "internalType": "struct StrategyEngine.Strategy",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "ghostCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "name": "requestBattleResult",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "handle",
        "type": "bytes32"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "uint8",
        "name": "expectedRound",
        "type": "uint8"
      },
      {
        "internalType": "externalEuint8",
        "name": "input",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "proof",
        "type": "bytes"
      }
    ],
    "name": "submitMove",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "externalEuint8[10]",
        "name": "inputs",
        "type": "bytes32[10]"
      },
      {
        "internalType": "bytes",
        "name": "proof",
        "type": "bytes"
      }
    ],
    "name": "updateGhostStrategy",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "version",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;
