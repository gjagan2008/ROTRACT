/* ==========================================================================
   GALLERY PAGE WITH CATEGORY FILTERS & IMAGE PREVIEW MODAL
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml } = window.RKCE_API;
  const { renderVisualMedia, renderLoading, renderEmptyState } = window.RKCE_UI;

  const grid = document.getElementById('galleryGrid');
  const filterBtns = document.querySelectorAll('[data-gallery-category]');
  const modal = document.getElementById('galleryModal');
  const modalTitle = document.getElementById('galleryModalTitle');
  const modalBody = document.getElementById('galleryModalBody');
  const modalClose = document.getElementById('galleryModalClose');

  let activeCategory = 'all';
  let items = [];

  const openModal = (item) => {
    modalTitle.textContent = item.title;
    modalBody.innerHTML = `
      <div class="detail-image-frame" style="margin-bottom:16px;">
        ${renderVisualMedia(item.imageUrl, item.title, item.title)}
      </div>
      <div class="card-meta">
        <span class="badge badge-burgundy">${escapeHtml(item.category)}</span>
        ${item.eventDate ? `<span class="badge badge-champagne">${escapeHtml(item.eventDate)}</span>` : ''}
        ${item.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
      </div>
      <p style="margin-top:12px;color:var(--text-secondary);">${escapeHtml(item.caption || 'Rotaract Club of KCE Gallery')}</p>
    `;
    modal.classList.add('is-open');
  };

  const renderGallery = () => {
    const filtered = items.filter(
      (it) => activeCategory === 'all' || it.category === activeCategory
    );

    if (!filtered.length) {
      grid.innerHTML = renderEmptyState(
        'No gallery items in this category',
        'Verified photographs uploaded by club administrators will appear here.'
      );
      return;
    }

    grid.innerHTML = filtered
      .map(
        (item, index) => `
        <article class="card" style="cursor:pointer;" data-gallery-idx="${index}" tabindex="0" role="button" aria-label="Preview ${escapeHtml(item.title)}">
          <div class="card-media">
            ${renderVisualMedia(item.imageUrl, item.title, item.title)}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-rose">${escapeHtml(item.category)}</span>
              ${item.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
            <p class="card-text" style="margin-bottom:0;">${escapeHtml(item.caption || '')}</p>
          </div>
        </article>`
      )
      .join('');

    grid.querySelectorAll('[data-gallery-idx]').forEach((card) => {
      const trigger = () => {
        const idx = Number(card.dataset.galleryIdx);
        openModal(filtered[idx]);
      };
      card.addEventListener('click', trigger);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });
  };

  grid.innerHTML = renderLoading('Loading club gallery...');
  try {
    const res = await request('/gallery');
    items = res.data || [];
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1;">Unable to load gallery (${escapeHtml(err.message)}).</div>`;
    return;
  }

  renderGallery();

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCategory = btn.dataset.galleryCategory;
      renderGallery();
    });
  });

  modalClose?.addEventListener('click', () => modal.classList.remove('is-open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });
});
