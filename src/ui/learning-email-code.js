export function createLearningEmailCode(auth) {
  return {
    async request(email) {
      const {error} = await auth.signInWithOtp({
        email: email.trim(),
        options: {shouldCreateUser: false},
      });
      if (error) throw error;
    },
    async verify(email, token) {
      if (!/^\d{6}$/.test(token)) throw new Error('Enter the six digits from your email.');
      const {data, error} = await auth.verifyOtp({email: email.trim(), token, type: 'email'});
      if (error) throw error;
      if (!data?.session) throw new Error('Sign-in did not complete. Please try again.');
      return data.session;
    },
  };
}

export function mountLearningEmailCode(container, client, {
  onSignedIn = () => {}, storage, focusCode = true, codeNotice = 'Check your email, then return to this app to enter the code.',
} = {}) {
  container.innerHTML = `<form id="learning-code-request">
    <label for="sync-email">Email address</label>
    <input id="sync-email" class="input" type="email" autocomplete="email" required>
    <div class="spaced"><button class="primary" type="submit">Email me a code</button></div>
  </form>
  <form id="learning-code-entry" hidden>
    <p id="learning-code-address"></p>
    <label for="learning-email-code">Six-digit code</label>
    <input id="learning-email-code" class="input" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required>
    <div class="spaced"><button class="primary" type="submit">Sign in</button>
      <button id="learning-code-resend" type="button" class="secondary">Send a new code</button>
      <button id="learning-code-change" type="button" class="secondary">Change email</button></div>
  </form>
  <p id="sync-message" role="status" aria-live="polite"></p>`;

  const get = id => container.querySelector('#' + id);
  const requestForm = get('learning-code-request');
  const entryForm = get('learning-code-entry');
  const emailInput = get('sync-email');
  const codeInput = get('learning-email-code');
  const notice = get('sync-message');
  let address = '';
  let busy = false;
  const pendingKey = 'zin-learning-email-code-pending';

  function clearPending() {
    try { storage?.removeItem(pendingKey); } catch {}
  }

  function showEntry(email) {
    address = email;
    get('learning-code-address').textContent = `Enter the code sent to ${address}.`;
    requestForm.hidden = true;
    entryForm.hidden = false;
  }

  try {
    const pending = JSON.parse(storage?.getItem(pendingKey) ?? 'null');
    if (typeof pending?.email === 'string' && pending.expires > Date.now()) {
      emailInput.value = pending.email;
      showEntry(pending.email);
    } else clearPending();
  } catch {}

  async function action(work) {
    if (busy) return;
    busy = true;
    const buttons = [...container.querySelectorAll('button')];
    buttons.forEach(button => { button.disabled = true; });
    try {
      await work();
    } catch (error) {
      notice.textContent = error.message || 'Could not sign in. Try again when connected.';
    } finally {
      buttons.forEach(button => { button.disabled = false; });
      busy = false;
    }
  }

  async function requestCode(email) {
    notice.textContent = 'Requesting a sign-in code…';
    await client.request(email);
    showEntry(email);
    try {
      storage?.setItem(pendingKey, JSON.stringify({email, expires: Date.now() + 60 * 60 * 1000}));
    } catch {}
    codeInput.value = '';
    notice.textContent = codeNotice;
    if (focusCode) codeInput.focus();
  }

  requestForm.onsubmit = event => {
    event.preventDefault();
    return action(() => requestCode(emailInput.value.trim()));
  };
  get('learning-code-resend').onclick = () => action(() => requestCode(address));
  get('learning-code-change').onclick = () => {
    address = '';
    clearPending();
    entryForm.hidden = true;
    requestForm.hidden = false;
    notice.textContent = '';
    emailInput.focus();
  };
  entryForm.onsubmit = event => {
    event.preventDefault();
    return action(async () => {
      notice.textContent = 'Checking the code…';
      const session = await client.verify(address, codeInput.value.trim());
      clearPending();
      notice.textContent = 'Signed in.';
      await onSignedIn(session);
    });
  };
}
