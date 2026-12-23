/* ==========================================================================
   PROJECTS LISTING PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml } = window.RKCE_API;
  const { renderVisualMedia, renderLoading, renderEmptyState } = window.RKCE_UI;

  const grid = document.getElementById('projectsGrid');
  const searchInput = document.getElementById('projectSearch');
  const categorySelect = document.getElementById('projectCategoryFilter');
  const statusPills = document.querySelectorAll('[data-project-status]');

  let activeStatus = 'all';
  let activeCategory = 'all';
  let allProjects = [];

  const renderProjects = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const filtered = allProjects.filter((p) => {
      const matchStatus = activeStatus === 'all' || p.status === activeStatus;
      const matchCategory =
        activeCategory === 'all' || p.category === activeCategory;
      const matchSearch =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query);
      return matchStatus && matchCategory && matchSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = renderEmptyState(
        'No matching projects found',
        'Try another category or wait as administrators publish upcoming community service initiatives.'
      );
      return;
    }

    grid.innerHTML = filtered
      .map(
        (proj) => `
        <article class="card">
          <div class="card-media">
            ${renderVisualMedia(proj.imageUrl, proj.title, proj.title)}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-burgundy">${escapeHtml(proj.status)}</span>
              <span class="badge badge-champagne">${escapeHtml(proj.category)}</span>
              ${proj.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(proj.title)}</h3>
            <p class="card-text">${escapeHtml(proj.shortDescription)}</p>
            <div class="card-footer">
              <span style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(proj.timeline || '2026–2027 Term')}</span>
              <a href="project-details.html?slug=${encodeURIComponent(proj.slug || proj._id)}" class="btn btn-primary btn-sm">Project Details</a>
            </div>
          </div>
        </article>`
      )
      .join('');
  };

  grid.innerHTML = renderLoading('Loading community service projects...');
  try {
    const res = await request('/projects');
    allProjects = res.data || [];
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1;">Unable to load projects (${escapeHtml(err.message)}).</div>`;
    return;
  }

  renderProjects();

  statusPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusPills.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeStatus = btn.dataset.projectStatus;
      renderProjects();
    });
  });

  categorySelect?.addEventListener('change', () => {
    activeCategory = categorySelect.value;
    renderProjects();
  });

  searchInput?.addEventListener('input', renderProjects);
});
