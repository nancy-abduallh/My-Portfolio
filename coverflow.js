/* ══════════════════════════════════════════════════════════════
   coverflow.js — Motion v15 Powered 3D Projects Coverflow Gallery
   · Uses official `window.Motion` (animate, spring, stagger, wrap)
   · 6 Modes matching motion.dev/ui:
     COVERFLOW · RING · HELIX · SPHERE · GRID · STACK
   · Reads project data live from existing `.project-card` DOM
     (single source of truth for EN/AR i18n, filters, badges, media)
   · Supports drag/swipe with momentum, click-side-card-to-center,
     Shift+wheel / horizontal wheel, keyboard arrows, & video modal
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const MODES = [
    { id: 'coverflow', en: 'COVERFLOW', ar: 'تدفق ثلاثي' },
    { id: 'ring',      en: 'RING',      ar: 'حلقة' },
    { id: 'helix',     en: 'HELIX',     ar: 'حلزون' },
    { id: 'sphere',    en: 'SPHERE',    ar: 'كرة' },
    { id: 'grid',      en: 'GRID',      ar: 'شبكة' },
    { id: 'stack',     en: 'STACK',     ar: 'مكدّس' },
  ];

  const M = () => window.Motion || null;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAr = () => document.documentElement.lang === 'ar';
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function wrapDelta(i, active, n) {
    if (n <= 3) return i - active;
    let d = (i - active) % n;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  }

  function extractProjects() {
    const cards = Array.from(document.querySelectorAll('#projects .projects-grid .project-card'));
    return cards.map((card, idx) => {
      const img = card.querySelector('.media-panel img');
      const vid = card.querySelector('.media-panel video');
      const badgeEl = card.querySelector('.project-star-badge span');
      const titleEl = card.querySelector('.proj-title');
      const descEl = card.querySelector('.proj-desc');
      const tags = Array.from(card.querySelectorAll('.proj-tech .tech-tag')).map(t => t.textContent.trim());
      const linkEl = card.querySelector('.proj-links .proj-link');
      const href = linkEl ? linkEl.getAttribute('href') : '#';

      return {
        id: idx,
        el: card,
        stacks: (card.dataset.stack || '').split(/\s+/).filter(Boolean),
        featured: card.classList.contains('is-featured-project'),
        imgSrc: img ? img.getAttribute('src') : '',
        imgAlt: img ? img.getAttribute('alt') : '',
        vidSrc: vid ? vid.getAttribute('src') : '',
        badgeKey: badgeEl ? badgeEl.getAttribute('data-i18n') : '',
        badgeText: badgeEl ? badgeEl.textContent.trim() : '',
        titleEl,
        descEl,
        badgeEl,
        linkEl,
        tags,
        href,
      };
    });
  }

  function getProjectText(p) {
    return {
      title: p.titleEl ? p.titleEl.textContent.trim() : (p.imgAlt || ''),
      desc: p.descEl ? p.descEl.textContent.trim() : '',
      badge: p.badgeEl ? p.badgeEl.textContent.trim() : p.badgeText,
      liveLabel: p.linkEl ? p.linkEl.textContent.trim() : (isAr() ? 'رابط مباشر' : 'Live Link'),
      hasValidLink: !!(p.href && p.href !== '#' && !p.href.startsWith('javascript:')),
    };
  }

  function init() {
    const section = document.getElementById('projects');
    const grid = section?.querySelector('.projects-grid');
    const filtersBar = section?.querySelector('.proj-filters');
    if (!section || !grid || !filtersBar) return;

    const allProjects = extractProjects();
    if (!allProjects.length) return;

    let currentMode = 'coverflow';
    let currentFilter = 'all';
    let visibleProjects = allProjects.slice();

    // Continuous spring state
    let targetIdx = 0;
    let currentPos = 0;
    let velocity = 0;
    let spherePitch = -0.14;
    let targetPitch = -0.14;
    let lastActiveDiscrete = -1;

    // Drag tracking
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartPos = 0;
    let dragStartPitch = 0;
    let dragMoved = 0;
    let lastMoveX = 0;
    let lastMoveTime = 0;
    let dragVelocity = 0;

    // Animation loop tracking
    let rafId = 0;
    let lastFrame = 0;

    // ── Build DOM shell ────────────────────────────────────────
    const headerBar = document.createElement('div');
    headerBar.className = 'cf-header-bar';
    headerBar.innerHTML = `
      <div class="cf-hatch-strip">
        <span class="cf-live-pill">
          <span class="cf-live-dot"></span>
          <span class="cf-live-text">LIVE · GALLERY</span>
        </span>
      </div>
      <div class="cf-modes" role="tablist" aria-label="Projects view modes">
        <span class="cf-mode-pill" aria-hidden="true"></span>
        ${MODES.map(m => `
          <button type="button" role="tab" class="cf-mode-btn${m.id === 'coverflow' ? ' active' : ''}" data-mode="${m.id}" aria-selected="${m.id === 'coverflow'}">
            ${m.en}
          </button>
        `).join('')}
      </div>
    `;

    const showcase = document.createElement('div');
    showcase.className = 'cf-showcase';
    showcase.setAttribute('tabindex', '0');
    showcase.setAttribute('role', 'region');
    showcase.setAttribute('aria-label', 'Interactive 3D Projects Gallery');
    showcase.innerHTML = `
      <div class="cf-stage mode-coverflow">
        <div class="cf-floor-glow" aria-hidden="true"></div>
        <div class="cf-track"></div>
      </div>

      <div class="cf-dock" aria-live="polite">
        <div class="cf-dock-main">
          <div class="cf-dock-meta">
            <span class="cf-counter">01 / 11</span>
            <span class="cf-dock-badge is-hidden"><i class="fas fa-star"></i><span></span></span>
          </div>
          <h3 class="cf-dock-title"></h3>
          <p class="cf-dock-desc"></p>
          <div class="cf-dock-tags"></div>
        </div>
        <div class="cf-dock-actions">
          <a href="#" target="_blank" rel="noopener" class="cf-action-btn cf-action-btn--live">
            <i class="fas fa-star"></i><span>Live Link</span>
          </a>
          <button type="button" class="cf-action-btn cf-action-btn--video">
            <i class="fas fa-play"></i><span>Watch Demo</span>
          </button>
        </div>
      </div>

      <div class="cf-controls">
        <button type="button" class="cf-nav-btn cf-prev" aria-label="Previous project"><i class="fas fa-arrow-left"></i></button>
        <div class="cf-dots-bar" role="tablist" aria-label="Select project"></div>
        <button type="button" class="cf-nav-btn cf-next" aria-label="Next project"><i class="fas fa-arrow-right"></i></button>
        <div class="cf-hint">Drag · Click side cards · ← →</div>
      </div>
    `;

    // Video preview modal
    const videoModal = document.createElement('div');
    videoModal.className = 'cf-video-modal';
    videoModal.innerHTML = `
      <div class="cf-video-dialog" role="dialog" aria-modal="true">
        <div class="cf-video-top">
          <div class="cf-video-title"></div>
          <button type="button" class="cf-video-close" aria-label="Close video">&times;</button>
        </div>
        <video class="cf-video-el" controls playsinline></video>
      </div>
    `;
    document.body.appendChild(videoModal);

    // Insert cleanly into #projects
    filtersBar.parentNode.insertBefore(headerBar, filtersBar);
    filtersBar.parentNode.insertBefore(showcase, grid);
    section.classList.add('cf-mode-3d');

    // Elements cache
    const modesWrap = headerBar.querySelector('.cf-modes');
    const modePill = headerBar.querySelector('.cf-mode-pill');
    const modeBtns = Array.from(headerBar.querySelectorAll('.cf-mode-btn'));
    const liveText = headerBar.querySelector('.cf-live-text');
    const stage = showcase.querySelector('.cf-stage');
    const track = showcase.querySelector('.cf-track');
    const dotsBar = showcase.querySelector('.cf-dots-bar');
    const counterEl = showcase.querySelector('.cf-counter');
    const dockBadge = showcase.querySelector('.cf-dock-badge');
    const dockBadgeText = dockBadge.querySelector('span');
    const dockTitle = showcase.querySelector('.cf-dock-title');
    const dockDesc = showcase.querySelector('.cf-dock-desc');
    const dockTags = showcase.querySelector('.cf-dock-tags');
    const dockLiveBtn = showcase.querySelector('.cf-action-btn--live');
    const dockLiveText = dockLiveBtn.querySelector('span');
    const dockVideoBtn = showcase.querySelector('.cf-action-btn--video');
    const dockVideoText = dockVideoBtn.querySelector('span');
    const dockEl = showcase.querySelector('.cf-dock');
    const hintEl = showcase.querySelector('.cf-hint');
    const prevBtn = showcase.querySelector('.cf-prev');
    const nextBtn = showcase.querySelector('.cf-next');
    const modalTitle = videoModal.querySelector('.cf-video-title');
    const modalVideo = videoModal.querySelector('.cf-video-el');
    const modalClose = videoModal.querySelector('.cf-video-close');

    let cardNodes = [];
    let dotNodes = [];

    // ── Video Modal helpers ────────────────────────────────────
    function openVideoModal(proj) {
      if (!proj || !proj.vidSrc) return;
      const txt = getProjectText(proj);
      modalTitle.textContent = txt.title;
      modalVideo.src = proj.vidSrc;
      videoModal.classList.add('show');
      modalVideo.play().catch(() => {});
    }

    function closeVideoModal() {
      videoModal.classList.remove('show');
      modalVideo.pause();
      modalVideo.removeAttribute('src');
      modalVideo.load();
    }

    modalClose.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', e => { if (e.target === videoModal) closeVideoModal(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && videoModal.classList.contains('show')) closeVideoModal();
    });

    // Open project's live website link in a new tab (fallback to lightbox if no live URL)
    function openProjectLive(proj) {
      if (!proj) return;
      const href = proj.href ? proj.href.trim() : '';
      if (href && href !== '#' && !href.startsWith('javascript:')) {
        window.open(href, '_blank', 'noopener,noreferrer');
      } else {
        openLightbox(proj);
      }
    }

    // Open full image in existing portfolio lightbox
    function openLightbox(proj) {
      const lb = document.getElementById('lightbox');
      const lbImg = document.getElementById('lightboxImg');
      const lbCap = document.getElementById('lightboxCaption');
      if (!lb || !lbImg || !proj.imgSrc) return;
      lbImg.src = proj.imgSrc;
      if (lbCap) lbCap.textContent = getProjectText(proj).title;
      lb.classList.add('show');
    }

    // ── Sync mode pill with Motion.animate spring ──────────────
    function syncModePill(instant) {
      const active = modesWrap.querySelector('.cf-mode-btn.active');
      if (!active) return;
      const wrapRect = modesWrap.getBoundingClientRect();
      const btnRect = active.getBoundingClientRect();
      const x = btnRect.left - wrapRect.left + modesWrap.scrollLeft;
      const w = btnRect.width;
      const motion = M();
      if (instant || prefersReduced() || !motion?.animate) {
        modePill.style.width = w + 'px';
        modePill.style.transform = `translate3d(${x}px, 0, 0)`;
      } else {
        motion.animate(
          modePill,
          { x, width: w },
          { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }
        );
      }
    }

    // ── Sync bilingual labels ──────────────────────────────────
    function syncLanguage() {
      const ar = isAr();
      liveText.textContent = ar ? 'مباشر · معرض المشاريع' : 'LIVE · GALLERY';
      modeBtns.forEach(btn => {
        const def = MODES.find(m => m.id === btn.dataset.mode);
        if (def) btn.textContent = ar ? def.ar : def.en;
      });
      hintEl.textContent = ar
        ? 'اسحب · اضغط على البطاقات الجانبية · ← →'
        : 'Drag · Click side cards · ← →';
      dockVideoText.textContent = ar ? 'تشغيل الفيديو' : 'Watch Demo';
      prevBtn.querySelector('i').className = ar ? 'fas fa-arrow-right' : 'fas fa-arrow-left';
      nextBtn.querySelector('i').className = ar ? 'fas fa-arrow-left' : 'fas fa-arrow-right';

      // Refresh card captions
      visibleProjects.forEach((p, i) => {
        const node = cardNodes[i];
        if (!node) return;
        const txt = getProjectText(p);
        const t = node.querySelector('.cf-card-title');
        if (t) t.textContent = txt.title;
        const starSpan = node.querySelector('.cf-card-star span');
        if (starSpan) starSpan.textContent = ar ? 'مميز' : 'Featured';
        const qp = node.querySelector('.cf-card-quick-play span');
        if (qp) qp.textContent = ar ? 'فيديو' : 'Demo';
        const ol = node.querySelector('.cf-card-open-hint span');
        if (ol) ol.textContent = ar ? 'فتح الموقع' : 'Open Live';
      });

      syncModePill(true);
      updateDock(true);
    }

    // ── Build Stage Cards & Dots for current filtered set ──────
    function rebuildStage() {
      track.innerHTML = '';
      dotsBar.innerHTML = '';
      cardNodes = [];
      dotNodes = [];

      const ar = isAr();
      visibleProjects.forEach((p, i) => {
        const txt = getProjectText(p);
        const card = document.createElement('div');
        card.className = 'cf-card' + (p.featured ? ' is-featured' : '');
        card.dataset.idx = String(i);
        card.innerHTML = `
          <div class="cf-card-chrome">
            <div class="cf-dots"><span></span><span></span><span></span></div>
            <span class="cf-card-num">${String(i + 1).padStart(2, '0')}</span>
          </div>
          <div class="cf-card-media">
            <img src="${p.imgSrc}" alt="${p.imgAlt || txt.title}" loading="eager" decoding="async"
                 onerror="this.onerror=null;this.src='https://via.placeholder.com/640x360/1a1a1a/f73b20?text=Project';" />
            ${p.featured ? `<span class="cf-card-star"><i class="fas fa-star"></i><span>${ar ? 'مميز' : 'Featured'}</span></span>` : ''}
            ${(p.href && p.href !== '#') || p.vidSrc ? `
              <div class="cf-card-actions-bar">
                ${p.href && p.href !== '#' ? `<button type="button" class="cf-card-open-hint" aria-label="${ar ? 'فتح الموقع' : 'Open Live'}" title="${ar ? 'فتح الموقع' : 'Open Live'}"><i class="fas fa-arrow-up-right-from-square"></i><span>${ar ? 'فتح الموقع' : 'Open Live'}</span></button>` : ''}
                ${p.vidSrc ? `<button type="button" class="cf-card-quick-play" aria-label="${ar ? 'تشغيل الفيديو' : 'Watch Demo'}" title="${ar ? 'تشغيل الفيديو' : 'Watch Demo'}"><i class="fas fa-play"></i><span>${ar ? 'فيديو' : 'Demo'}</span></button>` : ''}
              </div>
            ` : ''}
          </div>
          <div class="cf-card-foot">
            <div class="cf-card-title">${txt.title}</div>
            <div class="cf-card-sub">${p.tags.slice(0, 3).join(' · ')}</div>
          </div>
          <div class="cf-card-shade"></div>
        `;

        const openLiveBtn = card.querySelector('.cf-card-open-hint');
        if (openLiveBtn) {
          openLiveBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dragMoved > 8) return;
            const active = getDiscreteIndex();
            if (i === active) openProjectLive(p);
            else goToIndex(i);
          });
        }

        const quickPlay = card.querySelector('.cf-card-quick-play');
        if (quickPlay) {
          quickPlay.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dragMoved > 8) return;
            openVideoModal(p);
          });
        }

        card.addEventListener('click', (e) => {
          // Handled cleanly in pointerup for drag-safe taps; keep click for keyboard/accessibility!
          if (e.detail === 0) {
            const active = getDiscreteIndex();
            if (i === active) openProjectLive(p);
            else goToIndex(i);
          }
        });
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', txt.title);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const active = getDiscreteIndex();
            if (i === active) openProjectLive(p);
            else goToIndex(i);
          }
        });

        track.appendChild(card);
        cardNodes.push(card);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'cf-dot' + (p.featured ? ' is-featured' : '');
        dot.setAttribute('aria-label', txt.title);
        dot.addEventListener('click', () => goToIndex(i));
        dotsBar.appendChild(dot);
        dotNodes.push(dot);
      });

      targetIdx = 0;
      currentPos = 0;
      velocity = 0;
      lastActiveDiscrete = -1;
      renderPositions();
      updateDock(true);
    }

    function getDiscreteIndex() {
      const n = visibleProjects.length;
      if (!n) return 0;
      if (n <= 3) return clamp(Math.round(targetIdx), 0, n - 1);
      return ((Math.round(targetIdx) % n) + n) % n;
    }

    function goToIndex(i) {
      const n = visibleProjects.length;
      if (!n) return;
      if (n <= 3) {
        targetIdx = clamp(i, 0, n - 1);
      } else {
        // Take shortest path around loop
        const cur = ((targetIdx % n) + n) % n;
        let diff = i - cur;
        if (diff > n / 2) diff -= n;
        if (diff < -n / 2) diff += n;
        targetIdx += diff;
      }
      updateDock(false, getDiscreteIndex());
      startLoop();
    }

    function step(dir) {
      const n = visibleProjects.length;
      if (!n) return;
      if (n <= 3) {
        targetIdx = clamp(Math.round(targetIdx) + dir, 0, n - 1);
      } else {
        targetIdx = Math.round(targetIdx) + dir;
      }
      updateDock(false, getDiscreteIndex());
      startLoop();
    }

    // ── Update Spotlight Dock beneath stage ────────────────────
    function updateDock(instant, explicitIdx) {
      const n = visibleProjects.length;
      if (!n) return;
      const idx = (typeof explicitIdx === 'number' && !Number.isNaN(explicitIdx))
        ? ((explicitIdx % n) + n) % n
        : getDiscreteIndex();
      if (!instant && idx === lastActiveDiscrete) return;
      lastActiveDiscrete = idx;

      const proj = visibleProjects[idx];
      const txt = getProjectText(proj);
      const ar = isAr();

      const applyContent = () => {
        counterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
        if (proj.featured && txt.badge) {
          dockBadge.classList.remove('is-hidden');
          dockBadgeText.textContent = txt.badge;
        } else {
          dockBadge.classList.add('is-hidden');
        }
        dockTitle.textContent = txt.title;
        dockDesc.textContent = txt.desc;
        dockTags.innerHTML = proj.tags.map(t => `<span class="tech-tag">${t}</span>`).join('');

        dockLiveText.textContent = txt.liveLabel;
        if (txt.hasValidLink) {
          dockLiveBtn.href = proj.href;
          dockLiveBtn.classList.remove('is-disabled');
        } else {
          dockLiveBtn.href = '#';
          dockLiveBtn.classList.add('is-disabled');
        }

        if (proj.vidSrc) {
          dockVideoBtn.classList.remove('is-hidden');
          dockVideoBtn.onclick = () => openVideoModal(proj);
        } else {
          dockVideoBtn.classList.add('is-hidden');
          dockVideoBtn.onclick = null;
        }

        dotNodes.forEach((d, k) => d.classList.toggle('active', k === idx));
        cardNodes.forEach((c, k) => c.classList.toggle('is-center', k === idx));
        const activeDot = dotNodes[idx];
        if (activeDot && dotsBar && dotsBar.scrollWidth > dotsBar.clientWidth) {
          const targetScroll = activeDot.offsetLeft - (dotsBar.clientWidth - activeDot.offsetWidth) / 2;
          dotsBar.scrollTo({ left: Math.max(0, targetScroll), behavior: instant ? 'auto' : 'smooth' });
        }
      };

      const motion = M();
      if (instant || prefersReduced() || !motion?.animate) {
        applyContent();
        return;
      }

      applyContent();
      motion.animate(
        [dockTitle, dockDesc, dockTags],
        { opacity: [0.35, 1], y: [6, 0] },
        { duration: 0.28, ease: [0.16, 1, 0.3, 1], delay: motion.stagger ? motion.stagger(0.03) : 0 }
      );
    }

    // ── Exact 3D Geometry per Mode ─────────────────────────────
    function renderPositions() {
      const n = visibleProjects.length;
      if (!n) return;
      const stageW = stage.clientWidth || window.innerWidth;
      const mobile = stageW < 640;

      // Determine closest active index for highlighting while dragging
      const activeIdx = n <= 3
        ? clamp(Math.round(currentPos), 0, n - 1)
        : ((Math.round(currentPos) % n) + n) % n;

      cardNodes.forEach((card, i) => {
        const d = wrapDelta(i, currentPos, n);
        const absD = Math.abs(d);
        const sign = d < 0 ? -1 : d > 0 ? 1 : 0;

        let x = 0, y = 0, z = 0, rotY = 0, rotX = 0, rotZ = 0, scale = 1, op = 1, zIdx = 100, shade = 0;

        if (currentMode === 'coverflow') {
          // Iconic Motion UI Coverflow layered fan — crisp flat z-index stacking!
          const gapFirst = mobile ? Math.min(118, stageW * 0.34) : Math.min(255, stageW * 0.215);
          const gapStep  = mobile ? Math.min(38, stageW * 0.115) : Math.min(92, stageW * 0.082);

          if (absD <= 1) {
            x = d * gapFirst;
            z = -absD * (mobile ? 72 : 130);
            rotY = -d * (mobile ? 30 : 44);
            scale = 1 - absD * (mobile ? 0.15 : 0.11);
            shade = absD * (mobile ? 0.28 : 0.22);
          } else {
            x = sign * (gapFirst + (absD - 1) * gapStep);
            z = -(mobile ? 72 : 130) - (absD - 1) * (mobile ? 30 : 48);
            rotY = -sign * Math.min(56, (mobile ? 30 : 44) + (absD - 1) * 4.5);
            scale = Math.max(0.58, (mobile ? 0.85 : 0.89) - (absD - 1) * 0.065);
            shade = Math.min(0.72, (mobile ? 0.28 : 0.22) + (absD - 1) * 0.14);
          }

          op = absD > (mobile ? 2.5 : 5.5) ? 0 : (absD > (mobile ? 1.8 : 4.2) ? clamp((mobile ? 2.5 : 5.5) - absD, 0, 1) : 1);
          zIdx = Math.round(300 - absD * 22);

        } else if (currentMode === 'ring') {
          // Exact motion.dev/ui RING — radial clock-wheel arc fanning downward!
          const stepDeg = mobile ? 26 : 23;
          const wheelR = mobile ? Math.max(305, stageW * 0.94) : Math.min(790, Math.max(580, stageW * 0.68));
          const yBase = mobile ? -30 : -54;
          const angleDeg = d * stepDeg;
          const angleRad = (angleDeg * Math.PI) / 180;

          x = Math.sin(angleRad) * wheelR;
          y = yBase + (1 - Math.cos(angleRad)) * wheelR;
          z = -absD * (mobile ? 22 : 36);
          rotZ = angleDeg;
          scale = clamp(1 - absD * (mobile ? 0.07 : 0.045), 0.72, 1.0);
          const maxVisible = mobile ? 2.15 : 3.1;
          op = absD > maxVisible ? 0 : (absD > maxVisible - 0.65 ? clamp((maxVisible - absD) / 0.65, 0, 1) : 1);
          shade = clamp(absD * (mobile ? 0.16 : 0.12), 0, 0.48);
          zIdx = Math.round(300 - absD * 24);

        } else if (currentMode === 'helix') {
          // Exact motion.dev/ui HELIX — vertical corkscrew spiral around Y axis!
          const stepDeg = mobile ? 68 : 66;
          const angleDeg = d * stepDeg;
          const angleRad = (angleDeg * Math.PI) / 180;
          const radius = mobile ? Math.min(118, stageW * 0.34) : Math.min(340, stageW * 0.295);
          const stepY = mobile ? 52 : 62;
          const depthCos = Math.cos(angleRad); // +1 front, -1 back

          x = Math.sin(angleRad) * radius;
          y = d * stepY;
          z = depthCos * (mobile ? 56 : 120) - (mobile ? 56 : 120);
          rotY = Math.sin(angleRad) * (mobile ? -18 : -24);
          rotX = -d * (mobile ? 1.2 : 1.6);
          const depthNorm = (depthCos + 1) / 2;
          scale = clamp((mobile ? 0.56 : 0.62) + depthNorm * (mobile ? 0.44 : 0.38) - absD * 0.04, 0.50, 1.0);
          const maxVisible = mobile ? 2.85 : 4.2;
          op = absD > maxVisible ? 0 : clamp((mobile ? 0.36 : 0.36) + depthNorm * 0.64 - Math.max(0, absD - 2.0) * 0.32, 0, 1);
          shade = clamp((1 - depthNorm) * 0.44 + absD * 0.08, 0, 0.64);
          zIdx = Math.round(160 + depthCos * 90 - absD * 14);

        } else if (currentMode === 'sphere') {
          // Even Fibonacci distribution rotated by currentPos & spherePitch
          const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
          const thetaBase = Math.PI * (1 + Math.sqrt(5)) * i;
          const yaw = thetaBase - (currentPos * 0.58);
          const radius = mobile ? Math.min(126, stageW * 0.35) : Math.min(265, stageW * 0.25);

          const sx = Math.sin(phi) * Math.sin(yaw);
          const sy = Math.cos(phi);
          const sz = Math.sin(phi) * Math.cos(yaw);

          const cp = Math.cos(spherePitch);
          const sp = Math.sin(spherePitch);
          const py = sy * cp - sz * sp;
          const pz = sy * sp + sz * cp;

          x = sx * radius * (mobile ? 1.12 : 1.45);
          y = py * radius * (mobile ? 0.86 : 0.88);
          z = pz * (mobile ? 76 : 150) - 36;
          const depthNorm = (pz + 1) / 2;
          scale = (mobile ? 0.54 : 0.58) + depthNorm * (mobile ? 0.46 : 0.48);
          op = (mobile ? 0.22 : 0.26) + depthNorm * (mobile ? 0.78 : 0.74);
          shade = (1 - depthNorm) * 0.62;
          rotY = (Math.atan2(sx, pz) * 180) / Math.PI * (mobile ? 0.20 : 0.36);
          rotX = -py * (mobile ? 7 : 11);
          zIdx = Math.round(150 + pz * 120);

        } else if (currentMode === 'stack') {
          if (d < -0.95) {
            x = -stageW * 0.58;
            y = 14;
            z = -100;
            rotZ = -14;
            scale = 0.84;
            op = 0;
            zIdx = 20;
          } else if (d < 0) {
            // Smooth exit fade when swiping top card off left (no sudden vanish pop!)
            const exit = Math.min(1, -d);
            x = d * (mobile ? 160 : 210);
            y = exit * 12;
            z = -exit * 60;
            rotZ = d * 12;
            scale = 1 - exit * 0.1;
            op = clamp(1 - exit * 1.1, 0, 1);
            shade = exit * 0.35;
            zIdx = 310;
          } else {
            const k = d;
            const rotDir = i % 2 === 0 ? 1 : -1;
            x = k * (mobile ? 9 : 22);
            y = k * (mobile ? -5 : -10);
            z = -k * (mobile ? 34 : 54);
            rotZ = k === 0 ? 0 : rotDir * Math.min(mobile ? 7.5 : 10, k * (mobile ? 2.0 : 2.6));
            scale = Math.max(0.72, 1 - k * 0.055);
            op = k > (mobile ? 3.5 : 4.6) ? 0 : clamp(1 - k * (mobile ? 0.18 : 0.14), 0, 1);
            shade = Math.min(0.55, k * 0.12);
            zIdx = Math.round(300 - k * 25);
          }
        }

        // Per-card perspective keeps crisp 3D angles while flat track strictly obeys z-index!
        const persp = currentMode === 'ring' ? (mobile ? 1200 : 1650) : (mobile ? 1050 : 1400);
        card.style.transform =
          `perspective(${persp}px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) ` +
          `scale(${scale.toFixed(3)})`;
        card.style.opacity = op.toFixed(3);
        card.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
        card.style.zIndex = String(zIdx);
        card.style.setProperty('--cf-shade', shade.toFixed(3));
        card.style.pointerEvents = op > 0.15 ? 'auto' : 'none';
        card.classList.toggle('is-center', i === activeIdx);
      });

      // Keep Spotlight Dock & active dot 100% synced live while dragging/swiping!
      if (isDragging && activeIdx !== lastActiveDiscrete) {
        updateDock(false, activeIdx);
      }
    }

    // ── Smooth Frame-Rate-Independent Spring Physics Loop ─────
    function tick(now) {
      if (currentMode === 'grid') {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - (lastFrame || now)) / 1000 || 0.016);
      lastFrame = now;

      if (prefersReduced()) {
        currentPos = targetIdx;
        spherePitch = targetPitch;
        velocity = 0;
        renderPositions();
        updateDock(false, getDiscreteIndex());
        rafId = 0;
        return;
      }

      if (!isDragging) {
        // Exponential damping never zeros out velocity on slow mobile frames!
        const stiffness = currentMode === 'sphere' ? 120 : 185;
        const damping = currentMode === 'sphere' ? 14 : 18;
        const force = (targetIdx - currentPos) * stiffness;
        velocity = (velocity + force * dt) * Math.exp(-damping * dt);
        currentPos += velocity * dt;
        spherePitch += (targetPitch - spherePitch) * (1 - Math.exp(-8 * dt));

        // Update dock live the moment visual center crosses onto next card!
        const visualIdx = visibleProjects.length <= 3
          ? clamp(Math.round(currentPos), 0, visibleProjects.length - 1)
          : ((Math.round(currentPos) % visibleProjects.length) + visibleProjects.length) % visibleProjects.length;
        if (visualIdx !== lastActiveDiscrete) {
          updateDock(false, visualIdx);
        }

        if (Math.abs(targetIdx - currentPos) < 0.002 && Math.abs(velocity) < 0.008 && Math.abs(targetPitch - spherePitch) < 0.003) {
          currentPos = targetIdx;
          spherePitch = targetPitch;
          velocity = 0;
          renderPositions();
          updateDock(false, getDiscreteIndex());
          rafId = 0;
          return;
        }
      } else {
        spherePitch += (targetPitch - spherePitch) * (1 - Math.exp(-14 * dt));
      }

      renderPositions();
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && currentMode !== 'grid') {
        lastFrame = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    // Pointer Drag / Touch Swipe (direction-locked so vertical mobile scroll NEVER glitches cards!)
    let pointerCaptured = false;
    let activePointerId = null;
    let gestureAxis = '';

    stage.addEventListener('pointerdown', (e) => {
      if (currentMode === 'grid') return;
      if (e.target.closest('button, a')) return;
      isDragging = true;
      pointerCaptured = false;
      gestureAxis = '';
      activePointerId = e.pointerId;
      dragMoved = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastMoveX = e.clientX;
      lastMoveTime = performance.now();
      dragVelocity = 0;
      dragStartPos = currentPos;
      dragStartPitch = targetPitch;
      velocity = 0;
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));

      // Lock axis on first real movement: yield immediately to vertical page scrolling!
      if (!gestureAxis && dragMoved > 8) {
        if (currentMode !== 'sphere' && Math.abs(dy) > Math.abs(dx) * 1.1) {
          gestureAxis = 'y';
          isDragging = false;
          return;
        }
        gestureAxis = 'x';
      }

      if (gestureAxis === 'x' && !pointerCaptured && Math.abs(dx) > 8) {
        pointerCaptured = true;
        stage.classList.add('is-dragging');
        stage.setPointerCapture?.(activePointerId);
        startLoop();
      }
      if (!pointerCaptured) return;

      const now = performance.now();
      const dt = Math.max(8, now - lastMoveTime);
      dragVelocity = (e.clientX - lastMoveX) / dt;
      lastMoveX = e.clientX;
      lastMoveTime = now;

      const sensitivity = currentMode === 'sphere' ? 210 : (stage.clientWidth < 640 ? 150 : 230);
      currentPos = dragStartPos - dx / sensitivity;
      if (currentMode === 'sphere') {
        targetPitch = clamp(dragStartPitch + dy / 280, -0.65, 0.65);
      }
      if (visibleProjects.length <= 3) {
        currentPos = clamp(currentPos, -0.35, visibleProjects.length - 0.65);
      }
      renderPositions();
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      const wasDrag = pointerCaptured || dragMoved > 10;
      const wasCancelled = e && e.type === 'pointercancel';
      isDragging = false;
      pointerCaptured = false;
      gestureAxis = '';
      stage.classList.remove('is-dragging');
      if (activePointerId !== null) {
        try { stage.releasePointerCapture?.(activePointerId); } catch {}
        activePointerId = null;
      }

      // If browser canceled touch for vertical scroll, settle quietly to nearest card without flying!
      if (wasCancelled) {
        dragVelocity = 0;
        velocity = 0;
        targetIdx = visibleProjects.length <= 3
          ? clamp(Math.round(currentPos), 0, visibleProjects.length - 1)
          : Math.round(currentPos);
        updateDock(false, getDiscreteIndex());
        startLoop();
        return;
      }

      if (!wasDrag && e && typeof e.clientX === 'number') {
        // Direct tap/click on ANY side project card -> bring straight to center!
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const openLive = hit?.closest('.cf-card-open-hint');
        const quickPlay = hit?.closest('.cf-card-quick-play');
        const hitCard = hit?.closest('.cf-card');
        if (openLive && hitCard) {
          const idx = parseInt(hitCard.dataset.idx, 10);
          if (!Number.isNaN(idx) && visibleProjects[idx]) {
            const active = getDiscreteIndex();
            if (idx === active) openProjectLive(visibleProjects[idx]);
            else goToIndex(idx);
          }
          return;
        }
        if (quickPlay && hitCard) {
          const idx = parseInt(hitCard.dataset.idx, 10);
          if (!Number.isNaN(idx) && visibleProjects[idx]) {
            openVideoModal(visibleProjects[idx]);
          }
          return;
        }
        if (hitCard) {
          const idx = parseInt(hitCard.dataset.idx, 10);
          if (!Number.isNaN(idx)) {
            const active = getDiscreteIndex();
            if (idx === active) {
              openProjectLive(visibleProjects[idx]);
            } else {
              goToIndex(idx);
            }
          }
        }
        return;
      }

      // Momentum projection for snappy flicks
      const momentum = clamp(-dragVelocity * 2.1, -2.5, 2.5);
      const projected = currentPos + momentum;
      const n = visibleProjects.length;
      if (n <= 3) {
        targetIdx = clamp(Math.round(projected), 0, n - 1);
      } else {
        targetIdx = Math.round(projected);
      }
      velocity = -dragVelocity * 2.5;
      updateDock(false, getDiscreteIndex());
      startLoop();
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', (e) => { if (isDragging && pointerCaptured) endDrag(e); });

    // ── Gentle horizontal wheel / shift+wheel navigation ───────
    let wheelLock = false;
    stage.addEventListener('wheel', (e) => {
      if (currentMode === 'grid') return;
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15;
      if (!horiz && !e.shiftKey) return; // Never hijack normal vertical scrolling!
      e.preventDefault();
      if (wheelLock) return;
      wheelLock = true;
      const dir = (horiz ? e.deltaX : e.deltaY) > 0 ? 1 : -1;
      step(dir);
      setTimeout(() => { wheelLock = false; }, 190);
    }, { passive: false });

    // ── Prev / Next & Keyboard ─────────────────────────────────
    prevBtn.addEventListener('click', () => step(isAr() ? 1 : -1));
    nextBtn.addEventListener('click', () => step(isAr() ? -1 : 1));

    showcase.addEventListener('keydown', (e) => {
      if (currentMode === 'grid') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(isAr() ? 1 : -1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(isAr() ? -1 : 1); }
    });

    // ── Mode Switcher ──────────────────────────────────────────
    function setMode(mode) {
      if (mode === currentMode) return;
      currentMode = mode;

      modeBtns.forEach(b => {
        const active = b.dataset.mode === mode;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      syncModePill(false);

      if (mode === 'grid') {
        section.classList.remove('cf-mode-3d');
        section.classList.add('cf-mode-grid');
        // Motion spring stagger entrance for Grid cards!
        const motion = M();
        const visibleGridCards = Array.from(grid.querySelectorAll('.project-card:not(.filter-hide)'));
        visibleGridCards.forEach(c => {
          c.classList.add('visible');
          c.style.opacity = '1';
        });
        if (motion?.animate && !prefersReduced() && window.innerWidth > 768) {
          motion.animate(
            visibleGridCards,
            { opacity: [0, 1], y: [24, 0], scale: [0.96, 1] },
            {
              duration: 0.55,
              ease: [0.16, 1, 0.3, 1],
              delay: motion.stagger ? motion.stagger(0.055) : 0
            }
          );
        }
      } else {
        section.classList.remove('cf-mode-grid');
        section.classList.add('cf-mode-3d');
        stage.className = 'cf-stage mode-' + mode;
        velocity = 0;
        renderPositions();
        startLoop();
      }
    }

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setMode(btn.dataset.mode);
        btn.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      });
    });

    // ── Sync with existing Project Category Filter Bar ─────────
    const origPFilter = window.pFilter;
    window.pFilter = function (btn, stack) {
      currentFilter = stack;
      if (typeof origPFilter === 'function') {
        origPFilter(btn, stack);
      }
      visibleProjects = stack === 'all'
        ? allProjects.slice()
        : allProjects.filter(p => p.stacks.includes(stack));

      if (!visibleProjects.length) visibleProjects = allProjects.slice();
      rebuildStage();

      if (currentMode !== 'grid') {
        renderPositions();
      }
    };

    // ── Resize & Language Listeners (ignore mobile URL-bar height shifts!) ──
    let lastStageW = stage.clientWidth;
    window.addEventListener('resize', () => {
      const nextW = stage.clientWidth;
      if (Math.abs(nextW - lastStageW) > 1) {
        lastStageW = nextW;
        syncModePill(true);
        renderPositions();
      }
    }, { passive: true });

    window.addEventListener('langChanged', () => {
      setTimeout(syncLanguage, 80);
    });

    // Keep headerBar & showcase ALWAYS visible (removed repeating motion.inView opacity reset
    // that made projects flicker/disappear on mobile scroll & URL bar shifts!)
    headerBar.style.opacity = '1';
    showcase.style.opacity = '1';

    // Wait for fonts/layout then lock initial pill position
    rebuildStage();
    syncLanguage();
    requestAnimationFrame(() => syncModePill(true));
    window.addEventListener('portfolioReady', () => setTimeout(() => {
      lastStageW = stage.clientWidth;
      syncModePill(true);
      renderPositions();
    }, 150));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
