/* ==========================================================================
   FULL SERVICE STORY DETAIL VIEW PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, getQueryParam } = window.RKCE_API;
  const { renderVisualMedia, renderLoading } = window.RKCE_UI;

  const container = document.getElementById('storyDetailsContainer');
  const modal = document.getElementById('storyPhotoModal');
  const modalTitle = document.getElementById('storyPhotoModalTitle');
  const modalBody = document.getElementById('storyPhotoModalBody');
  const modalClose = document.getElementById('storyPhotoModalClose');
  const identifier = getQueryParam('slug') || getQueryParam('id');

  if (!container) return;

  modalClose?.addEventListener('click', () => modal?.classList.remove('is-open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });

  const openPhotoViewer = (url, caption) => {
    if (!modal || !modalBody) return;
    if (modalTitle) modalTitle.textContent = caption || 'Story Photograph';
    modalBody.innerHTML = `
      <div class="gallery-lightbox-stage">
        <img src="${escapeHtml(url)}" alt="${escapeHtml(caption || 'Rotaract KCE Service Story Photograph')}" />
      </div>
    `;
    modal.classList.add('is-open');
  };

  if (!identifier) {
    container.innerHTML = `<div class="alert alert-info">No service story was specified. <a href="index.html#momentsThatMatterSection">Return to Moments That Matter</a>.</div>`;
    return;
  }

  container.innerHTML = renderLoading('Loading service story...');

  const OFFLINE_STORIES = [
    {
      slug: 'placeholder-5th-installation-term-service-story',
      title: '[Editable Placeholder] 5th Installation Term — Service Story',
      storyDate: 'September 25, 2026',
      category: 'Leadership & Fellowship',
      shortDescription:
        'Editable featured story placeholder for "Moments That Matter". Upload verified activity photographs, full narrative, and real impact notes in the Admin Dashboard.',
      description:
        'This editable featured story demonstrates the full editorial storytelling view for Rotaract Club of Karpagam College of Engineering. Replace this entry via Admin Dashboard > Service Stories with genuine campus outreach photographs, activity milestones, and verified impact details.',
      impactDetails: '',
      coverImageUrl: 'assets/images/multiverse-of-stardom-poster.png',
      galleryImages: [],
      isPlaceholder: true,
    },
    {
      slug: 'placeholder-community-service-outreach-story',
      title: '[Editable Placeholder] Community Service Outreach Story',
      storyDate: '2026–2027 Term',
      category: 'Community Service',
      shortDescription:
        'Editable horizontal carousel story card. Add photographs, verified community outcomes, and custom destination links from the Admin Dashboard.',
      description:
        'Club administrators can edit or replace this placeholder with verified Rotaract KCE community drives, educational workshops, and Rotary Club of Coimbatore Spectrum collaborations.',
      impactDetails: '',
      coverImageUrl: '',
      galleryImages: [],
      isPlaceholder: true,
    },
  ];

  let story = null;
  try {
    const res = await request(`/stories/${encodeURIComponent(identifier)}`);
    story = res.data;
  } catch (err) {
    story = OFFLINE_STORIES.find((s) => s.slug === identifier) || null;
    if (!story) {
      container.innerHTML = `<div class="alert alert-error">Could not load this story (${escapeHtml(err.message)}). <a href="index.html#momentsThatMatterSection">Return to Stories</a>.</div>`;
      return;
    }
  }

  document.title = `${story.title} | Rotaract Club of KCE`;
  const additionalPhotos = Array.isArray(story.galleryImages)
    ? story.galleryImages.filter((g) => g && g.url)
    : [];

  container.innerHTML = `
    <article class="detail-panel story-detail-panel">
      <div class="card-meta" style="margin-bottom:14px;">
        <span class="badge badge-burgundy">${escapeHtml(story.category || 'Service Story')}</span>
        <span class="badge badge-champagne">${escapeHtml(story.storyDate || '')}</span>
        ${story.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
      </div>

      <h1 style="font-size:clamp(1.85rem,3.4vw,2.75rem);margin-bottom:18px;">${escapeHtml(story.title)}</h1>

      <div class="story-detail-hero-media ${story.coverImageUrl ? 'story-zoomable' : ''}" id="storyCoverFrame" ${story.coverImageUrl ? 'role="button" tabindex="0" aria-label="View full-size cover photograph"' : ''}>
        ${renderVisualMedia(story.coverImageUrl, story.title, story.title)}
      </div>

      ${
        story.impactDetails
          ? `
        <div class="story-impact-callout">
          <strong>Verified Impact</strong>
          <p>${escapeHtml(story.impactDetails)}</p>
        </div>`
          : ''
      }

      <div style="margin-top:24px;">
        <h3>The Story</h3>
        <p style="white-space:pre-line;color:var(--text-secondary);line-height:1.8;">${escapeHtml(story.description)}</p>
      </div>

      ${
        additionalPhotos.length
          ? `
        <div style="margin-top:32px;">
          <h3>Activity Photographs</h3>
          <div class="story-photo-gallery">
            ${additionalPhotos
              .map(
                (photo, idx) => `
              <figure class="story-gallery-thumb" role="button" tabindex="0" data-story-photo="${idx}" aria-label="View activity photograph ${idx + 1}">
                <img src="${escapeHtml(photo.url)}" alt="${escapeHtml(photo.caption || `${story.title} photograph ${idx + 1}`)}" class="rc-photo-fade" loading="lazy" />
              </figure>`
              )
              .join('')}
          </div>
        </div>`
          : ''
      }

      <div style="margin-top:32px;padding-top:20px;border-top:1px solid var(--border-champagne);display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <a href="index.html#momentsThatMatterSection" class="btn btn-secondary btn-sm">&larr; Back to Stories</a>
        ${
          story.destinationUrl && /^https?:\/\//i.test(story.destinationUrl)
            ? `<a href="${escapeHtml(story.destinationUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Related Story Link &nearr;</a>`
            : ''
        }
      </div>
    </article>
  `;

  const coverFrame = document.getElementById('storyCoverFrame');
  if (story.coverImageUrl && coverFrame) {
    const triggerCover = () => openPhotoViewer(story.coverImageUrl, story.title);
    coverFrame.addEventListener('click', triggerCover);
    coverFrame.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerCover();
      }
    });
  }

  container.querySelectorAll('[data-story-photo]').forEach((thumb) => {
    const trigger = () => {
      const p = additionalPhotos[Number(thumb.dataset.storyPhoto)];
      if (p) openPhotoViewer(p.url, p.caption || story.title);
    };
    thumb.addEventListener('click', trigger);
    thumb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
      }
    });
  });
});
