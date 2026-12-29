import {createLearningEmailCode, mountLearningEmailCode} from './learning-email-code.js';

const get = id => document.getElementById(id);
const mailKey = 'zin-preview-mail';
const accountKey = 'zin-preview-account';
const answerKey = 'zin-preview-test-answers';
const sampleEmail = 'learner@example.com';
const transient = new Map();
const storage = {
  getItem(key) {
    if (transient.has(key)) return transient.get(key);
    try { return localStorage.getItem(key); } catch { return null; }
  },
  setItem(key, value) {
    transient.set(key, value);
    try { localStorage.setItem(key, value); } catch {}
  },
  removeItem(key) {
    transient.set(key, null);
    try { localStorage.removeItem(key); } catch {}
  },
};
let answers = Number(storage.getItem(answerKey) ?? 2);
const readMail = () => {
  try { return JSON.parse(storage.getItem(mailKey) ?? 'null'); } catch { return null; }
};

function showMail() {
  const message = readMail();
  if (!message || message.expires <= Date.now()) return;
  const digits = document.createElement('strong');
  digits.textContent = message.token;
  get('mail').replaceChildren('Your preview sign-in code is ', digits, '.');
}

const demoAuth = {
  async signInWithOtp({email}) {
    if (email.toLowerCase() !== sampleEmail) return {error: new Error('Use learner@example.com for this test.')};
    const token = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    storage.setItem(mailKey, JSON.stringify({email, token, expires: Date.now() + 10 * 60_000}));
    showMail();
    return {};
  },
  async verifyOtp({email, token}) {
    const message = readMail();
    if (!message || message.expires <= Date.now() || message.email !== email || message.token !== token) {
      return {error: new Error('That code is incorrect or expired. Check the test inbox or request a new code.')};
    }
    storage.removeItem(mailKey);
    storage.setItem(accountKey, email);
    get('mail').textContent = 'The code has been used.';
    return {data: {session: {user: {email}}}};
  },
};

function showAccount(email) {
  get('sign-in').hidden = true;
  get('account').hidden = false;
  get('signed-in').textContent = `Signed in to the preview as ${email}.`;
}
function showAnswers() {
  get('answers').textContent = `${answers} saved on this preview device.`;
}
get('add-answer').onclick = () => {
  answers++;
  storage.setItem(answerKey, String(answers));
  showAnswers();
};
get('sync-now').onclick = () => {
  get('sync-result').textContent = `Preview sync complete. All ${answers} test answers are still here.`;
};
showAnswers();
showMail();
const account = storage.getItem(accountKey);
if (account) showAccount(account);
else {
  mountLearningEmailCode(get('sign-in'), createLearningEmailCode(demoAuth), {
    storage, focusCode: false, codeNotice: 'Use the six digits in Test inbox above.',
    onSignedIn: session => showAccount(session.user.email),
  });
  const email = get('sync-email');
  email.value = sampleEmail;
  email.readOnly = true;
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
