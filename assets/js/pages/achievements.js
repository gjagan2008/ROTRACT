/* ==========================================================================
   ACHIEVEMENTS PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml } = window.RKCE_API;
  const { renderVisualMedia, renderLoading, renderEmptyState } = window.RKCE_UI;

  const grid = document.getElementById('achievementsGrid');
  const filterBtns = document.querySelectorAll('[data-achievement-category]');

  let activeCategory = 'all';
  let achievements = [];

  const renderAchievements = () => {
    const filtered = achievements.filter(
      (a) => activeCategory === 'all' || a.category === activeCategory
    );

    if (!filtered.length) {
      grid.innerHTML = renderEmptyState(
        'No achievements in this category',
        'Administrators can add verified recognitions, citations, and milestones from the Admin Dashboard.'
      );
      return;
    }

    grid.innerHTML = filtered
      .map(
        (ach) => `
        <article class="card">
          ${
            ach.imageUrl
              ? `<div class="card-media">${renderVisualMedia(ach.imageUrl, ach.title, ach.title)}</div>`
              : ''
          }
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-burgundy">${escapeHtml(ach.year)}</span>
              <span class="badge badge-champagne">${escapeHtml(ach.category)}</span>
              ${ach.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(ach.title)}</h3>
            <p class="card-text">${escapeHtml(ach.description)}</p>
            ${
              ach.awardedBy
                ? `<div class="card-footer"><span style="font-size:0.84rem;color:var(--text-muted);"><strong>Authority:</strong> ${escapeHtml(ach.awardedBy)}</span></div>`
                : ''
            }
          </div>
        </article>`
      )
      .join('');
  };

  grid.innerHTML = renderLoading('Loading milestones and recognitions...');
  try {
    const res = await request('/achievements');
    achievements = res.data || [];
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1;">Unable to load achievements (${escapeHtml(err.message)}).</div>`;
    return;
  }

  renderAchievements();

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCategory = btn.dataset.achievementCategory;
      renderAchievements();
    });
  });
});
