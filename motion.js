/* ══════════════════════════════════════════════════════════════
   motion.js — Signature Visual Effects & Animation Engine
   · Editorial shutter preloader synced with hero entry & counters
   · Bidirectional hide-and-appear scroll choreography (zero flicker)
   · Single-rAF scroll engine: GPU progress rail, hero parallax,
     smart navbar hide/reveal, & live scroll-drawn career timeline
   · Sliding indicator pills (Navbar, Project/Gallery filters, Media tabs)
   · Linear-style cursor spotlight borders across cards
   · Upgraded ambient ember constellation canvas
   · Context-aware custom cursor (PREVIEW / VIEW / OPEN / PLAY)
   · GPU magnetic buttons & active click ripples
   · Circular View-Transition ripple for Light/Dark theme switch
   · Smooth EN/AR language fade transition
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── 1. INJECT AMBIENT ORBS & DECORATIVE ELEMENTS ─────────── */
  function injectAmbience() {
    const hero = document.getElementById('hero');
    if (hero && !hero.querySelector('.fx-orb--hero')) {
      const orb = document.createElement('div');
      orb.className = 'fx-orb fx-orb--hero';
      orb.setAttribute('aria-hidden', 'true');
      hero.insertBefore(orb, hero.firstChild);
    }

    const projects = document.getElementById('projects');
    if (projects && !projects.querySelector('.fx-orb--projects')) {
      const orb = document.createElement('div');
      orb.className = 'fx-orb fx-orb--projects';
      orb.setAttribute('aria-hidden', 'true');
      projects.insertBefore(orb, projects.firstChild);
    }

    const contact = document.getElementById('contact');
    if (contact && !contact.querySelector('.fx-orb--contact')) {
      const orb = document.createElement('div');
      orb.className = 'fx-orb fx-orb--contact';
      orb.setAttribute('aria-hidden', 'true');
      contact.insertBefore(orb, contact.firstChild);
    }

    const timeline = document.querySelector('#experience .timeline');
    if (timeline && !timeline.querySelector('.tl-progress-bar')) {
      const bar = document.createElement('div');
      bar.className = 'tl-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      timeline.insertBefore(bar, timeline.firstChild);
    }
  }

  /* ── 2. PRELOADER (owned by standalone loader.js for frame-1 start) ─ */

  /* ── 3. BIDIRECTIONAL HIDE-AND-APPEAR CHOREOGRAPHY ────────── */
  function initBidirectionalReveals() {
    const revealSel = [
      '.reveal',
      '.timeline-item',
      '.project-card',
      '.skill-card',
      '.cert-item',
      '.gi',
      '.edu-card',
      '.c-method',
      '.about-profile-card',
      '.detail-item',
      '.section-header',
      '.gold-divider'
    ].join(', ');

    const targets = Array.from(document.querySelectorAll(revealSel));
    if (!targets.length) return;

    // Immediately show elements already inside viewport (never leave visible cards dimmed)
    const showVisibleNow = () => {
      const vh = window.innerHeight;
      targets.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < vh + 40 && r.bottom > -40) {
          if (el.classList.contains('gold-divider')) el.classList.add('fx-in');
          else if (!el.classList.contains('filter-hide')) {
            el.classList.add('visible');
            el.querySelectorAll('.lang-fill').forEach(b => { if (b.dataset.w) b.style.width = b.dataset.w + '%'; });
          }
        }
      });
    };

    // Assign directional variety & smooth staggered delays
    const staggerGroups = [
      '.skills-grid > *',
      '.projects-grid > *',
      '.gallery-grid > *',
      '.cert-list > *',
      '.contact-methods > *',
      '.about-details > *',
      '.edu-grid > *',
      '.timeline > .timeline-item'
    ];
    staggerGroups.forEach(sel => {
      document.querySelectorAll(sel).forEach((el, idx) => {
        el.style.setProperty('--fx-delay', `${(idx % 6) * 0.075}s`);
      });
    });

    // Subtle left/right alternating entrances on desktop
    if (window.matchMedia('(min-width: 769px)').matches) {
      document.querySelectorAll('.about-profile-card').forEach(el => el.classList.add('fx-from-left'));
      document.querySelectorAll('.about-content-col.reveal').forEach(el => el.classList.add('fx-from-right'));
      document.querySelectorAll('.contact-grid > .reveal:first-child').forEach(el => el.classList.add('fx-from-left'));
      document.querySelectorAll('.contact-grid > .reveal:last-child').forEach(el => el.classList.add('fx-from-right'));
      document.querySelectorAll('.edu-card').forEach((el, idx) => {
        el.classList.add(idx % 2 === 0 ? 'fx-from-left' : 'fx-from-right');
      });
      document.querySelectorAll('.timeline-item').forEach(el => el.classList.add('fx-from-left'));
      document.querySelectorAll('.gi').forEach(el => el.classList.add('fx-from-scale'));
    }

    if (prefersReduced() || !('IntersectionObserver' in window)) {
      targets.forEach(el => {
        el.classList.add(el.classList.contains('gold-divider') ? 'fx-in' : 'visible');
        el.querySelectorAll('.lang-fill').forEach(b => { b.style.width = b.dataset.w + '%'; });
      });
      return;
    }

    const showEl = (el) => {
      if (el.classList.contains('gold-divider')) {
        el.classList.add('fx-in');
        return;
      }
      if (el.classList.contains('filter-hide')) return;
      el.classList.remove('fx-from-exit-up');
      el.classList.add('visible');
      el.querySelectorAll('.lang-fill').forEach(b => {
        if (b.dataset.w) b.style.width = b.dataset.w + '%';
      });
    };

    const hideEl = (el, aboveViewport) => {
      if (el.classList.contains('gold-divider')) {
        el.classList.remove('fx-in');
        return;
      }
      // Keep filtered-out project cards untouched
      if (el.classList.contains('filter-hide')) return;
      el.classList.remove('visible');
      el.classList.toggle('fx-from-exit-up', aboveViewport);
      el.querySelectorAll('.lang-fill').forEach(b => {
        b.style.width = '0%';
      });
    };

    // Main enter observer (triggers cleanly as elements enter view)
    const enterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          showEl(entry.target);
        }
      });
    }, {
      threshold: 0.04,
      rootMargin: '0px 0px -18px 0px'
    });

    // Separate hide observer below the fold (replayable hide-and-appear without blanking read sections!)
    const hideObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) {
          const rect = entry.boundingClientRect;
          if (rect.top > window.innerHeight + 140) {
            hideEl(entry.target, false);
          }
        }
      });
    }, {
      threshold: 0,
      rootMargin: '160px 0px 120px 0px'
    });

    targets.forEach(el => {
      enterObs.observe(el);
      hideObs.observe(el);
    });
    showVisibleNow();
    window.addEventListener('portfolioReady', showVisibleNow, { once: true });
  }

  /* ── 4. SLIDING INDICATOR PILLS ───────────────────────────── */
  function createSlidingPill(containerSel, itemSel, pillClass, opts) {
    const container = document.querySelector(containerSel);
    if (!container) return null;

    let pill = container.querySelector('.' + pillClass);
    if (!pill) {
      pill = document.createElement('span');
      pill.className = pillClass;
      pill.setAttribute('aria-hidden', 'true');
      container.insertBefore(pill, container.firstChild);
    }
    container.classList.add('has-pill');

    const update = () => {
      const active = container.querySelector(itemSel + '.active');
      if (!active || active.offsetWidth === 0) {
        pill.style.opacity = '0';
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      const x = aRect.left - cRect.left + container.scrollLeft;
      const y = aRect.top - cRect.top + container.scrollTop;
      const w = aRect.width;
      const h = aRect.height;

      if (opts && opts.verticalCenter) {
        pill.style.width = w + 'px';
        pill.style.transform = `translate3d(${x}px, -50%, 0)`;
      } else if (opts && opts.fillHeight) {
        pill.style.width = w + 'px';
        pill.style.transform = `translate3d(${x}px, 0, 0)`;
      } else {
        pill.style.width = w + 'px';
        pill.style.height = h + 'px';
        pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      pill.style.opacity = '1';
    };

    // Observe resize & mutations cleanly
    if ('ResizeObserver' in window) {
      new ResizeObserver(update).observe(container);
    }
    window.addEventListener('resize', update, { passive: true });
    requestAnimationFrame(update);
    return { update, container, pill };
  }

  function initAllSlidingPills() {
    const navPill = createSlidingPill('#navbar .nav-links', 'a', 'nav-sliding-pill', { verticalCenter: true });
    const projFilterPill = createSlidingPill('.proj-filters', '.pf-btn', 'filter-sliding-pill', {});
    const galFilterPill = createSlidingPill('.gallery-filters', '.gf-btn', 'filter-sliding-pill', {});

    // Media tab sliding pills for every project card
    const mtabPills = [];
    document.querySelectorAll('.mtabs').forEach(tabs => {
      let pill = tabs.querySelector('.mtab-sliding-pill');
      if (!pill) {
        pill = document.createElement('span');
        pill.className = 'mtab-sliding-pill';
        pill.setAttribute('aria-hidden', 'true');
        tabs.insertBefore(pill, tabs.firstChild);
      }
      tabs.classList.add('has-pill');

      const update = () => {
        const active = tabs.querySelector('.mtab.active');
        if (!active || active.offsetWidth === 0) return;
        pill.style.width = active.offsetWidth + 'px';
        pill.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
      };
      mtabPills.push(update);
      requestAnimationFrame(update);
    });

    const syncAll = () => {
      navPill?.update();
      projFilterPill?.update();
      galFilterPill?.update();
      mtabPills.forEach(fn => fn());
    };

    window.addEventListener('resize', syncAll, { passive: true });
    window.addEventListener('langChanged', () => setTimeout(syncAll, 60));
    window.addEventListener('filterApplied', () => {
      projFilterPill?.update();
      galFilterPill?.update();
    });
    window.addEventListener('mediaSwapped', () => {
      mtabPills.forEach(fn => fn());
    });
    window.addEventListener('portfolioReady', () => setTimeout(syncAll, 120));

    return { navPill, syncAll };
  }

  /* ── 5. SINGLE-rAF SCROLL ENGINE ──────────────────────────── */
  function initScrollEngine(pills) {
    const progressEl = document.getElementById('scrollProgress');
    const nav = document.getElementById('navbar');
    const hero = document.getElementById('hero');
    const heroInner = hero?.querySelector('.jh-inner');
    const heroVideoWrap = hero?.querySelector('.jh-video-wrap');
    const tlBar = document.querySelector('#experience .tl-progress-bar');
    const tlWrap = document.querySelector('#experience .timeline');
    const tlItems = Array.from(document.querySelectorAll('#experience .timeline-item'));
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-links a, .sidebar-nav a, .capsule-links a'));
    const sidebar = document.getElementById('mobileSidebar');

    let lastY = window.scrollY;
    let lastActiveId = '';
    let navHovered = false;
    let ticking = false;

    // Cache layout offsets to eliminate forced reflows during scroll!
    let cachedDocH = 1;
    let cachedHeroH = 800;
    let sectionOffsets = [];
    let tlTop = 0;
    let tlBottom = 0;

    function measureLayout() {
      const vh = window.innerHeight;
      cachedDocH = Math.max(1, document.documentElement.scrollHeight - vh);
      cachedHeroH = hero ? (hero.offsetHeight || vh) : vh;
      sectionOffsets = sections.map(s => ({ id: s.id, top: s.offsetTop }));
      if (tlWrap) {
        const r = tlWrap.getBoundingClientRect();
        tlTop = r.top + window.scrollY;
        tlBottom = tlTop + r.height;
      }
    }
    measureLayout();
    window.addEventListener('resize', measureLayout, { passive: true });
    window.addEventListener('load', measureLayout, { passive: true });
    window.addEventListener('langChanged', () => setTimeout(measureLayout, 80));

    nav?.addEventListener('mouseenter', () => { navHovered = true; nav.classList.remove('nav-hidden'); });
    nav?.addEventListener('mouseleave', () => { navHovered = false; });

    function update() {
      ticking = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;

      // 1) GPU scroll progress rail
      if (progressEl) {
        const p = Math.min(1, Math.max(0, sy / cachedDocH));
        progressEl.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // 2) Smart navbar hide on deep downward scroll, show immediately on scroll up
      const sidebarOpen = sidebar?.classList.contains('open');
      const delta = sy - lastY;
      if (nav) {
        if (sy < 320 || sidebarOpen || navHovered) {
          nav.classList.remove('nav-hidden');
        } else if (delta > 10) {
          nav.classList.add('nav-hidden');
        } else if (delta < -6) {
          nav.classList.remove('nav-hidden');
        }
      }
      lastY = sy;

      // 3) Sync nav sliding pill when active section changes (zero layout reads!)
      let cur = '';
      for (let i = 0; i < sectionOffsets.length; i++) {
        if (sy >= sectionOffsets[i].top - 280) cur = sectionOffsets[i].id;
      }
      if (cur !== lastActiveId) {
        lastActiveId = cur;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
        pills?.navPill?.update();
      }

      if (prefersReduced()) return;

      // 4) Hero scroll parallax depth & smooth fade-out (desktop full-bleed only)
      if (hero && heroInner && window.innerWidth > 960) {
        if (sy < cachedHeroH * 1.15) {
          const p = Math.min(1, Math.max(0, sy / cachedHeroH));
          heroInner.style.transform = `translate3d(0, ${(p * 56).toFixed(1)}px, 0)`;
          heroInner.style.opacity = String(Math.max(0, 1 - p * 1.18).toFixed(3));
        }
      } else if (heroInner && heroInner.style.transform) {
        heroInner.style.transform = '';
        heroInner.style.opacity = '';
      }

      // 5) Live scroll-drawn career timeline beam (skip DOM reads when off-screen!)
      if (tlWrap && tlBar && sy + vh > tlTop - 160 && sy < tlBottom + 160) {
        const r = tlWrap.getBoundingClientRect();
        const triggerY = vh * 0.62;
        const progress = Math.min(1, Math.max(0, (triggerY - r.top) / Math.max(1, r.height)));
        tlBar.style.transform = `scaleY(${progress.toFixed(4)})`;

        for (let i = 0; i < tlItems.length; i++) {
          const item = tlItems[i];
          const dot = item.querySelector('.tl-dot');
          if (!dot) continue;
          const dr = dot.getBoundingClientRect();
          item.classList.toggle('dot-lit', dr.top + dr.height / 2 <= triggerY + 12);
        }
      }
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    requestAnimationFrame(update);
  }

  /* ── 6. LINEAR-STYLE CURSOR SPOTLIGHT BORDERS ─────────────── */
  function initSpotlightCards() {
    if (!isFinePointer() || prefersReduced()) return;

    const selectors = [
      '.project-card',
      '.skill-card',
      '.edu-card',
      '.cert-item',
      '.timeline-item',
      '.c-method',
      '.about-profile-card',
      '.contact-form'
    ];
    const cards = document.querySelectorAll(selectors.join(', '));
    cards.forEach(card => {
      card.classList.add('fx-spot-card');
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx-mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--sx-my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* ── 7. CONTEXT-AWARE GPU CUSTOM CURSOR ───────────────────── */
  function initCursor() {
    const cur = document.getElementById('cur');
    const curR = document.getElementById('curR');
    if (!cur || !curR || !isFinePointer() || prefersReduced()) return;

    let mx = -100, my = -100, rx = -100, ry = -100;
    let visible = false;

    const setHidden = (hide) => {
      cur.classList.toggle('is-hidden', hide);
      curR.classList.toggle('is-hidden', hide);
    };
    setHidden(true);

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        setHidden(false);
      }
      cur.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
    }, { passive: true });

    document.addEventListener('mouseleave', () => { visible = false; setHidden(true); });
    document.addEventListener('mouseenter', () => { visible = true; setHidden(false); });
    document.addEventListener('mousedown', () => curR.classList.add('is-down'));
    document.addEventListener('mouseup', () => curR.classList.remove('is-down'));

    const HOVER_SEL = 'a,button,.pf-btn,.gf-btn,.mtab,.soc-btn,.tag,.tech-tag,.c-method,.cert-item,.skill-card,.edu-card';

    document.addEventListener('mouseover', (e) => {
      const target = e.target;
      const isAr = document.documentElement.lang === 'ar';

      if (target.closest('.media-wrap video')) {
        curR.dataset.label = isAr ? 'تشغيل' : 'PLAY';
        curR.classList.add('is-labeled');
        cur.classList.add('is-labeled');
      } else if (target.closest('.project-card .media-wrap img') || target.closest('.cf-card.is-center .cf-card-media')) {
        curR.dataset.label = isAr ? 'فتح' : 'OPEN';
        curR.classList.add('is-labeled');
        cur.classList.add('is-labeled');
      } else if (target.closest('.cf-card:not(.is-center)')) {
        curR.dataset.label = isAr ? 'تركيز' : 'FOCUS';
        curR.classList.add('is-labeled');
        cur.classList.add('is-labeled');
      } else if (target.closest('.gi')) {
        curR.dataset.label = isAr ? 'عرض' : 'VIEW';
        curR.classList.add('is-labeled');
        cur.classList.add('is-labeled');
      } else if (target.closest('.proj-link')) {
        curR.dataset.label = isAr ? 'فتح' : 'OPEN';
        curR.classList.add('is-labeled');
        cur.classList.add('is-labeled');
      } else {
        curR.classList.remove('is-labeled');
        cur.classList.remove('is-labeled');
        curR.classList.toggle('is-hover', !!target.closest(HOVER_SEL));
      }
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      curR.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ── 8. UPGRADED EMBER CONSTELLATION CANVAS ───────────────── */
  function initParticles() {
    const cv = document.getElementById('particles');
    if (!cv || prefersReduced()) return;
    const cx = cv.getContext('2d');
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const count = isMobile ? 26 : 58;
    const linkDist = isMobile ? 0 : 128;

    let w = 0, h = 0, running = true;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (!isMobile) {
      window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
      window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
    }

    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      o: Math.random() * 0.32 + 0.09,
      phase: Math.random() * Math.PI * 2
    }));

    let tick = 0;
    function draw() {
      if (!running) return;
      tick += 0.015;
      cx.clearRect(0, 0, w, h);

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const rgb = isDark ? '255,104,84' : '247,59,32';

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        // Gentle cursor attraction on desktop
        if (!isMobile && mouse.x > -1000) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 1) {
            p.x -= (dx / dist) * 0.28;
            p.y -= (dy / dist) * 0.28;
          }
        }

        const pulse = 0.72 + Math.sin(tick + p.phase) * 0.28;
        cx.beginPath();
        cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        cx.fillStyle = `rgba(${rgb},${(p.o * pulse).toFixed(3)})`;
        cx.fill();

        // Delicate constellation connections
        if (linkDist > 0) {
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < linkDist) {
              const alpha = (1 - dist / linkDist) * (isDark ? 0.14 : 0.085);
              cx.beginPath();
              cx.moveTo(p.x, p.y);
              cx.lineTo(q.x, q.y);
              cx.strokeStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
              cx.lineWidth = 0.75;
              cx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(draw);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        running = false;
      } else if (!running) {
        running = true;
        requestAnimationFrame(draw);
      }
    });

    requestAnimationFrame(draw);
  }

  /* ── 9. GPU MAGNETIC BUTTONS & CLICK RIPPLES ──────────────── */
  function initMagneticAndRipples() {
    const fine = isFinePointer() && !prefersReduced();
    if (fine) {
      const magSel = '.btn, .jh-btn, .jh-store, .proj-link, .soc-btn, .whatsapp-btn, .back-top, .jeton-quick-chat';
      document.querySelectorAll(magSel).forEach(el => {
        el.addEventListener('mousemove', e => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.16;
          const y = (e.clientY - r.top - r.height / 2) * 0.22;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        });
        el.addEventListener('mouseleave', () => {
          el.style.transform = '';
        });
      });
    }

    // Active click ripple on primary & pill buttons
    const rippleSel = '.jh-btn, .btn, .proj-link, .pf-btn, .gf-btn, .c-btn';
    document.addEventListener('pointerdown', (e) => {
      if (prefersReduced()) return;
      const btn = e.target.closest(rippleSel);
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip = document.createElement('span');
      rip.className = 'fx-ripple';
      rip.style.width = rip.style.height = size + 'px';
      rip.style.left = (e.clientX - r.left - size / 2) + 'px';
      rip.style.top = (e.clientY - r.top - size / 2) + 'px';
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove());
    });
  }

  /* ── 10. THEME TOGGLE CIRCULAR RIPPLE (View Transitions API) */
  window.fxThemeTransition = function (originEl, applyFn) {
    if (!document.startViewTransition || prefersReduced()) {
      applyFn();
      return;
    }

    const r = originEl?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r ? r.top + r.height / 2 : window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      applyFn();
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 580,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  };

  /* ── 11. BOOT ─────────────────────────────────────────────── */
  function boot() {
    injectAmbience();
    initBidirectionalReveals();
    const pills = initAllSlidingPills();
    initScrollEngine(pills);
    initSpotlightCards();
    initCursor();
    initParticles();
    initMagneticAndRipples();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
