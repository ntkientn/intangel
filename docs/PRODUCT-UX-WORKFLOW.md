# Intangel – Product UX Workflow

> Product UX specification for the MVP. This document records the agreed navigation, profile lifecycle, and View Board behavior.

## 1. Main navigation

The primary navigation order is fixed:

1. **Read** – Homepage for learning and inspiration.
2. **Profiles** – Create, customize, and manage interview preparation profiles.
3. **View Board** – Select and display a profile for use during an interview.

Account Management remains in a separate drawer.

## 2. Read – Homepage

Read is the default page when the user opens Intangel. Its purpose is exclusively **Learn & Inspiration**.

- Show one inspirational quote, selected randomly from the quote collection.
- Allow the user to request another quote.
- Show one complete article, selected randomly from `articles.json`.
- The initial article collection contains 20 curated articles and can be extended by adding JSON entries.
- **Read Another Article** replaces the current article without reloading the page.
- Avoid repeating articles until the available collection has been viewed in the current browsing cycle.
- Preserve the current article when the user switches tabs and returns to Read.
- Display the full article; no separate “Read More” action is required.

Do not show profile summaries, preparation progress, or View Board shortcuts on Read.

## 3. Profiles – create and manage profiles

### 3.1 Create a profile

- Ask for **Role** and **Company** as the essential inputs.
- Generate an editable profile title from Role + Company.
- Let the user select a suitable role-based template.
- Do not require a Job Description, personal answers, achievements, or experience during initial creation.
- Create an independent copy of the selected template for each profile. Editing one profile must not modify the template or another profile.
- New profiles default to:
  - `isOnViewBoard: false`
  - `isStarred: false`

### 3.2 Profile list and actions

Support:

- Create
- Edit
- Rename
- Duplicate
- Star / Unstar
- Delete

Use explicit View Board membership labels:

- **On View Board**
- **Not on View Board**

Do not use generic ON/OFF labels.

Starred profiles appear before non-starred profiles. Within each group, use a consistent and sensible ordering, such as most recently updated first.

### 3.3 Auto Save

Profile editing uses Auto Save; users should not need to click Save after every change.

- Save after a short debounce (approximately 500–800 ms after the user stops editing).
- Provide subtle feedback: **Saving…**, **Saved**, and **Unable to save**.
- Flush pending changes before navigation or actions that depend on the latest profile data.
- Never silently discard unsaved changes.
- If saving fails, retain the user's current editing state and explain that the changes have not been saved.

### 3.4 Show on View Board

The Edit Profile screen provides a clear **Show on View Board** action.

When selected:

1. Flush and save all pending profile changes.
2. Confirm the save succeeds.
3. Set the profile membership to `isOnViewBoard: true`.
4. Open the **Board Display** screen for that exact profile.

If saving fails, do not change membership or navigate to Board Display.

For a profile already on the View Board, provide **Remove from View Board**. This removes only its View Board membership; it does not delete or modify the profile.

## 4. Trash and profile deletion

Deleting a profile moves it to **Trash** using soft deletion. It must not immediately erase the profile data.

- Place Trash at the very bottom of the Profiles list.
- Trash is **collapsed by default** and expands when the user chooses to inspect it.
- Deleted profiles do not appear in the normal Profiles list or View Board list.
- Provide **Restore** and **Delete Permanently** actions.
- Restoring a profile returns it to Profiles with `isOnViewBoard: false`.
- Delete Permanently requires an explicit confirmation.
- Do not automatically purge Trash in the MVP.

Use a field such as `deletedAt` (`null` for a normal profile, timestamp for a deleted profile).

## 5. View Board – profile selection list

Clicking the **View Board** navigation tab must always open the **View Board List**.

- Always show the list page, even when there is only one eligible profile.
- Never automatically open the last viewed profile.
- Show only profiles where `isOnViewBoard: true` and which are not deleted.
- Multiple profiles may be On View Board simultaneously.
- Starred profiles appear first.
- The user explicitly selects one profile to open its Board Display.
- If there are no eligible profiles, show the empty state:

  **Your View Board is empty**

  Explain that the user can go to Profiles and use **Show on View Board** to add a profile.

## 6. View Board – Board Display

Board Display is a dedicated interview-reference experience, not merely the Edit screen with editing controls hidden.

It displays one selected profile at a time and prioritizes:

- Fast scanning and clear visual hierarchy.
- Phase, topic/section, and question navigation.
- Quick Glance by default, with Full Answer available on demand.
- Search and relevant prepared/important indicators.
- Mobile-first interaction, with primary controls in the natural thumb zone and touch targets suitable for one-handed use.
- A clear **Edit** action.
- A clear **Remove from View Board** action.

When the user selects **Remove from View Board** while viewing a profile in Board Display:

- Remove the profile from View Board membership only.
- Keep the profile and its content in Profiles.
- Return to the **View Board List**.

## 7. Edit ↔ Board Display navigation and context

When the user selects **Edit** from Board Display:

1. Open the corresponding profile in the Profiles Edit screen.
2. Preserve the user's Board Display context:
   - Profile ID
   - Phase ID
   - Section/topic ID
   - Question ID
3. Auto Save edits as usual.
4. Provide a **Back to View Board** action.
5. On return, reopen the same profile and restore the previous phase, section/topic, and question.

If the previously selected question or section no longer exists, navigate to the nearest valid remaining item rather than showing a broken or empty screen.

If the user changes tabs while editing, do not lose pending changes.

## 8. Data integrity and compatibility

- Keep each profile's content independent from its source template and other profiles.
- Removing View Board membership must never delete profile data.
- Deleting a profile must move it to Trash, preserving its data for restoration.
- The **Show on View Board** action must save successfully before changing membership or opening Board Display.
- Preserve existing user data and localStorage content when updating the application.
- If the data model changes, implement a safe, backward-compatible migration. Do not reset localStorage.

## 9. MVP scope boundaries

Do not add the following unless separately requested:

- Active / Archived profile statuses.
- Automatic Trash expiration or scheduled permanent deletion.
- Profile progress dashboards or completion requirements.
- Automatic opening of a Board Display from the main View Board tab.
- Unrequested account, cloud, or backend complexity.

The MVP should remain lightweight and consistent with the existing Vanilla HTML, CSS, JavaScript, JSON, and localStorage architecture.
