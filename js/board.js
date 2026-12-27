// View Board, pins, tags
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

  const { phase, section } = pickGroup(prof, restoreCtx);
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
