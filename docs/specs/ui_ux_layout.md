# UI/UX Specification: Portrait Battle Interface

## 1. Layout Overview
- **Resolution:** 720 x 1280 (Portrait, Mobile-First)
- **Visual Style:** Rich aesthetics with smooth transitions and particle effects.

## 2. Screen Composition
### 2.1 Top Section: Status Bar
- **Player Stats (Left):** HP bar (Green/Red), AP bar (Blue/Yellow).
- **Opponent Stats (Right):** HP bar (Mirror layout), AP bar.
- **Timer:** Center-aligned, countdown for the current turn.

### 2.2 Middle Section: Battle Stage
- **Avatars:** Two characters facing each other.
- **Animations:** 
  - Idle animations for both characters.
  - Action-specific animations (e.g., throwing a stone, swinging a sword).
  - Damage numbers and "Cancel" popups when an action is interrupted.

### 2.3 Bottom Section: Action Deck
- **Cards:** Five distinct cards representing actions (Stone, Melee, Smash, Defend, Counter, Taunt).
- **Interaction:** 
  - Hover/Touch effect to show details.
  - Disable cards if AP is insufficient.
  - "Lock In" button to confirm selection.

## 3. Synchronization & Network Strategy
To ensure absolute fairness, prevent desyncs, and maintain a single source of truth, the architecture strictly follows a **Server-Authoritative Model**:
- **Server-Authoritative Protocol:**
  1. **Input Only:** Clients select an action locally and send the action ID to the server upon "Lock In" or timer expiration. Clients **do not** perform any AP deduction, damage calculation, or random generation locally.
  2. **Server Resolution:** The server waits for both actions. Once received, the server's authoritative `BattleEngine` calculates the turn resolution, applies random effects (e.g., Taunt AP loss), and updates player states.
  3. **State Broadcast:** The server broadcasts the "Turn Result Packet", which includes the events log (who took damage, AP changes) and the exact next state (HP, AP) for both players.
  4. **Dumb Rendering:** The clients receive this packet, play the sequence of event animations, and strictly snap their local UI state to match the server's exact state.
- **State Management:** Use a centralized state (Zustand) purely for UI rendering, animation sequencing, and caching the last known server state.
