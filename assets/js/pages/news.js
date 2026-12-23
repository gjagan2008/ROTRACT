/* ==========================================================================
   NEWS & UPDATES PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, formatDate } = window.RKCE_API;
  const { renderLoading, renderEmptyState } = window.RKCE_UI;

  const listEl = document.getElementById('announcementsList');
  const searchInput = document.getElementById('newsSearch');
  const filterBtns = document.querySelectorAll('[data-news-category]');

  let activeCategory = 'all';
  let announcements = [];

  const renderNews = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const filtered = announcements.filter((item) => {
      const matchCat =
        activeCategory === 'all' || item.category === activeCategory;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (!filtered.length) {
      listEl.innerHTML = renderEmptyState(
        'No updates match your search',
        'Official club notices and updates published by the executive board appear here.'
      );
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (item) => `
        <article class="card" style="padding:26px;">
          <div class="card-meta">
            ${item.isPinned ? '<span class="badge badge-burgundy">Pinned Notice</span>' : ''}
            <span class="badge badge-champagne">${escapeHtml(item.category)}</span>
            ${item.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            <span style="font-size:0.84rem;color:var(--text-muted);margin-left:auto;">${escapeHtml(formatDate(item.publishedAt))}</span>
          </div>
          <h2 style="font-size:1.65rem;margin-bottom:10px;">${escapeHtml(item.title)}</h2>
          <p style="font-weight:600;color:var(--color-maroon);margin-bottom:10px;">${escapeHtml(item.summary)}</p>
          <p style="white-space:pre-line;color:var(--text-secondary);margin-bottom:0;">${escapeHtml(item.content)}</p>
        </article>`
      )
      .join('');
  };

  listEl.innerHTML = renderLoading('Loading announcements...');
  try {
    const res = await request('/announcements');
    announcements = res.data || [];
  } catch (err) {
    listEl.innerHTML = `<div class="alert alert-error">Unable to load announcements (${escapeHtml(err.message)}).</div>`;
    return;
  }

  renderNews();

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCategory = btn.dataset.newsCategory;
      renderNews();
    });
  });

  searchInput?.addEventListener('input', renderNews);
});
