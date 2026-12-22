# Intangel — Project Context

**Status:** Product baseline defined; technical implementation not started.  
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

## 7. Technical direction

- Firebase is the planned persistence direction.
- Exact frontend stack, Firebase services, schema, authentication and security rules are not yet decided.
- Online reference is primary; DOCX is secondary.
- Keep system-owned master framework content conceptually separate from user-owned profile content.
- Enforce per-user data access at the security boundary, not only in client code.
- Offline/PWA behavior is not yet an MVP commitment.

Do not treat conceptual entities as an approved database schema.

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
- Product direction and initial brand direction established.
- Initial repository guidance and context documents created.

**Not yet confirmed**
- Existing local app scaffold and its contents.
- Frontend framework and build tooling.
- Firebase project/services and authentication approach.
- Detailed data model and security rules.
- Initial screen flow and implementation backlog.

**Recommended next action**
1. Inspect the local repository and current Git status.
2. Confirm whether it is empty or contains an existing scaffold.
3. If empty, agree on the frontend stack and create the smallest runnable application scaffold.
4. Define the first vertical slice: profile list → create a basic profile → save and reopen it.
5. Design the Firebase data model and security rules before connecting real user data.

Do not start broad feature implementation until the stack and first vertical slice are agreed.
