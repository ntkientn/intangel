# intangel: Technical (how it works and how to change it)

## Architecture

### Stack
Static files, classic scripts sharing one global scope, no modules, no npm. Firebase JS SDK 13.5.1 (app, auth, firestore-lite) loaded with dynamic `import()` from `www.gstatic.com`, only when Account is opened or a user was signed in before.

### Files (load order as in index.html)
| File | Role |
|---|---|
| js/i18n.js | UI strings `key: [vi, en]`, `t()`, `data-i18n` |
| js/templates.js | load templates, structure preview |
| js/core.js | `state`, helpers, `profileCode()` |
| js/store.js | localStorage, migration, normalise, auto save, bubble |
| js/insights.js | quote and article |
| js/dialogs.js | `openDialog`, `askConfirm` |
| js/profiles.js | list, card, preview, limit, purge |
| js/editor.js, structure.js | item editor; phases and groups |
| js/board.js | board list and display, pins, tags |
| js/backup.js | encrypted export/import, validation |
| js/profile-events.js, board-events.js | event binding |
| js/account.js | Firebase config, sign-in UI |
| js/sync.js | sync, consent, account deletion |
| js/main.js | navigation, start-up, tabs guard, themes |
Also: style.css (stacked overrides: later rules win), articles.json, templates/, images/, asset/, privacy.html, firestore.rules.

### localStorage
| Key | Content |
|---|---|
| intangel_store_v3 | `{version, lang, profiles, quoteIndex, articleIndex, articleCycle}` |
| intangel_store_v2, _v1 | old formats, read once for migration |
| intangel_theme | theme id |
| intangel_sync | `{uid, asked, consent, items:{id:{rev,hash,v}}, skipped, foreign, deletes, last}` |
| intangel_consent_pending | consent ticked, not yet recorded |
Firebase keeps its own session. All sites on the same origin (`ntkientn.github.io`) share this storage until a custom domain is used.

### Data model
Profile: `{id, title, role, company, templateId, templateVersion, isOnViewBoard, isStarred, deletedAt, updatedAt, phases}`
Phase: `{id, title{vi,en}, short{vi,en}, sections}`. Section (group): `{id, title{vi,en}, questions}`.
Item: `{id, type, question{vi,en}, quick{vi,en}, full{vi,en}, tags[], important, edited, v}`
- `question` is the item title; `important` means **pinned**; types: Question, Action, Say, Gesture, Note.
- Legacy fields `guidance`, `tip`, `code` may exist. `normalizeProfile` upgrades old items without overwriting user text.
- `profileCode(id)` is a display hash (PRO + 5 digits), not a unique key.

### Cloud
`users/{uid}`: `{consent, at}`.
`users/{uid}/profiles/{profileId}`: `{rev, deleted, updatedAt, data}`; `data` is the whole profile as one JSON string (room for encryption later). Deleted = tombstone with empty `data`.
Rules (`firestore.rules`): owner only; read/write of profiles needs a verified email; owner may delete.

### Sync (js/sync.js)
Local-first. Runs on sign-in, app start, return to tab (at most once a minute), back online (full), and about 5 s after a write (changed profiles only). Not real-time.
`decide(L, M, R)` compares local, last-synced `{rev, hash}` and cloud: push, pull, link, conflict (keep both), tombstone, removeLocal, keepCopy, setAside, renew.
Writes are transactions that check `rev`. Permanent deletes are recorded in `deletes`; a merely missing local profile is downloaded again. Profiles over 900,000 bytes are not uploaded.
A change to `intangel_store_v3` profiles from another tab freezes this tab's writes and reloads it.

## Rules for changes and testing

### Principles
Simplest sound change; native browser features; existing patterns; no new dependency, framework or service without approval. Do not rewrite working code for style.

### Data safety
- Keep existing storage keys; migrate backward-compatibly; never reset.
- Stable IDs; each profile owns its data; View Board membership and star are independent.
- Permanent deletes must call `noteDeleted`.
- Content edits save through `scheduleAutoSave()` (typing) or `saveEdit()` (actions); background state uses `writeStoreNow()` (silent).
- Any new profile field must survive `normalizeProfile`, `checkProfiles`, export/import and sync (check `stableJson` in sync.js).

### Security and privacy
- Treat imported and cloud content as untrusted: escape with `esc()`, keep `checkProfiles` strict (ids reach HTML attributes).
- The Firebase web config is public by design. Protection is Security Rules, not secrecy.
- Profile content is personal data (Vietnam Law 91/2025/QH15). A change in what is collected or where it goes updates `privacy.html` and `CONSENT_VERSION` in sync.js.
- Do not claim protections that do not exist (no end-to-end encryption).

### UX and accessibility
Mobile-first; about 44 px targets; readable contrast in all six themes; keyboard usable; no hover-only actions; add every UI string in both languages.

### Verification
State what was tested and what was not. Never claim real-device or real-Firebase results from simulation.
Regression by hand: first visit; create; edit title/role/company and an item; add, move, pin, tag; show on View Board; search and filter; edit and back; VI/EN; remove; trash, restore, purge; reload; export and import; 20-profile limit; two tabs.
Account: consent required; sign-up and verify; upload prompt; second device; conflict; offline sign-out warning; delete account.
The repo has no automated tests. Use a headless browser with Firebase mocked, or a separate test project.

### Git
Inspect status first; preserve uncommitted work; commit and push only on request.

## Content and templates

### Templates
One JSON file per version in `templates/`, listed by hand in `templates/index.json`. Never overwrite an old version; later versions do not change existing profiles. A broken file is skipped. `tpl-spm-v1` is also used to upgrade old data: keep its id.
Top level: `{id, version, name{vi,en}, roleKeywords, description, phases}`. Phase, group and item shapes: see Architecture above.

### Item rules
| Field | Rule |
|---|---|
| id | stable, e.g. PRE-01-01 style; user-added items are shown as USR-xxxx |
| type | Question, Action, Say, Gesture, Note |
| question (title) | Question: the interviewer's question. Say: key point. Others: short name |
| quick | concise, scannable key points |
| full | guidance and evidence prompts; never invented experience |
| tags | one most characteristic tag; at most 10 template items per tag |
VI and EN for every system text. One question per item. Aim for 5–10 items per group.

### Current template v1.1 (117 items: 67 Question, 42 Action, 3 Say, 3 Gesture, 2 Note)
| Phase | Groups (items) |
|---|---|
| Before, 22 | Company Research 8, Role & Fit 4, Positioning 5, Logistics 5 |
| During, 75 | Opening 5, Career 3, Initiation 5, Scope 5, Schedule/Cost 6, Risk/Change 5, Quality 5, Closure 4, Agile 5, Leadership 6, Stakeholders 6, Product 4, Technical 6, Mutual Fit & Closing 10 |
| After, 20 | Recap, Q&A Review, Self-Assessment, Follow-up, Outcomes (4 each) |

### articles.json
`{quotes:[{vi,en}], articles:[{id, title{vi,en}, tag{vi,en}, body{vi,en}, image}]}`. 50 quotes, 11 articles.
Body format: blocks separated by a blank line; first is the lead; a block starting with a title line is a section; lines starting "•" or "1." are lists; "Làm ngay:" / "Do now:" is the action box.
Pictures: `images/article_<id>.jpg`, else `images/placeholder.svg`.

## Operations

### Hosting
GitHub Pages from `main`. No custom domain yet (`intangelweb.com` under consideration).

### Firebase project `intangel-1d4bf`
- Authentication: Google and Email/Password. Authorized domain: ntkientn.github.io.
- Firestore: Standard, `(default)`, intended location asia-southeast1 (confirm in console; cannot be changed).
- Rules: paste `firestore.rules`, Publish. Required after every change to that file.
- Plan: Spark (free). Exceeding quota stops the service rather than billing.
- Public config: `js/account.js`. Analytics is not loaded.

### Google Cloud (same project)
Credentials > "Browser key": website restrictions `https://ntkientn.github.io/*` and `https://intangel-1d4bf.firebaseapp.com/*`. API restrictions must keep Identity Toolkit, Token Service and Cloud Firestore.

### Moving to a custom domain (in this order)
Tell users to export (signed-out data does not move); DNS A 185.199.108–111.153 and www CNAME ntkientn.github.io; set domain in GitHub Pages with HTTPS; add it to Firebase authorized domains and the API key; update `privacy.html` if needed.

### Troubleshooting
| Symptom | Check |
|---|---|
| `permission-denied` on `users/{uid}` | rules not published |
| Google popup "domain not authorized" | authorized domains |
| Sign-in blocked by referrer | API key websites |
| "Email not verified" | verification mail, spam folder |
| Old behaviour after deploy | hard refresh |

### Accounts and incidents
Keep 2FA on the Google and GitHub accounts. If either is compromised: rotate passwords, check project members and repo history, republish rules, and get legal advice on notification duties.
