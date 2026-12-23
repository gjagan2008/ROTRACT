/* ==========================================================================
   OUR TEAM PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml } = window.RKCE_API;
  const { renderVisualMedia, renderLoading } = window.RKCE_UI;
  const { OFFICIAL_CLUB } = window.RKCE_CONFIG;

  const teamContainer = document.getElementById('teamGrid');
  if (!teamContainer) return;

  teamContainer.innerHTML = renderLoading('Loading office bearers...');

  let members = [];
  try {
    const res = await request('/team');
    members = res.data || [];
  } catch {
    members = OFFICIAL_CLUB.officeBearers;
  }

  if (!members.length) {
    members = OFFICIAL_CLUB.officeBearers;
  }

  teamContainer.innerHTML = members
    .map(
      (m) => `
      <article class="card team-card">
        <div class="card-media">
          ${renderVisualMedia(m.photoUrl, m.name, `${m.name} — ${m.role}`)}
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="badge badge-burgundy">${escapeHtml(m.role)}</span>
            ${m.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
          </div>
          <h3 class="card-title">${escapeHtml(m.name)}</h3>
          <p class="card-text">${escapeHtml(m.bio || 'Editable placeholder: Update leadership bio in Admin Dashboard.')}</p>
          ${
            m.linkedinUrl || m.email
              ? `<div class="card-footer">
                  ${m.email ? `<a href="mailto:${escapeHtml(m.email)}" style="font-size:0.84rem;">Email</a>` : '<span></span>'}
                  ${m.linkedinUrl ? `<a href="${escapeHtml(m.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">LinkedIn</a>` : ''}
                </div>`
              : ''
          }
        </div>
      </article>`
    )
    .join('');
});
