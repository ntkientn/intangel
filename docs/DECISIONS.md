# Intangel — Decision Log

Record decisions that materially affect product scope, UX, architecture or delivery. Add new entries at the top. Do not silently change an accepted decision; record the change and its rationale.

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

## Open decisions

| ID | Topic | Required decision |
|---|---|---|
| O-001 | Frontend stack | Select framework, language, styling and build tooling |
| O-002 | Firebase design | Select services, authentication, data structure and security rules |
| O-003 | AI integration | Select provider/model, rollout stage and cost controls |
| O-004 | Interview profile metadata | Confirm the minimum fields needed for a profile |
| O-005 | Offline behavior | Decide whether any offline/PWA capability is required for MVP |
| O-006 | DOCX export | Define document structure and formatting |
| O-007 | Framework content | Finalize taxonomy and initial Software PM question/step bank |
| O-008 | Brand clearance | Check trademark, domain and direct competitor conflicts before public launch |

## Change log

- **2026-12-22:** Initial decision baseline created from prior product discussions.
