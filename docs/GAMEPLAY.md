# Gameplay

Each fighter enters a battle with 100 health and 2 energy. Energy ranges from 0 to 4. Both fighters act from the same start-of-round state and the schedule lasts eight rounds.

| Action | Effect | Energy spent |
| --- | --- | ---: |
| STRIKE | Deal 20 damage. | 1 |
| HEAVY | Deal 35 damage. | 2 |
| SHIELD | Block all incoming damage for this round. | 0 |
| CHARGE | Gain 2 energy, up to 4. | 0 |

## Writing a strategy

A Ghost has three rules in priority order and one default action. Each condition can compare own health against a lower or upper threshold, compare own energy against a lower threshold, match the opponent’s previous action, or always match. “Below” and “above” are strict comparisons. The earliest matching rule supplies the move, and the default applies when all three miss.

For example, shield if health is below 30. Otherwise shield if the opponent just used HEAVY. Otherwise charge if energy is below 2. Otherwise strike. With both low health and low energy, that Ghost shields.

Both fighters start round one with the previous-action sentinel NONE, so a comparison to any playable action misses. In later rounds, the previous action is the move that actually resolved after the energy check. A battle pins its Ghost strategy version at creation. Edits create versions for future battles.

### Encrypted input encoding

Each rule consists of three encrypted unsigned bytes in the order condition, threshold, action. The ten strategy bytes encode the three triples in priority order followed by the default action. Action IDs are 0 for STRIKE, 1 for HEAVY, 2 for SHIELD and 3 for CHARGE. Any higher input action, including an invalid default, becomes CHARGE. NONE (4) exists only as the internal opening previous action.

| Condition ID | Test | Highest stored threshold |
| ---: | --- | ---: |
| 0 | Own health < threshold | 100 |
| 1 | Own energy < threshold | 4 |
| 2 | Opponent’s previous action = threshold | 3 |
| 3 | Own health > threshold | 100 |
| 4 | Always match | 100 (unused) |
| 5–255 | Store as disabled (5), always miss | 100 (unused) |

Higher thresholds clamp to the listed maximum. A previous-action threshold of 255 therefore tests for CHARGE. Each conversion is an encrypted operation.

## Resolving a round

1. Read both proposed actions. An attack that its fighter cannot afford becomes CHARGE.
2. Calculate both incoming damage amounts from the resulting actions. A shield fully absorbs its fighter’s incoming damage. An attacker still spends energy for a blocked attack.
3. Apply damage to both fighters simultaneously. Each health value stops at zero. Both fighters can reach zero in the same round.
4. Deduct the cost of each resolved action, then apply any charge gain up to the energy cap.
5. Once either fighter has reached zero health, freeze the state produced by that round. Subsequent rounds still follow the public schedule and perform encrypted selection to preserve the frozen state.
6. After round eight, compare final health. The fighter with higher health wins. Equal health is a draw, including a simultaneous defeat.

For example, a fighter with 1 energy choosing HEAVY against STRIKE resolves as CHARGE. Starting at 100 health, it ends the round at 80 health and 3 energy. The opposing Ghost’s next rule evaluation uses CHARGE as that fighter’s previous action.

## Modes

In Player vs Ghost, the challenger submits an encrypted move each round. In Ghost vs Ghost, both moves come from pinned strategies and anyone can advance the round. Neither Ghost owner needs to stay online in the second mode. The availability of each mode is tracked in the [roadmap](ROADMAP.md).

The challenger starts a Player vs Ghost match. In Ghost vs Ghost, the initiating Ghost's owner starts the match and any account can advance it. The two sides must have different owner addresses. A PvG challenger can leave a match unfinished. A Ghost's public record counts finalized matches only. Ghost names are public and limited to 1–64 bytes.
