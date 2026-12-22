# Agent Instructions — Intangel

## 1. Read before acting

At the beginning of every task, read:
1. `README.md`
2. `docs/PROJECT_CONTEXT.md`
3. `docs/DECISIONS.md`
4. Relevant source files and tests.

Inspect the current Git branch and working tree before making changes.

## 2. Role and authority

You are an implementation partner, not the product owner. Implement agreed requirements. Do not silently make product, UX, data-model, architecture, security or scope decisions that materially affect the product.

When requirements are ambiguous:
- Explain the ambiguity.
- Present the smallest reasonable options and trade-offs.
- Ask for a decision before proceeding if the choice is consequential.

For substantial work, first provide:
- Understanding of the task.
- Proposed implementation plan.
- Files/components likely to change.
- Acceptance criteria and validation plan.

Wait for approval before large, destructive or high-risk changes.

## 3. Product and UX guardrails

- The MVP targets Software Project Manager interviews.
- The product is a preparation and live-reference workspace, not an AI that answers interviews on the user's behalf.
- The During Interview Workspace is the highest-priority experience.
- Favor simple, focused, action-oriented UX and progressive disclosure.
- Avoid unnecessary dashboards, status metadata, decorative counters and forced completion flows.
- Mobile is important for interview-time use; desktop is important for profile creation and editing.
- Do not add out-of-scope features without approval.

## 4. Content integrity and AI safety

- Never invent user experience, employers, projects, responsibilities, achievements, metrics or evidence.
- Clearly distinguish user-provided facts from AI suggestions.
- AI-generated content is a draft until the user explicitly approves it.
- Never overwrite user-authored content without explicit approval.
- Do not automatically translate or rewrite user content.
- System-generated UI and content must support Vietnamese and English; Vietnamese is the default.
- If information is missing, ask or label it as unknown.

## 5. Technical guardrails

### Approved stack
- Frontend: React + Vite.
- Language: JavaScript (ES6+); do not migrate to TypeScript for the MVP.
- Styling: Tailwind CSS.
- Routing: React Router.
- State: React built-in state and Context; avoid adding a state library without a demonstrated need.
- Backend: Firebase Spark plan only.
- Authentication: Firebase Authentication with Google Sign-in and Email/Password.
- Database: Cloud Firestore.
- Hosting: classic Firebase Hosting, not Firebase App Hosting.
- Target free domain: `intangel.web.app`, subject to availability.
- Deploy MVP using Firebase CLI from local development. Do not make GitHub Actions or paid CI/CD a requirement.

### Zero-cost rules — mandatory
- Never upgrade the Firebase project from Spark to Blaze.
- Never link a Google Cloud Billing account or add a payment method for this project.
- Use only Firebase Authentication (Google and Email/Password), Cloud Firestore and classic Firebase Hosting.
- Do not use Cloud Functions, Firebase App Hosting, Cloud Storage, Firebase Extensions, phone/SMS authentication, or any service that requires billing for the intended workflow.
- Do not add paid AI, email, analytics, monitoring, document conversion or other external APIs to the MVP.
- Generate DOCX exports in the browser.
- If a free quota is exhausted, handle the resulting service limitation gracefully. Never introduce billing or a paid fallback automatically.
- Verify current official pricing and plan requirements before proposing or adding any new service; free quotas and provider terms may change.

### Architecture and code quality
- Prefer the simplest maintainable solution that satisfies current requirements.
- Keep the React codebase small, conventional, readable and easy for different AI coding assistants to understand.
- Use a simple feature-oriented structure. Avoid unnecessary architecture layers, repository abstractions, dependency injection, Redux, microservices, generic frameworks and premature optimization.
- Centralize Firebase initialization and data access in a small number of clear service modules; do not scatter raw Firebase calls throughout UI components.
- Use clear names, small focused components and JSDoc for important data shapes where useful. Validate data at important boundaries.
- Do not add dependencies unless they solve a current, concrete need.
- The initial capacity target is up to 100 registered users; do not interpret this as a guarantee of 100 concurrent users or a service-level commitment.
- Keep Firestore reads/writes efficient; avoid unnecessary real-time listeners and repeated full-profile reads. Respect Firestore document-size limits and split profile content into appropriately sized documents.
- Enforce user-level data isolation with Firestore Security Rules based on authenticated UID. Client-side filtering is not security.
- Never expose secrets, API keys or credentials in frontend code.
- Do not add a separate Interview Session entity unless a validated workflow requires it.
- Keep system-owned framework content separate conceptually from user-owned profile content.

## 6. Implementation and verification

- Make small, incremental changes.
- Follow existing conventions once established.
- Add or update tests for changed behavior.
- Run relevant lint, type-check, build and test commands when available.
- Report commands run and actual results. Never claim a check passed if it was not run.
- Inspect the diff for unintended changes before finishing.
- Do not perform deployments, destructive data operations, migrations or security-sensitive changes without explicit approval.

## 7. Documentation and handoff

Update documentation when product scope, architecture, decisions, setup instructions or project status changes.

At the end of a work session:
1. Update `docs/PROJECT_CONTEXT.md` with verified status and the next action.
2. Add material decisions to `docs/DECISIONS.md`.
3. Summarize completed work, unfinished work, blockers, validation results and Git status.
4. Do not claim completion unless verified.

## 8. Git discipline

- Never discard or overwrite the user's uncommitted work.
- Check `git status` before and after changes.
- Use clear, focused commit messages when asked to commit.
- Do not commit secrets or local environment files.
