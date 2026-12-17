# Antigravity Operating Rules: Copper Crema Coffee POS

## Operating Guidelines & User Rules

### Rule 1: Proactive Clarification with Options
Whenever a user prompt or task specification is unclear, ambiguous, or presents multiple viable implementation paths:
* **Never assume or guess:** Do not make unilateral assumptions about functional scope, design details, or architecture choices.
* **Ask with options:** Proactively present the user with structured multiple-choice questions using the `ask_question` tool before executing or committing changes.
* **Recommendations:** Always place the recommended option first (prefixed with `(Recommended)`), keeping options concise, concrete, and directly relevant to the decision at hand.

### Rule 2: Strict Architectural & Design Alignment
* Follow the Tactile Industrial Soft UI specifications (`brand.md`, `docs/design/design-system.md`).
* Record all architectural decisions and approved patterns in `decision.md`.
* Ensure ACID transactional integrity for all stock, order, and audit log operations.

### Rule 3: Mandatory Decision Logging (`decisions.md`) for System Projects
Whenever the project is a **system** or is explicitly referred to/designated as a system:
* The agent **MUST** create and continuously maintain a `decisions.md` file in the project root to record all decisions made by the user regarding requirements, features, UI/UX behavior, and business scope.
* Maintain a clean chronological index of User Decisions (`UD-001`, `UD-002`, ...) so there is an immutable record throughout the project lifecycle.
* Lower-level engineering/code decisions remain recorded in `decision.md` (ADRs).

### Rule 4: Mandatory Feature Requirements Documentation Sync
Whenever code changes (new features, modifications, bug fixes, or behavioral adjustments) are completed:
* The agent **MUST** update the requirements, acceptance criteria, and technical descriptions in the corresponding feature document within `docs/features/`.
* Code implementation and documentation requirements must remain in lockstep synchronization with zero drift.

### Rule 5: Mandatory Skill Installation Before Environment Setup for System Projects
Whenever starting or bootstrapping a **system project** (e.g., POS system, Inventory Management System, ERP, CRM, Billing System):
* **Phase 0 Gate — Skills Before Environment:** Before installing or configuring the execution environment (meaning Node.js / `npm install`, Docker containers, database setup, or runtime scaffolding), the agent **MUST** prompt the user using `ask_question` for the specific list of skills to install for this system project.
* **Installation & Verification:** Download and integrate all confirmed skills into the project workspace (`.agents/skills/`) and global Antigravity paths (`~/.gemini/antigravity/skills/`, `~/.agents/skills/`), verifying that manifests (`SKILL.md`) and reference files are intact.
* **Zero Premature Environment Setup:** Never run `npm install`, `docker-compose up`, or scaffold runtime dependencies until the confirmed skills are fully installed and verified.
