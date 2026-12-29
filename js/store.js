// Storage, migration, profile lists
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
  const before = state.saveStatus;
  state.saveStatus = status;
  // Announce "saved" only for the person's own edits (or a recovery), not background writes.
  if (status === 'error' || (status === 'saved' && (before === 'saving' || before === 'error'))) showSaveBubble(status);
}

// Bubble at the bottom: gone after 6 seconds. An unsaved error then shrinks to a small chip,
// so the person still knows before closing the page.
let saveBubbleTimer = null;
function showSaveBubble(kind) {
  clearTimeout(saveBubbleTimer);
  state.bubble = kind;
  paintSaveBubble();
  if (kind !== 'unsaved') {
    saveBubbleTimer = setTimeout(() => {
      state.bubble = state.saveStatus === 'error' ? 'unsaved' : null;
      paintSaveBubble();
    }, 6000);
  }
}

function paintSaveBubble() {
  const el = document.getElementById('saveBubble');
  if (!el) return;
  el.hidden = !state.bubble;
  if (!state.bubble) return;
  el.className = `save-bubble ${state.bubble}`;
  document.getElementById('saveBubbleText').textContent =
    t({ idle: 'saveIdle', saved: 'saved', error: 'saveError', unsaved: 'unsaved', syncError: 'syncError', conflict: 'conflict' }[state.bubble]);
  document.getElementById('saveRetryBtn').hidden = !(state.bubble === 'error' || state.bubble === 'unsaved');
}

function writeStoreNow() {
  if (state.stale) return true; // another tab holds newer data: never overwrite it
  try {
    localStorage.setItem(STORAGE_V3, JSON.stringify({
      version: 3,
      lang: state.lang,
      profiles: state.profiles,
      quoteIndex: state.quoteIndex,
      articleIndex: state.articleIndex,
      articleCycle: state.articleCycle
    }));
    setSaveStatus('saved');
    if (typeof onStoreWritten === 'function') onStoreWritten();
    return true;
  } catch (err) {
    console.error('Save failed:', err);
    setSaveStatus('error');
    return false;
  }
}

// Immediate save of a content edit (add, remove, move, tag, structure).
function saveEdit() {
  setSaveStatus('saving');
  return writeStoreNow();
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
    state.quoteIndex = parsed.quoteIndex ?? -1;
    state.articleIndex = parsed.articleIndex ?? -1;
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
  // New visitor: start empty; the Profiles screen invites them to create one.
  state.profiles = [];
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
