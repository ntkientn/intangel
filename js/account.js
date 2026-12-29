// Accounts: sign-in. Profile sync is in sync.js.
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
// Public client identifiers; access is protected by Firebase Security Rules.
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBoBv8IgALFrzgJW7mcW5aPd3BTLa7A_0s',
  authDomain: 'intangel-1d4bf.firebaseapp.com',
  projectId: 'intangel-1d4bf',
  storageBucket: 'intangel-1d4bf.firebasestorage.app',
  messagingSenderId: '251368228279',
  appId: '1:251368228279:web:7d8773d4e5b8427c289432'
};
const account = { loading: null, app: null, db: null, fs: null, auth: null, sdk: null, user: null, busy: false, message: null };

// The SDK is downloaded only when the Account panel is opened, or for someone already signed in.
function loadAccount() {
  if (!account.loading) {
    account.loading = Promise.all(['app', 'auth', 'firestore-lite'].map((name) => import(`${FIREBASE_SDK}firebase-${name}.js`)))
      .then(([app, sdk, fs]) => new Promise((resolve) => {
        account.sdk = sdk;
        account.fs = fs;
        account.app = app.initializeApp(FIREBASE_CONFIG);
        account.db = fs.getFirestore(account.app);
        account.auth = sdk.getAuth(account.app);
        sdk.onAuthStateChanged(account.auth, (user) => {
          account.user = user;
          paintAccount();
          resolve();
          if (user && user.emailVerified) syncNow(true);
        });
      }))
      .catch(() => {
        account.loading = null;
        account.message = { key: 'authLoadFail', error: true };
        paintAccount();
      });
  }
  return account.loading;
}

function paintAccount() {
  const user = account.user;
  const ready = !!account.auth;
  document.getElementById('accountForm').hidden = !!user;
  document.getElementById('accountSigned').hidden = !user;
  document.querySelectorAll('#accountBox button').forEach((b) => { b.disabled = !ready || account.busy; });
  document.getElementById('accountRetryBtn').hidden = ready || !account.message;
  document.getElementById('accountRetryBtn').disabled = false;
  if (user) {
    document.getElementById('accountEmail').textContent = user.email || '';
    document.getElementById('accountUnverified').hidden = user.emailVerified;
    document.getElementById('verifyActions').hidden = user.emailVerified;
    document.getElementById('syncBox').hidden = !user.emailVerified;
    paintSyncStatus();
  }
  const msg = document.getElementById('accountMsg');
  msg.textContent = account.message ? t(account.message.key) : '';
  msg.classList.toggle('error', !!(account.message && account.message.error));
}

const AUTH_ERRORS = {
  'auth/invalid-credential': 'authBadLogin',
  'auth/user-not-found': 'authBadLogin',
  'auth/wrong-password': 'authBadLogin',
  'auth/invalid-email': 'authBadEmail',
  'auth/email-already-in-use': 'authEmailUsed',
  'auth/weak-password': 'authWeak',
  'auth/password-does-not-meet-requirements': 'authWeak',
  'auth/popup-blocked': 'authPopupBlocked',
  'auth/unauthorized-domain': 'authDomain',
  'auth/too-many-requests': 'authTooMany',
  'auth/network-request-failed': 'authNetwork'
};
const AUTH_SILENT = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

async function runAuth(action, doneKey) {
  if (!account.auth || account.busy) return;
  account.busy = true;
  account.message = null;
  account.auth.languageCode = state.lang;
  // Start the action before repainting so a popup still counts as a direct click.
  const pending = action(account.sdk, account.auth);
  paintAccount();
  try {
    await pending;
    if (doneKey) account.message = { key: doneKey };
    document.getElementById('accountPassword').value = '';
  } catch (e) {
    if (!AUTH_SILENT.includes(e.code)) account.message = { key: AUTH_ERRORS[e.code] || 'authFail', error: true };
  }
  account.busy = false;
  paintAccount();
}

function showAccountMessage(key) {
  account.message = { key, error: true };
  paintAccount();
}

function initAccount() {
  const email = () => document.getElementById('accountEmailInput').value.trim();
  const password = () => document.getElementById('accountPassword').value;
  document.getElementById('accountBox').hidden = false;
  document.getElementById('accountBtn').addEventListener('click', () => {
    account.message = null;
    paintAccount();
    loadAccount();
  });
  document.getElementById('accountRetryBtn').addEventListener('click', () => {
    account.message = null;
    paintAccount();
    loadAccount();
  });
  const consented = () => {
    if (!document.getElementById('consentBox').checked) { showAccountMessage('authNeedConsent'); return false; }
    localStorage.setItem(CONSENT_KEY, CONSENT_VERSION);
    return true;
  };
  document.getElementById('deleteAccountBtn').addEventListener('click', () => { if (account.auth?.currentUser) confirmDeleteAccount(); });
  document.getElementById('googleBtn').addEventListener('click', () => {
    if (!consented()) return;
    runAuth((sdk, auth) => sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()));
  });
  document.getElementById('accountForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!email() || !password()) return showAccountMessage('authNeedBoth');
    localStorage.removeItem(CONSENT_KEY);
    runAuth((sdk, auth) => sdk.signInWithEmailAndPassword(auth, email(), password()));
  });
  document.getElementById('signUpBtn').addEventListener('click', () => {
    if (!email() || !password()) return showAccountMessage('authNeedBoth');
    if (password().length < 8) return showAccountMessage('authWeak');
    if (!consented()) return;
    runAuth(async (sdk, auth) => {
      const { user } = await sdk.createUserWithEmailAndPassword(auth, email(), password());
      await sdk.sendEmailVerification(user);
    }, 'authVerifySent');
  });
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!email()) return showAccountMessage('authNeedEmail');
    runAuth((sdk, auth) => sdk.sendPasswordResetEmail(auth, email()), 'authResetSent');
  });
  document.getElementById('signOutBtn').addEventListener('click', async () => {
    if (!account.auth || account.busy) return;
    account.busy = true;
    paintAccount();
    const go = await prepareSignOut();
    account.busy = false;
    if (!go) return paintAccount();
    localStorage.removeItem(CONSENT_KEY);
    document.getElementById('consentBox').checked = false;
    const linked = syncMeta().uid === account.user?.uid;
    await runAuth((sdk, auth) => sdk.signOut(auth));
    if (!account.auth.currentUser && linked) clearAccountData();
  });
  document.getElementById('resendBtn').addEventListener('click', () => {
    runAuth((sdk, auth) => sdk.sendEmailVerification(auth.currentUser), 'authVerifyResent');
  });
  document.getElementById('verifiedBtn').addEventListener('click', async () => {
    await runAuth(async (sdk, auth) => { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); });
    account.user = account.auth.currentUser;
    if (account.user?.emailVerified) { paintAccount(); syncNow(true); } else showAccountMessage('authStillUnverified');
  });
  document.querySelector('[data-i18n="localMode"]').dataset.i18n = 'accountMode';
  applyStaticI18n();
  initSync();
}
