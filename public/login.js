const loginForm = document.querySelector('#login-form');
const loginMessage = document.querySelector('#login-message');
const passwordInput = document.querySelector('#password');
const showPassword = document.querySelector('#show-password');

showPassword.addEventListener('click', () => {
  const showing = passwordInput.type === 'password';
  passwordInput.type = showing ? 'text' : 'password';
  showPassword.textContent = showing ? 'Hide' : 'Show';
  showPassword.setAttribute('aria-pressed', String(showing));
});

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  const button = loginForm.querySelector('.submit');
  button.disabled = true;
  loginMessage.hidden = true;
  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(loginForm)))
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Unable to sign in.');
    window.location.assign('/');
  } catch (error) {
    loginMessage.textContent = error.message;
    loginMessage.hidden = false;
    passwordInput.focus();
  } finally {
    button.disabled = false;
  }
});
