// Navigation, events, start-up
/* ---------- Navigation ---------- */
function switchTab(tab) {
  if (!flushSave()) {
    openDialog(`<p>${t('cannotSave')}</p>`);
    return;
  }
  state.activeTab = tab;
  state.statusProfileId = null;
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
  pickFreshContent();
  applyStaticI18n();
  bindEvents();
  renderRead();
}

// Each load shows a different quote and article from the last visit.
function pickFreshContent() {
  const quotes = state.quotes.map((_, i) => i).filter((i) => i !== state.quoteIndex);
  state.quoteIndex = quotes.length ? quotes[Math.floor(Math.random() * quotes.length)] : 0;
  const res = nextCycleIndex(state.articles.length, state.articleCycle.filter((i) => i >= 0), state.articleIndex);
  state.articleIndex = res.idx;
  state.articleCycle = res.cycle.filter((i) => i >= 0);
  writeStoreNow();
}

function watchOtherTabs() {
  const reload = () => { if (!document.hidden) location.reload(); };
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_V3 || !e.newValue) return;
    if (JSON.stringify(JSON.parse(e.newValue).profiles) === JSON.stringify(state.profiles)) return;
    state.stale = true;
    reload();
  });
  document.addEventListener('visibilitychange', () => { if (state.stale) reload(); });
}

function bindEvents() {
  watchOtherTabs();
  bindProfileEvents();
  bindBoardEvents();
  bindBackupEvents();
  document.getElementById('nextArticleBtn').addEventListener('click', () => document.querySelector('.article-card').scrollIntoView());
  document.querySelector('.brand-lockup').addEventListener('click', (e) => { e.preventDefault(); switchTab('read'); });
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
  initAccount();
  document.getElementById('accountBackdrop').addEventListener('click', closeAllOverlays);
  document.getElementById('saveRetryBtn').addEventListener('click', () => writeStoreNow());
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
  document.getElementById('sheetCloseBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('answerBackdrop').addEventListener('click', closeAllOverlays);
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
