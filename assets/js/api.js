/* ==========================================================================
   API CLIENT, AUTH TOKEN STORAGE & SAFE FORMATTING HELPERS
   ========================================================================== */

(function attachApi(global) {
  const getBaseUrl = () => global.RKCE_CONFIG.API_BASE_URL;

  const getStoredToken = () => {
    try {
      return sessionStorage.getItem('rkce_admin_token') || '';
    } catch {
      return '';
    }
  };

  const setStoredToken = (token) => {
    try {
      if (token) {
        sessionStorage.setItem('rkce_admin_token', token);
      } else {
        sessionStorage.removeItem('rkce_admin_token');
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  async function apiRequest(endpoint, options = {}) {
    const url = `${getBaseUrl()}${endpoint}`;
    const headers = new Headers(options.headers || {});
    const isFormData = options.body instanceof FormData;

    if (!isFormData && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const token = getStoredToken();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : { message: await response.text() };

    if (!response.ok) {
      const error = new Error(
        payload?.message || `Request failed (${response.status})`
      );
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(dateString) {
    if (!dateString) return 'Date to be announced';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return escapeHtml(dateString);
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key) || '';
  }

  global.RKCE_API = {
    request: apiRequest,
    getStoredToken,
    setStoredToken,
    escapeHtml,
    formatDate,
    getQueryParam,
  };
})(window);
