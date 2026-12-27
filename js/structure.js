// Custom phases and groups for one profile.
const allGroups = (prof) => prof.phases.flatMap((p) => p.sections);

function saveStructure(prof) {
  prof.updatedAt = new Date().toISOString();
  writeStoreNow();
  renderProfilesScreen();
}

// "Move to" list shown on each item in the editor.
function moveOptions(prof, currentId) {
  return prof.phases.map((p) => `<optgroup label="${esc(loc(p.title))}">${p.sections.map((s) =>
    `<option value="${s.id}" ${s.id === currentId ? 'selected' : ''}>${esc(loc(s.title))}</option>`).join('')}</optgroup>`).join('');
}

function moveItem(prof, qid, targetId) {
  const from = allGroups(prof).find((s) => s.questions.some((q) => q.id === qid));
  const to = allGroups(prof).find((s) => s.id === targetId);
  if (!from || !to || from === to) return;
  to.questions.push(...from.questions.splice(from.questions.findIndex((q) => q.id === qid), 1));
  saveStructure(prof);
}

function openStructure(profId) {
  flushSave();
  const prof = state.profiles.find((p) => p.id === profId);
  const d = openDialog(`<h3 class="sheet-title">${t('editStructure')}</h3><p class="page-sub">${t('structureHint')}</p><div data-structure></div>`);
  const box = d.querySelector('[data-structure]');

  const row = (kind, node, i, list, canDelete) => `
    <div class="struct-row struct-${kind}" data-id="${node.id}" data-kind="${kind}">
      <input class="field-input" value="${esc(loc(node.title))}" aria-label="${t(kind)}" />
      <button class="icon-btn" data-s="up" aria-label="↑" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button class="icon-btn" data-s="down" aria-label="↓" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
      <button class="icon-btn danger" data-s="del" aria-label="${t('del')}" ${canDelete ? '' : 'disabled'}>✕</button>
    </div>`;
  const draw = () => {
    box.innerHTML = prof.phases.map((p, i) => `
      ${row('phase', p, i, prof.phases, !p.sections.length && prof.phases.length > 1)}
      ${p.sections.map((s, j) => row('group', s, j, p.sections, !s.questions.length && allGroups(prof).length > 1)).join('')}
      <button class="tag-tool struct-add" data-s="addGroup" data-phase="${p.id}">+ ${t('group')}</button>`).join('')
      + `<button class="btn-secondary" data-s="addPhase">+ ${t('phase')}</button>`;
  };
  const commit = () => { saveStructure(prof); draw(); };
  // Find a phase or group together with the list that holds it.
  const locate = (kind, id) => {
    const list = kind === 'phase' ? prof.phases : prof.phases.find((p) => p.sections.some((s) => s.id === id)).sections;
    return { list, i: list.findIndex((x) => x.id === id) };
  };

  // Renaming changes only the language on screen; new nodes share one name.
  box.addEventListener('change', (e) => {
    const r = e.target.closest('.struct-row');
    const name = e.target.value.trim();
    const { list, i } = locate(r.dataset.kind, r.dataset.id);
    if (!name) return draw();
    list[i].title = { ...list[i].title, [state.lang]: name };
    if (r.dataset.kind === 'phase') list[i].short = { ...list[i].short, [state.lang]: name };
    saveStructure(prof);
  });

  box.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-s]');
    if (!btn) return;
    const act = btn.dataset.s;
    const both = (name) => ({ vi: name, en: name });
    if (act === 'addPhase') {
      prof.phases.push({ id: `p-${Date.now()}`, title: both(t('newPhase')), short: both(t('newPhase')), sections: [] });
      return commit();
    }
    if (act === 'addGroup') {
      prof.phases.find((p) => p.id === btn.dataset.phase).sections.push({ id: `s-${Date.now()}`, title: both(t('newGroup')), questions: [] });
      return commit();
    }
    const r = btn.closest('.struct-row');
    const { list, i } = locate(r.dataset.kind, r.dataset.id);
    if (act === 'del') return askConfirm(loc(list[i].title), t('confirmNode'), t('del'), () => { list.splice(i, 1); commit(); });
    const j = act === 'up' ? i - 1 : i + 1;
    [list[i], list[j]] = [list[j], list[i]];
    commit();
  });
  draw();
}
