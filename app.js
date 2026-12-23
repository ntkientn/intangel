/* =========================================================
   Intangel — Multi-Profile & Template-first Onboarding
   Vanilla JS + localStorage (with v1 -> v2 migration)
   ========================================================= */

const STORAGE_V1_KEY = 'intangel_state_v1';
const STORAGE_V2_KEY = 'intangel_store_v2';

const I18N = {
  vi: {
    saved: 'Đã lưu',
    all: 'Tất cả',
    important: '★ Quan trọng',
    ready: '✓ Đã chuẩn bị',
    todo: 'Cần bổ sung',
    clearFilter: 'Xóa lọc',
    searchPlaceholder: 'Tìm nhanh câu hỏi, từ khóa...',
    dockSearch: 'Tìm',
    dockPhases: 'Chủ đề',
    dockProfiles: 'Profiles',
    draftSidebar: 'Cấu trúc phỏng vấn',
    addQuestion: 'Thêm câu hỏi',
    newQuestion: 'Câu hỏi phỏng vấn mới',
    quickLabel: 'Quick Glance cá nhân (mỗi dòng 1 ý ngắn)',
    fullLabel: 'Full Answer cá nhân',
    questionLabel: 'Câu hỏi',
    guidanceTag: 'Gợi ý cấu trúc (Template): ',
    viewFull: 'Xem chi tiết →',
    noQuick: 'Chưa có ý chính cá nhân — có thể xem gợi ý cấu trúc hoặc mở Draft để viết.',
    noFull: 'Chưa có câu trả lời cá nhân. Chuyển sang Draft khi bạn muốn hoàn thiện.',
    sheetGuidance: 'Gợi ý cấu trúc (Template)',
    sheetQuick: 'Quick Glance — Ý chính cá nhân',
    sheetFull: 'Full Answer — Câu trả lời chi tiết',
    sheetEdit: 'Sửa trong Draft',
    sheetClose: 'Đóng',
    noMatch: 'Không tìm thấy câu hỏi phù hợp.',
    confirmDeleteQ: 'Xóa câu hỏi này?',
    confirmDeleteP: 'Xóa profile này? Hành động này không thể hoàn tác.',
    cannotDeleteLast: 'Cần giữ lại ít nhất 1 profile.',
    createProfileTitle: 'Tạo Profile mới',
    editProfileTitle: 'Sửa thông tin Profile',
    createBtn: 'Tạo & Bắt đầu',
    saveBtn: 'Lưu thay đổi',
    matchedTemplate: 'Đề xuất tự động:',
    noTemplateMatch: 'Hiện chưa có template riêng cho vị trí này. Bạn vẫn có thể tạo profile trống để tự thêm câu hỏi.'
  },
  en: {
    saved: 'Saved',
    all: 'All',
    important: '★ Important',
    ready: '✓ Ready',
    todo: 'Needs work',
    clearFilter: 'Clear filter',
    searchPlaceholder: 'Search questions, keywords...',
    dockSearch: 'Search',
    dockPhases: 'Topics',
    dockProfiles: 'Profiles',
    draftSidebar: 'Interview Structure',
    addQuestion: 'Add question',
    newQuestion: 'New interview question',
    quickLabel: 'Personal Quick Glance (one short point per line)',
    fullLabel: 'Personal Full Answer',
    questionLabel: 'Question',
    guidanceTag: 'Template guidance: ',
    viewFull: 'Open details →',
    noQuick: 'No personal points yet — check template guidance or open Draft to add.',
    noFull: 'No personal full answer yet. Switch to Draft whenever you want to write it.',
    sheetGuidance: 'Template Guidance',
    sheetQuick: 'Quick Glance — Personal Points',
    sheetFull: 'Full Answer — Personal Response',
    sheetEdit: 'Edit in Draft',
    sheetClose: 'Close',
    noMatch: 'No matching questions found.',
    confirmDeleteQ: 'Delete this question?',
    confirmDeleteP: 'Delete this profile? This cannot be undone.',
    cannotDeleteLast: 'At least one profile must remain.',
    createProfileTitle: 'Create New Profile',
    editProfileTitle: 'Edit Profile Details',
    createBtn: 'Create & Start',
    saveBtn: 'Save changes',
    matchedTemplate: 'Recommended:',
    noTemplateMatch: 'No dedicated template matches this role yet. You can still create an empty profile and add your own questions.'
  }
};

const state = {
  templates: [],
  profiles: [],
  activeProfileId: null,
  mode: 'board',
  lang: 'vi',
  phaseId: 'p1',
  sectionId: 's1',
  filter: 'all',
  query: '',
  editingProfileId: null,
  titleManuallyEdited: false
};

/* ---------- helpers ---------- */
const t = (k) => I18N[state.lang][k] || k;
const loc = (obj) => (obj && (obj[state.lang] || obj.vi || obj.en)) || '';
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
const isPrepared = (q) => (loc(q.quick).trim().length > 0 || loc(q.full).trim().length > 0);

function activeProfile() {
  return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
}

function getCurrentPhase() {
  const prof = activeProfile();
  return prof.phases.find((p) => p.id === state.phaseId) || prof.phases[0];
}

function getCurrentSection() {
  const phase = getCurrentPhase();
  return phase.sections.find((s) => s.id === state.sectionId) || phase.sections[0];
}

function allQuestions() {
  const list = [];
  const prof = activeProfile();
  if (!prof) return list;
  prof.phases.forEach((p) => {
    p.sections.forEach((s) => {
      s.questions.forEach((q) => list.push({ phase: p, section: s, q }));
    });
  });
  return list;
}

function escapeHtml(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function matchTemplateByRole(roleText) {
  const r = (roleText || '').trim().toLowerCase();
  if (!r) return null;
  return state.templates.find((tpl) =>
    tpl.roleKeywords.some((kw) => r.includes(kw))
  ) || null;
}

function saveStore() {
  localStorage.setItem(STORAGE_V2_KEY, JSON.stringify({
    version: 2,
    lang: state.lang,
    activeProfileId: state.activeProfileId,
    profiles: state.profiles
  }));
  const el = document.getElementById('saveStatus');
  if (el) el.textContent = t('saved');
}

function makeProfileFromTemplate({ title, role, company, jd, template }) {
  const phases = template
    ? deepClone(template.phases)
    : [{
        id: 'p1',
        title: { vi: 'Phase 1 · Chung', en: 'Phase 1 · General' },
        short: { vi: '1. Chung', en: '1. General' },
        sections: [{
          id: 's1',
          title: { vi: 'Câu hỏi của tôi', en: 'My Questions' },
          questions: []
        }]
      }];

  return {
    id: 'prof-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    title,
    role,
    company,
    jd: jd || '',
    templateId: template ? template.id : null,
    createdAt: new Date().toISOString(),
    phases
  };
}

/* ---------- init & migration ---------- */
async function init() {
  try {
    const res = await fetch('data.json');
    const json = await res.json();
    state.templates = json.templates || [];
  } catch (err) {
    console.error('Failed to load data.json', err);
    document.getElementById('boardGrid').innerHTML =
      '<div class="empty-state">Không tải được <b>data.json</b>. Hãy mở qua Live Server hoặc HTTP server.</div>';
    return;
  }

  const v2Raw = localStorage.getItem(STORAGE_V2_KEY);
  if (v2Raw) {
    const parsed = JSON.parse(v2Raw);
    state.lang = parsed.lang || 'vi';
    state.profiles = parsed.profiles || [];
    state.activeProfileId = parsed.activeProfileId || (state.profiles[0] && state.profiles[0].id);
  } else {
    // Migrate from v1 single-profile if present
    const v1Raw = localStorage.getItem(STORAGE_V1_KEY);
    if (v1Raw) {
      const old = JSON.parse(v1Raw);
      state.lang = old.lang || 'vi';
      const migrated = {
        id: 'prof-migrated',
        title: 'Software Project Manager',
        role: 'Software Project Manager',
        company: '',
        jd: '',
        templateId: 'tpl-spm',
        createdAt: new Date().toISOString(),
        phases: deepClone(old.data.phases)
      };
      state.profiles = [migrated];
      state.activeProfileId = migrated.id;
    } else {
      const defaultTpl = state.templates[0];
      const starter = makeProfileFromTemplate({
        title: 'Software Project Manager',
        role: 'Software Project Manager',
        company: '',
        jd: '',
        template: defaultTpl
      });
      state.profiles = [starter];
      state.activeProfileId = starter.id;
    }
    saveStore();
  }

  const curPhase = getCurrentPhase();
  state.phaseId = curPhase.id;
  state.sectionId = curPhase.sections[0].id;

  bindEvents();
  renderAll();
}

/* ---------- mode & lang ---------- */
function setMode(mode) {
  state.mode = mode;
  document.getElementById('boardView').classList.toggle('active', mode === 'board');
  document.getElementById('draftView').classList.toggle('active', mode === 'draft');
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle('active', active);
    if (btn.getAttribute('role') === 'tab') btn.setAttribute('aria-selected', String(active));
  });
  renderAll();
}

function toggleLang() {
  state.lang = state.lang === 'vi' ? 'en' : 'vi';
  saveStore();
  renderAll();
}

/* ---------- render ---------- */
function renderAll() {
  const prof = activeProfile();
  if (!prof) return;

  document.getElementById('activeProfileTitle').textContent = prof.title;
  document.getElementById('draftProfileName').textContent = prof.title;
  document.getElementById('langToggle').textContent = state.lang.toUpperCase();
  document.getElementById('saveStatus').textContent = t('saved');
  document.getElementById('boardSearch').placeholder = t('searchPlaceholder');
  document.getElementById('mobileSearchInput').placeholder = t('searchPlaceholder');
  document.getElementById('filterAll').textContent = t('all');
  document.getElementById('filterImportant').textContent = t('important');
  document.getElementById('filterReady').textContent = t('ready');
  document.getElementById('filterTodo').textContent = t('todo');
  document.getElementById('clearBoardFilterBtn').textContent = t('clearFilter');
  document.getElementById('dockSearchLabel').textContent = t('dockSearch');
  document.getElementById('dockPhasesLabel').textContent = t('dockPhases');
  document.getElementById('dockProfilesLabel').textContent = t('dockProfiles');
  document.getElementById('draftSidebarTitle').textContent = t('draftSidebar');
  document.getElementById('addQuestionLabel').textContent = t('addQuestion');
  document.getElementById('sheetGuidanceLabel').textContent = t('sheetGuidance');
  document.getElementById('sheetQuickLabel').textContent = t('sheetQuick');
  document.getElementById('sheetFullLabel').textContent = t('sheetFull');
  document.getElementById('sheetEditLabel').textContent = t('sheetEdit');
  document.getElementById('sheetCloseLabel').textContent = t('sheetClose');

  const items = allQuestions();
  const readyCount = items.filter(({ q }) => isPrepared(q)).length;
  document.getElementById('progressPill').textContent = `${readyCount}/${items.length}`;

  document.getElementById('boardSearch').value = state.query;
  document.getElementById('mobileSearchInput').value = state.query;
  document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.filter === state.filter);
  });

  if (state.mode === 'board') renderBoard();
  else renderDraft();
}

function renderBoard() {
  const prof = activeProfile();
  const phaseTabs = document.getElementById('boardPhaseTabs');
  const secPills = document.getElementById('boardSectionPills');
  const grid = document.getElementById('boardGrid');
  const contextBar = document.getElementById('boardContextText');
  const clearBtn = document.getElementById('clearBoardFilterBtn');

  const isGlobal = state.query.trim().length > 0 || state.filter !== 'all';
  const curPhase = getCurrentPhase();

  phaseTabs.innerHTML = prof.phases.map((p) => `
    <button class="phase-tab ${p.id === curPhase.id && !isGlobal ? 'active' : ''}" data-phase="${p.id}">
      ${escapeHtml(loc(p.short))}
    </button>
  `).join('');

  secPills.innerHTML = curPhase.sections.map((s) => `
    <button class="sec-pill ${s.id === state.sectionId && !isGlobal ? 'active' : ''}" data-sec="${s.id}">
      ${escapeHtml(loc(s.title))}
    </button>
  `).join('');

  let results = [];
  if (isGlobal) {
    const qLower = state.query.trim().toLowerCase();
    results = allQuestions().filter(({ phase, section, q }) => {
      if (state.filter === 'important' && !q.important) return false;
      if (state.filter === 'ready' && !isPrepared(q)) return false;
      if (state.filter === 'todo' && isPrepared(q)) return false;
      if (!qLower) return true;
      return [
        q.question?.vi, q.question?.en,
        q.guidance?.vi, q.guidance?.en,
        q.quick?.vi, q.quick?.en,
        q.full?.vi, q.full?.en,
        section.title?.vi, section.title?.en,
        phase.title?.vi, phase.title?.en
      ].join(' ').toLowerCase().includes(qLower);
    });
    contextBar.textContent = `${results.length} kết quả`;
    clearBtn.hidden = false;
  } else {
    const curSec = getCurrentSection();
    results = curSec.questions.map((q) => ({ phase: curPhase, section: curSec, q }));
    contextBar.textContent = `${loc(curPhase.short)} · ${loc(curSec.title)}`;
    clearBtn.hidden = true;
  }

  if (results.length === 0) {
    grid.innerHTML = `<div class="empty-state">${t('noMatch')}</div>`;
    return;
  }

  grid.innerHTML = results.map(({ section, q }) => {
    const quickLines = loc(q.quick).split('\n').map((l) => l.trim()).filter(Boolean);
    const prepared = isPrepared(q);
    return `
      <button class="q-card ${q.important ? 'is-important' : ''}" data-open-q="${q.id}">
        <div class="q-card-top">
          <span class="q-card-meta">${escapeHtml(loc(section.title))}</span>
          <div class="q-badges">
            ${q.important ? '<span class="badge-star">★</span>' : ''}
            <span class="badge-status ${prepared ? 'ready' : 'todo'}">${prepared ? '✓' : '•'}</span>
          </div>
        </div>
        <h3 class="q-card-title">${escapeHtml(loc(q.question))}</h3>
        ${
          quickLines.length
            ? `<ul class="q-quick-list">${quickLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`
            : `<p class="q-quick-empty">${escapeHtml(loc(q.guidance) || t('noQuick'))}</p>`
        }
        <div class="q-card-footer"><span>${t('viewFull')}</span></div>
      </button>
    `;
  }).join('');
}

function renderDraft() {
  const prof = activeProfile();
  const nav = document.getElementById('draftNav');
  const curPhase = getCurrentPhase();
  const curSec = getCurrentSection();

  nav.innerHTML = prof.phases.map((p) => `
    <div>
      <div class="nav-phase-label">${escapeHtml(loc(p.short))}</div>
      ${p.sections.map((s) => {
        const ready = s.questions.filter(isPrepared).length;
        return `
          <button class="nav-sec-btn ${s.id === curSec.id ? 'active' : ''}" data-draft-phase="${p.id}" data-draft-sec="${s.id}">
            <span>${escapeHtml(loc(s.title))}</span>
            <span class="meta-text">${ready}/${s.questions.length}</span>
          </button>
        `;
      }).join('')}
    </div>
  `).join('');

  document.getElementById('draftBreadcrumb').textContent = loc(curPhase.title);
  document.getElementById('draftSectionTitle').textContent = loc(curSec.title);

  const container = document.getElementById('draftQuestions');
  if (curSec.questions.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('noMatch')}</div>`;
    return;
  }

  container.innerHTML = curSec.questions.map((q, idx) => `
    <article class="draft-card" data-qid="${q.id}">
      <div class="draft-card-bar">
        <span class="badge-status ${isPrepared(q) ? 'ready' : 'todo'}">
          ${isPrepared(q) ? t('ready') : t('todo')}
        </span>
        <div class="draft-actions">
          <button class="icon-btn ${q.important ? 'starred' : ''}" data-action="star" data-qid="${q.id}">★</button>
          <button class="icon-btn" data-action="up" data-qid="${q.id}" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button class="icon-btn" data-action="down" data-qid="${q.id}" ${idx === curSec.questions.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="icon-btn danger" data-action="delete" data-qid="${q.id}">✕</button>
        </div>
      </div>

      ${loc(q.guidance) ? `<div class="guidance-note"><strong>${t('guidanceTag')}</strong>${escapeHtml(loc(q.guidance))}</div>` : ''}

      <div>
        <label class="field-label">${t('questionLabel')} (${state.lang.toUpperCase()})</label>
        <input class="field-input q-title-input" data-field="question" data-qid="${q.id}" value="${escapeHtml(loc(q.question))}" />
      </div>

      <div>
        <label class="field-label">${t('quickLabel')}</label>
        <textarea class="field-textarea" data-field="quick" data-qid="${q.id}">${escapeHtml(loc(q.quick))}</textarea>
      </div>

      <div>
        <label class="field-label">${t('fullLabel')}</label>
        <textarea class="field-textarea full-area" data-field="full" data-qid="${q.id}">${escapeHtml(loc(q.full))}</textarea>
      </div>
    </article>
  `).join('');
}

/* ---------- sheets ---------- */
function closeAllSheets() {
  [
    'answerBackdrop', 'answerSheet',
    'profilesBackdrop', 'profilesSheet',
    'createProfileBackdrop', 'createProfileSheet',
    'searchBackdrop', 'searchSheet',
    'navBackdrop', 'navSheet'
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  document.body.classList.remove('no-scroll');
}

function openAnswerSheet(qid) {
  const found = allQuestions().find((x) => x.q.id === qid);
  if (!found) return;
  closeAllSheets();
  const { phase, section, q } = found;
  state.phaseId = phase.id;
  state.sectionId = section.id;

  document.getElementById('sheetBreadcrumb').textContent = `${loc(phase.short)} · ${loc(section.title)}`;
  document.getElementById('sheetStar').hidden = !q.important;
  document.getElementById('sheetQuestion').textContent = loc(q.question);

  const gText = loc(q.guidance).trim();
  document.getElementById('sheetGuidanceBlock').hidden = !gText;
  document.getElementById('sheetGuidance').textContent = gText;

  const quickLines = loc(q.quick).split('\n').map((l) => l.trim()).filter(Boolean);
  document.getElementById('sheetQuick').innerHTML = quickLines.length
    ? `<ul>${quickLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`
    : `<p class="q-quick-empty">${t('noQuick')}</p>`;

  document.getElementById('sheetFull').textContent = loc(q.full).trim() || t('noFull');

  document.getElementById('answerBackdrop').hidden = false;
  document.getElementById('answerSheet').hidden = false;
  document.body.classList.add('no-scroll');
}

function openProfilesSheet() {
  closeAllSheets();
  const list = document.getElementById('profilesList');
  list.innerHTML = state.profiles.map((p) => `
    <div class="profile-card ${p.id === state.activeProfileId ? 'active' : ''}">
      <div class="profile-card-main" data-switch-prof="${p.id}">
        <div>
          <div class="profile-card-title">${escapeHtml(p.title)}</div>
          <div class="profile-card-meta">${escapeHtml(p.role)}${p.company ? ' · ' + escapeHtml(p.company) : ''}</div>
        </div>
        ${p.id === state.activeProfileId ? '<span class="badge-status ready">Active</span>' : ''}
      </div>
      <div class="profile-card-actions">
        <button class="mini-action" data-edit-prof="${p.id}">Sửa</button>
        <button class="mini-action" data-dup-prof="${p.id}">Nhân bản</button>
        <button class="mini-action danger" data-del-prof="${p.id}">Xóa</button>
      </div>
    </div>
  `).join('');

  document.getElementById('profilesBackdrop').hidden = false;
  document.getElementById('profilesSheet').hidden = false;
  document.body.classList.add('no-scroll');
}

function openCreateProfileSheet(editId = null) {
  closeAllSheets();
  state.editingProfileId = editId;
  state.titleManuallyEdited = Boolean(editId);

  const roleIn = document.getElementById('inputRole');
  const compIn = document.getElementById('inputCompany');
  const titleIn = document.getElementById('inputTitle');
  const jdIn = document.getElementById('inputJD');

  if (editId) {
    const prof = state.profiles.find((p) => p.id === editId);
    document.getElementById('createProfileTitle').textContent = t('editProfileTitle');
    document.getElementById('confirmCreateProfileBtn').textContent = t('saveBtn');
    roleIn.value = prof.role;
    compIn.value = prof.company;
    titleIn.value = prof.title;
    jdIn.value = prof.jd || '';
  } else {
    document.getElementById('createProfileTitle').textContent = t('createProfileTitle');
    document.getElementById('confirmCreateProfileBtn').textContent = t('createBtn');
    roleIn.value = 'Software Project Manager';
    compIn.value = '';
    titleIn.value = 'Software Project Manager';
    jdIn.value = '';
  }

  updateTemplateRecUI();
  document.getElementById('createProfileBackdrop').hidden = false;
  document.getElementById('createProfileSheet').hidden = false;
  document.body.classList.add('no-scroll');
}

function updateTemplateRecUI() {
  const roleVal = document.getElementById('inputRole').value;
  const tpl = matchTemplateByRole(roleVal);
  const box = document.getElementById('templateRecBox');
  const content = document.getElementById('templateRecContent');

  if (tpl) {
    box.classList.remove('no-match');
    content.innerHTML = `<strong>${t('matchedTemplate')} ${escapeHtml(loc(tpl.name))}</strong><br><span class="meta-text">${escapeHtml(loc(tpl.description))}</span>`;
  } else {
    box.classList.add('no-match');
    content.textContent = t('noTemplateMatch');
  }
}

function openMobileNavSheet() {
  closeAllSheets();
  const prof = activeProfile();
  const list = document.getElementById('mobileNavList');
  list.innerHTML = prof.phases.map((p) => `
    <div>
      <div class="mobile-nav-group-title">${escapeHtml(loc(p.title))}</div>
      ${p.sections.map((s) => {
        const ready = s.questions.filter(isPrepared).length;
        return `
          <button class="mobile-nav-item ${s.id === state.sectionId ? 'active' : ''}" data-pick-phase="${p.id}" data-pick-sec="${s.id}">
            <span>${escapeHtml(loc(s.title))}</span>
            <span class="meta-text">${ready}/${s.questions.length}</span>
          </button>
        `;
      }).join('')}
    </div>
  `).join('');

  document.getElementById('navBackdrop').hidden = false;
  document.getElementById('navSheet').hidden = false;
  document.body.classList.add('no-scroll');
}

/* ---------- events ---------- */
function bindEvents() {
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  document.getElementById('langToggle').addEventListener('click', toggleLang);
  document.getElementById('headerProfileBtn').addEventListener('click', openProfilesSheet);
  document.getElementById('dockProfilesBtn').addEventListener('click', openProfilesSheet);

  // Board search & filter
  document.getElementById('boardSearch').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderBoard();
  });

  document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.filter = chip.dataset.filter;
      renderAll();
    });
  });

  document.getElementById('clearBoardFilterBtn').addEventListener('click', () => {
    state.query = '';
    state.filter = 'all';
    renderAll();
  });

  document.getElementById('boardPhaseTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-phase]');
    if (!btn) return;
    state.phaseId = btn.dataset.phase;
    state.sectionId = getCurrentPhase().sections[0].id;
    state.query = '';
    state.filter = 'all';
    renderAll();
  });

  document.getElementById('boardSectionPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sec]');
    if (!btn) return;
    state.sectionId = btn.dataset.sec;
    state.query = '';
    state.filter = 'all';
    renderAll();
  });

  document.getElementById('boardGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-open-q]');
    if (card) openAnswerSheet(card.dataset.openQ);
  });

  // Draft events
  document.getElementById('draftNav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-draft-sec]');
    if (!btn) return;
    state.phaseId = btn.dataset.draftPhase;
    state.sectionId = btn.dataset.draftSec;
    renderDraft();
  });

  document.getElementById('addQuestionBtn').addEventListener('click', () => {
    const sec = getCurrentSection();
    sec.questions.unshift({
      id: 'q-' + Date.now(),
      important: false,
      question: { vi: I18N.vi.newQuestion, en: I18N.en.newQuestion },
      guidance: { vi: '', en: '' },
      quick: { vi: '', en: '' },
      full: { vi: '', en: '' }
    });
    saveStore();
    renderAll();
  });

  const draftQ = document.getElementById('draftQuestions');
  draftQ.addEventListener('input', (e) => {
    const { field, qid } = e.target.dataset;
    if (!field || !qid) return;
    const found = allQuestions().find((x) => x.q.id === qid);
    if (!found) return;
    found.q[field][state.lang] = e.target.value;
    saveStore();
    const readyCount = allQuestions().filter(({ q }) => isPrepared(q)).length;
    document.getElementById('progressPill').textContent = `${readyCount}/${allQuestions().length}`;
  });

  draftQ.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, qid } = btn.dataset;
    const sec = getCurrentSection();
    const idx = sec.questions.findIndex((q) => q.id === qid);
    if (idx === -1) return;
    if (action === 'star') sec.questions[idx].important = !sec.questions[idx].important;
    if (action === 'up' && idx > 0) [sec.questions[idx - 1], sec.questions[idx]] = [sec.questions[idx], sec.questions[idx - 1]];
    if (action === 'down' && idx < sec.questions.length - 1) [sec.questions[idx + 1], sec.questions[idx]] = [sec.questions[idx], sec.questions[idx + 1]];
    if (action === 'delete') {
      if (!confirm(t('confirmDeleteQ'))) return;
      sec.questions.splice(idx, 1);
    }
    saveStore();
    renderAll();
  });

  // Answer sheet
  document.getElementById('sheetCloseBtn').addEventListener('click', closeAllSheets);
  document.getElementById('answerBackdrop').addEventListener('click', closeAllSheets);
  document.getElementById('sheetEditBtn').addEventListener('click', () => {
    closeAllSheets();
    setMode('draft');
  });

  // Profile Manager sheet
  document.getElementById('profilesCloseBtn').addEventListener('click', closeAllSheets);
  document.getElementById('profilesBackdrop').addEventListener('click', closeAllSheets);
  document.getElementById('openCreateProfileBtn').addEventListener('click', () => openCreateProfileSheet(null));

  document.getElementById('profilesList').addEventListener('click', (e) => {
    const sw = e.target.closest('[data-switch-prof]');
    if (sw) {
      state.activeProfileId = sw.dataset.switchProf;
      const p = getCurrentPhase();
      state.phaseId = p.id;
      state.sectionId = p.sections[0].id;
      state.query = '';
      state.filter = 'all';
      saveStore();
      closeAllSheets();
      renderAll();
      return;
    }

    const editBtn = e.target.closest('[data-edit-prof]');
    if (editBtn) {
      openCreateProfileSheet(editBtn.dataset.editProf);
      return;
    }

    const dupBtn = e.target.closest('[data-dup-prof]');
    if (dupBtn) {
      const src = state.profiles.find((p) => p.id === dupBtn.dataset.dupProf);
      if (!src) return;
      const copy = deepClone(src);
      copy.id = 'prof-' + Date.now();
      copy.title = `${src.title} (Copy)`;
      copy.createdAt = new Date().toISOString();
      state.profiles.unshift(copy);
      saveStore();
      openProfilesSheet();
      return;
    }

    const delBtn = e.target.closest('[data-del-prof]');
    if (delBtn) {
      if (state.profiles.length <= 1) {
        alert(t('cannotDeleteLast'));
        return;
      }
      if (!confirm(t('confirmDeleteP'))) return;
      state.profiles = state.profiles.filter((p) => p.id !== delBtn.dataset.delProf);
      if (state.activeProfileId === delBtn.dataset.delProf) {
        state.activeProfileId = state.profiles[0].id;
        const p = getCurrentPhase();
        state.phaseId = p.id;
        state.sectionId = p.sections[0].id;
      }
      saveStore();
      openProfilesSheet();
      renderAll();
    }
  });

  // Create/Edit Profile sheet
  const syncAutoTitle = () => {
    if (state.titleManuallyEdited) return;
    const role = document.getElementById('inputRole').value.trim();
    const company = document.getElementById('inputCompany').value.trim();
    document.getElementById('inputTitle').value = [role, company].filter(Boolean).join(' – ');
  };

  document.getElementById('inputRole').addEventListener('input', () => {
    syncAutoTitle();
    updateTemplateRecUI();
  });
  document.getElementById('inputCompany').addEventListener('input', syncAutoTitle);
  document.getElementById('inputTitle').addEventListener('input', () => {
    state.titleManuallyEdited = true;
  });

  document.getElementById('cancelCreateProfileBtn').addEventListener('click', openProfilesSheet);
  document.getElementById('createProfileBackdrop').addEventListener('click', closeAllSheets);

  document.getElementById('confirmCreateProfileBtn').addEventListener('click', () => {
    const role = document.getElementById('inputRole').value.trim();
    const company = document.getElementById('inputCompany').value.trim();
    const title = document.getElementById('inputTitle').value.trim() || [role, company].filter(Boolean).join(' – ');
    const jd = document.getElementById('inputJD').value.trim();

    if (!role) {
      document.getElementById('inputRole').focus();
      return;
    }

    if (state.editingProfileId) {
      const prof = state.profiles.find((p) => p.id === state.editingProfileId);
      if (prof) {
        prof.role = role;
        prof.company = company;
        prof.title = title;
        prof.jd = jd;
      }
    } else {
      const tpl = matchTemplateByRole(role);
      const created = makeProfileFromTemplate({ title, role, company, jd, template: tpl });
      state.profiles.unshift(created);
      state.activeProfileId = created.id;
      const p = getCurrentPhase();
      state.phaseId = p.id;
      state.sectionId = p.sections[0].id;
    }

    saveStore();
    closeAllSheets();
    renderAll();
  });

  // Mobile search sheet
  document.getElementById('dockSearchBtn').addEventListener('click', () => {
    closeAllSheets();
    if (state.mode !== 'board') setMode('board');
    document.getElementById('searchBackdrop').hidden = false;
    document.getElementById('searchSheet').hidden = false;
    document.body.classList.add('no-scroll');
    setTimeout(() => document.getElementById('mobileSearchInput').focus(), 80);
  });

  document.getElementById('mobileSearchInput').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderBoard();
  });

  document.getElementById('mobileSearchReset').addEventListener('click', () => {
    state.query = '';
    state.filter = 'all';
    renderAll();
  });

  document.getElementById('mobileSearchDone').addEventListener('click', closeAllSheets);
  document.getElementById('searchBackdrop').addEventListener('click', closeAllSheets);

  // Mobile nav sheet
  document.getElementById('dockPhasesBtn').addEventListener('click', openMobileNavSheet);
  document.getElementById('navSheetClose').addEventListener('click', closeAllSheets);
  document.getElementById('navBackdrop').addEventListener('click', closeAllSheets);

  document.getElementById('mobileNavList').addEventListener('click', (e) => {
    const item = e.target.closest('[data-pick-sec]');
    if (!item) return;
    state.phaseId = item.dataset.pickPhase;
    state.sectionId = item.dataset.pickSec;
    state.query = '';
    state.filter = 'all';
    closeAllSheets();
    renderAll();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllSheets();
    if (e.key === '/' && state.mode === 'board' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      document.getElementById('boardSearch').focus();
    }
  });
}

init();
