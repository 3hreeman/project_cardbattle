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
To minimize server load and ensure "live" feeling without high-frequency polling:
- **Lock-and-Sync Protocol:**
  1. Both clients select an action locally.
  2. Once "Locked In" or Timer expires, the action ID is sent to the server.
  3. Server waits for both actions, then broadcasts the "Turn Result Packet" (Player A Action, Player B Action, Random Seed).
  4. Both clients run the **identical BattleEngine simulation** locally to show the same outcome.
- **State Management:** Use a centralized state (Zustand) to handle the lock-in status and animation sequences.
