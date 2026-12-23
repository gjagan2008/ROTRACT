/* ==========================================================================
   PROJECT DETAILS PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, getQueryParam } = window.RKCE_API;
  const { renderVisualMedia, renderLoading } = window.RKCE_UI;

  const container = document.getElementById('projectDetailsContainer');
  const identifier = getQueryParam('slug') || getQueryParam('id');

  if (!identifier) {
    container.innerHTML = `<div class="alert alert-info">No project specified. <a href="projects.html">Browse all projects</a>.</div>`;
    return;
  }

  container.innerHTML = renderLoading('Loading project details...');

  let proj;
  try {
    const res = await request(`/projects/${encodeURIComponent(identifier)}`);
    proj = res.data;
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">Could not load project details: ${escapeHtml(err.message)}.</div>`;
    return;
  }

  document.title = `${proj.title} | Rotaract Club of KCE`;

  const renderListItems = (items) =>
    items && items.length
      ? `<ul class="detail-list">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`
      : `<p style="color:var(--text-muted);">Details to be updated by club administrators.</p>`;

  container.innerHTML = `
    <div class="detail-layout">
      <div class="detail-panel">
        <div class="card-meta" style="margin-bottom:14px;">
          <span class="badge badge-burgundy">${escapeHtml(proj.status)}</span>
          <span class="badge badge-champagne">${escapeHtml(proj.category)}</span>
          ${proj.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
        </div>
        <h1 style="font-size:clamp(1.85rem,3vw,2.6rem);margin-bottom:14px;">${escapeHtml(proj.title)}</h1>
        <div class="detail-image-frame">
          ${renderVisualMedia(proj.imageUrl, proj.title, proj.title)}
        </div>
        <h3>Overview</h3>
        <p style="white-space:pre-line;color:var(--text-secondary);margin-bottom:24px;">${escapeHtml(proj.description)}</p>
        <h3>Objectives</h3>
        ${renderListItems(proj.objectives)}
        <h3>Key Activities</h3>
        ${renderListItems(proj.activities)}
        <div style="margin-top:24px;">
          <a href="projects.html" class="btn btn-secondary btn-sm">&larr; Back to Projects</a>
        </div>
      </div>

      <aside class="detail-panel">
        <span class="eyebrow">Project Snapshot</span>
        <h2 style="font-size:1.65rem;margin-bottom:16px;">Initiative Summary</h2>
        <div style="display:grid;gap:14px;">
          <div style="padding:14px;background:var(--surface-paper);border:1px solid var(--border-champagne);border-radius:var(--radius-sm);">
            <strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Category</strong>
            <span>${escapeHtml(proj.category)}</span>
          </div>
          <div style="padding:14px;background:var(--surface-paper);border:1px solid var(--border-champagne);border-radius:var(--radius-sm);">
            <strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Timeline</strong>
            <span>${escapeHtml(proj.timeline || '2026–2027 Term')}</span>
          </div>
          <div style="padding:14px;background:var(--surface-paper);border:1px solid var(--border-champagne);border-radius:var(--radius-sm);">
            <strong style="color:var(--color-burgundy);display:block;font-size:0.78rem;text-transform:uppercase;">Impact &amp; Outcomes</strong>
            <span>${escapeHtml(proj.impactSummary || 'To be updated upon completion.')}</span>
          </div>
        </div>
        <div style="margin-top:22px;">
          <a href="join.html" class="btn btn-primary" style="width:100%;">Volunteer With Rotaract KCE</a>
        </div>
      </aside>
    </div>
  `;
});
