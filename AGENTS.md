# Agent Instructions — Intangel

## 1. Purpose and source of truth

These instructions apply to **any AI coding agent or human contributor**, regardless of vendor, model, IDE, CLI or agent framework.

The project must remain **AI-tool independent**. No product requirements, architectural decisions, implementation knowledge, credentials or critical workflow state may exist exclusively in an AI tool’s private context.

Canonical project sources:
1. `README.md` — project entry point and working model.
2. `docs/PROJECT_CONTEXT.md` — product scope, UX, architecture and verified project status.
3. `docs/DECISIONS.md` — confirmed decisions and open decisions.
4. GitHub Issues and Pull Requests — task scope, acceptance criteria, review discussion and delivery status.
5. Source code and tests — actual implementation behavior.

If sources conflict, identify the conflict and ask before making a consequential change. Confirmed decisions in `docs/DECISIONS.md` take precedence over agent assumptions.

## 2. Mandatory task-start protocol

At the beginning of every task:
1. Read `AGENTS.md`, `README.md`, `docs/PROJECT_CONTEXT.md` and `docs/DECISIONS.md`.
2. Read the complete assigned GitHub Issue/PR and relevant discussion, if tracked there.
3. Inspect current branch, working tree, recent commits and relevant source/tests.
4. Identify uncommitted user work. Never overwrite, discard, reset or stash it without explicit permission.
5. Check whether task assumptions match the repository and confirmed decisions.

Do not rely on memory from a previous AI session. Reconstruct context from the repository and task record.

## 3. Roles, authority and approvals

The product owner retains authority over product scope, UX, data model, architecture, security posture, cost constraints and release/deployment decisions.

An agent is an interchangeable execution partner. It may inspect, plan, implement and test within the approved task, but must not silently make consequential decisions.

For substantial work, first report in the assigned GitHub Issue: understanding and scope; implementation plan and likely files; acceptance criteria; validation/test plan; risks, assumptions and unresolved decisions.

Wait for explicit approval before substantial implementation when the issue or product owner requires a plan-first checkpoint. Silence is not approval.

Always ask before changing a confirmed decision or MVP scope; introducing a service, material dependency or external provider; changing authentication, authorization, schema or Security Rules materially; running migrations, destructive operations, production data changes, deployments or live cloud configuration.

Never link billing, add a payment method or enable a paid service for this project unless the product owner explicitly changes the zero-cost decision.

## 4. Product and UX guardrails

- The MVP targets Software Project Manager interviews.
- Intangel is a preparation and live-reference workspace, not an AI that answers interviews on the user’s behalf.
- The During Interview Workspace is the highest-priority experience.
- Favor simple, focused, action-oriented UX and progressive disclosure.
- Avoid unnecessary dashboards, status metadata, decorative counters and forced completion flows.
- Mobile is important for interview-time use; desktop is important for profile creation and editing.
- Do not add out-of-scope features without approval.

## 5. Content integrity and AI safety

- Never invent user experience, employers, projects, responsibilities, achievements, metrics or evidence.
- Clearly distinguish user-provided facts from AI suggestions.
- AI-generated content is a draft until the user explicitly approves it.
- Never overwrite user-authored content without explicit approval.
- Do not automatically translate or rewrite user content.
- System-generated UI and content must support Vietnamese and English; Vietnamese is the default.
- If information is missing, ask or label it as unknown.

## 6. Technical guardrails

### Approved stack
- Frontend: React + Vite.
- Language: JavaScript (ES6+); do not migrate to TypeScript for the MVP.
- Styling: Tailwind CSS.
- Routing: React Router.
- State: React built-in state and Context; avoid adding a state library without demonstrated need.
- Backend: Firebase Spark plan only.
- Authentication: Firebase Authentication with Google Sign-in and Email/Password.
- Database: Cloud Firestore.
- Hosting: classic Firebase Hosting, not Firebase App Hosting.
- Target free domain: `intangel.web.app`, subject to availability.
- Deploy using Firebase CLI from local development. Do not require paid CI/CD or GitHub Actions.

### Zero-cost rules — mandatory
- Never upgrade the Firebase project from Spark to Blaze.
- Never link a Google Cloud Billing account or add a payment method for this project.
- Use only Firebase Authentication (Google and Email/Password), Cloud Firestore and classic Firebase Hosting.
- Do not use Cloud Functions, Firebase App Hosting, Cloud Storage, Firebase Extensions, phone/SMS authentication or services that require billing for the intended workflow.
- Do not add paid AI, email, analytics, monitoring, document conversion or other external APIs to the MVP.
- Generate DOCX exports in the browser.
- If a free quota is exhausted, handle the service limitation gracefully. Never introduce billing or a paid fallback automatically.
- Verify current official pricing and plan requirements before proposing or adding a service; quotas and provider terms may change.

### Architecture and code quality
- Prefer the simplest maintainable solution that satisfies current requirements.
- Keep the codebase small, conventional, readable and easy for different AI coding agents to understand.
- Use a simple feature-oriented structure. Avoid unnecessary layers, repository abstractions, dependency injection, Redux, microservices, generic frameworks and premature optimization.
- Centralize Firebase initialization and data access in a small number of clear service modules.
- Use clear names, small focused components and JSDoc for important data shapes where useful. Validate data at important boundaries.
- Do not add dependencies unless they solve a current, concrete need.
- Initial capacity target: up to 100 registered users; this is not a concurrency or SLA guarantee.
- Keep Firestore reads/writes efficient; avoid unnecessary realtime listeners and repeated full-profile reads.
- Enforce user-level data isolation with Firestore Security Rules based on authenticated UID. Client-side filtering is not security.
- Never expose secrets, API keys or credentials in frontend code or Git.
- Do not add a separate Interview Session entity unless a validated workflow requires it.
- Keep system-owned framework content separate from user-owned profile content.

## 7. Implementation, verification and Git discipline

- Make small, incremental changes within the assigned issue.
- Follow existing conventions once established.
- Add or update tests for changed behavior.
- Run relevant lint, type-check, build and test commands when available.
- Report exact commands and actual results. Never claim a check passed if it was not run.
- Inspect the complete diff for unintended changes.
- Check Git status before and after work. Preserve unrelated user changes.
- Use focused commits with clear messages. Push only to the agreed branch and follow task approval requirements.
- Do not deploy, mutate production data, run destructive migrations or change live security/cloud settings without explicit approval.

## 8. Documentation and portable handoff

Update documentation whenever product scope, architecture, decisions, setup instructions or verified project status changes.

At the end of each task/session:
1. Update `docs/PROJECT_CONTEXT.md` with verified status, blockers and next action.
2. Add material approved decisions to `docs/DECISIONS.md`. Do not mark proposals confirmed without product-owner approval.
3. Update the assigned GitHub Issue/PR with completed work, changed files, commit/branch, test commands/results, limitations and remaining steps.
4. Leave a concise handoff that another agent can use without access to private conversation or memory.
5. Distinguish implemented, tested, not tested and pending work.

Never make a task depend on a specific AI vendor’s proprietary memory, hidden prompts or private workspace. Agent-specific configuration may be optional, but canonical instructions must remain in this repository.
