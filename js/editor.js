// Profile editor and items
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
  // A newly opened profile starts with the hint, not with "saved".
  if (state.statusProfileId !== prof.id) {
    state.statusProfileId = prof.id;
    showSaveBubble(state.saveStatus === 'error' ? 'error' : 'idle');
  }
  paintSaveBubble();
  document.getElementById('editTitleInput').value = prof.title;
  document.getElementById('editRoleInput').value = prof.role || '';
  document.getElementById('editCompanyInput').value = prof.company || '';
  document.getElementById('editCode').textContent = profileCode(prof.id);
  document.getElementById('backToBoardBtn').hidden = !state.returnedFromEdit;
  document.getElementById('showOnBoardBtn').textContent = t(prof.isOnViewBoard ? 'openOnBoard' : 'showBoard');

  const { phase, section } = pickGroup(prof, state.editContext);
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

  const toggle = document.getElementById('editNavToggle');
  toggle.innerHTML = `<span>${esc(loc(phase.short))} › ${esc(loc(section.title))}</span><span aria-hidden="true">▾</span>`;
  toggle.setAttribute('aria-expanded', 'false');
  document.getElementById('editNav').classList.remove('open');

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
        <select class="move-select" data-q-move data-qid="${q.id}" aria-label="${t('moveTo')}" title="${t('moveTo')}">${moveOptions(prof, section.id)}</select>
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
  saveEdit();
  renderProfilesScreen();
  if (act === 'add') focusItem(`.item-card[data-qid="${list[list.length - 1].id}"]`, true);
}
