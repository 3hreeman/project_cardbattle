# Project Instructions: Candy Crush Battle Prototype

This document defines the foundational mandates and workflows for the Candy Crush Battle project. All agent actions must adhere to these rules.

## Core Development Philosophy
- **Refinement First:** Every idea must be refined into a logical game flow. If details are missing or ambiguous, the agent must ask for clarification.
- **Spec-Driven Development:** A detailed specification (Design Document) must be written and stored in the `docs/specs/` directory before any functional code is written.
- **Maintainability & Scalability:** Code must be modular, clean, and designed for future expansion. Avoid monolithic structures.
- **Framework Guidance:** The agent will recommend the most suitable framework based on requirements and handle the initial project setup.
- **Consistency:** All implementations must align with established specifications. If a new request contradicts existing specs, the agent must flag the discrepancy.

## Operational Workflows

### 1. Research & Ideation
- When the user proposes an idea, analyze its impact on game balance, technical feasibility, and user experience.
- Present a refined proposal and request feedback on specific "blind spots."

### 2. Specification Phase
- Create or update documents in `docs/specs/`.
- Documents should cover:
    - Game Mechanics
    - Technical Architecture (Modules, State Management)
    - UI/UX Flow
    - Data Models

### 3. Execution & Implementation
- Use the **Research -> Strategy -> Execution** lifecycle.
- Implement features as independent, reusable modules.
- Ensure all code follows established patterns in the codebase.

### 4. Git & Version Control
- For significant changes (new features, major refactors, spec updates), the agent must explicitly ask the user for permission to commit to the Git repository.
- Commit messages should be clear and descriptive.

## Technical Stack (To be determined per feature/module)
- Recommendations will be provided during the setup phase of each major component.
