/* ==========================================================================
   HOME PAGE DYNAMIC HYDRATION
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, formatDate } = window.RKCE_API;
  const { renderVisualMedia } = window.RKCE_UI;
  const { OFFICIAL_CLUB } = window.RKCE_CONFIG;

  const recentEventsPortal = document.getElementById('recentEventsPortal');

  /* ------------------------------------------------------------------------
     HERO POSTER CARD 3D TILT (DESKTOP HOVER) & 180-DEGREE FLIP (CLICK / TAP)
     ------------------------------------------------------------------------ */
  const initHeroPosterFlip = () => {
    const frame = document.getElementById('heroPosterFrame');
    const tilt = document.getElementById('heroPosterTilt');
    const flipper = document.getElementById('heroPosterFlipper');
    if (!frame || !tilt || !flipper) return;

    // Reveal backside image cleanly when a custom back poster image is supplied
    const backImg = flipper.querySelector('.hero-poster-back-img');
    if (backImg && backImg.getAttribute('src')) {
      backImg.hidden = false;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canHoverFine = () =>
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let tiltRafId = 0;

    const resetTilt = () => {
      if (tiltRafId) {
        cancelAnimationFrame(tiltRafId);
        tiltRafId = 0;
      }
      tilt.classList.remove('is-tilting');
      tilt.style.setProperty('--poster-rx', '0deg');
      tilt.style.setProperty('--poster-ry', '0deg');
    };

    const applyTilt = (clientX, clientY) => {
      if (tiltRafId) cancelAnimationFrame(tiltRafId);
      tiltRafId = requestAnimationFrame(() => {
        tiltRafId = 0;
        const rect = frame.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5));
        const py = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5));
        const ry = (px * 13).toFixed(2);
        const rx = (-py * 11).toFixed(2);
        tilt.classList.add('is-tilting');
        tilt.style.setProperty('--poster-rx', `${rx}deg`);
        tilt.style.setProperty('--poster-ry', `${ry}deg`);
      });
    };

    // Desktop-only mouse cursor 3D tilt (never triggers 180-degree flip)
    frame.addEventListener('pointermove', (e) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse' || !canHoverFine()) return;
      applyTilt(e.clientX, e.clientY);
    });

    frame.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      resetTilt();
    });

    // Guard touch interactions so scrolling or swiping never triggers an accidental flip
    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerStartScrollY = 0;
    let movedDuringTouch = false;

    frame.addEventListener('pointerdown', (e) => {
      movedDuringTouch = false;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      pointerStartScrollY = window.scrollY || window.pageYOffset || 0;
    });

    frame.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse' || movedDuringTouch) return;
        const dx = Math.abs(e.clientX - pointerStartX);
        const dy = Math.abs(e.clientY - pointerStartY);
        const dScroll = Math.abs((window.scrollY || window.pageYOffset || 0) - pointerStartScrollY);
        if (dx > 10 || dy > 10 || dScroll > 6) {
          movedDuringTouch = true;
        }
      },
      { passive: true }
    );

    const toggleFlip = (forceState) => {
      const next =
        typeof forceState === 'boolean'
          ? forceState
          : !flipper.classList.contains('is-flipped');
      flipper.classList.toggle('is-flipped', next);
      flipper.setAttribute('aria-pressed', String(next));
    };

    frame.addEventListener('click', () => {
      if (movedDuringTouch) {
        movedDuringTouch = false;
        return;
      }
      toggleFlip();
    });

    flipper.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });
  };
  initHeroPosterFlip();

  /* ------------------------------------------------------------------------
     ROTARACT KCE IMPACT COUNT-UP STATISTICS SECTION
     ------------------------------------------------------------------------ */
  const initImpactCounter = () => {
    const section = document.getElementById('rotaractImpactSection');
    if (!section) return;
    const counters = Array.from(section.querySelectorAll('.impact-stat-value[data-target]'));
    if (!counters.length) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setFinalValues = () => {
      counters.forEach((el) => {
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || '';
        el.textContent = `${target}${suffix}`;
      });
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      setFinalValues();
      return;
    }

    let hasAnimated = false;
    const duration = 2000;

    const runCountUp = () => {
      if (hasAnimated) return;
      hasAnimated = true;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);

        counters.forEach((el) => {
          const target = Number(el.dataset.target || 0);
          const suffix = el.dataset.suffix || '';
          const value = Math.round(eased * target);
          el.textContent = `${value}${suffix}`;
        });

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setFinalValues();
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            observer.unobserve(section);
            runCountUp();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(section);
  };
  initImpactCounter();

  /* ------------------------------------------------------------------------
     ANIMATED ROTARACT PRAYER SECTION
     ------------------------------------------------------------------------ */
  const initRotaractPrayer = () => {
    const section = document.getElementById('rotaractPrayerSection');
    const eyebrowEl = document.getElementById('rotaractPrayerEyebrow');
    const headingEl = document.getElementById('rotaractPrayerHeading');
    const stageEl = document.getElementById('rotaractPrayerStage');
    const accessibleEl = document.getElementById('rotaractPrayerAccessibleText');

    if (!section || !stageEl) return;

    const prayerConfig = OFFICIAL_CLUB.prayer || {
      eyebrow: OFFICIAL_CLUB.name,
      heading: 'THE ROTARACT PRAYER',
      opening: 'Oh God, our Almighty Father and Ruler of the Universe,',
      paragraphs: [
        'We thank Thee for the inspiration Thou hast given us for the Rotaract movement, based upon Fellowship through Service.',
        'We humbly beg Thee to continue Thy grace, to enable us to do our service —',
        'To ourselves, to our neighbours, and to the honour and glory of Thy holy name.',
      ],
      ending: 'Amen.',
    };

    if (eyebrowEl && prayerConfig.eyebrow) eyebrowEl.textContent = prayerConfig.eyebrow;

    if (headingEl) {
      const headingText = String(prayerConfig.heading || 'THE ROTARACT PRAYER');
      headingEl.setAttribute('aria-label', headingText);
      let charIndex = 0;
      headingEl.innerHTML = headingText
        .split(/\s+/)
        .map((word) => {
          const letters = Array.from(word)
            .map((ch) => {
              const delay = charIndex * 34;
              charIndex += 1;
              return `<span class="prayer-heading-char" aria-hidden="true" style="--char-delay:${delay}ms;">${escapeHtml(ch)}</span>`;
            })
            .join('');
          charIndex += 1;
          return `<span class="prayer-heading-word" aria-hidden="true">${letters}</span>`;
        })
        .join(' ');
    }

    const steps = [
      { text: prayerConfig.opening, type: 'opening', duration: 3400 },
      ...(prayerConfig.paragraphs || []).map((p, idx) => ({
        text: p,
        type: 'paragraph',
        duration: idx === 0 ? 4200 : idx === 1 ? 3800 : 4000,
      })),
      { text: prayerConfig.ending || 'Amen.', type: 'ending', duration: 3600 },
    ].filter((s) => s.text);

    stageEl.innerHTML = steps
      .map((step, i) => {
        const modClass =
          step.type === 'opening'
            ? ' prayer-slide--opening'
            : step.type === 'ending'
            ? ' prayer-slide--ending'
            : '';
        return `<p class="prayer-slide${modClass}" data-prayer-step="${i}">${escapeHtml(step.text)}</p>`;
      })
      .join('');

    if (accessibleEl) {
      accessibleEl.innerHTML = steps
        .map((step) => `<p>${escapeHtml(step.text)}</p>`)
        .join('');
    }

    const slides = Array.from(stageEl.querySelectorAll('.prayer-slide'));

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      section.classList.add('is-active');
      return;
    }

    let started = false;
    let inView = false;
    let currentStep = -1;
    let phase = 'intro'; // 'intro' | 'holding' | 'exiting'
    let pendingNextIdx = 0;
    let stepTimer = null;
    let stepStartTime = 0;
    let remainingMs = 0;

    const clearStepTimer = () => {
      if (stepTimer) {
        clearTimeout(stepTimer);
        stepTimer = null;
      }
    };

    const enterSlide = (idx) => {
      slides.forEach((slide) => slide.classList.remove('is-current', 'is-exiting'));
      currentStep = idx;
      const activeSlide = slides[idx];
      if (!activeSlide) return;

      activeSlide.classList.add('is-current');
      phase = 'holding';
      remainingMs = steps[idx]?.duration || 3600;
      if (inView) {
        scheduleNextStep(remainingMs);
      }
    };

    const exitToNextSlide = (nextIdx) => {
      const currentSlide = slides[currentStep];
      if (currentSlide) {
        currentSlide.classList.remove('is-current');
        currentSlide.classList.add('is-exiting');
      }
      phase = 'exiting';
      pendingNextIdx = nextIdx;
      remainingMs = 740;
      if (inView) {
        scheduleNextStep(remainingMs);
      }
    };

    const scheduleNextStep = (delayMs) => {
      clearStepTimer();
      stepStartTime = Date.now();
      stepTimer = window.setTimeout(() => {
        if (phase === 'intro') {
          enterSlide(0);
        } else if (phase === 'holding') {
          exitToNextSlide((currentStep + 1) % steps.length);
        } else {
          enterSlide(pendingNextIdx);
        }
      }, delayMs);
    };

    const startSequence = () => {
      clearStepTimer();
      started = true;
      currentStep = -1;
      phase = 'intro';
      pendingNextIdx = 0;
      section.classList.add('is-active');
      slides.forEach((slide) => slide.classList.remove('is-current', 'is-exiting'));

      remainingMs = 1250;
      if (inView) {
        scheduleNextStep(remainingMs);
      }
    };

    if (!('IntersectionObserver' in window)) {
      inView = true;
      startSequence();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            inView = true;
            section.classList.remove('is-paused');
            if (!started) {
              startSequence();
            } else {
              scheduleNextStep(Math.max(250, remainingMs));
            }
          } else {
            inView = false;
            section.classList.add('is-paused');
            if (started && stepTimer) {
              const elapsed = Date.now() - stepStartTime;
              remainingMs = Math.max(250, remainingMs - elapsed);
              clearStepTimer();
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(section);
  };

  initRotaractPrayer();

  /* ------------------------------------------------------------------------
     CLUB HIGHLIGHTS — DYNAMIC HORIZONTAL EVENT ACCORDION SHOWCASE
     ------------------------------------------------------------------------ */
  const hlModal = document.getElementById('highlightGalleryModal');
  const hlModalTitle = document.getElementById('hlModalTitle');
  const hlModalBody = document.getElementById('hlModalBody');
  const hlModalClose = document.getElementById('hlModalClose');

  hlModalClose?.addEventListener('click', () =>
    hlModal?.classList.remove('is-open')
  );
  hlModal?.addEventListener('click', (e) => {
    if (e.target === hlModal) hlModal.classList.remove('is-open');
  });

  const openHighlightGalleryViewer = (item) => {
    if (!hlModal || !hlModalBody) return;
    const rawImages = [];
    if (item.coverImageUrl) rawImages.push(item.coverImageUrl);
    (item.galleryImages || []).forEach((g) => {
      if (g?.url) rawImages.push(g.url);
    });
    if (item.destination && !rawImages.includes(item.destination)) {
      rawImages.push(item.destination);
    }
    const images = Array.from(new Set(rawImages.filter(Boolean)));
    let currentIdx = 0;

    hlModalTitle.textContent = item.title;

    const renderGalleryFrame = () => {
      if (!images.length) {
        hlModalBody.innerHTML = `<div class="alert alert-info">No images attached to this highlight yet.</div>`;
        return;
      }
      hlModalBody.innerHTML = `
        <div class="gallery-lightbox-stage">
          <img src="${escapeHtml(images[currentIdx])}" alt="${escapeHtml(item.title)} image ${currentIdx + 1}" />
        </div>
        <p style="color:var(--text-secondary);margin-bottom:14px;">${escapeHtml(item.shortDescription)}</p>
        ${
          images.length > 1
            ? `<div class="gallery-lightbox-controls">
                <button type="button" class="btn btn-secondary btn-sm" id="hlPrevImg">&larr; Previous</button>
                <span style="font-size:0.86rem;color:var(--text-muted);font-weight:600;">Image ${currentIdx + 1} of ${images.length}</span>
                <button type="button" class="btn btn-secondary btn-sm" id="hlNextImg">Next &rarr;</button>
              </div>`
            : ''
        }
      `;
      document.getElementById('hlPrevImg')?.addEventListener('click', () => {
        currentIdx = (currentIdx - 1 + images.length) % images.length;
        renderGalleryFrame();
      });
      document.getElementById('hlNextImg')?.addEventListener('click', () => {
        currentIdx = (currentIdx + 1) % images.length;
        renderGalleryFrame();
      });
    };

    renderGalleryFrame();
    hlModal.classList.add('is-open');
  };

  const executeHighlightClickAction = (item) => {
    const type = item.clickActionType || 'none';
    const dest = String(item.destination || '').trim();
    if (type === 'none') return;
    if (type === 'gallery') {
      openHighlightGalleryViewer(item);
      return;
    }
    if (type === 'internal' && dest) {
      window.location.href = dest;
      return;
    }
    if (type === 'external' && /^https?:\/\//i.test(dest)) {
      window.open(dest, '_blank', 'noopener,noreferrer');
    }
  };

  const renderHighlightsAccordion = (highlights, isOfflineFallback = false) => {
    const accordion = document.getElementById('highlightsAccordion');
    if (!accordion) return;

    const publishedItems = (highlights || []).filter(
      (item) => item.isPublished !== false
    );

    if (!publishedItems.length) {
      accordion.style.height = 'auto';
      accordion.innerHTML = `
        <div class="empty-state" style="width:100%;">
          <h3>${isOfflineFallback ? 'Club Highlights Ready for Backend Sync' : 'No Published Highlights Right Now'}</h3>
          <p style="color:var(--text-secondary);max-width:560px;margin:0 auto 18px;">
            ${
              isOfflineFallback
                ? 'Start the backend server to load dynamic highlights published from the Admin Dashboard, or browse upcoming events directly.'
                : 'Club administrators can publish new events and highlights anytime from the Admin Dashboard.'
            }
          </p>
          <a href="events.html" class="btn btn-primary btn-sm">Explore Club Events &rarr;</a>
        </div>
      `;
      return;
    }

    accordion.style.height = '';
    const visualThemes = ['cosmos', 'crest', 'rhythm'];

    accordion.innerHTML = publishedItems
      .map((item, idx) => {
        const isFirst = idx === 0;
        const indexNum = String(idx + 1).padStart(2, '0');
        const hasCover = Boolean(item.coverImageUrl);
        const isPosterAsset =
          hasCover && item.coverImageUrl.includes('multiverse-of-stardom-poster');
        const visualClass = hasCover
          ? isPosterAsset
            ? 'accordion-visual--poster'
            : 'accordion-visual--cover'
          : `accordion-visual--${visualThemes[idx % visualThemes.length]}`;

        const visualMarkup = hasCover
          ? `<img src="${escapeHtml(item.coverImageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" />`
          : `<div class="visual-emblem">
               <span class="visual-emblem-tag">${escapeHtml(item.badgeLabel || 'Club Highlight')}</span>
               <div class="visual-emblem-main">${escapeHtml(item.title)}</div>
               <span class="visual-emblem-sub">${escapeHtml(item.eventDate)}</span>
             </div>`;

        const actionType = item.clickActionType || 'none';
        const ctaText =
          item.ctaLabel ||
          (actionType === 'gallery'
            ? 'View Gallery'
            : actionType === 'external'
              ? 'Open Link'
              : 'Explore');

        const ctaHtml =
          actionType === 'none'
            ? ''
            : `<button type="button" class="btn btn-champagne btn-sm accordion-cta" data-hl-action="${idx}">${escapeHtml(ctaText)}${actionType === 'external' ? ' &nearr;' : ' &rarr;'}</button>`;

        return `
          <article class="accordion-card ${isFirst ? 'is-active' : ''}" data-accordion-index="${idx}">
            <button type="button" class="accordion-trigger" aria-expanded="${isFirst ? 'true' : 'false'}" aria-controls="highlight-panel-${idx}">
              <span class="accordion-index">${indexNum}</span>
              <span class="accordion-vertical-title">${escapeHtml(item.title)}</span>
              <span class="accordion-mobile-indicator" aria-hidden="true">+</span>
            </button>
            <div class="accordion-content" id="highlight-panel-${idx}">
              <div class="accordion-visual ${visualClass} ${actionType !== 'none' ? 'accordion-clickable' : ''}" data-hl-visual="${idx}">
                ${visualMarkup}
              </div>
              <div class="accordion-details">
                <span class="badge badge-champagne" style="align-self:flex-start;margin-bottom:10px;">${escapeHtml(item.badgeLabel || 'Club Highlight')}</span>
                <h3>${escapeHtml(item.title)}</h3>
                <div class="accordion-date-line">${escapeHtml(item.eventDate)}</div>
                <p class="accordion-desc">${escapeHtml(item.shortDescription)}</p>
                ${ctaHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    const cards = Array.from(accordion.querySelectorAll('.accordion-card'));
    let activeIndex = 0;
    let timerId = null;
    let isPaused = false;
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setActive = (nextIndex) => {
      activeIndex = (nextIndex + cards.length) % cards.length;
      cards.forEach((card, idx) => {
        const isActive = idx === activeIndex;
        card.classList.toggle('is-active', isActive);
        const btn = card.querySelector('.accordion-trigger');
        if (btn) btn.setAttribute('aria-expanded', String(isActive));
      });
    };

    const stopRotation = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const startRotation = () => {
      stopRotation();
      if (prefersReducedMotion || isPaused || cards.length <= 1) return;
      timerId = setInterval(() => {
        setActive(activeIndex + 1);
      }, 4500);
    };

    let resumeTimerId = null;

    const scheduleResume = () => {
      if (resumeTimerId) clearTimeout(resumeTimerId);
      resumeTimerId = setTimeout(() => {
        isPaused = false;
        startRotation();
      }, 7000);
    };

    cards.forEach((card, idx) => {
      const trigger = card.querySelector('.accordion-trigger');
      trigger?.addEventListener('click', (e) => {
        e.stopPropagation();
        setActive(idx);
        isPaused = true;
        stopRotation();
        scheduleResume();
      });

      trigger?.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = (idx + 1) % cards.length;
          setActive(next);
          cards[next].querySelector('.accordion-trigger')?.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = (idx - 1 + cards.length) % cards.length;
          setActive(prev);
          cards[prev].querySelector('.accordion-trigger')?.focus();
        }
      });

      card.addEventListener('click', (e) => {
        if (
          !card.classList.contains('is-active') &&
          !e.target.closest('[data-hl-action]')
        ) {
          setActive(idx);
          isPaused = true;
          stopRotation();
          scheduleResume();
        }
      });
    });

    accordion.querySelectorAll('[data-hl-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = publishedItems[Number(btn.dataset.hlAction)];
        if (item) executeHighlightClickAction(item);
      });
    });

    accordion.querySelectorAll('[data-hl-visual]').forEach((vis) => {
      vis.addEventListener('click', (e) => {
        const idx = Number(vis.dataset.hlVisual);
        const card = cards[idx];
        if (card && card.classList.contains('is-active')) {
          e.stopPropagation();
          executeHighlightClickAction(publishedItems[idx]);
        }
      });
    });

    // Horizontal touch swipe support for mobile & tablet
    let touchStartX = 0;
    let touchStartY = 0;
    accordion.addEventListener(
      'touchstart',
      (e) => {
        isPaused = true;
        stopRotation();
        if (e.touches && e.touches[0]) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    accordion.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            setActive(dx < 0 ? activeIndex + 1 : activeIndex - 1);
          }
        }
        scheduleResume();
      },
      { passive: true }
    );

    accordion.addEventListener('mouseenter', () => {
      if (resumeTimerId) clearTimeout(resumeTimerId);
      isPaused = true;
      stopRotation();
    });
    accordion.addEventListener('mouseleave', () => {
      if (resumeTimerId) clearTimeout(resumeTimerId);
      isPaused = false;
      startRotation();
    });
    accordion.addEventListener('focusin', () => {
      isPaused = true;
      stopRotation();
    });
    accordion.addEventListener('focusout', (e) => {
      if (!accordion.contains(e.relatedTarget)) {
        isPaused = false;
        startRotation();
      }
    });

    startRotation();
  };

  const observeReveals = (elements) => {
    const nodes = Array.from(elements || []);
    if (!nodes.length) return;
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markRevealed = (el, delayMs) => {
      el.classList.add('is-revealed');
      if (prefersReducedMotion) {
        el.classList.add('is-reveal-done');
        return;
      }
      window.setTimeout(() => {
        el.classList.add('is-reveal-done');
      }, 780 + delayMs);
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => markRevealed(el, 0));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delayMs = Number(entry.target.dataset.revealDelay || 0);
            markRevealed(entry.target, delayMs);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    nodes.forEach((el, idx) => {
      const delayMs = Math.min(idx * 115, 460);
      el.dataset.revealDelay = String(delayMs);
      el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      observer.observe(el);
    });
  };

  const observeTeamPosterReveals = (elements) => {
    const nodes = Array.from(elements || []);
    if (!nodes.length) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markRevealed = (el, delayMs) => {
      el.classList.add('is-revealed');
      if (prefersReducedMotion) {
        el.classList.add('is-reveal-done');
        return;
      }
      window.setTimeout(() => {
        el.classList.add('is-reveal-done');
      }, 650 + delayMs);
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => markRevealed(el, 0));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delayMs = Number(entry.target.dataset.revealDelay || 0);
            markRevealed(entry.target, delayMs);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    nodes.forEach((el, idx) => {
      const delayMs = idx * 95;
      el.dataset.revealDelay = String(delayMs);
      el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      observer.observe(el);
    });
  };

  const buildPortraitMedia = (photoUrl, name, role, isPlaceholder) => {
    if (photoUrl) {
      return `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(name)} — ${escapeHtml(role)}" class="rc-photo-fade" loading="lazy" />`;
    }
    const initials = String(name || 'RK')
      .replace(/^rtr\.?\s*/i, '')
      .replace(/^dr\.?\s*/i, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'RK';

    return `
      <div class="leadership-portrait-slot" role="img" aria-label="Portrait placeholder for ${escapeHtml(name)}">
        <span class="leadership-monogram">${escapeHtml(initials)}</span>
        <span class="leadership-slot-note">${isPlaceholder ? 'Editable Placeholder • Admin Upload' : 'Portrait Slot • Admin Upload'}</span>
      </div>
    `;
  };

  const renderDistrictLeaders = (leaders) => {
    const grid = document.getElementById('districtLeadersGrid');
    const dotsWrap = document.getElementById('districtLeadersDots');
    if (!grid) return;

    const displayLeaders =
      leaders && leaders.length
        ? leaders.slice(0, 3)
        : [
            {
              name: '[Editable Placeholder] District Leader 01',
              role: 'RID 3206 DESIGNATION',
              photoUrl: '',
              isPlaceholder: true,
            },
            {
              name: '[Editable Placeholder] District Leader 02',
              role: 'RID 3206 DESIGNATION',
              photoUrl: '',
              isPlaceholder: true,
            },
            {
              name: '[Editable Placeholder] District Leader 03',
              role: 'RID 3206 DESIGNATION',
              photoUrl: '',
              isPlaceholder: true,
            },
          ];

    grid.innerHTML = displayLeaders
      .map(
        (leader) => `
        <article class="district-leader-card">
          <div class="district-leader-media">
            ${buildPortraitMedia(leader.photoUrl, leader.name, leader.role, leader.isPlaceholder)}
          </div>
          <div class="district-leader-info">
            <h3 class="district-leader-name">${escapeHtml(leader.name)}</h3>
            <p class="district-leader-role">${escapeHtml(leader.role)}</p>
          </div>
        </article>`
      )
      .join('');

    const cards = Array.from(grid.querySelectorAll('.district-leader-card'));
    observeReveals(cards);

    if (dotsWrap && cards.length > 1) {
      dotsWrap.innerHTML = cards
        .map(
          (_, i) =>
            `<button type="button" class="district-leader-dot ${i === 0 ? 'is-active' : ''}" data-dl-dot="${i}" aria-label="Show District Leader ${i + 1}"></button>`
        )
        .join('');

      const dots = Array.from(dotsWrap.querySelectorAll('[data-dl-dot]'));
      const setActiveDot = (activeIdx) => {
        dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeIdx));
      };

      dots.forEach((dot) => {
        dot.addEventListener('click', () => {
          const idx = Number(dot.dataset.dlDot);
          const card = cards[idx];
          if (!card) return;
          grid.scrollTo({ left: card.offsetLeft - 4, behavior: 'smooth' });
          setActiveDot(idx);
        });
      });

      let scrollTimer = null;
      grid.addEventListener(
        'scroll',
        () => {
          if (scrollTimer) clearTimeout(scrollTimer);
          scrollTimer = setTimeout(() => {
            const left = grid.scrollLeft;
            let best = 0;
            let bestDist = Infinity;
            cards.forEach((c, idx) => {
              const dist = Math.abs(c.offsetLeft - 4 - left);
              if (dist < bestDist) {
                bestDist = dist;
                best = idx;
              }
            });
            setActiveDot(best);
          }, 60);
        },
        { passive: true }
      );
    }
  };

  const renderTeam = (members) => {
    const allMembers = Array.isArray(members) ? members : [];
    const districtLeaders = allMembers.filter(
      (m) => m.category === 'district_leader'
    );
    const clubTeam = allMembers.filter(
      (m) => m.category !== 'district_leader'
    );

    renderDistrictLeaders(districtLeaders);

    // Ensure all 6 verified core members (4 Office Bearers + Club Advisor + Staff Coordinator) appear without duplicates
    const normalizeName = (s) =>
      String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const seenNames = new Set(clubTeam.map((m) => normalizeName(m.name)));
    const combinedTeam = [...clubTeam];
    (OFFICIAL_CLUB.officeBearers || []).forEach((fallbackMember) => {
      const key = normalizeName(fallbackMember.name);
      if (!seenNames.has(key)) {
        seenNames.add(key);
        combinedTeam.push(fallbackMember);
      }
    });

    // Render dynamic 6-card Team Members poster gallery (6x1 desktop row, 3x2 tablet, 2x3 mobile)
    const teamPosterGrid = document.getElementById('teamMembersGrid');
    if (!teamPosterGrid) return;

    if (!combinedTeam.length) {
      teamPosterGrid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>Team Members Coming Soon</h3>
          <p style="color:var(--text-secondary);margin-bottom:0;">Club administrators can add and publish team members via the Admin Dashboard.</p>
        </div>
      `;
      return;
    }

    const displayedTeam = combinedTeam.slice(0, 6);

    teamPosterGrid.innerHTML = displayedTeam
      .map(
        (m, idx) => `
        <article
          class="team-poster-card"
          role="button"
          tabindex="0"
          data-team-poster-index="${idx}"
          aria-label="View poster for ${escapeHtml(m.name)}${m.role ? ` — ${escapeHtml(m.role)}` : ''}"
        >
          <div class="team-poster-media">
            ${buildPortraitMedia(m.photoUrl, m.name, m.role, m.isPlaceholder)}
          </div>
          <div class="team-poster-caption">
            <h3 class="team-poster-name">${escapeHtml(m.name)}</h3>
            ${m.role ? `<p class="team-poster-role">${escapeHtml(m.role)}</p>` : ''}
          </div>
        </article>`
      )
      .join('');

    observeTeamPosterReveals(teamPosterGrid.querySelectorAll('.team-poster-card'));

    // Clean full-screen poster lightbox with fade + scale, Escape key, and touch interaction
    const lightbox = document.getElementById('teamPosterLightbox');
    const lightboxStage = document.getElementById('teamLightboxStage');
    const lightboxName = document.getElementById('teamLightboxName');
    const lightboxRole = document.getElementById('teamLightboxRole');
    const lightboxClose = document.getElementById('teamLightboxClose');

    if (lightbox && lightboxStage) {
      lightbox._teamMembers = displayedTeam;
    }

    if (lightbox && lightboxStage && !lightbox.dataset.teamBound) {
      lightbox.dataset.teamBound = 'true';
      let currentIdx = 0;
      let lastTrigger = null;
      let touchStartX = 0;
      let touchStartY = 0;

      const renderLightboxSlide = (index) => {
        const items = lightbox._teamMembers || [];
        const count = items.length;
        if (!count) return;
        currentIdx = ((index % count) + count) % count;
        const member = items[currentIdx];

        if (member.photoUrl) {
          lightboxStage.innerHTML = `<img src="${escapeHtml(member.photoUrl)}" alt="${escapeHtml(member.name)} — ${escapeHtml(member.role || 'Team Member')}" />`;
        } else {
          lightboxStage.innerHTML = buildPortraitMedia(
            '',
            member.name,
            member.role,
            member.isPlaceholder
          );
        }
        if (lightboxName) lightboxName.textContent = member.name || '';
        if (lightboxRole) lightboxRole.textContent = member.role || '';
      };

      const openTeamLightbox = (index, triggerEl) => {
        lastTrigger = triggerEl || document.activeElement;
        renderLightboxSlide(index);
        lightbox.setAttribute('aria-hidden', 'false');
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        window.setTimeout(() => lightboxClose?.focus({ preventScroll: true }), 40);
      };

      const closeTeamLightbox = () => {
        if (!lightbox.classList.contains('is-open')) return;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastTrigger && typeof lastTrigger.focus === 'function') {
          lastTrigger.focus({ preventScroll: true });
        }
      };

      teamPosterGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.team-poster-card[data-team-poster-index]');
        if (!card) return;
        openTeamLightbox(Number(card.dataset.teamPosterIndex), card);
      });

      teamPosterGrid.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.team-poster-card[data-team-poster-index]');
        if (!card) return;
        e.preventDefault();
        openTeamLightbox(Number(card.dataset.teamPosterIndex), card);
      });

      lightboxClose?.addEventListener('click', closeTeamLightbox);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeTeamLightbox();
      });

      document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          closeTeamLightbox();
        } else if (e.key === 'ArrowRight') {
          renderLightboxSlide(currentIdx + 1);
        } else if (e.key === 'ArrowLeft') {
          renderLightboxSlide(currentIdx - 1);
        }
      });

      lightbox.addEventListener(
        'touchstart',
        (e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          touchStartX = t.clientX;
          touchStartY = t.clientY;
        },
        { passive: true }
      );

      lightbox.addEventListener(
        'touchend',
        (e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          const dx = t.clientX - touchStartX;
          const dy = t.clientY - touchStartY;
          if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)) {
            renderLightboxSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1);
          } else if (dy > 75 && Math.abs(dy) > Math.abs(dx)) {
            closeTeamLightbox();
          }
        },
        { passive: true }
      );
    }
  };

  // Load dynamic data concurrently with verified offline fallbacks (never fabricated)
  const [
    highlightsRes,
    eventsRes,
    bulletinsRes,
    teamRes,
  ] = await Promise.allSettled([
    request('/highlights'),
    request('/events'),
    request('/bulletins'),
    request('/team'),
  ]);

  if (highlightsRes.status === 'fulfilled') {
    renderHighlightsAccordion(highlightsRes.value.data || [], false);
  } else {
    renderHighlightsAccordion([], true);
  }

  if (window.RKCE_EVENTS_PORTAL && recentEventsPortal) {
    const eventsData =
      eventsRes.status === 'fulfilled'
        ? eventsRes.value.data || []
        : [
            {
              _id: 'installation-2026',
              slug: '5th-installation-ceremony-the-big-bang-theory',
              title: '5th Installation Ceremony — The Big Bang Theory',
              category: 'Installation Ceremony',
              shortSummary:
                'Official 5th Installation Ceremony of the Rotaract Club of KCE under the 2026–2027 theme "Multiverse of Stardom".',
              displayDate: OFFICIAL_CLUB.installationDate,
              venue: 'Karpagam College of Engineering, Coimbatore',
              clickActionType: 'details',
              isPlaceholder: false,
            },
          ];

    const bulletinsData =
      bulletinsRes.status === 'fulfilled'
        ? bulletinsRes.value.data || []
        : [
            {
              _id: 'placeholder-bulletin',
              title: '[Editable Placeholder] Monthly Club Bulletin',
              month: 'September',
              year: 2026,
              rotaryTerm: '2026–2027',
              shortDescription:
                'Connect backend & MongoDB Atlas or upload verified monthly bulletins from the Admin Dashboard.',
              imageUrl: 'assets/images/multiverse-of-stardom-poster.png',
              clickActionType: 'poster',
              isPlaceholder: true,
            },
          ];

    window.RKCE_EVENTS_PORTAL.mount(recentEventsPortal, {
      events: eventsData,
      bulletins: bulletinsData,
      offlineFallback: eventsRes.status !== 'fulfilled',
    });
  }

  renderTeam(
    teamRes.status === 'fulfilled' && (teamRes.value.data || []).length
      ? teamRes.value.data
      : OFFICIAL_CLUB.officeBearers
  );
});
