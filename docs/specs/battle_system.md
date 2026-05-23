# Game Specification: AP-Based Priority Battle System

## 1. Core Mechanics
- **Genre:** 1:1 Simultaneous Turn-Based Web Battle
- **Core Loop:** 
  1. Planning Phase: Both players secretly choose an Action based on their available AP.
  2. Resolution Phase: Actions are revealed and executed in order of Priority.
- **Resolution Logic:** 
  - **Priority:** Lower number executes first.
  - **Cancelation:** If a player takes damage before their action executes, their action is canceled (AP is still consumed).
  - **Simultaneous Action:** If both players have the same priority and hit each other, both take damage and both actions are canceled for subsequent priorities.

## 2. Stat System (Scalable Design)
To allow for future expansion, base stats map to derived combat stats.

### 2.1 Base Stats
- **STR (Strength):** Influences physical damage.
- **DEX (Dexterity):** Influences speed/priority and accuracy (TBD).
- **CON (Constitution):** Influences maximum HP and defense.

### 2.2 Derived Formulas (Temporary Simple Formulas)
- **Max HP:** `CON * 10` (Default CON 10 = 100 HP)
- **Attack Power (ATK):** `STR * 2` (Default STR 10 = 20 ATK)
- **Defense (DEF):** `CON * 0.5` (Reduces flat damage)
- **Initial AP:** 10 / **Max AP:** 20 / **AP Regen:** 5 per turn.

## 3. Action List & Priority

| Action | Cost (AP) | Priority | Damage Multiplier | Effect |
| :--- | :---: | :---: | :---: | :--- |
| **방어 (Defend)** | 3 | 0 (Stance) | - | Reduces Melee damage by 50%. Bypassed by Smash. |
| **반격 (Counter)** | 5 | 0 (Stance) | - | If hit by Melee/Smash, nullify and reflect 100% damage. |
| **돌던지기 (Stone)** | 3 | 1 | 0.3x ATK | Very fast, low damage. Good for canceling. |
| **근접 공격 (Melee)** | 3 | 2 | 1.0x ATK | Standard attack. |
| **강타 (Smash)** | 5 | 3 | 2.0x ATK | Slow but heavy. Breaks Defend. |
| **도발 (Taunt)** | 0 | 5 (Lowest) | - | Enemy AP -(1~3). Takes 1.5x damage if hit. |

## 4. Combat Resolution Rules
- **Priority 0 (Stances):** Defend and Counter are active from the start of the resolution phase.
- **Cancelation Example:** Player A (Stone, P1) vs Player B (Melee, P2). Stone hits first, Player B's Melee is canceled.
- **Draw Example:** Both Player A and B choose Melee (P2). Both take 1.0x ATK damage simultaneously.
