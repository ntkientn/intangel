// Intangel frontend entry point.
// Keep the MVP dependency-free: HTML, CSS, Vanilla JavaScript and JSON.
/* =========================================================
   Intangel — Single Profile, Dual Mode (Draft & View Board)
   Mobile-first, Thumb-zone friendly Vanilla JS
   ========================================================= */

const STORAGE_KEY = 'intangel_state_v1';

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
    draftSidebar: 'Cấu trúc phỏng vấn',
    addQuestion: 'Thêm câu hỏi',
    newQuestion: 'Câu hỏi phỏng vấn mới',
    quickLabel: 'Quick Glance (mỗi dòng 1 ý ngắn)',
    fullLabel: 'Full Answer (câu trả lời đầy đủ)',
    questionLabel: 'Câu hỏi',
    viewFull: 'Xem Full Answer →',
    noQuick: 'Chưa có ý chính — mở Draft để bổ sung.',
    noFull: 'Chưa có câu trả lời chi tiết. Bạn có thể chuyển sang Draft để thêm.',
    sheetQuick: 'Quick Glance — Ý chính cần nhớ',
    sheetFull: 'Full Answer — Câu trả lời chi tiết',
    sheetEdit: 'Sửa trong Draft',
    sheetClose: 'Đóng',
    noMatch: 'Không tìm thấy câu hỏi phù hợp.',
    confirmDelete: 'Xóa câu hỏi này?'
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
    draftSidebar: 'Interview Structure',
    addQuestion: 'Add question',
    newQuestion: 'New interview question',
    quickLabel: 'Quick Glance (one short point per line)',
    fullLabel: 'Full Answer (structured response)',
    questionLabel: 'Question',
    viewFull: 'Open Full Answer →',
    noQuick: 'No talking points yet — open Draft to add.',
    noFull: 'No full answer yet. Switch to Draft to write one.',
    sheetQuick: 'Quick Glance — Key Points',
    sheetFull: 'Full Answer — Full Response',
    sheetEdit: 'Edit in Draft',
    sheetClose: 'Close',
    noMatch: 'No matching questions found.',
    confirmDelete: 'Delete this question?'
  }
};

const state = {
  data: null,
  mode: 'board', // 'board' | 'draft'
  lang: 'vi',
  phaseId: 'p1',
  sectionId: 's1',
  filter: 'all',
  query: '',
  activeQuestionId: null
};

/* ---------- helpers ---------- */
const t = (key) => I18N[state.lang][key] || key;
const localized = (obj) => (obj && (obj[state.lang] || obj.vi || obj.en)) || '';
const isPrepared = (q) => (localized(q.quick).trim().length > 0 || localized(q.full).trim().length > 0);

function allQuestions() {
  const list = [];
  state.data.phases.forEach((p) => {
    p.sections.forEach((s) => {
      s.questions.forEach((q) => {
        list.push({ phase: p, section: s, q });
      });
    });
  });
  return list;
}

function getCurrentPhase() {
  return state.data.phases.find((p) => p.id === state.phaseId) || state.data.phases[0];
}

function getCurrentSection() {
  const p = getCurrentPhase();
  return p.sections.find((s) => s.id === state.sectionId) || p.sections[0];
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    data: state.data,
    lang: state.lang
  }));
  const el = document.getElementById('saveStatus');
  if (el) el.textContent = t('saved');
}

/* ---------- init ---------- */
async function init() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.data = parsed.data;
      state.lang = parsed.lang || 'vi';
    } else {
      const res = await fetch('data.json');
      state.data = await res.json();
      saveState();
    }
  } catch (err) {
    console.error('Failed to load data.json. Run via Live Server or HTTP.', err);
    document.getElementById('boardGrid').innerHTML =
      '<div class="empty-state">Không tải được <b>data.json</b>. Hãy mở qua Live Server hoặc HTTP server.</div>';
    return;
  }

  bindEvents();
  renderAll();
}

/* ---------- mode & language ---------- */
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
  saveState();
  renderAll();
}

/* ---------- render orchestration ---------- */
function renderAll() {
  // Static labels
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
  document.getElementById('draftSidebarTitle').textContent = t('draftSidebar');
  document.getElementById('addQuestionLabel').textContent = t('addQuestion');
  document.getElementById('sheetQuickLabel').textContent = t('sheetQuick');
  document.getElementById('sheetFullLabel').textContent = t('sheetFull');
  document.getElementById('sheetEditLabel').textContent = t('sheetEdit');
  document.getElementById('sheetCloseLabel').textContent = t('sheetClose');

  // Progress pill
  const items = allQuestions();
  const readyCount = items.filter(({ q }) => isPrepared(q)).length;
  document.getElementById('progressPill').textContent = `${readyCount}/${items.length}`;

  // Sync search & filter chips
  document.getElementById('boardSearch').value = state.query;
  document.getElementById('mobileSearchInput').value = state.query;
  document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.filter === state.filter);
  });

  if (state.mode === 'board') {
    renderBoard();
  } else {
    renderDraft();
  }
}

/* ---------- VIEW BOARD RENDER ---------- */
function renderBoard() {
  const phaseTabs = document.getElementById('boardPhaseTabs');
  const secPills = document.getElementById('boardSectionPills');
  const grid = document.getElementById('boardGrid');
  const contextBar = document.getElementById('boardContextText');
  const clearBtn = document.getElementById('clearBoardFilterBtn');

  const isGlobalFilter = state.query.trim().length > 0 || state.filter !== 'all';

  phaseTabs.innerHTML = state.data.phases.map((p) => `
    <button class="phase-tab ${p.id === state.phaseId && !isGlobalFilter ? 'active' : ''}" data-phase="${p.id}">
      ${escapeHtml(localized(p.short))}
    </button>
  `).join('');

  const curPhase = getCurrentPhase();
  secPills.innerHTML = curPhase.sections.map((s) => `
    <button class="sec-pill ${s.id === state.sectionId && !isGlobalFilter ? 'active' : ''}" data-sec="${s.id}">
      ${escapeHtml(localized(s.title))}
    </button>
  `).join('');

  let results = [];
  if (isGlobalFilter) {
    const qLower = state.query.trim().toLowerCase();
    results = allQuestions().filter(({ phase, section, q }) => {
      if (state.filter === 'important' && !q.important) return false;
      if (state.filter === 'ready' && !isPrepared(q)) return false;
      if (state.filter === 'todo' && isPrepared(q)) return false;
      if (!qLower) return true;
      const haystack = [
        q.question.vi, q.question.en,
        q.quick.vi, q.quick.en,
        q.full.vi, q.full.en,
        section.title.vi, section.title.en,
        phase.title.vi, phase.title.en
      ].join(' ').toLowerCase();
      return haystack.includes(qLower);
    });
    contextBar.textContent = `${results.length} kết quả`;
    clearBtn.hidden = false;
  } else {
    const curSec = getCurrentSection();
    results = curSec.questions.map((q) => ({ phase: curPhase, section: curSec, q }));
    contextBar.textContent = `${localized(curPhase.short)} · ${localized(curSec.title)}`;
    clearBtn.hidden = true;
  }

  if (results.length === 0) {
    grid.innerHTML = `<div class="empty-state">${t('noMatch')}</div>`;
    return;
  }

  grid.innerHTML = results.map(({ section, q }) => {
    const quickLines = localized(q.quick)
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const prepared = isPrepared(q);
    return `
      <button class="q-card ${q.important ? 'is-important' : ''}" data-open-q="${q.id}">
        <div class="q-card-top">
          <span class="q-card-meta">${escapeHtml(localized(section.title))}</span>
          <div class="q-badges">
            ${q.important ? '<span class="badge-star">★</span>' : ''}
            <span class="badge-status ${prepared ? 'ready' : 'todo'}">${prepared ? '✓' : '•'}</span>
          </div>
        </div>
        <h3 class="q-card-title">${escapeHtml(localized(q.question))}</h3>
        ${
          quickLines.length
            ? `<ul class="q-quick-list">${quickLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`
            : `<p class="q-quick-empty">${t('noQuick')}</p>`
        }
        <div class="q-card-footer">
          <span>${t('viewFull')}</span>
        </div>
      </button>
    `;
  }).join('');
}

/* ---------- DRAFT MODE RENDER ---------- */
function renderDraft() {
  const nav = document.getElementById('draftNav');
  const curPhase = getCurrentPhase();
  const curSec = getCurrentSection();

  nav.innerHTML = state.data.phases.map((p) => `
    <div>
      <div class="nav-phase-label">${escapeHtml(localized(p.short))}</div>
      ${p.sections.map((s) => {
        const ready = s.questions.filter(isPrepared).length;
        return `
          <button class="nav-sec-btn ${s.id === curSec.id ? 'active' : ''}" data-draft-phase="${p.id}" data-draft-sec="${s.id}">
            <span>${escapeHtml(localized(s.title))}</span>
            <span class="meta-text">${ready}/${s.questions.length}</span>
          </button>
        `;
      }).join('')}
    </div>
  `).join('');

  document.getElementById('draftBreadcrumb').textContent = localized(curPhase.title);
  document.getElementById('draftSectionTitle').textContent = localized(curSec.title);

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
          <button class="icon-btn ${q.important ? 'starred' : ''}" data-action="star" data-qid="${q.id}" title="Star">★</button>
          <button class="icon-btn" data-action="up" data-qid="${q.id}" ${idx === 0 ? 'disabled' : ''} title="Move up">↑</button>
          <button class="icon-btn" data-action="down" data-qid="${q.id}" ${idx === curSec.questions.length - 1 ? 'disabled' : ''} title="Move down">↓</button>
          <button class="icon-btn danger" data-action="delete" data-qid="${q.id}" title="Delete">✕</button>
        </div>
      </div>

      <div>
        <label class="field-label">${t('questionLabel')} (${state.lang.toUpperCase()})</label>
        <input class="field-input q-title-input" data-field="question" data-qid="${q.id}" value="${escapeHtml(localized(q.question))}" />
      </div>

      <div>
        <label class="field-label">${t('quickLabel')}</label>
        <textarea class="field-textarea" data-field="quick" data-qid="${q.id}">${escapeHtml(localized(q.quick))}</textarea>
      </div>

      <div>
        <label class="field-label">${t('fullLabel')}</label>
        <textarea class="field-textarea full-area" data-field="full" data-qid="${q.id}">${escapeHtml(localized(q.full))}</textarea>
      </div>
    </article>
  `).join('');
}

/* ---------- SHEETS / MODALS ---------- */
function openAnswerSheet(qid) {
  const found = allQuestions().find((item) => item.q.id === qid);
  if (!found) return;
  closeAllSheets();

  const { phase, section, q } = found;
  state.activeQuestionId = qid;
  state.phaseId = phase.id;
  state.sectionId = section.id;

  document.getElementById('sheetBreadcrumb').textContent = `${localized(phase.short)} · ${localized(section.title)}`;
  document.getElementById('sheetStar').hidden = !q.important;
  document.getElementById('sheetQuestion').textContent = localized(q.question);

  const quickLines = localized(q.quick).split('\n').map((l) => l.trim()).filter(Boolean);
  document.getElementById('sheetQuick').innerHTML = quickLines.length
    ? `<ul>${quickLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`
    : `<p class="q-quick-empty">${t('noQuick')}</p>`;

  const fullText = localized(q.full).trim();
  document.getElementById('sheetFull').textContent = fullText || t('noFull');

  document.getElementById('answerBackdrop').hidden = false;
  document.getElementById('answerSheet').hidden = false;
  document.body.classList.add('no-scroll');
}

function closeAllSheets() {
  ['answerBackdrop', 'answerSheet', 'searchBackdrop', 'searchSheet', 'navBackdrop', 'navSheet'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  document.body.classList.remove('no-scroll');
}

function openMobileNavSheet() {
  closeAllSheets();
  const list = document.getElementById('mobileNavList');

  list.innerHTML = state.data.phases.map((p) => `
    <div>
      <div class="mobile-nav-group-title">${escapeHtml(localized(p.title))}</div>
      ${p.sections.map((s) => {
        const ready = s.questions.filter(isPrepared).length;
        return `
          <button class="mobile-nav-item ${s.id === state.sectionId ? 'active' : ''}" data-pick-phase="${p.id}" data-pick-sec="${s.id}">
            <span>${escapeHtml(localized(s.title))}</span>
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
  // Mode switches (Header + Mobile Dock)
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  // Language toggle
  document.getElementById('langToggle').addEventListener('click', toggleLang);

  // Desktop Search & Filters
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

  // Board Phase & Section Delegation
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
    if (!card) return;
    openAnswerSheet(card.dataset.openQ);
  });

  // Draft Sidebar & Add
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
      quick: { vi: '', en: '' },
      full: { vi: '', en: '' }
    });
    saveState();
    renderAll();
  });

  // Draft Inline Editing & Actions
  const draftQ = document.getElementById('draftQuestions');
  draftQ.addEventListener('input', (e) => {
    const field = e.target.dataset.field;
    const qid = e.target.dataset.qid;
    if (!field || !qid) return;
    const found = allQuestions().find((x) => x.q.id === qid);
    if (!found) return;
    found.q[field][state.lang] = e.target.value;
    saveState();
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
    if (action === 'up' && idx > 0) {
      [sec.questions[idx - 1], sec.questions[idx]] = [sec.questions[idx], sec.questions[idx - 1]];
    }
    if (action === 'down' && idx < sec.questions.length - 1) {
      [sec.questions[idx + 1], sec.questions[idx]] = [sec.questions[idx], sec.questions[idx + 1]];
    }
    if (action === 'delete') {
      if (!confirm(t('confirmDelete'))) return;
      sec.questions.splice(idx, 1);
    }
    saveState();
    renderAll();
  });

  // Answer Sheet Buttons
  document.getElementById('sheetCloseBtn').addEventListener('click', closeAllSheets);
  document.getElementById('answerBackdrop').addEventListener('click', closeAllSheets);
  document.getElementById('sheetEditBtn').addEventListener('click', () => {
    closeAllSheets();
    setMode('draft');
  });

  // Mobile Dock: Search Sheet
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

  // Mobile Dock: Phases/Sections Sheet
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

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllSheets();
    if (e.key === '/' && state.mode === 'board' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      document.getElementById('boardSearch').focus();
    }
  });
}

init();
