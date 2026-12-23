/* ==========================================================================
   ROTARACT CLUB OF KCE — UNIFIED RECENT EVENTS & MONTHLY BULLETINS PORTAL
   ========================================================================== */

(function attachEventsPortal(global) {
  const { escapeHtml, formatDate } = global.RKCE_API;
  const { renderVisualMedia } = global.RKCE_UI;

  const CALENDAR_MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const ACTION_CUES = {
    details: 'View Event Details',
    poster: 'View Full Poster',
    pdf: 'Read Bulletin PDF',
    external: 'Open External Link',
    custom: 'Open Destination',
  };

  let lightboxEl = null;

  const getBulletinTerm = (b) => {
    if (b?.rotaryTerm && String(b.rotaryTerm).trim()) {
      return String(b.rotaryTerm).trim();
    }
    const y = Number(b?.year);
    if (Number.isNaN(y) || y < 2000) return '';
    const mIdx = CALENDAR_MONTHS.indexOf(b?.month);
    const startYear = mIdx >= 6 || mIdx < 0 ? y : y - 1;
    return `${startYear}–${startYear + 1}`;
  };

  const ensureLightbox = () => {
    if (lightboxEl && document.body.contains(lightboxEl)) {
      return lightboxEl;
    }

    const existing = document.getElementById('portalPosterLightbox');
    if (existing) {
      lightboxEl = existing;
      return lightboxEl;
    }

    const wrapper = document.createElement('div');
    wrapper.id = 'portalPosterLightbox';
    wrapper.className = 'team-lightbox portal-lightbox';
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'true');
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.setAttribute('aria-labelledby', 'portalLightboxTitle');
    wrapper.innerHTML = `
      <div class="portal-lightbox-topbar">
        <button type="button" class="portal-lightbox-back" id="portalLightboxBack">
          <span aria-hidden="true">&larr;</span>
          <span>Back to Archive</span>
        </button>
        <button type="button" class="team-lightbox-close portal-lightbox-close-inline" id="portalLightboxClose" aria-label="Close viewer">&times;</button>
      </div>
      <div class="team-lightbox-dialog portal-lightbox-dialog" role="document">
        <div class="team-lightbox-frame portal-lightbox-frame" id="portalLightboxStage"></div>
        <div class="team-lightbox-meta">
          <p class="team-lightbox-role" id="portalLightboxMeta"></p>
          <h3 class="team-lightbox-name" id="portalLightboxTitle"></h3>
          <div id="portalLightboxActions" style="margin-top:12px;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
    lightboxEl = wrapper;

    const closeBtn = document.getElementById('portalLightboxClose');
    const backBtn = document.getElementById('portalLightboxBack');
    const close = () => {
      if (!lightboxEl.classList.contains('is-open')) return;
      lightboxEl.classList.remove('is-open');
      lightboxEl.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      const stage = document.getElementById('portalLightboxStage');
      if (stage) stage.innerHTML = '';
    };

    closeBtn?.addEventListener('click', close);
    backBtn?.addEventListener('click', close);
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxEl.classList.contains('is-open')) {
        close();
      }
    });

    let touchStartY = 0;
    lightboxEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.changedTouches[0]) touchStartY = e.changedTouches[0].clientY;
      },
      { passive: true }
    );
    lightboxEl.addEventListener(
      'touchend',
      (e) => {
        const t = e.changedTouches[0];
        if (t && t.clientY - touchStartY > 75) close();
      },
      { passive: true }
    );

    return lightboxEl;
  };

  const openMediaLightbox = ({ imageUrl, pdfUrl, title, meta, mode = 'poster' }) => {
    const lb = ensureLightbox();
    const stage = document.getElementById('portalLightboxStage');
    const titleEl = document.getElementById('portalLightboxTitle');
    const metaEl = document.getElementById('portalLightboxMeta');
    const actionsEl = document.getElementById('portalLightboxActions');
    const backBtn = document.getElementById('portalLightboxBack');

    if (stage) {
      if (mode === 'pdf' && pdfUrl) {
        stage.innerHTML = `<iframe class="portal-lightbox-pdf" src="${escapeHtml(pdfUrl)}" title="${escapeHtml(title)} PDF"></iframe>`;
      } else {
        stage.innerHTML = renderVisualMedia(imageUrl, title, title);
      }
    }
    if (titleEl) titleEl.textContent = title || '';
    if (metaEl) metaEl.textContent = meta || '';

    if (actionsEl) {
      if (pdfUrl && /^https?:\/\//i.test(pdfUrl)) {
        actionsEl.innerHTML = `<a href="${escapeHtml(pdfUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-champagne btn-sm">Open PDF in New Tab &nearr;</a>`;
      } else {
        actionsEl.innerHTML = '';
      }
    }

    lb.setAttribute('aria-hidden', 'false');
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => backBtn?.focus({ preventScroll: true }), 40);
  };

  const handleCardDestination = (item, kind) => {
    const defaultAction =
      kind === 'bulletin' ? (item.pdfUrl ? 'pdf' : 'poster') : 'details';
    const actionType = item.clickActionType || defaultAction;
    const dest = String(item.destinationUrl || '').trim();
    const metaText =
      kind === 'bulletin'
        ? `${item.month || ''} ${item.year || ''}${getBulletinTerm(item) ? ` • ${getBulletinTerm(item)}` : ''}`.trim()
        : `${item.category || 'Event'} • ${item.displayDate || formatDate(item.eventDate)}`;

    if (actionType === 'pdf') {
      const targetPdf = dest || item.pdfUrl || '';
      if (targetPdf) {
        openMediaLightbox({
          pdfUrl: targetPdf,
          imageUrl: item.imageUrl || '',
          title: item.title,
          meta: metaText,
          mode: 'pdf',
        });
        return;
      }
    }

    if (actionType === 'poster') {
      openMediaLightbox({
        imageUrl: dest || item.imageUrl || '',
        pdfUrl: item.pdfUrl || '',
        title: item.title,
        meta: metaText,
        mode: 'poster',
      });
      return;
    }

    if (actionType === 'external' && /^https?:\/\//i.test(dest)) {
      window.open(dest, '_blank', 'noopener,noreferrer');
      return;
    }

    if (actionType === 'custom' && dest) {
      if (/^https?:\/\//i.test(dest)) {
        window.open(dest, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = dest;
      }
      return;
    }

    if (kind === 'event') {
      window.location.href = `event-details.html?slug=${encodeURIComponent(
        item.slug || item._id || ''
      )}`;
    } else {
      openMediaLightbox({
        imageUrl: item.imageUrl || '',
        pdfUrl: item.pdfUrl || '',
        title: item.title,
        meta: metaText,
        mode: item.pdfUrl ? 'pdf' : 'poster',
      });
    }
  };

  const revealCards = (containerEl) => {
    if (!containerEl) return;
    const cards = Array.from(containerEl.querySelectorAll('.portal-card'));
    if (!cards.length) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const activateCard = (card, delayMs) => {
      card.classList.add('is-revealed');
      if (prefersReducedMotion) {
        card.classList.add('is-reveal-done');
        return;
      }
      window.setTimeout(() => {
        card.classList.add('is-reveal-done');
      }, 720 + delayMs);
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      cards.forEach((c) => activateCard(c, 0));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          const delayMs = Number(card.dataset.portalDelay || 0);
          activateCard(card, delayMs);
          observer.unobserve(card);
        });
      },
      { threshold: 0.06 }
    );

    cards.forEach((card, idx) => {
      const delayMs = Math.min(idx * 105, 630);
      card.dataset.portalDelay = String(delayMs);
      card.style.setProperty('--portal-delay', `${delayMs}ms`);
      observer.observe(card);
    });
  };

  function mount(mountEl, { events = [], bulletins = [], offlineFallback = false } = {}) {
    if (!mountEl) return;

    const publishedEvents = (events || []).filter((ev) => ev.isPublished !== false);
    const publishedBulletins = (bulletins || []).filter((b) => b.isPublished !== false);

    const dynamicCategories = Array.from(
      new Set(
        publishedEvents
          .map((ev) => String(ev.category || '').trim())
          .filter(Boolean)
      )
    );

    // Build year/term list strictly for terms where bulletin records exist
    const availableTerms = Array.from(
      new Set(publishedBulletins.map(getBulletinTerm).filter(Boolean))
    ).sort((a, b) => b.localeCompare(a));

    let activeTab = 'events';
    let activeCategory = 'all';
    let activeTerm = 'all';
    let activeMonth = 'all';
    let mobileArchiveExpanded = false;
    let carouselIndex = 0;

    mountEl.innerHTML = `
      <div class="portal-header">
        <span class="portal-eyebrow">Club Archive &amp; Calendar</span>
        <h2 class="portal-title">RECENT EVENTS</h2>
        <p class="portal-subtitle">
          Explore our club gatherings, service initiatives, and monthly editions curated by Rotaract Club of KCE.
        </p>
        <div class="portal-tabs" role="tablist" aria-label="Events and Monthly Bulletins">
          <button
            type="button"
            class="portal-tab-btn is-active"
            role="tab"
            aria-selected="true"
            data-portal-tab="events"
          >EVENTS</button>
          <button
            type="button"
            class="portal-tab-btn"
            role="tab"
            aria-selected="false"
            data-portal-tab="bulletins"
          >BULLETINS</button>
        </div>
      </div>

      <div class="portal-panels">
        <div class="portal-panel is-active" data-portal-panel="events" role="tabpanel">
          <div class="portal-filter-bar" aria-label="Filter events by category">
            <div class="portal-filter-scroll" id="portalEventCategoryFilters"></div>
          </div>
          <div class="portal-grid" id="portalEventsGrid"></div>
        </div>

        <div class="portal-panel" data-portal-panel="bulletins" role="tabpanel" hidden>
          <!-- Mobile Swipeable Bulletin Carousel (replaced by Archive when View All is clicked) -->
          <div class="bulletin-mobile-carousel-wrap" id="bulletinMobileCarouselWrap">
            <div class="bulletin-carousel-stage" id="bulletinCarouselStage"></div>
            <div class="bulletin-carousel-nav" id="bulletinCarouselNav"></div>
            <div class="bulletin-view-all-wrap">
              <button type="button" class="btn btn-champagne btn-bulletin-view-all" id="bulletinViewAllBtn">
                VIEW ALL BULLETINS &rarr;
              </button>
            </div>
          </div>

          <!-- Complete Year-Wise & Month-Wise Bulletin Archive -->
          <div class="bulletin-archive-wrap" id="bulletinArchiveWrap">
            <div class="bulletin-archive-back-wrap" id="bulletinArchiveBackWrap">
              <button type="button" class="portal-back-carousel-btn" id="bulletinBackCarouselBtn">
                &larr; Back to Featured Carousel
              </button>
            </div>
            <div class="portal-filter-bar bulletin-archive-filters" aria-label="Filter monthly bulletins by year and month">
              <div class="portal-filter-scroll" id="portalBulletinTermFilters"></div>
              <div class="portal-filter-scroll portal-bulletin-month-bar" id="portalBulletinMonthFilters"></div>
            </div>
            <div class="portal-grid" id="portalBulletinsGrid"></div>
          </div>
        </div>
      </div>
    `;

    const tabBtns = Array.from(mountEl.querySelectorAll('[data-portal-tab]'));
    const panels = Array.from(mountEl.querySelectorAll('[data-portal-panel]'));
    const categoryBar = document.getElementById('portalEventCategoryFilters');
    const eventsGrid = document.getElementById('portalEventsGrid');

    const mobileCarouselWrap = document.getElementById('bulletinMobileCarouselWrap');
    const carouselStage = document.getElementById('bulletinCarouselStage');
    const carouselNav = document.getElementById('bulletinCarouselNav');
    const viewAllBtn = document.getElementById('bulletinViewAllBtn');
    const archiveWrap = document.getElementById('bulletinArchiveWrap');
    const backCarouselBtn = document.getElementById('bulletinBackCarouselBtn');
    const termBar = document.getElementById('portalBulletinTermFilters');
    const monthBar = document.getElementById('portalBulletinMonthFilters');
    const bulletinsGrid = document.getElementById('portalBulletinsGrid');
    const bulletinsPanel = mountEl.querySelector('[data-portal-panel="bulletins"]');

    const renderEventFilters = () => {
      if (!categoryBar) return;
      const pills = [
        { key: 'all', label: 'All Events' },
        ...dynamicCategories.map((cat) => ({ key: cat, label: cat })),
      ];
      categoryBar.innerHTML = pills
        .map(
          (p) => `
          <button
            type="button"
            class="portal-filter-pill ${activeCategory === p.key ? 'is-active' : ''}"
            data-ev-cat="${escapeHtml(p.key)}"
          >${escapeHtml(p.label)}</button>`
        )
        .join('');

      categoryBar.querySelectorAll('[data-ev-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextCat = btn.dataset.evCat;
          if (nextCat === activeCategory) return;
          activeCategory = nextCat;
          renderEventFilters();
          swapGridContent(eventsGrid, renderEventsCards);
        });
      });
    };

    const renderEventsCards = () => {
      if (!eventsGrid) return;
      const filtered = publishedEvents.filter(
        (ev) => activeCategory === 'all' || ev.category === activeCategory
      );

      if (!filtered.length) {
        eventsGrid.innerHTML = `
          <div class="portal-empty">
            <h3>${offlineFallback ? 'Events Ready for Live Database Sync' : 'No Events in This Category'}</h3>
            <p>${
              offlineFallback
                ? 'Start the backend server to load live events published from the Admin Dashboard.'
                : 'Administrators can publish events for this category via the Admin Dashboard.'
            }</p>
          </div>
        `;
        return;
      }

      eventsGrid.innerHTML = filtered
        .map((ev, idx) => {
          const actionType = ev.clickActionType || 'details';
          const cueLabel = ACTION_CUES[actionType] || 'Explore Event';
          const dateText = ev.displayDate || formatDate(ev.eventDate);
          return `
            <article
              class="portal-card"
              role="button"
              tabindex="0"
              data-portal-event="${idx}"
              aria-label="${escapeHtml(ev.title)} — ${escapeHtml(cueLabel)}"
            >
              <div class="portal-card-media">
                ${renderVisualMedia(ev.imageUrl, ev.title, ev.title)}
                <span class="portal-card-badge">${escapeHtml(ev.category || 'Club Event')}</span>
              </div>
              <div class="portal-card-body">
                <div class="portal-card-date">${escapeHtml(dateText)}</div>
                <h3 class="portal-card-title">${escapeHtml(ev.title)}</h3>
                <p class="portal-card-desc">${escapeHtml(ev.shortSummary || '')}</p>
                <div class="portal-card-cue">
                  <span>${escapeHtml(cueLabel)}</span>
                  <span aria-hidden="true">${actionType === 'external' ? '&nearr;' : '&rarr;'}</span>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      eventsGrid.querySelectorAll('[data-portal-event]').forEach((card) => {
        const trigger = () => {
          const item = filtered[Number(card.dataset.portalEvent)];
          if (item) handleCardDestination(item, 'event');
        };
        card.addEventListener('click', trigger);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger();
          }
        });
      });

      revealCards(eventsGrid);
    };

    const buildBulletinCardHtml = (b, idx, attrName) => {
      const actionType = b.clickActionType || (b.pdfUrl ? 'pdf' : 'poster');
      const cueLabel =
        actionType === 'poster'
          ? 'View Full Bulletin'
          : ACTION_CUES[actionType] || 'Open Bulletin';
      const pubPeriod = `${b.month || ''} ${b.year || ''}`.trim();
      const termBadge = getBulletinTerm(b);

      return `
        <article
          class="portal-card portal-card--bulletin"
          role="button"
          tabindex="0"
          ${attrName}="${idx}"
          aria-label="${escapeHtml(b.title)} (${escapeHtml(pubPeriod)}) — ${escapeHtml(cueLabel)}"
        >
          <div class="portal-card-media">
            ${renderVisualMedia(b.imageUrl, b.title, b.title)}
            <span class="portal-card-badge">${escapeHtml(pubPeriod)}</span>
          </div>
          <div class="portal-card-body">
            <div class="portal-card-date">${escapeHtml(pubPeriod)}${termBadge ? ` • ${escapeHtml(termBadge)}` : ''}</div>
            <h3 class="portal-card-title">${escapeHtml(b.title)}</h3>
            ${
              b.shortDescription
                ? `<p class="portal-card-desc">${escapeHtml(b.shortDescription)}</p>`
                : ''
            }
            <div class="portal-card-cue">
              <span>${escapeHtml(cueLabel)}</span>
              <span aria-hidden="true">${actionType === 'external' ? '&nearr;' : '&rarr;'}</span>
            </div>
          </div>
        </article>
      `;
    };

    const renderBulletinCarousel = () => {
      if (!carouselStage || !carouselNav) return;
      if (!publishedBulletins.length) {
        carouselStage.innerHTML = `
          <div class="portal-empty">
            <h3>Monthly Bulletins Coming Soon</h3>
            <p>Administrators can upload monthly bulletin posters and PDFs via the Admin Dashboard.</p>
          </div>
        `;
        carouselNav.innerHTML = '';
        if (viewAllBtn) viewAllBtn.style.display = 'none';
        return;
      }

      if (viewAllBtn) viewAllBtn.style.display = '';
      carouselIndex = Math.max(0, Math.min(carouselIndex, publishedBulletins.length - 1));

      carouselStage.innerHTML = `
        <div class="bulletin-carousel-track" id="bulletinCarouselTrack">
          ${publishedBulletins
            .map(
              (b, idx) => `
              <div class="bulletin-carousel-slide">
                ${buildBulletinCardHtml(b, idx, 'data-carousel-bulletin')}
              </div>`
            )
            .join('')}
        </div>
      `;

      const track = document.getElementById('bulletinCarouselTrack');
      const total = publishedBulletins.length;

      carouselStage.querySelectorAll('.portal-card').forEach((card) => {
        card.classList.add('is-revealed', 'is-reveal-done');
      });

      if (total > 1) {
        carouselNav.innerHTML = `
          <button type="button" class="bulletin-nav-arrow" id="bulletinPrevBtn" aria-label="Previous bulletin">&lsaquo;</button>
          <div class="bulletin-carousel-dots" role="tablist" aria-label="Bulletin slides">
            ${publishedBulletins
              .map(
                (b, i) =>
                  `<button type="button" class="bulletin-dot ${i === carouselIndex ? 'is-active' : ''}" data-carousel-dot="${i}" aria-label="View ${escapeHtml(b.title)}"></button>`
              )
              .join('')}
          </div>
          <button type="button" class="bulletin-nav-arrow" id="bulletinNextBtn" aria-label="Next bulletin">&rsaquo;</button>
        `;
      } else {
        carouselNav.innerHTML = '';
      }

      const syncSlide = () => {
        if (track) {
          track.style.transform = `translate3d(-${carouselIndex * 100}%, 0, 0)`;
        }
        carouselNav.querySelectorAll('[data-carousel-dot]').forEach((dot, i) => {
          dot.classList.toggle('is-active', i === carouselIndex);
        });
      };

      syncSlide();

      document.getElementById('bulletinPrevBtn')?.addEventListener('click', () => {
        carouselIndex = (carouselIndex - 1 + total) % total;
        syncSlide();
      });
      document.getElementById('bulletinNextBtn')?.addEventListener('click', () => {
        carouselIndex = (carouselIndex + 1) % total;
        syncSlide();
      });
      carouselNav.querySelectorAll('[data-carousel-dot]').forEach((dot) => {
        dot.addEventListener('click', () => {
          carouselIndex = Number(dot.dataset.carouselDot);
          syncSlide();
        });
      });

      // Touch swipe support with click guard so tapping opens bulletin while swiping changes slides
      let startX = 0;
      let startY = 0;
      let wasSwiped = false;

      carouselStage.addEventListener(
        'touchstart',
        (e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          startX = t.clientX;
          startY = t.clientY;
          wasSwiped = false;
        },
        { passive: true }
      );

      carouselStage.addEventListener(
        'touchend',
        (e) => {
          const t = e.changedTouches[0];
          if (!t || total <= 1) return;
          const dx = t.clientX - startX;
          const dy = t.clientY - startY;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
            wasSwiped = true;
            carouselIndex = dx < 0 ? (carouselIndex + 1) % total : (carouselIndex - 1 + total) % total;
            syncSlide();
          }
        },
        { passive: true }
      );

      carouselStage.querySelectorAll('[data-carousel-bulletin]').forEach((card) => {
        const trigger = () => {
          if (wasSwiped) {
            wasSwiped = false;
            return;
          }
          const item = publishedBulletins[Number(card.dataset.carouselBulletin)];
          if (item) handleCardDestination(item, 'bulletin');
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

    const renderBulletinArchiveFilters = () => {
      if (termBar) {
        if (availableTerms.length > 0) {
          termBar.style.display = 'flex';
          const termPills = [
            { key: 'all', label: 'All Years' },
            ...availableTerms.map((term) => ({ key: term, label: term })),
          ];
          termBar.innerHTML = termPills
            .map(
              (p) => `
              <button
                type="button"
                class="portal-filter-pill portal-filter-pill--year ${activeTerm === p.key ? 'is-active' : ''}"
                data-b-term="${escapeHtml(p.key)}"
              >${escapeHtml(p.label)}</button>`
            )
            .join('');

          termBar.querySelectorAll('[data-b-term]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const nextTerm = btn.dataset.bTerm;
              if (nextTerm === activeTerm) return;
              activeTerm = nextTerm;
              activeMonth = 'all';
              renderBulletinArchiveFilters();
              swapGridContent(bulletinsGrid, renderBulletinsCards);
            });
          });
        } else {
          termBar.style.display = 'none';
          termBar.innerHTML = '';
        }
      }

      if (monthBar) {
        const termScoped = publishedBulletins.filter(
          (b) => activeTerm === 'all' || getBulletinTerm(b) === activeTerm
        );
        const availableMonths = CALENDAR_MONTHS.filter((m) =>
          termScoped.some((b) => b.month === m)
        );
        const monthPills = [
          { key: 'all', label: 'All Months' },
          ...availableMonths.map((m) => ({ key: m, label: m })),
        ];
        monthBar.innerHTML = monthPills
          .map(
            (p) => `
            <button
              type="button"
              class="portal-filter-pill ${activeMonth === p.key ? 'is-active' : ''}"
              data-b-month="${escapeHtml(p.key)}"
            >${escapeHtml(p.label)}</button>`
          )
          .join('');

        monthBar.querySelectorAll('[data-b-month]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextMonth = btn.dataset.bMonth;
            if (nextMonth === activeMonth) return;
            activeMonth = nextMonth;
            renderBulletinArchiveFilters();
            swapGridContent(bulletinsGrid, renderBulletinsCards);
          });
        });
      }
    };

    const renderBulletinsCards = () => {
      if (!bulletinsGrid) return;
      const filtered = publishedBulletins.filter((b) => {
        const matchTerm = activeTerm === 'all' || getBulletinTerm(b) === activeTerm;
        const matchMonth = activeMonth === 'all' || b.month === activeMonth;
        return matchTerm && matchMonth;
      });

      if (!filtered.length) {
        bulletinsGrid.innerHTML = `
          <div class="portal-empty">
            <h3>${publishedBulletins.length ? 'No Bulletins Match Selected Year / Month' : 'Monthly Bulletins Coming Soon'}</h3>
            <p>Administrators can upload monthly bulletin posters, PDFs, publication months, and destination links from the Admin Dashboard.</p>
          </div>
        `;
        return;
      }

      bulletinsGrid.innerHTML = filtered
        .map((b, idx) => buildBulletinCardHtml(b, idx, 'data-portal-bulletin'))
        .join('');

      bulletinsGrid.querySelectorAll('[data-portal-bulletin]').forEach((card) => {
        const trigger = () => {
          const item = filtered[Number(card.dataset.portalBulletin)];
          if (item) handleCardDestination(item, 'bulletin');
        };
        card.addEventListener('click', trigger);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger();
          }
        });
      });

      revealCards(bulletinsGrid);
    };

    const setMobileArchiveMode = (expanded) => {
      mobileArchiveExpanded = expanded;
      if (bulletinsPanel) {
        bulletinsPanel.classList.toggle('is-archive-open', expanded);
      }
      if (expanded) {
        revealCards(bulletinsGrid);
      }
    };

    viewAllBtn?.addEventListener('click', () => setMobileArchiveMode(true));
    backCarouselBtn?.addEventListener('click', () => setMobileArchiveMode(false));

    const swapGridContent = (gridEl, renderFn) => {
      if (!gridEl) return;
      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        renderFn();
        return;
      }
      gridEl.classList.add('is-switching');
      window.setTimeout(() => {
        renderFn();
        window.requestAnimationFrame(() => {
          gridEl.classList.remove('is-switching');
        });
      }, 170);
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.portalTab;
        if (nextTab === activeTab) return;
        activeTab = nextTab;

        tabBtns.forEach((b) => {
          const isMatch = b.dataset.portalTab === activeTab;
          b.classList.toggle('is-active', isMatch);
          b.setAttribute('aria-selected', String(isMatch));
        });

        panels.forEach((panel) => {
          const isMatch = panel.dataset.portalPanel === activeTab;
          if (isMatch) {
            panel.hidden = false;
            window.requestAnimationFrame(() => panel.classList.add('is-active'));
            const grid = panel.querySelector('.portal-grid');
            revealCards(grid);
          } else {
            panel.classList.remove('is-active');
            panel.hidden = true;
          }
        });
      });
    });

    renderEventFilters();
    renderEventsCards();
    renderBulletinCarousel();
    renderBulletinArchiveFilters();
    renderBulletinsCards();
  }

  global.RKCE_EVENTS_PORTAL = { mount };
})(window);
