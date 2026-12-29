import {createLearningEmailCode, mountLearningEmailCode} from './learning-email-code.js';

const get = id => document.getElementById(id);
const mailKey = 'zin-preview-mail';
const accountKey = 'zin-preview-account';
const answerKey = 'zin-preview-test-answers';
const sampleEmail = 'learner@example.com';
let answers = Number(localStorage.getItem(answerKey) ?? 2);
const readMail = () => JSON.parse(localStorage.getItem(mailKey) ?? 'null');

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
    localStorage.setItem(mailKey, JSON.stringify({email, token, expires: Date.now() + 10 * 60_000}));
    showMail();
    return {};
  },
  async verifyOtp({email, token}) {
    const message = readMail();
    if (!message || message.expires <= Date.now() || message.email !== email || message.token !== token) {
      return {error: new Error('That code is incorrect or expired. Check the test inbox or request a new code.')};
    }
    localStorage.removeItem(mailKey);
    localStorage.setItem(accountKey, email);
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
  localStorage.setItem(answerKey, String(answers));
  showAnswers();
};
get('sync-now').onclick = () => {
  get('sync-result').textContent = `Preview sync complete. All ${answers} test answers are still here.`;
};
showAnswers();
showMail();
const account = localStorage.getItem(accountKey);
if (account) showAccount(account);
else {
  mountLearningEmailCode(get('sign-in'), createLearningEmailCode(demoAuth), {
    storage: localStorage, onSignedIn: session => showAccount(session.user.email),
  });
  const email = get('sync-email');
  if (!email.value) email.value = sampleEmail;
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
