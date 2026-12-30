// Sync (P2). Local-first: localStorage stays the working copy, Firestore follows.
// Rule of thumb: when it is unclear which version is right, keep both.
const SYNC_KEY = 'intangel_sync';
const SYNC_MAX_BYTES = 900000; // a Firestore document is limited to 1 MB

const sync = { running: null, again: false, timer: null, status: 'off', lastFull: 0 };

function syncMeta() {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { m = {}; }
  return { uid: null, asked: false, items: {}, skipped: [], foreign: [], deletes: [], last: null, ...m };
}

function saveSyncMeta(m) {
  if (state.stale) return;
  localStorage.setItem(SYNC_KEY, JSON.stringify(m));
}

// legacy = the first sync release, which ignored pins (`important`) altogether.
function stableJson(v, legacy = false) {
  const sort = (x) => (Array.isArray(x) ? x.map(sort) : x && typeof x === 'object'
    ? Object.fromEntries(Object.keys(x).sort().filter((k) => k !== 'important' || (!legacy && x[k])).map((k) => [k, sort(x[k])])) : x);
  return JSON.stringify(sort(v));
}

function hashProfile(p, legacy = false) {
  const s = stableJson(p, legacy);
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `${s.length}-${(h >>> 0).toString(36)}`;
}

// Same content, ignoring only the time stamp.
const sameProfile = (a, b) => stableJson({ ...a, updatedAt: 0 }) === stableJson({ ...b, updatedAt: 0 });

const newProfileId = () => `prof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// L = local profile, M = what was last synced, R = cloud document ({rev, deleted, profile}).
function decide(L, M, R, meta, id) {
  const held = meta.skipped.includes(id) || meta.foreign.includes(id); // never uploaded by itself
  if (!L) {
    if (!R || R.deleted) return 'forget';
    if (meta.deletes.includes(id) && M && R.rev === M.rev) return 'tombstone';
    return 'pull';
  }
  if (held && !M) {
    if (!R || R.deleted) return 'none';
    return sameProfile(L, R.profile) ? 'link' : 'setAside';
  }
  if (!R) return 'push';
  const dirty = !M || hashProfile(L) !== M.hash;
  if (R.deleted) {
    if (!M) return 'renew';
    return dirty ? 'keepCopy' : 'removeLocal';
  }
  const changed = !M || R.rev !== M.rev;
  // A record from before pins counted must not turn an untouched pinned profile into a conflict.
  if (M && !M.v && changed && hashProfile(L, true) === M.hash) return 'pull';
  if (!dirty && !changed) return 'none';
  if (dirty && !changed) return 'push';
  if (M && !dirty) return 'pull';
  return sameProfile(L, R.profile) ? 'link' : 'conflict';
}

const canSync = () => Boolean(account.user && account.user.emailVerified && account.db && !account.deleting && !state.stale);

function setSyncStatus(status) {
  const before = sync.status;
  sync.status = status;
  if (status === 'error' && before !== 'error') showSaveBubble('syncError');
  paintSyncStatus();
}

function paintSyncStatus() {
  const el = document.getElementById('syncStatus');
  if (!el) return;
  const meta = syncMeta();
  const time = meta.last ? new Date(meta.last).toLocaleTimeString(state.lang === 'vi' ? 'vi-VN' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
  el.textContent = sync.status === 'running' ? t('syncRunning')
    : sync.status === 'error' ? t('syncError')
    : sync.status === 'tooBig' ? t('syncTooBig')
    : sync.status === 'noConsent' ? t('syncNoConsent')
    : time ? `${t('syncLast')} ${time}` : '';
  const waiting = state.profiles.filter((p) => meta.skipped.includes(p.id) && !meta.items[p.id]).length;
  const btn = document.getElementById('uploadBtn');
  btn.hidden = !waiting;
  btn.textContent = `${t('uploadLocal')} (${waiting})`;
}

const cloudRef = (id) => account.fs.doc(account.db, 'users', account.user.uid, 'profiles', id);

function readCloud(data) {
  if (data.deleted) return { rev: data.rev, deleted: true };
  return { rev: data.rev, deleted: false, profile: checkProfiles([JSON.parse(data.data)])[0] };
}

// Writes only if the cloud still has the revision we based the decision on.
function writeCloud(id, expected, profile) {
  return account.fs.runTransaction(account.db, async (tx) => {
    const snap = await tx.get(cloudRef(id));
    if ((snap.exists() ? snap.data().rev : 0) !== expected) return false;
    tx.set(cloudRef(id), { rev: expected + 1, deleted: !profile, updatedAt: Date.now(), data: profile ? JSON.stringify(profile) : '' });
    return true;
  });
}

function askUpload(count) {
  return new Promise((resolve) => {
    const d = openDialog(`<h3 class="sheet-title">${t('uploadTitle')}</h3><p>${count} ${t('profileCount')} · ${esc(account.user.email)}</p><p>${t('uploadAsk')}</p>
      <button class="btn-primary" data-yes>${t('uploadLocal')}</button>`, 'uploadLater');
    let yes = false;
    d.querySelector('[data-yes]').addEventListener('click', () => { yes = true; d.close(); });
    d.addEventListener('close', () => resolve(yes));
  });
}

// Binds the sync record to the signed-in account.
function bindAccount(meta) {
  if (meta.uid === account.user.uid) return meta;
  const foreign = [...new Set([...meta.foreign, ...Object.keys(meta.items)])];
  return { ...meta, uid: account.user.uid, asked: false, items: {}, skipped: [], deletes: [], foreign, last: null };
}

async function syncOnce(full) {
  const uid = account.user.uid;
  // Fails at once if the account was deleted or disabled on another device.
  await account.user.getIdToken(true);
  if (!await ensureConsent()) return 'noConsent';
  let meta = bindAccount(syncMeta());
  saveSyncMeta(meta);
  const remote = new Map();
  const first = !meta.asked;
  if (full || first) {
    const snap = await account.fs.getDocs(account.fs.collection(account.db, 'users', uid, 'profiles'));
    snap.forEach((d) => { try { remote.set(d.id, readCloud(d.data())); } catch (e) { console.error('Skipped cloud profile', d.id, e); remote.set(d.id, null); } });
  }
  if (first) {
    const unlinked = state.profiles.filter((p) => !meta.items[p.id] && !meta.foreign.includes(p.id)
      && !(remote.get(p.id)?.profile && sameProfile(p, remote.get(p.id).profile)));
    const upload = unlinked.length ? await askUpload(unlinked.length) : true;
    if (!account.user || account.user.uid !== uid) return;
    meta = { ...syncMeta(), asked: true };
    if (!upload) meta.skipped = unlinked.map((p) => p.id);
    saveSyncMeta(meta);
  }

  const local = new Map(state.profiles.map((p) => [p.id, p]));
  let ids = [...new Set([...local.keys(), ...Object.keys(meta.items), ...meta.deletes, ...remote.keys()])];
  if (!full && !first) {
    ids = ids.filter((id) => {
      const L = local.get(id);
      const M = meta.items[id];
      if (!L) return meta.deletes.includes(id);
      if (M) return hashProfile(L) !== M.hash;
      return !meta.skipped.includes(id) && !meta.foreign.includes(id);
    });
    for (const id of ids) {
      const snap = await account.fs.getDoc(cloudRef(id));
      if (snap.exists()) remote.set(id, readCloud(snap.data()));
    }
  }

  const touched = new Set();
  let conflicts = 0;
  let tooBig = false;
  const done = new Set();
  for (const id of ids) {
    if (!account.user || account.user.uid !== uid) return;
    if (remote.has(id) && remote.get(id) === null) continue; // unreadable: leave both sides alone
    const L = state.profiles.find((p) => p.id === id);
    const M = meta.items[id];
    const R = remote.get(id);
    const action = decide(L, M, R, meta, id);
    const forgetDelete = () => { done.add(id); meta.deletes = meta.deletes.filter((x) => x !== id); };
    const replace = (profile) => {
      const i = state.profiles.findIndex((p) => p.id === id);
      if (i < 0) state.profiles.push(profile); else state.profiles[i] = profile;
      meta.items[id] = { rev: R.rev, hash: hashProfile(profile), v: 2 };
      touched.add(id);
    };
    // The local version moves to a new id, and open screens follow it.
    const moveLocal = (suffix) => {
      const copyId = newProfileId();
      L.id = copyId;
      if (suffix) { L.title = `${L.title} (${t(suffix)})`; L.isOnViewBoard = false; }
      if (state.editingProfileId === id) state.editingProfileId = copyId;
      if (state.boardSelectedProfileId === id) state.boardSelectedProfileId = copyId;
      touched.add(copyId);
      sync.again = true; // upload the copy
    };

    if (action === 'push') {
      const sent = deepClone(L);
      if (new TextEncoder().encode(JSON.stringify(sent)).length > SYNC_MAX_BYTES) { tooBig = true; continue; }
      const rev = R ? R.rev : 0;
      if (await writeCloud(id, rev, sent)) meta.items[id] = { rev: rev + 1, hash: hashProfile(sent), v: 2 };
      else { sync.again = true; sync.lastFull = 0; }
    } else if (action === 'tombstone') {
      if (await writeCloud(id, R.rev, null)) { delete meta.items[id]; forgetDelete(); } else { sync.again = true; sync.lastFull = 0; }
    } else if (action === 'pull') {
      replace(R.profile); forgetDelete();
    } else if (action === 'link') {
      meta.items[id] = { rev: R.rev, hash: hashProfile(L), v: 2 };
      meta.skipped = meta.skipped.filter((x) => x !== id);
    } else if (action === 'conflict') {
      moveLocal('thisDevice'); conflicts += 1; replace(R.profile);
    } else if (action === 'setAside') {
      const list = meta.skipped.includes(id) ? 'skipped' : 'foreign';
      moveLocal(); meta[list].push(L.id); replace(R.profile);
    } else if (action === 'keepCopy') {
      moveLocal('thisDevice'); delete meta.items[id]; conflicts += 1;
    } else if (action === 'renew') {
      moveLocal(); delete meta.items[id];
    } else if (action === 'removeLocal') {
      state.profiles = state.profiles.filter((p) => p.id !== id);
      if (state.editingProfileId === id) state.editingProfileId = null;
      if (state.boardSelectedProfileId === id) state.boardSelectedProfileId = null;
      delete meta.items[id];
      touched.add(id);
    } else if (action === 'forget') {
      delete meta.items[id]; forgetDelete();
    }
    // Keep deletes recorded while this run was waiting on the network.
    meta.deletes = [...new Set([...meta.deletes, ...syncMeta().deletes.filter((x) => !done.has(x))])];
    saveSyncMeta(meta);
    if (touched.size) writeStoreNow();
  }
  if (full || first) sync.lastFull = Date.now();
  meta.last = Date.now();
  saveSyncMeta(meta);
  if (conflicts) showSaveBubble('conflict');
  if (touched.size) refreshAfterSync(touched);
  return tooBig ? 'tooBig' : '';
}

function refreshAfterSync(touched) {
  if (state.activeTab === 'profiles') {
    // Do not redraw the editor under someone's cursor unless that profile changed.
    if (!state.editingProfileId || touched.has(state.editingProfileId)) renderProfilesScreen();
  } else if (state.activeTab === 'board') {
    if (!state.boardSelectedProfileId) renderBoardList();
    else if (touched.has(state.boardSelectedProfileId)) openBoardDisplay(state.boardSelectedProfileId, state.boardContext);
  }
}

// One run at a time; a request during a run is repeated afterwards.
function syncNow(full = false) {
  if (!canSync()) return Promise.resolve(false);
  if (sync.running) { sync.again = true; return sync.running; }
  clearTimeout(sync.timer);
  sync.running = (async () => {
    try {
      setSyncStatus('running');
      flushSave();
      let problem = await syncOnce(full);
      for (let i = 0; sync.again && i < 3; i += 1) {
        sync.again = false;
        problem = await syncOnce(!sync.lastFull) || problem;
      }
      setSyncStatus(problem || 'idle');
      return problem !== 'noConsent';
    } catch (e) {
      console.error('Sync failed:', e);
      setSyncStatus('error');
      return false;
    } finally {
      sync.again = false;
      sync.running = null;
    }
  })();
  return sync.running;
}

// Called after every successful local write.
function onStoreWritten() {
  if (!canSync()) return;
  clearTimeout(sync.timer);
  sync.timer = setTimeout(() => syncNow(false), 5000);
}

// Permanent delete: remember it so the cloud copy is removed too.
function noteDeleted(id) {
  const meta = syncMeta();
  if (!meta.items[id]) return;
  meta.deletes = [...new Set([...meta.deletes, id])];
  saveSyncMeta(meta);
}

// Profiles that belong to the account: synced, or waiting to be uploaded to it.
function accountProfileIds(meta) {
  if (!meta.asked) return new Set();
  return new Set(state.profiles
    .filter((p) => meta.items[p.id] || (!meta.skipped.includes(p.id) && !meta.foreign.includes(p.id)))
    .map((p) => p.id));
}

function unsyncedCount(meta) {
  const mine = accountProfileIds(meta);
  return state.profiles.filter((p) => mine.has(p.id) && meta.items[p.id]?.hash !== hashProfile(p)).length + meta.deletes.length;
}

function askSignOut(count) {
  return new Promise((resolve) => {
    const d = openDialog(`<h3 class="sheet-title">${t('signOut')}</h3><p>${count ? `${count} ${t('unsyncedWarn')}` : t('unsyncedUnknown')}</p>
      <button class="btn-secondary" data-yes data-export>${t('exportData')}</button><button class="btn-danger-outline" data-yes data-out>${t('signOutAnyway')}</button>`, 'stay');
    let choice = 'stay';
    d.querySelector('[data-export]').addEventListener('click', () => { choice = 'export'; d.close(); });
    d.querySelector('[data-out]').addEventListener('click', () => { choice = 'out'; d.close(); });
    d.addEventListener('close', () => resolve(choice));
  });
}

// Returns false if the person chose to stay signed in.
async function prepareSignOut() {
  if (!flushSave()) { openDialog(`<p>${t('cannotSave')}</p>`); return false; }
  const linked = () => account.user && syncMeta().uid === account.user.uid;
  if (!linked() || !syncMeta().asked) return true;
  const online = canSync() && await syncNow(false);
  const count = unsyncedCount(syncMeta());
  if (count || !online) {
    const choice = await askSignOut(count);
    if (choice === 'export') exportBackup();
    if (choice !== 'out') return false;
  }
  return true;
}

// Removes the account's profiles from this device; never-uploaded ones stay.
function clearAccountData() {
  clearTimeout(sync.timer);
  const meta = syncMeta();
  const mine = accountProfileIds(meta);
  state.profiles = state.profiles.filter((p) => !mine.has(p.id));
  state.editingProfileId = null;
  state.boardSelectedProfileId = null;
  localStorage.removeItem(SYNC_KEY);
  sync.status = 'off';
  sync.lastFull = 0;
  writeStoreNow();
  switchTab(state.activeTab);
}

function initSync() {
  const resume = () => { if (canSync() && Date.now() - sync.lastFull > 60000) syncNow(true); };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resume();
    else if (canSync()) { flushSave(); syncNow(false); }
  });
  window.addEventListener('online', () => { if (canSync()) syncNow(true); });
  document.getElementById('uploadBtn').addEventListener('click', () => {
    saveSyncMeta({ ...syncMeta(), skipped: [] });
    syncNow(true);
  });
  if (syncMeta().uid) loadAccount();
}

/* ---------- Consent ---------- */
const CONSENT_VERSION = '2026-12-29'; // bump when privacy.html changes materially
const CONSENT_KEY = 'intangel_consent_pending';

// Nothing is uploaded until the account has a consent record.
async function ensureConsent() {
  const meta = syncMeta();
  if (meta.uid === account.user.uid && meta.consent === CONSENT_VERSION) return true;
  const ref = account.fs.doc(account.db, 'users', account.user.uid);
  const snap = await account.fs.getDoc(ref);
  if (!(snap.exists() && snap.data().consent === CONSENT_VERSION)) {
    const ticked = localStorage.getItem(CONSENT_KEY) === CONSENT_VERSION;
    if (!ticked && !await askConsent()) return false;
    await account.fs.setDoc(ref, { consent: CONSENT_VERSION, at: Date.now() });
  }
  localStorage.removeItem(CONSENT_KEY);
  saveSyncMeta({ ...bindAccount(syncMeta()), consent: CONSENT_VERSION });
  return true;
}

function askConsent() {
  return new Promise((resolve) => {
    const d = openDialog(`<h3 class="sheet-title">${t('consentTitle')}</h3><p>${t('consentText')} <a href="privacy.html" target="_blank" rel="noopener">${t('privacyLink')}</a></p>
      <button class="btn-primary" data-yes>${t('consentYes')}</button>`, 'uploadLater');
    let yes = false;
    d.querySelector('[data-yes]').addEventListener('click', () => { yes = true; d.close(); });
    d.addEventListener('close', () => resolve(yes));
  });
}

/* ---------- Delete account ---------- */
function confirmDeleteAccount() {
  const user = account.auth.currentUser;
  const usesPassword = user.providerData.some((p) => p.providerId === 'password');
  const d = openDialog(`<h3 class="sheet-title">${t('deleteAccount')}</h3><p>${t('deleteWarn')}</p>
    ${usesPassword ? `<label class="field-label" for="delPw">${t('loginPassword')}</label><input class="field-input" type="password" id="delPw" autocomplete="current-password" />` : ''}
    <label class="field-label" for="delWord">${t('purgeType')} ${t('purgeWord')}</label><input class="field-input" id="delWord" autocomplete="off" />
    <p class="import-error" role="alert"></p><button class="btn-danger-outline" data-yes disabled>${t('deleteAccount')}</button>`, 'cancel');
  const go = d.querySelector('[data-yes]');
  const plain = (v) => v.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  d.querySelector('#delWord').addEventListener('input', (e) => { go.disabled = plain(e.target.value) !== t('purgeWord'); });
  go.addEventListener('click', async () => {
    go.disabled = true;
    const { sdk } = account;
    try {
      // A fresh sign-in first, so the deletion cannot stop halfway.
      if (usesPassword) await sdk.reauthenticateWithCredential(user, sdk.EmailAuthProvider.credential(user.email, d.querySelector('#delPw').value));
      else await sdk.reauthenticateWithPopup(user, new sdk.GoogleAuthProvider());
      await deleteAccountData(user);
      d.close();
      openDialog(`<p>${t('deleteDone')}</p>`);
    } catch (e) {
      console.error('Delete account failed:', e);
      d.querySelector('.import-error').textContent = t(AUTH_ERRORS[e.code] || 'authFail');
      go.disabled = false;
    }
  });
}

async function deleteAccountData(user) {
  account.deleting = true; // stops sync from uploading again
  try {
    clearTimeout(sync.timer);
    if (sync.running) await sync.running;
    await user.getIdToken(true);
    if (user.emailVerified) {
      const snap = await account.fs.getDocs(account.fs.collection(account.db, 'users', user.uid, 'profiles'));
      const ids = [];
      snap.forEach((doc) => ids.push(doc.id));
      for (const id of ids) await account.fs.deleteDoc(cloudRef(id));
    }
    await account.fs.deleteDoc(account.fs.doc(account.db, 'users', user.uid));
    await account.sdk.deleteUser(user);
    localStorage.removeItem(SYNC_KEY);
    sync.status = 'off';
  } finally {
    account.deleting = false;
  }
}
