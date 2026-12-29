// Profile list, preview, delete
/* ---------- Profiles & Trash ---------- */
function renderProfilesScreen() {
  const editing = state.editingProfileId ? state.profiles.find((p) => p.id === state.editingProfileId && !p.deletedAt) : null;
  document.getElementById('profilesListScreen').hidden = Boolean(editing);
  document.getElementById('profileEditScreen').hidden = !editing;
  if (editing) {
    renderProfileEditor(editing);
    return;
  }

  state.statusProfileId = null;
  document.getElementById('exportBtn').hidden = !state.profiles.length;
  const list = document.getElementById('profilesList');
  list.innerHTML = activeProfiles().map((p) => profileCard(p)).join('') || `<div class="card empty-state"><h3>${t('noProfiles')}</h3><p class="page-sub">${t('noProfilesHint')}</p><button class="btn-primary" data-p-new>${t('createProfile')}</button></div>`;

  const trash = trashedProfiles();
  document.getElementById('trashSummary').innerHTML = `${ICONS.del}<span>${t('trash')} (${trash.length})</span><small>${t('tapToView')}</small>`;
  document.getElementById('trashList').innerHTML = trash.map((p) => `
    <div class="card profile-row">
      <div><strong>${esc(p.title)}</strong> <span class="profile-code">${profileCode(p.id)}</span></div>
      <div class="row-actions">
        <button class="btn-secondary btn-sm" data-t-restore="${p.id}">${t('restore')}</button>
        <button class="btn-danger-outline btn-sm" data-t-purge="${p.id}">${t('purge')}</button>
      </div>
    </div>
  `).join('') || `<div class="muted-label">${t('trashEmpty')}</div>`;
}

// Preview a profile's real structure; tapping a group jumps to it.
function previewProfile(prof, fromBoard) {
  const d = openDialog(`<h3 class="sheet-title">${esc(prof.title)}</h3><p class="profile-code">${profileCode(prof.id)}</p><div class="template-preview">${structureHtml(prof.phases, prof.templateVersion, true)}</div>`);
  d.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go-s]');
    if (!go) return;
    const context = { phaseId: go.dataset.goP, sectionId: go.dataset.goS, questionId: null };
    d.close();
    if (fromBoard) return openBoardDisplay(prof.id, context);
    state.editingProfileId = prof.id;
    state.editContext = context;
    state.returnedFromEdit = false;
    renderProfilesScreen();
  });
}

const MAX_PROFILES = 20;

// Trash counts too. Restoring never adds a profile, so it is always allowed.
function roomFor(count) {
  if (state.profiles.length + count <= MAX_PROFILES) return true;
  const trashed = trashedProfiles().length;
  openDialog(`<h3 class="sheet-title">${t('limitTitle')}</h3>
    <p>${state.profiles.length}/${MAX_PROFILES} ${t('profileCount')}: ${state.profiles.length - trashed} ${t('limitActive')}, ${trashed} ${t('limitTrash')}.</p><p>${t('limitHint')}</p>`);
  return false;
}

function confirmPurge(prof) {
  const items = prof.phases.reduce((n, p) => n + p.sections.reduce((m, s) => m + s.questions.length, 0), 0);
  const d = openDialog(`<h3 class="sheet-title">${esc(prof.title)}</h3><p>${items} ${t('questions')}</p><p>${t('purgeWarn')}</p>
    <input class="field-input" data-word autocomplete="off" aria-label="${t('purgeWord')}" />
    <button class="btn-danger-outline" data-purge disabled>${t('purge')}</button>`);
  const plain = (v) => v.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  d.querySelector('[data-word]').addEventListener('input', (e) => { d.querySelector('[data-purge]').disabled = plain(e.target.value) !== t('purgeWord'); });
  d.querySelector('[data-purge]').addEventListener('click', () => {
    state.profiles = state.profiles.filter((x) => x.id !== prof.id);
    noteDeleted(prof.id);
    d.close(); writeStoreNow(); renderProfilesScreen();
  });
}

const ICONS = {
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
  eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  dup: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>',
  del: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>'
};

// Card content shared by Profiles and View Board.
function profileSummary(p) {
  const total = p.phases.reduce((n, ph) => n + ph.sections.reduce((m, s) => m + s.questions.length, 0), 0);
  const date = p.updatedAt ? new Date(p.updatedAt).toLocaleDateString(state.lang === 'vi' ? 'vi-VN' : 'en-GB') : '';
  return `
      <h3>${esc(p.title)}</h3>
      <p class="profile-code">${profileCode(p.id)}</p>
      <dl class="profile-info">
        <dt>${t('infoRole')}</dt><dd>${esc(p.role) || '—'}</dd>
        <dt>${t('infoCompany')}</dt><dd>${esc(p.company) || '—'}</dd>
      </dl>
      <p class="profile-meta">${total} ${t('questions')}${date ? ` · ${t('updated')} ${date}` : ''}</p>`;
}

function profileCard(p, onBoard = false) {
  const starLabel = t(p.isStarred ? 'unstar' : 'star');
  return `
    <article class="card profile-card ${p.isStarred ? 'is-starred' : ''}">
      <div class="profile-card-head">
        <span class="badge ${p.isOnViewBoard ? 'on-board' : ''}">${t(p.isOnViewBoard ? 'onBoard' : 'notOnBoard')}</span>
        <button class="star-btn" data-p-star="${p.id}" aria-pressed="${p.isStarred}" aria-label="${starLabel}" title="${starLabel}">${p.isStarred ? '★' : '☆'}</button>
      </div>
      ${profileSummary(p)}
      <div class="card-actions">
        ${onBoard ? `<button class="btn-primary btn-sm" data-open-board="${p.id}">${t('openBoard')}</button>` : `<button class="btn-primary btn-sm" data-p-edit="${p.id}">${t('edit')}</button>`}
        <button class="btn-secondary btn-sm" data-p-board="${p.id}">${t(p.isOnViewBoard ? 'removeBoard' : 'showBoard')}</button>
        <span class="icon-group">
          <button class="icon-btn" data-p-preview="${p.id}" aria-label="${t('preview')}" title="${t('preview')}">${ICONS.eye}</button>
          ${onBoard ? '' : `<button class="icon-btn" data-p-export="${p.id}" aria-label="${t('exportData')}" title="${t('exportData')}">${ICONS.down}</button>
          <button class="icon-btn" data-p-dup="${p.id}" aria-label="${t('duplicate')}" title="${t('duplicate')}">${ICONS.dup}</button>
          <button class="icon-btn danger" data-p-del="${p.id}" aria-label="${t('del')}" title="${t('del')}">${ICONS.del}</button>`}
        </span>
      </div>
    </article>`;
}
