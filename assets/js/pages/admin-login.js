/* ==========================================================================
   ADMIN LOGIN CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, setStoredToken, escapeHtml } = window.RKCE_API;

  const form = document.getElementById('adminLoginForm');
  const statusBox = document.getElementById('loginStatus');
  const loginBtn = document.getElementById('loginBtn');

  // If already logged in with valid session, redirect to dashboard
  try {
    const me = await request('/auth/me');
    if (me?.data?.admin) {
      window.location.href = 'dashboard.html';
      return;
    }
  } catch {
    // Not logged in; stay on login screen
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusBox.innerHTML = '';

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
      statusBox.innerHTML = `<div class="alert alert-error">Please enter both email and password.</div>`;
      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing In...';

    try {
      const res = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (res?.data?.token) {
        setStoredToken(res.data.token);
      }
      window.location.href = 'dashboard.html';
    } catch (err) {
      statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      loginBtn.disabled = false;
      loginBtn.textContent = 'Sign In to Dashboard';
    }
  });
});
