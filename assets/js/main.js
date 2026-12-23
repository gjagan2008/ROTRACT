/* ==========================================================================
   GLOBAL INITIALIZATION: NAV TOGGLE, ROYAL CINEMATIC MOTION & MODAL HELPERS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.RKCE_UI) {
    window.RKCE_UI.renderHeader();
    window.RKCE_UI.renderFooter();
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Close open modals on Escape or backdrop click
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document
        .querySelectorAll('.modal-backdrop.is-open')
        .forEach((modal) => modal.classList.remove('is-open'));
    }
  });

  // Royal Cinematic Motion System (Public Pages)
  const isAdminPage =
    document.body.classList.contains('admin-body') ||
    window.location.pathname.includes('/admin');

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bindPhotoFades = (root = document) => {
    root.querySelectorAll('img.rc-photo-fade:not([data-rc-photo-bound])').forEach((img) => {
      img.dataset.rcPhotoBound = '1';
      const markLoaded = () => img.classList.add('is-loaded');
      if (img.complete) {
        markLoaded();
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markLoaded, { once: true });
      }
    });
  };

  if (isAdminPage || prefersReducedMotion || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((node) => node.classList.add('is-visible'));
    document.querySelectorAll('img.rc-photo-fade').forEach((img) => img.classList.add('is-loaded'));
    window.RKCE_MOTION = { observeTree: () => {} };
    return;
  }

  document.documentElement.classList.add('rkce-motion-ready');

  const isExcludedZone = (el) =>
    !el ||
    Boolean(
      el.closest(
        '#rotaractPrayerSection, .hero-wheel-backdrop, .site-header, .modal-backdrop, #teamPosterLightbox, #portalPosterLightbox'
      )
    ) ||
    Boolean(el.closest('#highlightsAccordion') && el.id !== 'highlightsAccordion') ||
    Boolean(el.closest('#recentEventsPortal') && el.id !== 'recentEventsPortal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add('is-inview');
        if (target.classList.contains('reveal')) {
          target.classList.add('is-visible');
        }
        if (target.classList.contains('rc-anim-card')) {
          const delayMs = Number(target.dataset.rcDelay || 0);
          window.setTimeout(() => {
            target.classList.add('is-reveal-done');
          }, 780 + delayMs);
        }
        revealObserver.unobserve(target);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  const registerElement = (el, className, delayMs = 0) => {
    if (!el || el.dataset.rcBound === '1' || isExcludedZone(el)) return;
    el.dataset.rcBound = '1';
    el.classList.add(className);
    if (delayMs > 0) {
      el.dataset.rcDelay = String(delayMs);
      el.style.setProperty('--rc-delay', `${delayMs}ms`);
    }
    revealObserver.observe(el);
  };

  const applySectionTextStagger = (container) => {
    if (!container || isExcludedZone(container)) return;
    if (container.classList.contains('reveal')) {
      container.classList.add('rc-reveal-handled');
    }

    const eyebrow = container.querySelector(':scope > .eyebrow, :scope > .breadcrumb');
    const heading = container.querySelector(':scope > h1, :scope > h2, :scope > h3');
    const lead = container.querySelector(':scope > .lead');
    const copyNodes = container.querySelectorAll(
      ':scope > p:not(.lead), :scope > ul:not(.nav-links):not(.footer-links)'
    );
    const actionNodes = Array.from(container.children).filter(
      (child) =>
        child.classList.contains('hero-cta-row') ||
        child.classList.contains('btn') ||
        (child.tagName === 'DIV' && Boolean(child.querySelector(':scope > .btn')))
    );

    if (eyebrow) registerElement(eyebrow, 'rc-anim-eyebrow', 0);
    if (heading) registerElement(heading, 'rc-anim-heading', eyebrow ? 90 : 0);
    if (lead) registerElement(lead, 'rc-anim-sub', 170);

    copyNodes.forEach((node, idx) => {
      registerElement(node, 'rc-anim-copy', 220 + idx * 75);
    });

    actionNodes.forEach((node) => {
      if (node.closest('.card') || node.closest('.social-box')) return;
      registerElement(node, 'rc-anim-actions', 290);
    });
  };

  const observeTree = (root = document) => {
    bindPhotoFades(root);

    // 1. Staggered editorial text containers
    const textBlocks = root.querySelectorAll(
      '.hero-stardom-grid > div:first-child, .page-hero .container, .about-intro-block, .section-header > div:first-child, .section-header-center, .district-leaders-heading-group, .section-burgundy .grid > div:first-child, .detail-panel'
    );
    textBlocks.forEach((container) => {
      if (container.parentElement?.classList.contains('reveal')) {
        container.parentElement.classList.add('rc-reveal-handled');
      }
      applySectionTextStagger(container);
    });

    // Standalone header buttons (.section-header > .btn) and View More wrap
    root
      .querySelectorAll('.section-header > .btn, .team-view-more-wrap')
      .forEach((el) => {
        if (el.classList.contains('reveal')) el.classList.add('rc-reveal-handled');
        registerElement(el, 'rc-anim-actions', 180);
      });

    // 2. Card media and detail image frames
    root
      .querySelectorAll('.card-media, .detail-image-frame')
      .forEach((media) => {
        if (media.closest('.rc-anim-card')) {
          registerElement(media, 'rc-media-reveal', 80);
        } else {
          registerElement(media, 'rc-media-reveal', 140);
        }
      });

    // 3. Staggered Card Entrances (skipping District Leaders & Team Members which manage their own)
    const cardContainers = new Set();
    const cards = Array.from(
      root.querySelectorAll(
        '.card, .highlight-card, .stat-card, .detail-panel, .faq-item, .social-box, .filter-toolbar, .empty-state'
      )
    ).filter((card) => !isExcludedZone(card) && card.dataset.rcBound !== '1');

    cards.forEach((card) => {
      const parent = card.parentElement;
      if (parent) cardContainers.add(parent);
    });

    cardContainers.forEach((parent) => {
      const siblings = Array.from(parent.children).filter(
        (child) =>
          child.matches(
            '.card, .highlight-card, .stat-card, .detail-panel, .faq-item, .social-box, .filter-toolbar, .empty-state'
          ) &&
          !isExcludedZone(child) &&
          child.dataset.rcBound !== '1'
      );
      siblings.forEach((card, idx) => {
        const delay = Math.min(idx * 115, 690);
        registerElement(card, 'rc-anim-card', delay);
      });
    });

    // Fallback for any standalone .reveal wrapper (such as #highlightsAccordion)
    root.querySelectorAll('.reveal:not(.rc-reveal-handled)').forEach((node) => {
      registerElement(node, 'is-inview-trigger', 0);
    });
  };

  observeTree(document);

  const mainEl = document.querySelector('main') || document.body;
  let pendingScan = false;
  if ('MutationObserver' in window && mainEl) {
    const domObserver = new MutationObserver(() => {
      if (pendingScan) return;
      pendingScan = true;
      window.requestAnimationFrame(() => {
        pendingScan = false;
        observeTree(mainEl);
        bindPhotoFades(document);
      });
    });
    domObserver.observe(document.body, { childList: true, subtree: true });
  }

  window.RKCE_MOTION = { observeTree };
});
