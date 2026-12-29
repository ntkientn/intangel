// Constants, state, small helpers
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

function pickGroup(prof, ctx) {
  const phase = prof.phases.find((p) => p.id === ctx?.phaseId && p.sections.length)
    || prof.phases.find((p) => p.sections.some((s) => s.id === ctx?.sectionId))
    || prof.phases.find((p) => p.sections.length);
  return { phase, section: phase.sections.find((s) => s.id === ctx?.sectionId) || phase.sections[0] };
}

// Short, stable code derived from the internal id, e.g. PRO12345.
function profileCode(id) {
  let h = 0;
  for (const c of id) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return `PRO${String(h % 100000).padStart(5, '0')}`;
}
