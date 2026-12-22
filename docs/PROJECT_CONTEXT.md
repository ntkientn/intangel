# Intangel — Project Context

**Status:** Frontend scaffold complete; Firebase design approved; implementation not yet started. Current execution task: [GitHub Issue #2](https://github.com/ntkientn/intangel/issues/2).  
**MVP role:** Software Project Manager  
**Primary language:** Vietnamese; English supported.

## 1. Product vision

Intangel is a personal interview-preparation workspace that helps candidates build, maintain, customize and reuse a structured preparation profile.

Candidates may interview only once every year or several years. The product therefore prioritizes durable personal preparation assets, easy re-entry and fast retrieval during the actual interview—not daily engagement or dashboard analytics.

**Product promise:** Prepare once, customize when needed, and quickly retrieve the right talking points during an interview.

The product supports the candidate's own thinking and communication. It does not answer on their behalf or fabricate a professional history.

## 2. Target user and MVP scope

Initial target: professionals preparing for Software Project Manager interviews.

MVP capabilities:
- Multi-user application with authentication.
- One system-provided Software PM interview framework.
- Framework organized into Before, During and After Interview.
- Multiple independent personal interview profiles.
- Guided profile creation and flexible customization.
- Add, edit, remove, reorder and mark relevant questions/content.
- Store personal answers, talking points, notes and project examples.
- Dedicated During Interview Workspace for fast retrieval.
- Vietnamese-first UI with English option.
- Bilingual system-generated UI and content.
- Persistent storage using Firebase (direction confirmed; detailed design open).
- DOCX export as a secondary output.
- Responsive mobile and desktop experience.

Out of scope for MVP:
- Other job-role/industry frameworks.
- Interviewer/contact management and calendar.
- Dashboard and analytics.
- Mock interview engine, voice recording or speech analysis.
- Collaboration/shared profiles.
- User-facing profile version history.
- Marketplace, subscription and payment.

## 3. Core experience

### Personal profiles

A profile is a reusable preparation asset for a role, company or opportunity. Users can create multiple independent profiles, customize the system framework, add personal material, duplicate a profile, archive or delete it.

Do not introduce a separate Interview Session entity unless a concrete workflow proves it is needed.

### Before / During / After

- **Before:** company and role research, JD review, competency preparation, project stories, employer questions and logistics.
- **During:** a dedicated live-reference workspace. This is the most important UX priority.
- **After:** lightweight notes on questions asked, lessons, follow-ups and improvements.

### During Interview Workspace

- Quick Glance is the default; Full Answer is available on demand.
- Fast navigation and search within the active profile.
- Easy access to important items and related project stories.
- Preserve context when moving between items.
- Support natural conversation; do not encourage reading long answers verbatim.
- Strong readability and comfortable mobile interaction.

## 4. UX principles

- Simple, focused and action-oriented.
- Progressive disclosure: concise first, details on demand.
- No forced completion; partial profiles are useful.
- Avoid unnecessary processing states, counters, decorative metadata and dashboard complexity.
- Mobile-first for interview-time reference; desktop is important for authoring and editing.
- Preserve user content exactly as entered.
- Keep re-entry easy for users returning after a long interval.

## 5. Language and content integrity

- Vietnamese is the default product language.
- English is available through a language switch.
- Every system-generated UI phrase and content item must support Vietnamese and English.
- Do not mix languages unintentionally within one system-generated item.
- User-authored content must remain unchanged.
- Translation or rewriting of user content must be an explicit action and must not overwrite the original without approval.

## 6. AI capabilities and guardrails

Potential capabilities: JD analysis, competency extraction, matching requirements to user-provided experience, identifying gaps, suggesting interview questions, matching relevant project stories and proposing answer structures.

Non-negotiable:
- Never invent achievements, metrics, responsibilities, projects or experience.
- Distinguish verified user facts from AI suggestions.
- Require explicit user approval before saving AI-generated changes.
- Preserve original user content.
- Ask when evidence is missing; do not fill gaps with plausible claims.

Suggested lifecycle: User request → select context → AI draft → user review/edit → explicit approval → save.

AI provider, model and rollout stage remain undecided.

## 7. Technical foundation

### Confirmed stack
- Frontend: React + Vite.
- Language: JavaScript (ES6+), not TypeScript.
- Styling: Tailwind CSS.
- Routing: React Router.
- State management: React built-in state and Context; add a state library only if a demonstrated need emerges.
- Forms: simple/native handling initially; add React Hook Form only when form complexity justifies it.
- Backend platform: Firebase, Spark plan only.
- Authentication: Firebase Authentication with Google Sign-in and Email/Password.
- Database: Cloud Firestore.
- Hosting: classic Firebase Hosting, not Firebase App Hosting.
- Target free domain: `intangel.web.app`, subject to site ID availability. If unavailable, use the Firebase-provided default domain.
- Source control and work coordination: GitHub repository `ntkientn/intangel`, with Issues/PRs as task and review records.
- Coding-agent strategy: vendor/tool independent. Any capable agent or human contributor may execute work using repository instructions and GitHub Issues; no agent-specific private memory is required.
- MVP deployment: Firebase CLI from the local development environment; do not require paid CI/CD or GitHub Actions.
- AI and Offline/PWA: deferred; not part of the initial implementation.

### Zero-cost operating constraint
The MVP must be deployable and operable without a payment method, linked billing account, paid API, or mandatory paid third-party service.
- Keep the Firebase project on Spark. Do not upgrade to Blaze or link a Google Cloud Billing account.
- Use only Firebase Authentication (Google and Email/Password), Cloud Firestore and classic Firebase Hosting.
- Do not use Cloud Functions, Firebase App Hosting, Cloud Storage, Firebase Extensions, phone/SMS authentication, or services that require billing for the intended workflow.
- Generate DOCX exports in the browser; do not use a paid document-conversion service.
- Do not add paid email, analytics, monitoring, AI or other external APIs to the MVP.
- If a free quota is exhausted, accept temporary service unavailability or restrict the affected operation; never add billing as an automatic fallback.
- Free quotas and provider terms can change. Recheck official pricing and plan requirements before enabling a new service or releasing material changes.

### Scale target
- Initial target: up to 100 registered user accounts.
- This is a planning target, not a guarantee of 100 concurrent users, uptime or performance.
- Keep the data model and queries efficient for a text-oriented personal workspace. Avoid unnecessary real-time listeners and repeated full-profile reads.
- Keep Firestore documents within provider size limits; store profile sections/items in appropriately sized documents rather than one oversized profile document.

### Architecture and maintainability
- Prefer a small, conventional React application with readable JavaScript.
- Use a simple feature-oriented folder structure; avoid unnecessary architecture layers, repository abstractions, dependency injection, Redux, microservices and premature optimization.
- Keep Firebase initialization and data access in a small number of clearly named service modules. UI components should not scatter raw Firebase calls throughout the app.
- Use clear names, small focused components and JSDoc for important data shapes where helpful.
- Validate data at important boundaries and handle loading, empty and error states.
- Enforce per-user data isolation with Firestore Security Rules based on authenticated UID. Client-side filtering is not a security boundary.
- Never expose secrets or private API keys in frontend code.
- Keep system-owned master framework content conceptually separate from user-owned profile content.
- Online reference is primary; DOCX is secondary.
- Offline/PWA is not an MVP commitment.

## 8. Brand baseline

**Name:** INTANGEL  
**Tagline:** Prepare with purpose. Speak with confidence.  
**Brand essence:** A trusted presence that empowers users to perform at their best.

Personality: supportive, empowering, professional, calm and assured.

Visual direction: strong, modern angel-inspired identity—not cute, childish or fantasy-themed. Explore abstract wings and/or a central light. Suggested colors:
- Midnight Navy: `#17243C`
- Royal Gold: `#D8BD82`
- Ivory: `#F5F4EF`
- Steel Blue: `#8294AC`

## 9. Current project status and next steps

**Completed**
- GitHub repository created: `ntkientn/intangel`.
- Repository synced to local development environment.
- Product direction, brand baseline and zero-cost Spark-only technical foundation established (`D-001`–`D-020`).
- Initial repository guidance and context documents created.
- Minimal React + Vite (JavaScript) frontend foundation scaffolded with Tailwind CSS v4, React Router, bilingual UI shell (`vi` default / `en` toggle), `.gitignore`, `.env.example`, and placeholder routes (`/login`, `/profiles`, `/profiles/edit`, `/workspace`).

**Confirmed**
- Firestore data model, profile metadata, query strategy and Security Rules design (`O-001`, `O-002`) approved on 2026-12-23.
- System Software PM framework will be bundled as static JavaScript under `src/data/frameworks/` for MVP; no Firestore framework collection or seed operation.
- User-owned data paths: `users/{uid}/profiles/{profileId}`, with sibling `sections/{sectionId}` and `items/{itemId}` subcollections.
- Profile metadata: required `title`, `frameworkId`, `isArchived`, `createdAt`, `updatedAt`; optional `companyName`, `roleTitle`, `summaryNote`, `sourceProfileId`.
- Profile list will fetch the user's profiles ordered by `updatedAt` and filter archived state client-side; no composite indexes are planned for MVP.
- Item `quickGlance` is a plain-text string; `fullAnswer` is a separate optional long-form string.
- Removing a framework-seeded item from a personal profile means hard-deleting that user's copy. It does not alter the bundled master framework.
- Parent profile `updatedAt` is updated on successful content save, not on every keystroke.
- Security Rules enforce UID path ownership and validate document shape. Rules will not perform parent-document existence lookups; the data remains isolated under the authenticated user's UID.
- Profile deletion must explicitly delete child `items` and `sections` in batches before deleting the parent profile document. Firestore does not cascade-delete subcollections.
- Security Rules must be covered by Firebase Emulator tests before production use.

**Still open**
- DOCX export structure and formatting (`O-003`).
- Initial Software PM framework content and taxonomy (`O-004`).
- Brand clearance before public launch (`O-005`).

**Current execution task**
[GitHub Issue #2 — Implement Firebase foundation and first profile workflow](https://github.com/ntkientn/intangel/issues/2). Any coding agent can execute this issue by following `AGENTS.md`; first report its plan in the issue and respect the approval checkpoint. Develop and test locally with Firebase Emulator Suite first. Do not create or modify a live Firebase project, link billing, or deploy without explicit approval.

**AI-tool-independent delivery workflow**
1. Clarify requirements and record approved decisions in GitHub.
2. Create or update a GitHub Issue with scope, acceptance criteria, constraints and validation requirements.
3. Select any available execution agent; it reads repository instructions and the issue, inspects current Git state, and reports a plan.
4. After approval, the agent implements, tests, reviews its diff, and updates the issue and project docs.
5. A reviewer checks the result against acceptance criteria; GitHub remains the canonical record.
6. Another agent can resume from the issue, docs, code and test evidence without requiring a transcript handoff.
