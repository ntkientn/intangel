// Password-protected backup files. The password never leaves the browser and cannot be recovered.
const BACKUP = { format: 'intangel-backup', v: 1, iterations: 600000, minPassword: 8 };

const toB64 = (bytes) => { let s = ''; new Uint8Array(bytes).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); };
const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function backupKey(password, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: BACKUP.iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function sealBackup(profiles, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await backupKey(password, salt), new TextEncoder().encode(JSON.stringify({ profiles })));
  return JSON.stringify({ format: BACKUP.format, v: BACKUP.v, salt: toB64(salt), iv: toB64(iv), data: toB64(data) });
}

// Throws on a wrong password or a modified file.
async function openBackup(file, password) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(file.iv) }, await backupKey(password, fromB64(file.salt)), fromB64(file.data));
  return JSON.parse(new TextDecoder().decode(plain)).profiles;
}

// Imported content is untrusted: ids and types end up in HTML attributes.
function checkProfiles(profiles) {
  const safeId = (id) => typeof id === 'string' && /^[\w-]+$/.test(id);
  const text = (o) => o === undefined || (o && typeof o === 'object' && Object.values(o).every((v) => typeof v === 'string'));
  const assert = (ok) => { if (!ok) throw new Error('invalid backup'); };
  assert(Array.isArray(profiles) && profiles.length);
  profiles.forEach((p) => {
    assert(safeId(p.id) && typeof p.title === 'string' && Array.isArray(p.phases) && p.phases.some((ph) => ph.sections?.length));
    p.phases.forEach((ph) => {
      assert(safeId(ph.id) && text(ph.title) && text(ph.short) && Array.isArray(ph.sections));
      ph.sections.forEach((s) => {
        assert(safeId(s.id) && text(s.title) && Array.isArray(s.questions));
        s.questions.forEach((q) => {
          assert(safeId(q.id) && TYPES.includes(q.type) && ['question', 'quick', 'full'].every((f) => text(q[f])));
          assert(q.tags === undefined || (Array.isArray(q.tags) && q.tags.every((x) => typeof x === 'string')));
          q.important = Boolean(q.important);
        });
      });
    });
  });
  return profiles.map((p) => normalizeProfile(p, state.templates[0]));
}

// Same content = same titles, structure and items, whatever the key order.
function signature(p) {
  const sort = (v) => (Array.isArray(v) ? v.map(sort) : v && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v);
  return JSON.stringify(sort([p.title.replace(/( \(imported\))+$/, ''), p.role, p.company, p.phases]));
}

function planImport(incoming) {
  const known = new Set(state.profiles.map(signature));
  return incoming.map((p) => {
    if (known.has(signature(p))) return { profile: p, status: 'same' };
    known.add(signature(p));
    const clash = state.profiles.some((x) => x.id === p.id || x.title === p.title);
    if (!clash) return { profile: p, status: 'new' };
    const id = `prof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    return { profile: { ...p, id, title: `${p.title} (imported)` }, status: 'copy' };
  });
}

// intangel_profile_PRO12345_exported_20261228_1530 (ALL for a full export)
function backupFileName(profileId) {
  const code = profileId ? profileCode(profileId) : 'ALL';
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `intangel_profile_${code}_exported_${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}.intangel`;
}

function exportBackup(profileId) {
  const profiles = profileId ? state.profiles.filter((p) => p.id === profileId) : state.profiles;
  const field = (id, label) => `<label class="field-label" for="${id}">${t(label)}</label><input class="field-input" type="password" id="${id}" autocomplete="new-password" />`;
  const d = openDialog(`<h3 class="sheet-title">${t('exportData')}</h3><p>${profiles.length} ${t('profileCount')} · ${t('exportWarn')}</p>
    ${field('pw1', 'password')}${field('pw2', 'passwordAgain')}<button class="btn-primary" data-yes disabled>${t('download')}</button>`, 'cancel');
  const [a, b] = d.querySelectorAll('input');
  const go = d.querySelector('[data-yes]');
  d.addEventListener('input', () => { go.disabled = a.value.length < BACKUP.minPassword || a.value !== b.value; });
  go.addEventListener('click', async () => {
    go.disabled = true;
    flushSave();
    const blob = new Blob([await sealBackup(profiles, a.value)], { type: 'application/octet-stream' });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: backupFileName(profileId) });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    d.close();
  });
}

async function importBackup(input) {
  const chosen = input.files[0];
  input.value = '';
  if (!chosen) return;
  let file;
  try {
    file = JSON.parse(await chosen.text());
    if (file.format !== BACKUP.format || file.v !== BACKUP.v) throw new Error('format');
  } catch { openDialog(`<p>${t('badFile')}</p>`); return; }

  const d = openDialog(`<h3 class="sheet-title">${t('importData')}</h3><label class="field-label" for="pwi">${t('password')}</label>
    <input class="field-input" type="password" id="pwi" autocomplete="off" /><p class="import-error" role="alert"></p><button class="btn-primary" data-yes>${t('openFile')}</button>`, 'cancel');
  const go = d.querySelector('[data-yes]');
  go.addEventListener('click', async () => {
    go.disabled = true;
    try {
      const plan = planImport(checkProfiles(await openBackup(file, d.querySelector('input').value)));
      d.close();
      confirmImport(plan);
    } catch (err) {
      console.error(err);
      go.disabled = false;
      d.querySelector('.import-error').textContent = t('openFailed');
    }
  });
}

function confirmImport(plan) {
  const add = plan.filter((x) => x.status !== 'same');
  const d = openDialog(`<h3 class="sheet-title">${t('importData')}</h3><ul class="import-list">${plan.map((x) =>
    `<li><span>${esc(x.profile.title)}</span><b>${t('status_' + x.status)}</b></li>`).join('')}</ul>
    ${add.length ? `<button class="btn-primary" data-yes>${t('importNow')} (${add.length})</button>` : ''}`, add.length ? 'cancel' : 'close');
  d.querySelector('[data-yes]')?.addEventListener('click', () => {
    if (!roomFor(add.length)) return d.close();
    flushSave();
    const before = state.profiles;
    state.profiles = [...before, ...add.map((x) => x.profile)];
    d.close();
    if (!writeStoreNow()) { state.profiles = before; openDialog(`<p>${t('cannotSave')}</p>`); return; }
    document.getElementById('closeAccountBtn').click();
    switchTab('profiles');
  });
}

function bindBackupEvents() {
  document.getElementById('exportBtn').addEventListener('click', () => exportBackup());
  document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
  document.getElementById('importFile').addEventListener('change', (e) => importBackup(e.target));
}
