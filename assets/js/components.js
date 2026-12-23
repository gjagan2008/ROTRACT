/* ==========================================================================
   REUSABLE UI COMPONENTS (NAVBAR, FOOTER, PLACEHOLDERS, STATES, MODALS)
   ========================================================================== */

(function attachComponents(global) {
  const { escapeHtml } = global.RKCE_API;
  const { OFFICIAL_CLUB } = global.RKCE_CONFIG;

  const getCurrentPageKey = () => {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    return path.replace('.html', '') || 'index';
  };

  function renderWordmark(light = false) {
    return `
      <a href="index.html" class="wordmark ${light ? 'wordmark--light' : ''}" aria-label="Rotaract Club of KCE Home">
        <span class="wordmark-main">${escapeHtml(OFFICIAL_CLUB.shortWordmark)}</span>
        <span class="wordmark-sub">Karpagam College of Engineering</span>
      </a>
    `;
  }

  function renderHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;
    const active = getCurrentPageKey();
    const isActive = (keys) => (keys.includes(active) ? 'is-active' : '');

    mount.innerHTML = `
      <div class="container">
        <nav class="nav-bar" aria-label="Primary navigation">
          ${renderWordmark(false)}
          <ul class="nav-links">
            <li><a href="index.html" class="nav-link ${isActive(['index', ''])}">Home</a></li>
            <li><a href="about.html" class="nav-link ${isActive(['about'])}">About Us</a></li>
            <li><a href="team.html" class="nav-link ${isActive(['team'])}">Our Team</a></li>
            <li><a href="events.html" class="nav-link ${isActive(['events', 'event-details'])}">Events</a></li>
            <li><a href="projects.html" class="nav-link ${isActive(['projects', 'project-details'])}">Projects</a></li>
            <li class="nav-dropdown">
              <a href="gallery.html" class="nav-link ${isActive(['gallery', 'achievements', 'news', 'faq'])}">More ▾</a>
              <div class="nav-dropdown-menu">
                <a href="gallery.html" class="${isActive(['gallery'])}">Gallery</a>
                <a href="achievements.html" class="${isActive(['achievements'])}">Achievements</a>
                <a href="news.html" class="${isActive(['news'])}">News &amp; Updates</a>
                <a href="faq.html" class="${isActive(['faq'])}">FAQ</a>
              </div>
            </li>
            <li><a href="contact.html" class="nav-link ${isActive(['contact'])}">Contact Us</a></li>
          </ul>
          <div class="nav-actions">
            <a href="join.html" class="btn btn-primary btn-sm">Join Rotaract</a>
            <a href="admin/login.html" class="btn btn-secondary btn-sm">Admin</a>
          </div>
          <button type="button" class="mobile-menu-toggle" id="mobileMenuBtn" aria-expanded="false" aria-controls="mobileDrawer">
            Menu ☰
          </button>
        </nav>
      </div>
      <div class="mobile-drawer" id="mobileDrawer">
        <ul class="mobile-drawer-list">
          <li><a href="index.html" class="${isActive(['index', ''])}">Home</a></li>
          <li><a href="about.html" class="${isActive(['about'])}">About Us</a></li>
          <li><a href="team.html" class="${isActive(['team'])}">Our Team</a></li>
          <li><a href="events.html" class="${isActive(['events', 'event-details'])}">Events</a></li>
          <li><a href="projects.html" class="${isActive(['projects', 'project-details'])}">Projects</a></li>
          <li><a href="gallery.html" class="${isActive(['gallery'])}">Gallery</a></li>
          <li><a href="achievements.html" class="${isActive(['achievements'])}">Achievements</a></li>
          <li><a href="news.html" class="${isActive(['news'])}">News &amp; Updates</a></li>
          <li><a href="faq.html" class="${isActive(['faq'])}">FAQ</a></li>
          <li><a href="contact.html" class="${isActive(['contact'])}">Contact Us</a></li>
        </ul>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a href="join.html" class="btn btn-primary btn-sm">Join Rotaract</a>
          <a href="admin/login.html" class="btn btn-secondary btn-sm">Admin Portal</a>
        </div>
      </div>
    `;
  }

  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;

    mount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            ${renderWordmark(true)}
            <p class="footer-text" style="margin-top:16px;">
              ${escapeHtml(OFFICIAL_CLUB.name)}, ${escapeHtml(OFFICIAL_CLUB.location)}.<br />
              Partnered with <strong>${escapeHtml(OFFICIAL_CLUB.partnerClub)}</strong>.
            </p>
            <p class="footer-text" style="margin-bottom:0;">
              <strong>2026–2027 Theme:</strong> ${escapeHtml(OFFICIAL_CLUB.theme2026)}<br />
              <strong>Meetings:</strong> ${escapeHtml(OFFICIAL_CLUB.meetings)}
            </p>
          </div>
          <div>
            <h3 class="footer-heading">Explore Club</h3>
            <ul class="footer-links">
              <li><a href="about.html">About Us</a></li>
              <li><a href="team.html">Our Team</a></li>
              <li><a href="events.html">Events</a></li>
              <li><a href="projects.html">Projects</a></li>
              <li><a href="gallery.html">Gallery</a></li>
            </ul>
          </div>
          <div>
            <h3 class="footer-heading">Updates &amp; Help</h3>
            <ul class="footer-links">
              <li><a href="achievements.html">Achievements</a></li>
              <li><a href="news.html">News &amp; Updates</a></li>
              <li><a href="join.html">Join Rotaract</a></li>
              <li><a href="faq.html">FAQ</a></li>
              <li><a href="contact.html">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h3 class="footer-heading">Connect</h3>
            <ul class="footer-links">
              <li><a href="mailto:${escapeHtml(OFFICIAL_CLUB.email)}">${escapeHtml(OFFICIAL_CLUB.email)}</a></li>
              <li><a href="${escapeHtml(OFFICIAL_CLUB.instagram)}" target="_blank" rel="noopener noreferrer">Instagram (@rotaractkarpagam)</a></li>
              <li><a href="${escapeHtml(OFFICIAL_CLUB.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn Official Page</a></li>
              <li><a href="admin/login.html">Admin Dashboard Login</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; 2026 ${escapeHtml(OFFICIAL_CLUB.name)}. All rights reserved.</span>
          <span>5th Installation Ceremony: ${escapeHtml(OFFICIAL_CLUB.installationDate)} • "${escapeHtml(OFFICIAL_CLUB.installationTheme)}"</span>
        </div>
      </div>
    `;
  }

  function renderVisualMedia(imageUrl, altText, placeholderLabel) {
    if (imageUrl) {
      return `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(altText)}" class="rc-photo-fade" loading="lazy" />`;
    }
    return `
      <div class="placeholder-visual" role="img" aria-label="${escapeHtml(placeholderLabel || altText)}">
        <span class="placeholder-visual-tag">Editable Image Placeholder</span>
        <span class="placeholder-visual-label">${escapeHtml(placeholderLabel || altText)}</span>
      </div>
    `;
  }

  function renderLoading(message = 'Loading club records...') {
    return `
      <div class="loading-state" role="status" aria-live="polite">
        <div class="spinner" aria-hidden="true"></div>
        <p style="margin:0;color:var(--text-secondary);">${escapeHtml(message)}</p>
      </div>
    `;
  }

  function renderEmptyState(title, message, ctaHtml = '') {
    return `
      <div class="empty-state">
        <h3 style="margin-bottom:8px;">${escapeHtml(title)}</h3>
        <p style="color:var(--text-secondary);max-width:520px;margin:0 auto 18px;">${escapeHtml(message)}</p>
        ${ctaHtml}
      </div>
    `;
  }

  function showToast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4200);
  }

  global.RKCE_UI = {
    renderHeader,
    renderFooter,
    renderVisualMedia,
    renderLoading,
    renderEmptyState,
    showToast,
  };
})(window);
