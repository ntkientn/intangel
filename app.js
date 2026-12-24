const STORAGE_V1 = 'intangel_state_v1';
const STORAGE_V2 = 'intangel_store_v2';
const STORAGE_V3 = 'intangel_store_v3';

const state = {
  lang: 'vi',
  activeTab: 'read', // 'read' | 'profiles' | 'board'
  templates: [],
  quotes: [],
  articles: [],
  quoteIndex: 0,
  articleIndex: 0,
  articleCycle: [],
  profiles: [],
  editingProfileId: null,
  editContext: { phaseId: 'p1', sectionId: 's1', questionId: null },
  boardSelectedProfileId: null,
  boardContext: { phaseId: 'p1', sectionId: 's1', questionId: null },
  returnedFromEdit: false,
  boardFilter: 'all',
  boardQuery: '',
  saveStatus: 'saved', // 'saving' | 'saved' | 'error'
  saveTimer: null
};

const deepClone = (x) => JSON.parse(JSON.stringify(x));
const loc = (o) => (o && (o[state.lang] || o.vi || o.en)) || '';
const esc = (s) => String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const isPrepared = (q) => Boolean(loc(q.quick).trim() || loc(q.full).trim());

function setSaveStatus(status) {
  state.saveStatus = status;
  const el = document.getElementById('saveStatus');
  if (!el) return;
  el.className = `save-status ${status}`;
  const labels = {
    vi: { saving: 'Saving…', saved: 'Saved', error: 'Unable to save' },
    en: { saving: 'Saving…', saved: 'Saved', error: 'Unable to save' }
  };
  el.textContent = labels[state.lang][status];
}

function writeStoreNow() {
  try {
    localStorage.setItem(STORAGE_V3, JSON.stringify({
      version: 3,
      lang: state.lang,
      profiles: state.profiles,
      articleIndex: state.articleIndex,
      articleCycle: state.articleCycle
    }));
    setSaveStatus('saved');
    return true;
  } catch (err) {
    console.error('Save failed:', err);
    setSaveStatus('error');
    return false;
  }
}

function scheduleAutoSave() {
  setSaveStatus('saving');
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(() => writeStoreNow(), 650);
}

function flushSave() {
  if (state.saveTimer) {
    clearTimeout(state.saveTimer);
    state.saveTimer = null;
    return writeStoreNow();
  }
  return state.saveStatus !== 'error';
}

function normalizeProfile(raw, tpl) {
  const basePhases = tpl ? deepClone(tpl.phases) : [];
  return {
    id: raw.id || `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: raw.title || raw.role || 'Untitled Profile',
    role: raw.role || 'Software Project Manager',
    company: raw.company || '',
    templateId: raw.templateId || (tpl ? tpl.id : null),
    isOnViewBoard: Boolean(raw.isOnViewBoard),
    isStarred: Boolean(raw.isStarred),
    deletedAt: raw.deletedAt || null,
    updatedAt: raw.updatedAt || new Date().toISOString(),
    phases: Array.isArray(raw.phases) && raw.phases.length ? raw.phases : basePhases
  };
}

function migrateToV3(templates) {
  const v3 = localStorage.getItem(STORAGE_V3);
  if (v3) {
    const parsed = JSON.parse(v3);
    state.lang = parsed.lang || 'vi';
    state.profiles = (parsed.profiles || []).map((p) => normalizeProfile(p, templates[0]));
    state.articleIndex = parsed.articleIndex || 0;
    state.articleCycle = parsed.articleCycle || [];
    return;
  }
  const v2 = localStorage.getItem(STORAGE_V2);
  if (v2) {
    const parsed = JSON.parse(v2);
    state.lang = parsed.lang || 'vi';
    state.profiles = (parsed.profiles || []).map((p) => normalizeProfile(p, templates[0]));
    writeStoreNow();
    return;
  }
  const v1 = localStorage.getItem(STORAGE_V1);
  if (v1) {
    const parsed = JSON.parse(v1);
    state.lang = parsed.lang || 'vi';
    state.profiles = [normalizeProfile({
      id: 'prof-migrated',
      title: 'Software Project Manager',
      role: 'Software Project Manager',
      phases: parsed.data?.phases || templates[0]?.phases || []
    }, templates[0])];
    writeStoreNow();
    return;
  }
  const starter = normalizeProfile({
    id: 'prof-starter',
    title: 'Software Project Manager',
    role: 'Software Project Manager',
    company: '',
    isOnViewBoard: false,
    isStarred: false,
    phases: deepClone(templates[0]?.phases || [])
  }, templates[0]);
  state.profiles = [starter];
  writeStoreNow();
}

function activeProfiles() {
  return state.profiles
    .filter((p) => !p.deletedAt)
    .sort((a, b) => (b.isStarred - a.isStarred) || b.updatedAt.localeCompare(a.updatedAt));
}

function trashedProfiles() {
  return state.profiles.filter((p) => Boolean(p.deletedAt));
}

function boardProfiles() {
  return activeProfiles().filter((p) => p.isOnViewBoard);
}

/* ---------- Navigation ---------- */
function switchTab(tab) {
  if (!flushSave()) {
    alert(state.lang === 'vi' ? 'Không thể lưu thay đổi hiện tại. Vui lòng thử lại.' : 'Unable to save current changes.');
    return;
  }
  state.activeTab = tab;
  document.querySelectorAll('.page-view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));

  if (tab === 'read') {
    document.getElementById('viewRead').classList.add('active');
    renderRead();
  } else if (tab === 'profiles') {
    document.getElementById('viewProfiles').classList.add('active');
    renderProfilesScreen();
  } else if (tab === 'board') {
    document.getElementById('viewBoard').classList.add('active');
    // Always open View Board List when clicking View Board tab
    state.boardSelectedProfileId = null;
    renderBoardList();
  }
}

/* ---------- Read ---------- */
function nextCycleIndex(total, cycle, current) {
  if (total <= 1) return 0;
  let pool = cycle.filter((i) => i !== current && i < total);
  if (!pool.length) pool = Array.from({ length: total }, (_, i) => i).filter((i) => i !== current);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const nextCycle = [...cycle.filter((i) => i !== pick), pick];
  if (nextCycle.length >= total) return { idx: pick, cycle: [pick] };
  return { idx: pick, cycle: nextCycle };
}

function renderRead() {
  const q = state.quotes[state.quoteIndex] || state.quotes[0];
  document.getElementById('readQuoteText').textContent = q ? loc(q) : '';

  const a = state.articles[state.articleIndex] || state.articles[0];
  document.getElementById('readArticleCounter').textContent = `${state.articleIndex + 1} / ${state.articles.length}`;
  document.getElementById('readArticleTitle').textContent = a ? loc(a.title) : '';
  document.getElementById('readArticleBody').textContent = a ? loc(a.body) : '';
}

/* ---------- Profiles & Trash ---------- */
function renderProfilesScreen() {
  const editing = state.editingProfileId ? state.profiles.find((p) => p.id === state.editingProfileId && !p.deletedAt) : null;
  document.getElementById('profilesListScreen').hidden = Boolean(editing);
  document.getElementById('profileEditScreen').hidden = !editing;
  if (editing) {
    renderProfileEditor(editing);
    return;
  }

  const list = document.getElementById('profilesList');
  list.innerHTML = activeProfiles().map((p) => `
    <div class="card profile-row">
      <div class="profile-row-top">
        <div>
          <h3>${esc(p.title)}</h3>
          <div class="muted-label">${esc(p.role)}${p.company ? ' · ' + esc(p.company) : ''}</div>
        </div>
        <div class="badges">
          ${p.isStarred ? '<span class="badge starred">★ Starred</span>' : ''}
          <span class="badge ${p.isOnViewBoard ? 'on-board' : ''}">${p.isOnViewBoard ? 'On View Board' : 'Not on View Board'}</span>
        </div>
      </div>
      <div class="row-actions">
        <button class="btn-secondary btn-sm" data-p-edit="${p.id}">Edit</button>
        <button class="btn-secondary btn-sm" data-p-star="${p.id}">${p.isStarred ? 'Unstar' : 'Star'}</button>
        <button class="btn-secondary btn-sm" data-p-dup="${p.id}">Duplicate</button>
        <button class="btn-secondary btn-sm" data-p-board="${p.id}">${p.isOnViewBoard ? 'Remove from View Board' : 'Show on View Board'}</button>
        <button class="btn-danger-outline btn-sm" data-p-del="${p.id}">Delete</button>
      </div>
    </div>
  `).join('') || `<div class="card muted-label">No profiles yet.</div>`;

  const trash = trashedProfiles();
  document.getElementById('trashSummary').textContent = `Trash (${trash.length})`;
  document.getElementById('trashList').innerHTML = trash.map((p) => `
    <div class="card profile-row">
      <div><strong>${esc(p.title)}</strong> <span class="muted-label">(${esc(p.role)})</span></div>
      <div class="row-actions">
        <button class="btn-secondary btn-sm" data-t-restore="${p.id}">Restore</button>
        <button class="btn-danger-outline btn-sm" data-t-purge="${p.id}">Delete Permanently</button>
      </div>
    </div>
  `).join('') || `<div class="muted-label">Trash is empty.</div>`;
}

function renderProfileEditor(prof) {
  document.getElementById('editTitleInput').value = prof.title;
  document.getElementById('editRoleCompany').value = [prof.role, prof.company].filter(Boolean).join(' – ');
  document.getElementById('backToBoardBtn').hidden = !state.returnedFromEdit;
  document.getElementById('showOnBoardBtn').textContent = prof.isOnViewBoard ? 'Open on View Board' : 'Show on View Board';

  const phase = prof.phases.find((p) => p.id === state.editContext.phaseId) || prof.phases[0];
  const section = phase.sections.find((s) => s.id === state.editContext.sectionId) || phase.sections[0];
  state.editContext.phaseId = phase.id;
  state.editContext.sectionId = section.id;

  document.getElementById('editNav').innerHTML = prof.phases.map((p) => `
    <div>
      <div class="muted-label">${esc(loc(p.short))}</div>
      ${p.sections.map((s) => `
        <button class="nav-sec-btn ${s.id === section.id ? 'active' : ''}" data-ed-p="${p.id}" data-ed-s="${s.id}">
          <span>${esc(loc(s.title))}</span><span>${s.questions.length}</span>
        </button>
      `).join('')}
    </div>
  `).join('');

  document.getElementById('editBreadcrumb').textContent = loc(phase.title);
  document.getElementById('editSectionTitle').textContent = loc(section.title);

  document.getElementById('editQuestions').innerHTML = section.questions.map((q, idx) => `
    <article class="draft-card" data-qid="${q.id}">
      <div class="card-footer-row">
        <span class="badge ${isPrepared(q) ? 'on-board' : ''}">${isPrepared(q) ? 'Prepared' : 'Draft'}</span>
        <div class="row-actions">
          <button class="btn-secondary btn-sm" data-q-act="star" data-qid="${q.id}">${q.important ? '★' : '☆'}</button>
          <button class="btn-secondary btn-sm" data-q-act="up" data-qid="${q.id}" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button class="btn-secondary btn-sm" data-q-act="down" data-qid="${q.id}" ${idx === section.questions.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="btn-danger-outline btn-sm" data-q-act="del" data-qid="${q.id}">Remove</button>
        </div>
      </div>
      ${loc(q.guidance) ? `<div class="guidance-note">${esc(loc(q.guidance))}</div>` : ''}
      <div>
        <label class="field-label">Question</label>
        <input class="field-input" data-q-field="question" data-qid="${q.id}" value="${esc(loc(q.question))}" />
      </div>
      <div>
        <label class="field-label">Quick Glance</label>
        <textarea class="field-textarea" data-q-field="quick" data-qid="${q.id}">${esc(loc(q.quick))}</textarea>
      </div>
      <div>
        <label class="field-label">Full Answer</label>
        <textarea class="field-textarea" data-q-field="full" data-qid="${q.id}">${esc(loc(q.full))}</textarea>
      </div>
    </article>
  `).join('');
}

/* ---------- View Board ---------- */
function renderBoardList() {
  document.getElementById('boardListScreen').hidden = false;
  document.getElementById('boardDisplayScreen').hidden = true;
  const items = boardProfiles();
  const el = document.getElementById('boardProfilesList');
  if (!items.length) {
    el.innerHTML = `<div class="card"><h3>Your View Board is empty</h3><p class="page-sub">Go to Profiles and use <strong>Show on View Board</strong> to add a profile.</p></div>`;
    return;
  }
  el.innerHTML = items.map((p) => `
    <div class="card profile-row">
      <div class="profile-row-top">
        <div>
          <h3>${esc(p.title)}</h3>
          <div class="muted-label">${esc(p.role)}${p.company ? ' · ' + esc(p.company) : ''}</div>
        </div>
        <div class="badges">
          ${p.isStarred ? '<span class="badge starred">★ Starred</span>' : ''}
          <span class="badge on-board">On View Board</span>
        </div>
      </div>
      <div class="row-actions">
        <button class="btn-primary btn-sm" data-open-board="${p.id}">Open Board</button>
      </div>
    </div>
  `).join('');
}

function openBoardDisplay(profileId, restoreCtx = null) {
  const prof = state.profiles.find((p) => p.id === profileId && !p.deletedAt && p.isOnViewBoard);
  if (!prof) {
    renderBoardList();
    return;
  }
  state.boardSelectedProfileId = prof.id;
  document.getElementById('boardListScreen').hidden = true;
  document.getElementById('boardDisplayScreen').hidden = false;
  document.getElementById('boardActiveTitle').textContent = prof.title;

  const phase = prof.phases.find((p) => p.id === restoreCtx?.phaseId) || prof.phases[0];
  const section = phase.sections.find((s) => s.id === restoreCtx?.sectionId) || phase.sections[0];
  state.boardContext = { phaseId: phase.id, sectionId: section.id, questionId: restoreCtx?.questionId || null };

  document.getElementById('boardPhaseTabs').innerHTML = prof.phases.map((p) => `
    <button class="phase-tab ${p.id === phase.id ? 'active' : ''}" data-b-phase="${p.id}">${esc(loc(p.short))}</button>
  `).join('');

  document.getElementById('boardSectionPills').innerHTML = phase.sections.map((s) => `
    <button class="sec-pill ${s.id === section.id ? 'active' : ''}" data-b-sec="${s.id}">${esc(loc(s.title))}</button>
  `).join('');

  const qLower = state.boardQuery.trim().toLowerCase();
  const isFiltering = Boolean(qLower) || state.boardFilter !== 'all';
  const cards = [];
  prof.phases.forEach((p) => p.sections.forEach((s) => s.questions.forEach((q) => {
    if (!isFiltering && (p.id !== phase.id || s.id !== section.id)) return;
    if (state.boardFilter === 'important' && !q.important) return;
    if (state.boardFilter === 'ready' && !isPrepared(q)) return;
    if (qLower && ![q.question?.vi, q.question?.en, q.quick?.vi, q.quick?.en].join(' ').toLowerCase().includes(qLower)) return;
    cards.push({ p, s, q });
  })));

  document.getElementById('boardGrid').innerHTML = cards.map(({ p, s, q }) => {
    const lines = loc(q.quick).split('\n').map((l) => l.trim()).filter(Boolean);
    return `
      <button class="card q-card" data-b-open-q="${q.id}" data-b-p="${p.id}" data-b-s="${s.id}">
        <div class="muted-label">${esc(loc(s.title))} ${q.important ? '· ★' : ''} ${isPrepared(q) ? '· ✓' : ''}</div>
        <h3>${esc(loc(q.question))}</h3>
        ${lines.length ? `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : `<div class="muted-label">${esc(loc(q.guidance))}</div>`}
      </button>
    `;
  }).join('') || `<div class="card muted-label">No matching questions.</div>`;
}

function closeAllOverlays() {
  ['answerBackdrop', 'answerSheet', 'createBackdrop', 'createSheet', 'accountBackdrop', 'accountDrawer'].forEach((id) => {
    document.getElementById(id).hidden = true;
  });
  document.body.classList.remove('no-scroll');
}

/* ---------- Events & Init ---------- */
async function init() {
  const [tplRes, artRes] = await Promise.all([fetch('data.json'), fetch('articles.json')]);
  const tplJson = await tplRes.json();
  const artJson = await artRes.json();
  state.templates = tplJson.templates || [];
  state.quotes = artJson.quotes || [];
  state.articles = artJson.articles || [];

  migrateToV3(state.templates);
  bindEvents();
  renderRead();
}

function bindEvents() {
  document.querySelectorAll('[data-tab]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  document.getElementById('langToggle').addEventListener('click', () => {
    state.lang = state.lang === 'vi' ? 'en' : 'vi';
    writeStoreNow();
    switchTab(state.activeTab);
  });

  document.getElementById('accountBtn').addEventListener('click', () => {
    closeAllOverlays();
    document.getElementById('accountBackdrop').hidden = false;
    document.getElementById('accountDrawer').hidden = false;
    document.body.classList.add('no-scroll');
  });
  document.getElementById('closeAccountBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('accountBackdrop').addEventListener('click', closeAllOverlays);

  // Read
  document.getElementById('nextQuoteBtn').addEventListener('click', () => {
    state.quoteIndex = (state.quoteIndex + 1) % state.quotes.length;
    renderRead();
  });
  document.getElementById('nextArticleBtn').addEventListener('click', () => {
    const res = nextCycleIndex(state.articles.length, state.articleCycle, state.articleIndex);
    state.articleIndex = res.idx;
    state.articleCycle = res.cycle;
    writeStoreNow();
    renderRead();
  });

  // Create Profile
  document.getElementById('openCreateBtn').addEventListener('click', () => {
    closeAllOverlays();
    const sel = document.getElementById('createTemplate');
    sel.innerHTML = state.templates.map((t) => `<option value="${t.id}">${esc(loc(t.name))}</option>`).join('');
    document.getElementById('createRole').value = 'Software Project Manager';
    document.getElementById('createCompany').value = '';
    document.getElementById('createTitle').value = 'Software Project Manager';
    document.getElementById('createBackdrop').hidden = false;
    document.getElementById('createSheet').hidden = false;
    document.body.classList.add('no-scroll');
  });
  const syncCreateTitle = () => {
    const r = document.getElementById('createRole').value.trim();
    const c = document.getElementById('createCompany').value.trim();
    document.getElementById('createTitle').value = [r, c].filter(Boolean).join(' – ');
  };
  document.getElementById('createRole').addEventListener('input', syncCreateTitle);
  document.getElementById('createCompany').addEventListener('input', syncCreateTitle);
  document.getElementById('cancelCreateBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('createBackdrop').addEventListener('click', closeAllOverlays);
  document.getElementById('confirmCreateBtn').addEventListener('click', () => {
    const role = document.getElementById('createRole').value.trim();
    const company = document.getElementById('createCompany').value.trim();
    if (!role || !company) return;
    const tpl = state.templates.find((t) => t.id === document.getElementById('createTemplate').value) || state.templates[0];
    const prof = normalizeProfile({
      title: document.getElementById('createTitle').value.trim() || `${role} – ${company}`,
      role, company, templateId: tpl.id,
      isOnViewBoard: false, isStarred: false, deletedAt: null,
      phases: deepClone(tpl.phases)
    }, tpl);
    state.profiles.unshift(prof);
    writeStoreNow();
    closeAllOverlays();
    renderProfilesScreen();
  });

  // Profile list & Trash actions
  document.getElementById('profilesList').addEventListener('click', (e) => {
    const id = e.target.closest('[data-p-edit],[data-p-star],[data-p-dup],[data-p-board],[data-p-del]')?.dataset;
    const prof = state.profiles.find((p) => p.id === (id?.pEdit || id?.pStar || id?.pDup || id?.pBoard || id?.pDel));
    if (!prof) return;
    if (id.pEdit) {
      state.editingProfileId = prof.id;
      state.editContext = { phaseId: prof.phases[0].id, sectionId: prof.phases[0].sections[0].id, questionId: null };
      state.returnedFromEdit = false;
      renderProfilesScreen();
    } else if (id.pStar) {
      prof.isStarred = !prof.isStarred;
      prof.updatedAt = new Date().toISOString();
      writeStoreNow(); renderProfilesScreen();
    } else if (id.pDup) {
      const copy = deepClone(prof);
      copy.id = `prof-${Date.now()}`;
      copy.title = `${prof.title} (Copy)`;
      copy.isOnViewBoard = false;
      copy.updatedAt = new Date().toISOString();
      state.profiles.unshift(copy);
      writeStoreNow(); renderProfilesScreen();
    } else if (id.pBoard) {
      prof.isOnViewBoard = !prof.isOnViewBoard;
      prof.updatedAt = new Date().toISOString();
      writeStoreNow(); renderProfilesScreen();
    } else if (id.pDel) {
      prof.deletedAt = new Date().toISOString();
      prof.isOnViewBoard = false;
      writeStoreNow(); renderProfilesScreen();
    }
  });

  document.getElementById('trashList').addEventListener('click', (e) => {
    const restoreId = e.target.closest('[data-t-restore]')?.dataset.tRestore;
    const purgeId = e.target.closest('[data-t-purge]')?.dataset.tPurge;
    if (restoreId) {
      const p = state.profiles.find((x) => x.id === restoreId);
      if (p) { p.deletedAt = null; p.isOnViewBoard = false; p.updatedAt = new Date().toISOString(); writeStoreNow(); renderProfilesScreen(); }
    } else if (purgeId) {
      if (!confirm(state.lang === 'vi' ? 'Xóa vĩnh viễn profile này?' : 'Permanently delete this profile?')) return;
      state.profiles = state.profiles.filter((x) => x.id !== purgeId);
      writeStoreNow(); renderProfilesScreen();
    }
  });

  // Editor events (Auto Save + Flush)
  document.getElementById('editTitleInput').addEventListener('input', (e) => {
    const prof = state.profiles.find((p) => p.id === state.editingProfileId);
    if (!prof) return;
    prof.title = e.target.value;
    prof.updatedAt = new Date().toISOString();
    scheduleAutoSave();
  });

  document.getElementById('editQuestions').addEventListener('input', (e) => {
    const { qField, qid } = e.target.dataset;
    if (!qField || !qid) return;
    const prof = state.profiles.find((p) => p.id === state.editingProfileId);
    prof.phases.forEach((p) => p.sections.forEach((s) => s.questions.forEach((q) => {
      if (q.id === qid) { q[qField][state.lang] = e.target.value; prof.updatedAt = new Date().toISOString(); scheduleAutoSave(); }
    })));
  });

  document.getElementById('editNav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ed-s]');
    if (!btn || !flushSave()) return;
    state.editContext.phaseId = btn.dataset.edP;
    state.editContext.sectionId = btn.dataset.edS;
    renderProfilesScreen();
  });

  document.getElementById('editBackBtn').addEventListener('click', () => {
    if (!flushSave()) return;
    state.editingProfileId = null;
    state.returnedFromEdit = false;
    renderProfilesScreen();
  });

  document.getElementById('showOnBoardBtn').addEventListener('click', () => {
    const prof = state.profiles.find((p) => p.id === state.editingProfileId);
    if (!prof || !flushSave()) return;
    prof.isOnViewBoard = true;
    prof.updatedAt = new Date().toISOString();
    if (!writeStoreNow()) return;
    state.activeTab = 'board';
    document.querySelectorAll('.page-view').forEach((v) => v.classList.remove('active'));
    document.getElementById('viewBoard').classList.add('active');
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'board'));
    openBoardDisplay(prof.id, state.editContext);
  });

  document.getElementById('backToBoardBtn').addEventListener('click', () => {
    const prof = state.profiles.find((p) => p.id === state.editingProfileId);
    if (!prof || !flushSave()) return;
    state.activeTab = 'board';
    document.querySelectorAll('.page-view').forEach((v) => v.classList.remove('active'));
    document.getElementById('viewBoard').classList.add('active');
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'board'));
    openBoardDisplay(prof.id, state.editContext);
  });

  // Board List -> Board Display -> Edit (context preserved)
  document.getElementById('boardProfilesList').addEventListener('click', (e) => {
    const id = e.target.closest('[data-open-board]')?.dataset.openBoard;
    if (id) openBoardDisplay(id);
  });
  document.getElementById('boardBackToListBtn').addEventListener('click', renderBoardList);
  document.getElementById('boardRemoveBtn').addEventListener('click', () => {
    const prof = state.profiles.find((p) => p.id === state.boardSelectedProfileId);
    if (!prof) return;
    prof.isOnViewBoard = false;
    prof.updatedAt = new Date().toISOString();
    writeStoreNow();
    renderBoardList();
  });
  document.getElementById('boardEditBtn').addEventListener('click', () => {
    state.editingProfileId = state.boardSelectedProfileId;
    state.editContext = { ...state.boardContext };
    state.returnedFromEdit = true;
    switchTab('profiles');
  });

  document.getElementById('boardPhaseTabs').addEventListener('click', (e) => {
    const pId = e.target.closest('[data-b-phase]')?.dataset.bPhase;
    if (pId) openBoardDisplay(state.boardSelectedProfileId, { phaseId: pId });
  });
  document.getElementById('boardSectionPills').addEventListener('click', (e) => {
    const sId = e.target.closest('[data-b-sec]')?.dataset.bSec;
    if (sId) openBoardDisplay(state.boardSelectedProfileId, { phaseId: state.boardContext.phaseId, sectionId: sId });
  });
  document.getElementById('boardSearch').addEventListener('input', (e) => {
    state.boardQuery = e.target.value;
    openBoardDisplay(state.boardSelectedProfileId, state.boardContext);
  });
  document.querySelectorAll('#viewBoard .chip[data-filter]').forEach((c) => c.addEventListener('click', () => {
    state.boardFilter = c.dataset.filter;
    openBoardDisplay(state.boardSelectedProfileId, state.boardContext);
  }));

  document.getElementById('boardGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-b-open-q]');
    if (!card) return;
    const prof = state.profiles.find((p) => p.id === state.boardSelectedProfileId);
    const phase = prof.phases.find((p) => p.id === card.dataset.bP);
    const section = phase.sections.find((s) => s.id === card.dataset.bS);
    const q = section.questions.find((x) => x.id === card.dataset.bOpenQ);
    if (!q) return;
    state.boardContext = { phaseId: phase.id, sectionId: section.id, questionId: q.id };
    closeAllOverlays();
    document.getElementById('sheetBreadcrumb').textContent = `${loc(phase.short)} · ${loc(section.title)}`;
    document.getElementById('sheetQuestion').textContent = loc(q.question);
    document.getElementById('sheetGuidanceBlock').hidden = !loc(q.guidance).trim();
    document.getElementById('sheetGuidance').textContent = loc(q.guidance);
    document.getElementById('sheetQuick').textContent = loc(q.quick) || '—';
    document.getElementById('sheetFull').textContent = loc(q.full) || '—';
    document.getElementById('answerBackdrop').hidden = false;
    document.getElementById('answerSheet').hidden = false;
    document.body.classList.add('no-scroll');
  });

  document.getElementById('sheetCloseBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('answerBackdrop').addEventListener('click', closeAllOverlays);
  document.getElementById('sheetEditBtn').addEventListener('click', () => {
    closeAllOverlays();
    state.editingProfileId = state.boardSelectedProfileId;
    state.editContext = { ...state.boardContext };
    state.returnedFromEdit = true;
    switchTab('profiles');
  });
}

const THEME_KEY = 'intangel_theme';

function applyTheme(theme) {
  const valid = ['slate', 'espresso', 'nordic', 'obsidian', 'swiss', 'plum'].includes(theme) ? theme : 'slate';
  document.documentElement.setAttribute('data-theme', valid);
  localStorage.setItem(THEME_KEY, valid);
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeChoice === valid);
  });
}

applyTheme(localStorage.getItem(THEME_KEY) || 'slate');

document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice));
});

init();
