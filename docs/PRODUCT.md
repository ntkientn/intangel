# intangel: Product (what and why)
As built, 2026-12-30.

## Product
A personal interview-preparation companion: know what to prepare, write your own answers from real experience, and find them fast during an interview.
Not: an AI that invents answers, a form builder, a job board, or only a question bank or exporter.

## Users and scope
First audience: software Project Manager candidates. One template: Software PM, Competencies & Business v1.1. Reusable portfolio for people who interview rarely. Other roles only when deliberately prioritised.

## Value
Curated content; personal ownership; fast recall on View Board; low-friction start from a template; trust (data is never lost silently).
Differentiator: content quality plus a clear reference UX.

## Brand and language
**intangel**, lowercase. Calm, supportive, credible; no aggressive sales tone. Direction: Calm Editorial + Modern Professional.
Header slogan "Steady light for every step forward." and page title "Prepare with purpose. Speak with confidence." differ; the final slogan is **pending**.
Vietnamese is default, English supported. UI strings switch; user-authored content is never translated.

## Principles
UX clarity over feature count; progressive disclosure; mobile-first and one-handed; user control and data integrity; useful defaults; lightweight.

---
# Behaviour

## 1. Navigation
Insights (id `read`, default), Profiles, View Board. Desktop: header with three equal tabs, current one a soft theme-colour pill. Mobile: bottom dock with icons. Header also has VI / EN and Account.

## 2. Insights
- A quote (centred epigraph) and one full article with picture, tag, lead, sections, "Do now" box.
- Every page load picks a different quote and article. Articles do not repeat until all are seen. Switching tabs keeps them.
- "Another" quote steps to the next one; "Read Another Article" picks an unseen one.
- No profile summaries, progress or counters here.

## 3. Profiles
### List
Toolbar: **New profile**, **Import**, **Export all** (hidden when there are no profiles). Cards, two per row on desktop. Starred first, then most recently updated. Empty state offers Create.
New visitors start with no profile.

### Card (same content on Profiles and View Board)
Title; profile ID (`PRO12345`); Role; Company; item count; updated date.
- Profiles: View Board badge, star, Edit, Show/Remove, preview, export, duplicate, delete.
- View Board: tapping the card opens it; only star, preview, remove.
Labels are "On View Board" / "Not on View Board". No Active/Archived statuses.

### Create
Role, Company, template (with structure preview). Title is suggested as "Role – Company" and editable. No JD or experience required. Each profile is an independent copy.

### Edit
- Title, Role, Company are independent; editing one never rewrites another. A blanked field returns to its saved value.
- Items: add, edit, change type, pin, tags, reorder, move to another group, remove (confirmed).
- "Edit structure": rename, add, reorder phases and groups; delete only when empty.
- Mobile: group picker is a bottom sheet. Desktop: sidebar.
- Show on View Board saves first, then opens that profile.

### Auto Save
No Save button. About 650 ms after typing. A bubble at the bottom shows for 6 s: hint on opening ("☁ Thay đổi sẽ được lưu tự động"), "✓ Đã tự động lưu" after real edits only, errors with Retry. An unresolved save error shrinks to a small "Not saved" chip. Background writes are silent.

### Limit
20 profiles **including Trash**. Silent until hit. Blocks create, duplicate, import, and says to clear Trash. Restore is always allowed. Copies made by sync conflicts may exceed it.

## 4. Trash
Delete moves to Trash (no confirmation; restorable). Trash is collapsed at the bottom. Restore returns with View Board off. Permanent delete requires typing XOA / DELETE. No automatic purge.

## 5. View Board list
Always shown when the tab is tapped, even for one profile. Only profiles on the board and not deleted.

## 6. Board display
Group index (mobile bottom sheet, desktop sticky sidebar). Item cards: ID, type, title, Quick Glance (up to 5 lines), pin. Tap opens a drawer with Full Content. Search by ID, title, content. Pinned toggle. Tags with counts (collapsed; several match any); Manage renames (same name merges) or deletes. Search, pin and tags cover all groups. Edit, and Remove inside the "⋯" menu (confirmed).
Target, not yet formally measured: right item in under 5 seconds.

## 7. Edit and back
Edit from the board keeps phase, group and item; "Back to View Board" returns there, or to the nearest remaining item.

## 8. Account, sync, privacy
- Optional. Google or email/password (8+ characters, verification, reset). Unticked consent box required to create an account or use Google.
- Only a **verified** email syncs; otherwise say so, with Resend and "I have verified".
- First sync asks whether to upload local profiles ("Not now" keeps them local; a button uploads later).
- Conflict: keep both ("this device" copy). Never overwrite silently.
- Sign out: removes the account's profiles from the device. Unsynced changes: warn, offer export, still allow sign-out. Never-uploaded profiles stay.
- Delete account: re-authenticate and type XOA; deletes cloud data and account; local profiles stay.
- `privacy.html` (VI/EN) holds the privacy notice and terms; linked from footer and consent.

## 9. Backup
`.intangel` files, always password-encrypted (8+, typed twice; no recovery). Export one (card) or all including Trash. Name: `intangel_profile_{PRO12345|ALL}_exported_YYYYMMDD_HHmm.intangel`. Import previews, never overwrites; identical content is skipped; clashes are added as "(imported)".

## 10. Look
Six themes (Slate Ink default, Espresso, Nordic, Obsidian dark, Ivory & Cobalt, Mist & Plum). Literata for headings and reading, Be Vietnam Pro for controls, Outfit for the wordmark. Logo has a transparent surround. Destructive actions use in-app modals, never browser popups. Touch targets about 44 px.

## 11. Content integrity
No invented experience or answers; label samples; keep user wording.

## 12. Not without approval
Completion scores or dashboards, auto-opening a board, multi-profile merge, interviewer management, admin screens, AI answer generation, end-to-end encryption (later phase), drag and drop, moving a group between phases.
