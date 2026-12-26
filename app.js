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
  boardTags: [],
  boardQuery: '',
  saveStatus: 'saved', // 'saving' | 'saved' | 'error'
  saveTimer: null
};

const deepClone = (x) => JSON.parse(JSON.stringify(x));
const loc = (o) => (o && (o[state.lang] || o.vi || o.en)) || '';
const esc = (s) => String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const own = (o) => (o && o[state.lang]) || '';
const otherLang = (o) => (o && o[state.lang === 'vi' ? 'en' : 'vi']) || '';
const isPrepared = (q) => Boolean(q.edited); // customised by the user
const TYPES = ['Question', 'Action', 'Say', 'Gesture', 'Note'];
const itemCode = (q) => q.code || (q.id.startsWith('q-') ? `USR-${q.id.slice(-4)}` : q.id.toUpperCase());
const typeChip = (q) => `<span class="type-chip type-${q.type}">${t('type' + q.type)}</span>`;

// Older profiles: move template text into the 3 item fields once, never overwriting user text.
// v4: question items are titled by the question, "Say" items by the key message.
function retitleItem(q, tpl) {
  if (q.v === 4) return q;
  const next = { ...q, v: 4 };
  if (!tpl?.topic) return next;
  if (tpl.type === 'Say' && q.type === 'Gesture') next.type = 'Say';
  next.question = { ...q.question };
  next.full = { ...q.full };
  [['vi', 'Câu hỏi phỏng vấn'], ['en', 'Interview question']].forEach(([lang, label]) => {
    if (q.question?.[lang] !== tpl.topic[lang]) return; // the user renamed it: keep theirs
    next.question[lang] = tpl.question[lang];
    const prefix = `${label}: ${tpl.question[lang]}\n\n`;
    if (next.full[lang]?.startsWith(prefix)) next.full[lang] = next.full[lang].slice(prefix.length);
  });
  return next;
}

function upgradeItem(q) {
  if (q.v >= 3) return q;
  const mine = ['quick', 'full'].some((f) => q[f]?.vi || q[f]?.en);
  const fill = (own_, tpl) => ({ vi: own_?.vi || tpl?.vi || '', en: own_?.en || tpl?.en || '' });
  const type = q.type === 'Say' ? 'Gesture' : q.type;
  return { ...q, quick: fill(q.quick, q.tip), full: fill(q.full, q.guidance), type: TYPES.includes(type) ? type : 'Question', edited: mine, v: 3 };
}

function setSaveStatus(status) {
  state.saveStatus = status;
  const el = document.getElementById('saveStatus');
  if (!el) return;
  el.className = `save-status ${status}`;
  el.textContent = t(status === 'error' ? 'saveError' : status);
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
  const byId = new Map((tpl?.phases || []).flatMap((ph) => ph.sections.flatMap((s) => s.questions.map((q) => [q.id, q]))));
  const basePhases = tpl ? deepClone(tpl.phases) : [];
  return {
    id: raw.id || `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: raw.title || raw.role || 'Untitled Profile',
    role: raw.role || 'Software Project Manager',
    company: raw.company || '',
    templateId: raw.templateId || (tpl ? tpl.id : null),
    templateVersion: raw.templateVersion,
    isOnViewBoard: Boolean(raw.isOnViewBoard),
    isStarred: Boolean(raw.isStarred),
    deletedAt: raw.deletedAt || null,
    updatedAt: raw.updatedAt || new Date().toISOString(),
    phases: (Array.isArray(raw.phases) && raw.phases.length ? raw.phases : basePhases)
      .map((ph) => ({ ...ph, sections: ph.sections.map((s) => ({ ...s, questions: s.questions.map((q) => retitleItem(upgradeItem(q), byId.get(q.id)))
        .map((q) => (q.tags ? q : { ...q, tags: [...(byId.get(q.id)?.tags || [])] })) })) }))
  };
}

function migrateToV3(list) {
  const legacy = list.find((x) => x.id === 'tpl-spm-v1') || list[0];
  const templates = [legacy];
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
    openDialog(`<p>${t('cannotSave')}</p>`);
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

function toggleLanguage() {
  if (!flushSave()) return openDialog(`<p>${t('cannotSave')}</p>`);
  state.lang = state.lang === 'vi' ? 'en' : 'vi';
  writeStoreNow();
  applyStaticI18n();
  if (state.activeTab === 'read') renderRead();
  else if (state.activeTab === 'profiles') renderProfilesScreen();
  else if (state.boardSelectedProfileId && !document.getElementById('boardDisplayScreen').hidden) openBoardDisplay(state.boardSelectedProfileId, state.boardContext);
  else renderBoardList();
}

/* ---------- Read ---------- */
function nextCycleIndex(total, cycle, current) {
  if (total <= 1) return { idx: 0, cycle: [0] };
  const all = Array.from({ length: total }, (_, i) => i);
  let seen = [...new Set([...cycle, current])].filter((i) => i < total);
  let pool = all.filter((i) => !seen.includes(i));
  if (!pool.length) { seen = [current]; pool = all.filter((i) => i !== current); }
  const idx = pool[Math.floor(Math.random() * pool.length)];
  return { idx, cycle: [...seen, idx] };
}

// Plain text to layout: first block = lead, "title + lines" = section, "•"/"1." = list.
function renderArticleBody(text) {
  const el = (tag, content, cls = '') => Object.assign(document.createElement(tag), { textContent: content, className: cls });
  const isItem = (line) => /^(•|\d\.)\s/.test(line);
  const nodes = [];
  text.split('\n\n').forEach((block, i) => {
    let lines = block.split('\n');
    if (i === 0) return nodes.push(el('p', block, 'article-lead'));
    if (/^(Làm ngay|Do now):/.test(block)) return nodes.push(el('p', block, 'article-action'));
    if (lines.length > 1 && !isItem(lines[0]) && !/[.:?!]$/.test(lines[0])) {
      nodes.push(el('h2', lines[0]));
      lines = lines.slice(1);
    }
    if (lines.every(isItem)) {
      const list = el(/^\d/.test(lines[0]) ? 'ol' : 'ul', '');
      lines.forEach((line) => list.append(el('li', line.replace(/^(•|\d\.)\s/, ''))));
      nodes.push(list);
    } else nodes.push(el('p', lines.join('\n')));
  });
  document.getElementById('readArticleBody').replaceChildren(...nodes);
}

function renderRead() {
  const q = state.quotes[state.quoteIndex] || state.quotes[0];
  document.getElementById('readQuoteText').textContent = q ? loc(q) : '';

  const a = state.articles[state.articleIndex] || state.articles[0];
  const img = document.getElementById('readArticleImage');
  img.hidden = !a?.image;
  if (a?.image) {
    img.onerror = () => { img.onerror = null; img.src = 'images/placeholder.svg'; };
    img.src = a.image;
  }
  document.getElementById('readArticleTitle').textContent = a ? loc(a.title) : '';
  document.getElementById('readArticleTag').textContent = a?.tag ? loc(a.tag) : '';
  renderArticleBody(a ? loc(a.body) : '');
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
  list.innerHTML = activeProfiles().map((p) => profileCard(p)).join('') || `<div class="card muted-label">${t('noProfiles')}</div>`;

  const trash = trashedProfiles();
  document.getElementById('trashSummary').innerHTML = `${ICONS.del}<span>${t('trash')} (${trash.length})</span><small>${t('tapToView')}</small>`;
  document.getElementById('trashList').innerHTML = trash.map((p) => `
    <div class="card profile-row">
      <div><strong>${esc(p.title)}</strong> <span class="muted-label">(${esc(p.role)})</span></div>
      <div class="row-actions">
        <button class="btn-secondary btn-sm" data-t-restore="${p.id}">${t('restore')}</button>
        <button class="btn-danger-outline btn-sm" data-t-purge="${p.id}">${t('purge')}</button>
      </div>
    </div>
  `).join('') || `<div class="muted-label">${t('trashEmpty')}</div>`;
}

function openDialog(html, closeKey = 'close') {
  const d = document.createElement('dialog');
  d.className = 'app-dialog';
  d.innerHTML = `<div class="dialog-body">${html}</div><div class="dialog-foot"><button class="btn-secondary" data-close>${t(closeKey)}</button></div>`;
  const title = d.querySelector('.sheet-title');
  if (title) d.prepend(title);
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => d.remove());
  d.querySelectorAll('.dialog-body [data-yes], .dialog-body [data-purge]').forEach((btn) => d.querySelector('.dialog-foot').append(btn));
  document.body.append(d);
  d.showModal();
  return d;
}

// Preview a profile's real structure; tapping a group jumps to it.
function previewProfile(prof, fromBoard) {
  const d = openDialog(`<h3 class="sheet-title">${esc(prof.title)}</h3><div class="template-preview">${structureHtml(prof.phases, prof.templateVersion, true)}</div>`);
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

function askConfirm(title, message, action, onYes) {
  const d = openDialog(`<h3 class="sheet-title">${esc(title)}</h3><p>${esc(message)}</p><button class="btn-danger-outline" data-yes>${esc(action)}</button>`, 'cancel');
  d.querySelector('[data-yes]').addEventListener('click', () => { d.close(); onYes(); });
}

// Rename (same name merges) or delete a tag across one profile.
function manageTags(profId) {
  const prof = state.profiles.find((p) => p.id === profId);
  const items = prof.phases.flatMap((p) => p.sections.flatMap((s) => s.questions));
  const counts = {};
  items.forEach((q) => (q.tags || []).forEach((tag) => { counts[tag] = (counts[tag] || 0) + 1; }));
  const d = openDialog(`<h3 class="sheet-title">${t('manageTags')}</h3>${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([tag, n]) => `
    <div class="tag-manage" data-old="${esc(tag)}" data-n="${n}">
      <input class="field-input" value="${esc(tag)}" aria-label="Tag" /><b>${n}</b>
      <button class="btn-secondary" data-tag-rename>${t('rename')}</button>
      <button class="btn-danger-outline" data-tag-del>${t('del')}</button>
    </div>`).join('')}`);
  const apply = (old, next) => {
    items.forEach((q) => {
      if (!q.tags?.includes(old)) return;
      q.tags = [...new Set(q.tags.map((x) => (x === old ? next : x)).filter(Boolean))];
    });
    state.boardTags = state.boardTags.filter((x) => x !== old);
    prof.updatedAt = new Date().toISOString();
    writeStoreNow();
    d.close();
    openBoardDisplay(profId, state.boardContext);
    manageTags(profId);
  };
  d.addEventListener('click', (e) => {
    const row = e.target.closest('.tag-manage');
    if (!row) return;
    const old = row.dataset.old;
    const next = row.querySelector('input').value.trim();
    if (e.target.closest('[data-tag-rename]') && next && next !== old) apply(old, next);
    if (e.target.closest('[data-tag-del]')) askConfirm(old, t('confirmTag').replace('{n}', row.dataset.n), t('del'), () => apply(old, ''));
  });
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
    d.close(); writeStoreNow(); renderProfilesScreen();
  });
}

const ICONS = {
  eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  dup: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>',
  del: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>'
};

function boardCard(p) {
  const total = p.phases.reduce((n, ph) => n + ph.sections.reduce((m, s) => m + s.questions.length, 0), 0);
  const starLabel = t(p.isStarred ? 'unstar' : 'star');
  return `
    <article class="card profile-card board-card ${p.isStarred ? 'is-starred' : ''}" data-open-board="${p.id}" role="button" tabindex="0">
      <div class="profile-card-head">
        <h3>${esc(p.title)}</h3>
        <button class="star-btn" data-p-star="${p.id}" aria-pressed="${p.isStarred}" aria-label="${starLabel}" title="${starLabel}">${p.isStarred ? '★' : '☆'}</button>
      </div>
      <p class="profile-role">${esc(p.role)}${p.company ? ' · ' + esc(p.company) : ''}</p>
      <p class="profile-meta">${total} ${t('questions')}</p>
      <div class="card-actions">
        <button class="icon-btn" data-p-preview="${p.id}" aria-label="${t('preview')}" title="${t('preview')}">${ICONS.eye}</button>
        <button class="icon-btn danger" data-p-board="${p.id}" aria-label="${t('removeBoard')}" title="${t('removeBoard')}">✕</button>
      </div>
    </article>`;
}

function confirmUnboard(prof) {
  askConfirm(prof.title, t('confirmUnboard'), t('removeBoard'), () => {
    prof.isOnViewBoard = false;
    prof.updatedAt = new Date().toISOString();
    writeStoreNow(); renderBoardList();
  });
}

function profileCard(p, onBoard = false) {
  const questions = p.phases.flatMap((ph) => ph.sections.flatMap((sec) => sec.questions));
  const date = p.updatedAt ? new Date(p.updatedAt).toLocaleDateString(state.lang === 'vi' ? 'vi-VN' : 'en-GB') : '';
  const starLabel = t(p.isStarred ? 'unstar' : 'star');
  return `
    <article class="card profile-card ${p.isStarred ? 'is-starred' : ''}">
      <div class="profile-card-head">
        <span class="badge ${p.isOnViewBoard ? 'on-board' : ''}">${t(p.isOnViewBoard ? 'onBoard' : 'notOnBoard')}</span>
        <button class="star-btn" data-p-star="${p.id}" aria-pressed="${p.isStarred}" aria-label="${starLabel}" title="${starLabel}">${p.isStarred ? '★' : '☆'}</button>
      </div>
      <h3>${esc(p.title)}</h3>
      <p class="profile-role">${esc(p.role)}${p.company ? ' · ' + esc(p.company) : ''}</p>
      <p class="profile-meta">${questions.length} ${t('questions')}${date ? `<br>${t('updated')} ${date}` : ''}</p>
      <div class="card-actions">
        ${onBoard ? `<button class="btn-primary btn-sm" data-open-board="${p.id}">${t('openBoard')}</button>` : `<button class="btn-primary btn-sm" data-p-edit="${p.id}">${t('edit')}</button>`}
        <button class="btn-secondary btn-sm" data-p-board="${p.id}">${t(p.isOnViewBoard ? 'removeBoard' : 'showBoard')}</button>
        <span class="icon-group">
          <button class="icon-btn" data-p-preview="${p.id}" aria-label="${t('preview')}" title="${t('preview')}">${ICONS.eye}</button>
          ${onBoard ? '' : `<button class="icon-btn" data-p-dup="${p.id}" aria-label="${t('duplicate')}" title="${t('duplicate')}">${ICONS.dup}</button>
          <button class="icon-btn danger" data-p-del="${p.id}" aria-label="${t('del')}" title="${t('del')}">${ICONS.del}</button>`}
        </span>
      </div>
    </article>`;
}

// Scroll to an item and flash it once the page has been laid out.
function focusItem(selector, typeTitle = false) {
  setTimeout(() => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ block: 'start' });
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 2000);
    if (typeTitle) el.querySelector('[data-q-field="question"]').focus({ preventScroll: true });
  }, 60);
}

function renderProfileEditor(prof) {
  document.getElementById('editTitleInput').value = prof.title;
  document.getElementById('editRoleCompany').value = [prof.role, prof.company].filter(Boolean).join(' – ');
  document.getElementById('backToBoardBtn').hidden = !state.returnedFromEdit;
  document.getElementById('showOnBoardBtn').textContent = t(prof.isOnViewBoard ? 'openOnBoard' : 'showBoard');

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

  document.getElementById('editQuestions').innerHTML = section.questions.map((q, idx) => {
    const area = (field, rows) => `
      <label class="item-field"><span class="field-label">${t(field)}</span>
        <textarea class="field-textarea" rows="${rows}" data-q-field="${field}" data-qid="${q.id}" placeholder="${esc(otherLang(q[field]))}">${esc(own(q[field]))}</textarea></label>`;
    const act = (name, label, extra = '') => `<button class="btn-secondary" data-q-act="${name}" data-qid="${q.id}" ${extra}>${label}</button>`;
    return `
    <article class="draft-card item-card" data-qid="${q.id}">
      <div class="item-head">
        <span class="item-id">${esc(itemCode(q))}</span>
        <select class="type-select type-${q.type}" data-q-type data-qid="${q.id}" aria-label="Type">
          ${TYPES.map((v) => `<option value="${v}" ${v === q.type ? 'selected' : ''}>${t('type' + v)}</option>`).join('')}
        </select>
        <div class="row-actions">
          ${act('star', `📌 ${t(q.important ? 'unpin' : 'pin')}`)}${act('up', '↑', idx === 0 ? 'disabled' : '')}${act('down', '↓', idx === section.questions.length - 1 ? 'disabled' : '')}
          <button class="btn-danger-outline" data-q-act="del" data-qid="${q.id}">${t('remove')}</button>
        </div>
      </div>
      <label class="item-field"><span class="field-label">${t('question')}</span>
        <textarea class="field-textarea title-input" rows="2" data-q-field="question" data-qid="${q.id}"  placeholder="${esc(otherLang(q.question))}">${esc(own(q.question))}</textarea></label>
      ${area('quick', 3)}${area('full', 8)}
      <div class="tag-row">${(q.tags || []).map((tag) => act('untag', `${esc(tag)} ×`, `data-tag="${esc(tag)}"`)).join('')}
        <input class="tag-input" data-q-tag data-qid="${q.id}" placeholder="${t('addTag')}" aria-label="${t('addTag')}" /></div>
    </article>`;
  }).join('');
}

/* ---------- View Board ---------- */
function renderBoardList() {
  document.getElementById('boardListScreen').hidden = false;
  document.getElementById('boardDisplayScreen').hidden = true;
  const items = boardProfiles();
  const el = document.getElementById('boardProfilesList');
  document.getElementById('boardCount').textContent = `${state.profiles.filter((p) => p.isOnViewBoard && !p.deletedAt).length} ${t('profileCount')}`;
  if (!items.length) {
    el.innerHTML = `<div class="card"><h3>${t('boardEmpty')}</h3><p class="page-sub">${t('boardEmptyHint')}</p></div>`;
    return;
  }
  el.innerHTML = items.map(boardCard).join('');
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

  const all = prof.phases.flatMap((p) => p.sections.flatMap((s) => s.questions.map((q) => ({ p, s, q }))));
  const counts = {};
  all.forEach(({ q }) => (q.tags || []).forEach((tag) => { counts[tag] = (counts[tag] || 0) + 1; }));
  state.boardTags = state.boardTags.filter((tag) => counts[tag]);
  document.getElementById('tagSummary').textContent = `Tags · ${Object.keys(counts).length}${state.boardTags.length ? ` · ${t('filtering')}: ${state.boardTags.join(', ')}` : ''}`;
  document.getElementById('boardTags').innerHTML = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([tag, n]) =>
    `<button class="chip" data-tag="${esc(tag)}" aria-pressed="${state.boardTags.includes(tag)}">${esc(tag)} <b>${n}</b></button>`).join('');
  document.getElementById('boardTags').insertAdjacentHTML('beforeend', `${state.boardTags.length ? `<button class="tag-tool" data-tag-clear>✕ ${t('clearFilter')}</button>` : ''}`);

  const pinned = state.boardFilter === 'pinned';
  const pinBtn = document.getElementById('pinToggle');
  pinBtn.textContent = `📌 ${t('pinned')} (${all.filter((x) => x.q.important).length})`;
  pinBtn.setAttribute('aria-pressed', pinned);

  const qLower = state.boardQuery.trim().toLowerCase();
  const isFiltering = Boolean(qLower) || pinned || state.boardTags.length > 0;
  const nav = document.getElementById('boardNav');
  nav.classList.remove('open');
  nav.innerHTML = `
    <button class="group-btn" data-nav-toggle aria-label="${t('groups')}"><span>${esc(loc(phase.short))} › ${esc(loc(section.title))}</span><span>▾</span></button>
    <div class="group-panel">${prof.phases.map((p) => `
      <button class="group-phase" data-nav-phase aria-expanded="${p.id === phase.id}"><span>${esc(loc(p.short))}</span><span>${p.sections.length} ${t('groupCount')}</span></button>
      <div class="group-list" ${p.id === phase.id ? '' : 'hidden'}>${p.sections.map((s) => `
        <button class="group-item ${!isFiltering && s.id === section.id ? 'active' : ''}" data-b-p="${p.id}" data-b-sec="${s.id}"><span>${esc(loc(s.title))}</span><b>${s.questions.length}</b></button>`).join('')}
      </div>`).join('')}
    </div>`;

  const cards = all.filter(({ p, s, q }) => {
    if (!isFiltering) return p.id === phase.id && s.id === section.id;
    if (pinned && !q.important) return false;
    if (state.boardTags.length && !state.boardTags.some((tag) => q.tags?.includes(tag))) return false;
    return !qLower || [q.question?.vi, q.question?.en, q.quick?.vi, q.quick?.en, q.full?.vi, q.full?.en, itemCode(q)].join(' ').toLowerCase().includes(qLower);
  });

  document.getElementById('boardGrid').innerHTML = cards.map(({ p, s, q }) => `
    <article class="card q-card" role="button" tabindex="0" data-b-open-q="${q.id}" data-b-p="${p.id}" data-b-s="${s.id}">
      <div class="item-head"><span class="item-id">${esc(itemCode(q))}</span>${typeChip(q)}
        <button class="pin-btn" data-pin="${q.id}" aria-pressed="${q.important}" aria-label="${t(q.important ? 'unpin' : 'pin')}">📌</button></div>
      <h3>${esc(loc(q.question))}</h3>
      <p class="quick-clamp">${esc(loc(q.quick))}</p>
    </article>`).join('') || `<div class="card muted-label">${t('noMatch')}</div>`;
}

function togglePin(qid) {
  const prof = state.profiles.find((p) => p.id === state.boardSelectedProfileId);
  const q = prof.phases.flatMap((p) => p.sections.flatMap((s) => s.questions)).find((x) => x.id === qid);
  q.important = !q.important;
  prof.updatedAt = new Date().toISOString();
  writeStoreNow();
  openBoardDisplay(prof.id, state.boardContext);
  return q.important;
}

function closeAllOverlays() {
  ['answerBackdrop', 'answerSheet', 'createBackdrop', 'createSheet', 'accountBackdrop', 'accountDrawer'].forEach((id) => {
    document.getElementById(id).hidden = true;
  });
  document.body.classList.remove('no-scroll');
}

/* ---------- Events & Init ---------- */
async function init() {
  try {
    const [templates, artRes] = await Promise.all([loadTemplates(), fetch('articles.json')]);
    const artJson = await artRes.json();
    state.templates = templates;
    state.quotes = artJson.quotes || [];
    state.articles = artJson.articles || [];
    migrateToV3(state.templates);
  } catch (err) {
    // Stop before binding events so stored data is never overwritten.
    console.error(err);
    document.querySelector('.app-main').innerHTML = '<p role="alert">Không tải được dữ liệu. Dữ liệu đã lưu của bạn vẫn được giữ nguyên, hãy tải lại trang.<br>Unable to load. Your saved data is untouched; please reload.</p>';
    return;
  }
  if (!state.articles[state.articleIndex]) state.articleIndex = 0;
  if (!state.quotes[state.quoteIndex]) state.quoteIndex = 0;
  applyStaticI18n();
  bindEvents();
  renderRead();
}

function handleQuestionAction(act, qid, tag, confirmed = false) {
  if ((act === 'del' || act === 'untag') && !confirmed) {
    const removeTag = act === 'untag';
    return askConfirm(removeTag ? tag : t('remove'), t(removeTag ? 'confirmUntag' : 'confirmRemoveQ'), t('remove'), () => handleQuestionAction(act, qid, tag, true));
  }
  const prof = state.profiles.find((p) => p.id === state.editingProfileId);
  const section = prof?.phases.find((p) => p.id === state.editContext.phaseId)?.sections.find((s) => s.id === state.editContext.sectionId);
  if (!section) return;
  const list = section.questions;
  const i = list.findIndex((q) => q.id === qid);
  const blank = () => ({ vi: '', en: '' });
  if (act === 'add') list.push({ id: `q-${Date.now()}`, important: false, question: blank(), guidance: blank(), quick: blank(), full: blank(), tags: [], type: 'Question', v: 4 });
  else if (i < 0) return;
  else if (act === 'untag') list[i].tags = list[i].tags.filter((x) => x !== tag);
  else if (act === 'addtag') list[i].tags = [...new Set([...(list[i].tags || []), tag])];
  else if (act === 'star') list[i].important = !list[i].important;
  else if (act === 'del') list.splice(i, 1);
  else {
    const j = act === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
  }
  prof.updatedAt = new Date().toISOString();
  writeStoreNow();
  renderProfilesScreen();
  if (act === 'add') focusItem(`.item-card[data-qid="${list[list.length - 1].id}"]`, true);
}

function bindEvents() {
  document.getElementById('createTemplate').addEventListener('change', renderTemplatePreview);
  document.getElementById('nextArticleBtn').addEventListener('click', () => document.querySelector('.article-card').scrollIntoView());
  document.querySelector('.brand-lockup').addEventListener('click', (e) => { e.preventDefault(); switchTab('read'); });
  document.getElementById('addQuestionBtn').addEventListener('click', () => handleQuestionAction('add'));
  document.getElementById('editQuestions').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-q-act]');
    if (btn) handleQuestionAction(btn.dataset.qAct, btn.dataset.qid, btn.dataset.tag);
  });
  document.querySelectorAll('[data-tab]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  document.getElementById('langToggle').addEventListener('click', () => {
    toggleLanguage();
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
    sel.innerHTML = state.templates.map((x) => `<option value="${esc(x.file)}">${esc(templateLabel(x))}</option>`).join('');
    renderTemplatePreview();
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
    const tpl = state.templates.find((t) => t.file === document.getElementById('createTemplate').value) || state.templates[0];
    const prof = normalizeProfile({
      title: document.getElementById('createTitle').value.trim() || `${role} – ${company}`,
      role, company, templateId: tpl.id, templateVersion: tpl.version,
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
    const id = e.target.closest('[data-p-edit],[data-p-star],[data-p-dup],[data-p-board],[data-p-del],[data-p-preview]')?.dataset;
    const prof = state.profiles.find((p) => p.id === (id?.pEdit || id?.pStar || id?.pDup || id?.pBoard || id?.pDel || id?.pPreview));
    if (!prof) return;
    if (id.pPreview) return previewProfile(prof, false);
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
      copy.title = `${prof.title} (${t('copy')})`;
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
      const p = state.profiles.find((x) => x.id === purgeId);
      if (p) confirmPurge(p);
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
      if (q.id === qid) { q[qField][state.lang] = e.target.value; q.edited = true; prof.updatedAt = new Date().toISOString(); scheduleAutoSave(); }
    })));
  });

  document.getElementById('editQuestions').addEventListener('change', (e) => {
    if (e.target.matches('[data-q-tag]')) {
      const tag = e.target.value.trim();
      if (tag) handleQuestionAction('addtag', e.target.dataset.qid, tag);
      return;
    }
    if (!e.target.matches('[data-q-type]')) return;
    const prof = state.profiles.find((p) => p.id === state.editingProfileId);
    prof.phases.forEach((p) => p.sections.forEach((s) => s.questions.forEach((q) => { if (q.id === e.target.dataset.qid) q.type = e.target.value; })));
    prof.updatedAt = new Date().toISOString();
    writeStoreNow();
    e.target.className = `type-select type-${e.target.value}`;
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
    if (state.editContext.questionId) focusItem(`[data-b-open-q="${state.editContext.questionId}"]`);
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
  document.getElementById('boardProfilesList').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('[data-open-board]')) openBoardDisplay(e.target.dataset.openBoard);
  });
  document.getElementById('boardProfilesList').addEventListener('click', (e) => {
    const data = e.target.closest('[data-open-board],[data-p-star],[data-p-board],[data-p-preview]')?.dataset;
    const prof = state.profiles.find((p) => p.id === (data?.openBoard || data?.pStar || data?.pBoard || data?.pPreview));
    if (!prof) return;
    if (data.openBoard) return openBoardDisplay(prof.id);
    if (data.pPreview) return previewProfile(prof, true);
    if (data.pBoard) return confirmUnboard(prof);
    prof.isStarred = !prof.isStarred;
    prof.updatedAt = new Date().toISOString();
    writeStoreNow(); renderBoardList();
  });
  document.getElementById('boardBackToListBtn').addEventListener('click', renderBoardList);
  document.getElementById('boardRemoveBtn').addEventListener('click', () => {
    const prof = state.profiles.find((p) => p.id === state.boardSelectedProfileId);
    if (!prof) return;
    confirmUnboard(prof);
  });
  document.getElementById('boardEditBtn').addEventListener('click', () => {
    state.editingProfileId = state.boardSelectedProfileId;
    state.editContext = { ...state.boardContext };
    state.returnedFromEdit = true;
    switchTab('profiles');
    if (state.editContext.questionId) focusItem(`.item-card[data-qid="${state.editContext.questionId}"]`);
  });

  const redraw = () => openBoardDisplay(state.boardSelectedProfileId, state.boardContext);
  const nav = document.getElementById('boardNav');
  nav.addEventListener('click', (e) => {
    if (e.target.closest('[data-nav-toggle]')) return nav.classList.toggle('open');
    const head = e.target.closest('[data-nav-phase]');
    if (head) {
      const open = head.getAttribute('aria-expanded') !== 'true';
      nav.querySelectorAll('[data-nav-phase]').forEach((h) => {
        const show = h === head && open;
        h.setAttribute('aria-expanded', show);
        h.nextElementSibling.hidden = !show;
      });
      return;
    }
    const item = e.target.closest('[data-b-sec]');
    if (!item) return;
    state.boardFilter = 'all'; state.boardTags = []; state.boardQuery = '';
    document.getElementById('boardSearch').value = '';
    openBoardDisplay(state.boardSelectedProfileId, { phaseId: item.dataset.bP, sectionId: item.dataset.bSec });
    window.scrollTo(0, 0);
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#boardNav')) nav.classList.remove('open'); });
  document.getElementById('boardSearch').addEventListener('input', (e) => { state.boardQuery = e.target.value; redraw(); });
  document.getElementById('pinToggle').addEventListener('click', () => { state.boardFilter = state.boardFilter === 'pinned' ? 'all' : 'pinned'; redraw(); });
  document.getElementById('boardTags').addEventListener('click', (e) => {
    if (e.target.closest('[data-tag-clear]')) { state.boardTags = []; return redraw(); }
    const tag = e.target.closest('[data-tag]')?.dataset.tag;
    if (!tag) return;
    state.boardTags = state.boardTags.includes(tag) ? state.boardTags.filter((x) => x !== tag) : [...state.boardTags, tag];
    redraw();
  });
  const pinLabel = (on) => { document.getElementById('sheetPinBtn').textContent = `📌 ${t(on ? 'unpin' : 'pin')}`; };
  document.getElementById('sheetPinBtn').addEventListener('click', () => pinLabel(togglePin(state.boardContext.questionId)));
  document.getElementById('tagManageBtn').addEventListener('click', () => manageTags(state.boardSelectedProfileId));
  const openItem = (e) => {
    const pin = e.target.closest('[data-pin]');
    if (pin) return togglePin(pin.dataset.pin);
    const card = e.target.closest('[data-b-open-q]');
    if (!card) return;
    const prof = state.profiles.find((p) => p.id === state.boardSelectedProfileId);
    const phase = prof.phases.find((p) => p.id === card.dataset.bP);
    const section = phase.sections.find((s) => s.id === card.dataset.bS);
    const q = section.questions.find((x) => x.id === card.dataset.bOpenQ);
    if (!q) return;
    state.boardContext = { phaseId: phase.id, sectionId: section.id, questionId: q.id };
    closeAllOverlays();
    document.getElementById('sheetBreadcrumb').textContent = `${itemCode(q)} · ${t('type' + q.type)} · ${loc(section.title)}`;
    document.getElementById('sheetQuestion').textContent = loc(q.question);
    document.getElementById('sheetGuidanceBlock').hidden = true;
    document.getElementById('sheetQuick').textContent = loc(q.quick) || '—';
    document.getElementById('sheetQuickLabel').textContent = t('quick');
    document.getElementById('sheetFull').textContent = loc(q.full) || '—';
    document.getElementById('answerBackdrop').hidden = false;
    document.getElementById('answerSheet').hidden = false;
    document.body.classList.add('no-scroll');
    pinLabel(q.important);
  };
  document.getElementById('boardGrid').addEventListener('click', openItem);
  document.getElementById('boardGrid').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-b-open-q]')) openItem(e); });

  document.getElementById('sheetCloseBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('answerBackdrop').addEventListener('click', closeAllOverlays);
  document.getElementById('sheetEditBtn').addEventListener('click', () => {
    closeAllOverlays();
    state.editingProfileId = state.boardSelectedProfileId;
    state.editContext = { ...state.boardContext };
    state.returnedFromEdit = true;
    switchTab('profiles');
    if (state.editContext.questionId) focusItem(`.item-card[data-qid="${state.editContext.questionId}"]`);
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
