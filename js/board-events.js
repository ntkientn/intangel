// View Board events
function bindBoardEvents() {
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
  const more = document.getElementById('boardMore');
  document.addEventListener('click', (e) => { if (!e.target.closest('#boardMore summary')) more.open = false; });
  document.getElementById('boardEditBtn').addEventListener('click', () => {
    state.editingProfileId = state.boardSelectedProfileId;
    state.editContext = { ...state.boardContext };
    state.returnedFromEdit = true;
    switchTab('profiles');
    if (state.editContext.questionId) focusItem(`.item-card[data-qid="${state.editContext.questionId}"]`);
  });
  const redraw = () => openBoardDisplay(state.boardSelectedProfileId, state.boardContext);
  const nav = document.getElementById('boardNav');
  document.addEventListener('click', (e) => { if (!e.target.closest('#boardNav')) nav.classList.remove('open'); });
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
  document.getElementById('sheetEditBtn').addEventListener('click', () => {
    closeAllOverlays();
    state.editingProfileId = state.boardSelectedProfileId;
    state.editContext = { ...state.boardContext };
    state.returnedFromEdit = true;
    switchTab('profiles');
    if (state.editContext.questionId) focusItem(`.item-card[data-qid="${state.editContext.questionId}"]`);
  });
}
