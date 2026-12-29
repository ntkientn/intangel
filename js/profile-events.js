// Profiles and editor events
function bindProfileEvents() {
  document.getElementById('structureBtn').addEventListener('click', () => openStructure(state.editingProfileId));
  document.getElementById('editQuestions').addEventListener('change', (e) => {
    if (!e.target.matches('[data-q-move]')) return;
    flushSave();
    moveItem(state.profiles.find((p) => p.id === state.editingProfileId), e.target.dataset.qid, e.target.value);
  });
  const syncCreateTitle = () => {
    const r = document.getElementById('createRole').value.trim();
    const c = document.getElementById('createCompany').value.trim();
    document.getElementById('createTitle').value = [r, c].filter(Boolean).join(' – ');
  };
  document.getElementById('createTemplate').addEventListener('change', renderTemplatePreview);
  document.getElementById('addQuestionBtn').addEventListener('click', () => handleQuestionAction('add'));
  document.getElementById('editQuestions').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-q-act]');
    if (btn) handleQuestionAction(btn.dataset.qAct, btn.dataset.qid, btn.dataset.tag);
  });
  // Create Profile
  document.getElementById('openCreateBtn').addEventListener('click', () => {
    closeAllOverlays();
    if (!roomFor(1)) return;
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
  document.getElementById('createRole').addEventListener('input', syncCreateTitle);
  document.getElementById('createCompany').addEventListener('input', syncCreateTitle);
  document.getElementById('cancelCreateBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('createBackdrop').addEventListener('click', closeAllOverlays);
  document.getElementById('confirmCreateBtn').addEventListener('click', () => {
    const role = document.getElementById('createRole').value.trim();
    const company = document.getElementById('createCompany').value.trim();
    if (!role || !company) return;
    if (!roomFor(1)) return closeAllOverlays();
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
    if (e.target.closest('[data-p-new]')) return document.getElementById('openCreateBtn').click();
    const id = e.target.closest('[data-p-edit],[data-p-star],[data-p-dup],[data-p-board],[data-p-del],[data-p-preview],[data-p-export]')?.dataset;
    const prof = state.profiles.find((p) => p.id === (id?.pEdit || id?.pStar || id?.pDup || id?.pBoard || id?.pDel || id?.pPreview || id?.pExport));
    if (!prof) return;
    if (id.pPreview) return previewProfile(prof, false);
    if (id.pExport) return exportBackup(prof.id);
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
      if (!roomFor(1)) return;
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
  // A field left blank goes back to its last saved value.
  [['editTitleInput', 'title'], ['editRoleInput', 'role'], ['editCompanyInput', 'company']].forEach(([inputId, field]) => {
    const input = document.getElementById(inputId);
    const current = () => state.profiles.find((p) => p.id === state.editingProfileId);
    input.addEventListener('input', () => {
      const prof = current();
      if (!prof || !input.value.trim()) return;
      prof[field] = input.value;
      prof.updatedAt = new Date().toISOString();
      scheduleAutoSave();
    });
    input.addEventListener('change', () => { if (!input.value.trim() && current()) input.value = current()[field] || ''; });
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
    saveEdit();
    e.target.className = `type-select type-${e.target.value}`;
  });
  document.getElementById('editNav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ed-s]');
    if (!btn || !flushSave()) return;
    state.editContext.phaseId = btn.dataset.edP;
    state.editContext.sectionId = btn.dataset.edS;
    state.editContext.questionId = null;
    renderProfilesScreen();
    if (window.matchMedia('(max-width: 1023px)').matches) document.querySelector('.draft-editor').scrollIntoView();
  });
  const editToggle = document.getElementById('editNavToggle');
  const setEditNav = (open) => {
    document.getElementById('editNav').classList.toggle('open', open);
    editToggle.setAttribute('aria-expanded', open);
  };
  editToggle.addEventListener('click', () => setEditNav(editToggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', (e) => { if (!e.target.closest('#editNav, #editNavToggle')) setEditNav(false); });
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
}
