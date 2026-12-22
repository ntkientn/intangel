# Intangel — Decision Log

Record decisions that materially affect product scope, UX, architecture or delivery. Add new entries at the top. Do not silently change an accepted decision; record the change and its rationale.

## Confirmed decisions

### D-021 — AI-tool-independent development workflow
**Status:** Confirmed  
**Decision:** Intangel development must not depend on any specific AI vendor, coding agent, IDE, CLI or proprietary agent memory. Any capable execution agent or human contributor may work from the canonical repository instructions, project context, decision log and GitHub Issues/PRs. GitHub is the source of truth for code, task scope, decisions, review and handoffs.  
**Rationale:** Preserve continuity, flexibility and zero-cost options when agent quotas, pricing, availability or capabilities change. Project knowledge and critical workflow state must remain portable and accessible in the repository.

## Confirmed decisions

### D-001 — Product purpose
**Status:** Confirmed  
**Decision:** Intangel is a personal interview-preparation and live-reference workspace. It helps users organize and communicate their own experience; it does not answer interviews on their behalf.  
**Rationale:** The core value is structured preparation, quick retrieval and confident communication.

### D-002 — Initial MVP role
**Status:** Confirmed  
**Decision:** Start with Software Project Manager interview preparation only.  
**Rationale:** Keep the first release focused and validate the core workflow before expanding to other roles.

### D-003 — Usage frequency
**Status:** Confirmed  
**Decision:** Design for infrequent use; users may return only once every year or several years.  
**Rationale:** Durable storage, clear re-entry and reusable profiles matter more than daily engagement.

### D-004 — Framework structure
**Status:** Confirmed  
**Decision:** Organize the system framework into Before Interview, During Interview and After Interview. Users may select, omit and customize content.  
**Rationale:** Provide a useful starting structure without forcing users through every item.

### D-005 — Personal profile model
**Status:** Confirmed  
**Decision:** Multiple independent personal interview profiles are supported. A profile may be tailored to a role, company or opportunity.  
**Rationale:** Users need reusable preparation assets for different interviews. A separate Interview Session entity is not approved.

### D-006 — Highest UX priority
**Status:** Confirmed  
**Decision:** During Interview Workspace is the highest-priority experience. Quick Glance is the default; Full Answer is available on demand.  
**Rationale:** Users need fast retrieval under interview pressure, not a document they must read verbatim.

### D-007 — Language behavior
**Status:** Confirmed  
**Decision:** Vietnamese-first UI with English support. All system-generated UI/content is bilingual. User-authored content is not automatically translated or rewritten.  
**Rationale:** Support both languages while preserving the user's original material.

### D-008 — AI content integrity
**Status:** Confirmed  
**Decision:** AI suggestions require user review and explicit approval before being saved. AI must never invent user facts, achievements, metrics or project stories.  
**Rationale:** Accuracy and user ownership are more important than polished but unsupported answers.

### D-009 — Persistence direction
**Status:** Direction confirmed; design open  
**Decision:** Firebase is the planned persistence direction. Exact services, schema, authentication and security rules remain undecided.  
**Rationale:** Establish a persistence direction without prematurely locking implementation details.

### D-010 — Export
**Status:** Confirmed  
**Decision:** Online reference workspace is the primary output; DOCX export is secondary.  
**Rationale:** The product's main value is interactive retrieval during the interview.

### D-011 — Brand
**Status:** Selected; legal clearance pending  
**Decision:** Use INTANGEL as the working brand name with the tagline “Prepare with purpose. Speak with confidence.”  
**Rationale:** The name conveys supportive guidance. The identity should express strength and professionalism rather than a cute angel character.

## Confirmed technical decisions

### D-012 — Lightweight JavaScript frontend
**Status:** Confirmed  
**Decision:** Use React + Vite with JavaScript (ES6+), Tailwind CSS and React Router. Prefer React built-in state and Context.  
**Rationale:** The product owner is experienced with JavaScript and prioritizes a simple, readable codebase that can be maintained or extended by different AI coding assistants. TypeScript and heavier state-management solutions are not required for this MVP.

### D-013 — Firebase Spark-only backend and hosting
**Status:** Confirmed  
**Decision:** Use Firebase Authentication (Google and Email/Password), Cloud Firestore and classic Firebase Hosting on the Spark plan only. Do not link a billing account or upgrade to Blaze. The target free domain is `intangel.web.app`, subject to site ID availability.  
**Rationale:** This supports the MVP's authentication, persistence and hosting needs while enforcing the zero-cost operating requirement. If free quotas are exhausted, accept service limitation rather than automatic paid usage.

### D-014 — Zero-cost MVP constraint
**Status:** Confirmed  
**Decision:** The MVP must not require a payment method, linked billing account, paid API or mandatory paid third-party service. Do not use Cloud Functions, Firebase App Hosting, Cloud Storage, Firebase Extensions, phone/SMS authentication or paid external services. Deploy using Firebase CLI from the local environment. Recheck provider pricing and plan requirements before adding services.  
**Rationale:** The product owner requires zero-cost operation, not merely a low-cost or free-tier-with-billing setup.

### D-015 — MVP user capacity target
**Status:** Confirmed  
**Decision:** Plan for up to 100 registered user accounts. This is not a guarantee of 100 concurrent users, uptime or performance.  
**Rationale:** Keep the architecture proportionate to the expected early user base and text-oriented workload.

### D-016 — Simplicity and AI-friendly maintainability
**Status:** Confirmed  
**Decision:** Use a small, conventional, feature-oriented React codebase. Avoid unnecessary layers, repository abstractions, dependency injection, Redux, microservices and premature optimization. Keep Firebase access centralized in simple service modules and use clear naming and JSDoc where useful.  
**Rationale:** The codebase should be easy for the product owner and different AI coding assistants to understand, debug and extend.

### D-017 — Firestore ownership and profile data model
**Status:** Confirmed  
**Decision:** Store user data under `users/{uid}/profiles/{profileId}`, with sibling `sections/{sectionId}` and `items/{itemId}` subcollections. Enforce UID isolation in Firestore Security Rules. Keep the system-owned Software PM framework separate from user data and bundle it as static JavaScript under `src/data/frameworks/` for the MVP.  
**Rationale:** This supports straightforward profile loading and editing, avoids collection-group queries and framework seeding, and keeps the single-role MVP simple.

### D-018 — Profile metadata and query strategy
**Status:** Confirmed  
**Decision:** Profile metadata includes required `title`, `frameworkId`, `isArchived`, `createdAt`, `updatedAt`, and optional `companyName`, `roleTitle`, `summaryNote`, `sourceProfileId`. Query profiles ordered by `updatedAt`; filter archived state client-side. Do not add composite indexes for MVP.  
**Rationale:** The expected personal profile count is small, so client-side archive filtering avoids index configuration without meaningful performance cost.

### D-019 — Profile item content and lifecycle
**Status:** Confirmed  
**Decision:** Use plain-text `quickGlance` and separate `fullAnswer` fields. Removing a framework-seeded item hard-deletes only the user's copied item. Update parent profile `updatedAt` when child content is successfully saved, not on each keystroke. Profile deletion explicitly removes child items and sections in batches before deleting the parent profile.  
**Rationale:** Keep the live workspace easy to scan, preserve simple editing behavior, and handle Firestore's non-cascading subcollection deletion safely.

### D-020 — Security Rules validation
**Status:** Confirmed  
**Decision:** Firestore Security Rules enforce authenticated UID path ownership and document validation without parent-document existence lookups. Add Firebase Emulator Security Rules tests before production use.  
**Rationale:** Avoid extra rule-evaluation reads while maintaining server-enforced user isolation and testable access boundaries.

## Open decisions

| ID | Topic | Required decision |
|---|---|---|
| O-003 | DOCX export | Define document structure and formatting |
| O-004 | Framework content | Finalize taxonomy and initial Software PM question/step bank |
| O-005 | Brand clearance | Check trademark and direct competitor conflicts before public launch |

## Change log

- **2026-12-23:** Confirmed AI-tool-independent development workflow (D-021).
- **2026-12-23:** Confirmed Firestore data model, profile metadata, static framework storage, query/index strategy, item lifecycle and UID-based Security Rules approach (D-017–D-020).
- **2026-12-22:** Initial decision baseline created from prior product discussions.
