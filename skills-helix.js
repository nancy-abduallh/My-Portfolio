/* ══════════════════════════════════════════════════════════════
   skills-helix.js — Interactive 3D Helix / Slider / Grid Skills
   · Powered by Motion v15 (`window.Motion`) spring physics
   · Reads skill cards live from `.skills-grid .skill-card`
     (single source of truth for EN/AR i18n!)
   · Default mode: HELIX (echoing motion.dev/ui HELIX tab!)
   · Drag/swipe, click-any-side-card-to-center, arrows, wheel
   · Also tags current Experience roles + injects chapter indices
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const MODES = [
    { id: 'helix',  en: 'HELIX',  ar: 'حلزون' },
    { id: 'slider', en: 'SLIDER', ar: 'شريط' },
    { id: 'grid',   en: 'GRID',   ar: 'شبكة' },
  ];

  // Subtle curated accent colors per skill domain (stays in warm coral/amber palette!)
  const ACCENTS = [
    { main: '#f73b20', soft: 'rgba(247, 59, 32, 0.30)' },
    { main: '#ff6f3c', soft: 'rgba(255, 111, 60, 0.28)' },
    { main: '#ff9f43', soft: 'rgba(255, 159, 67, 0.28)' },
    { main: '#ff5263', soft: 'rgba(255, 82, 99, 0.28)' },
    { main: '#ff785a', soft: 'rgba(255, 120, 90, 0.30)' },
    { main: '#ffa94d', soft: 'rgba(255, 169, 77, 0.26)' },
    { main: '#f7593e', soft: 'rgba(247, 89, 62, 0.28)' },
  ];

  const M = () => window.Motion || null;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAr = () => document.documentElement.lang === 'ar';
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function wrapDelta(i, active, n) {
    let d = (i - active) % n;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  }

  /* ── Enhance Work Experience Cards (chapter index + CURRENT pulse) */
  function enhanceExperience() {
    document.querySelectorAll('#experience .timeline-item').forEach((item, idx) => {
      item.classList.toggle('exp-left', idx % 2 === 0);
      item.classList.toggle('exp-right', idx % 2 === 1);
      item.classList.toggle('exp-first', idx === 0);
      if (!item.querySelector('.exp-num-tag')) {
        const num = document.createElement('span');
        num.className = 'exp-num-tag';
        num.setAttribute('aria-hidden', 'true');
        num.textContent = String(idx + 1).padStart(2, '0');
        item.appendChild(num);
      }
      const period = item.querySelector('.tl-period')?.textContent || '';
      if (/present|حتى الآن|الآن/i.test(period)) {
        item.classList.add('is-current');
      }
    });
  }

  function extractSkills() {
    return Array.from(document.querySelectorAll('#skills .skills-grid .skill-card')).map((card, i) => {
      const iconEl = card.querySelector('.skill-icon i');
      const catEl = card.querySelector('.skill-cat');
      const titleEl = card.querySelector('.skill-title');
      const tags = Array.from(card.querySelectorAll('.skill-tags .tag')).map(t => ({
        text: t.textContent.trim(),
        hot: t.classList.contains('tag-hot'),
      }));
      return {
        idx: i,
        iconClass: iconEl ? iconEl.className : 'fas fa-code',
        catEl,
        titleEl,
        tags,
        accent: ACCENTS[i % ACCENTS.length],
      };
    });
  }

  function initSkillsShowcase() {
    const section = document.getElementById('skills');
    const grid = section?.querySelector('.skills-grid');
    if (!section || !grid) return;

    const skills = extractSkills();
    if (!skills.length) return;

    let currentMode = 'helix';
    let targetIdx = 0;
    let currentPos = 0;
    let velocity = 0;
    let rafId = 0;
    let lastFrame = 0;

    // Drag tracking (drag-safe clicks!)
    let isDragging = false;
    let pointerCaptured = false;
    let activePointerId = null;
    let dragStartX = 0;
    let dragMoved = 0;
    let lastMoveX = 0;
    let lastMoveTime = 0;
    let dragVelocity = 0;
    let dragStartPos = 0;

    const headerBar = document.createElement('div');
    headerBar.className = 'sk-header-bar';
    headerBar.innerHTML = `
      <div class="sk-hatch">
        <span class="sk-live-pill">
          <span class="sk-live-dot"></span>
          <span class="sk-live-text">LIVE · STACK</span>
        </span>
      </div>
      <div class="sk-modes" role="tablist" aria-label="Skills view modes">
        <span class="sk-mode-pill" aria-hidden="true"></span>
        ${MODES.map(m => `
          <button type="button" role="tab" class="sk-mode-btn${m.id === 'helix' ? ' active' : ''}" data-mode="${m.id}" aria-selected="${m.id === 'helix'}">${m.en}</button>
        `).join('')}
      </div>
    `;

    const showcase = document.createElement('div');
    showcase.className = 'sk-showcase';
    showcase.setAttribute('tabindex', '0');
    showcase.setAttribute('role', 'region');
    showcase.setAttribute('aria-label', 'Interactive 3D Technical Skills Helix');
    showcase.innerHTML = `
      <div class="sk-stage mode-helix">
        <div class="sk-floor-glow" aria-hidden="true"></div>
        <div class="sk-track"></div>
      </div>
      <div class="sk-controls">
        <button type="button" class="sk-nav-btn sk-prev" aria-label="Previous skill"><i class="fas fa-arrow-left"></i></button>
        <div class="sk-dots"></div>
        <button type="button" class="sk-nav-btn sk-next" aria-label="Next skill"><i class="fas fa-arrow-right"></i></button>
        <div class="sk-active-readout">01 / 07 · DRAG OR CLICK SIDE CARDS</div>
      </div>
    `;

    grid.parentNode.insertBefore(headerBar, grid);
    grid.parentNode.insertBefore(showcase, grid);
    section.classList.add('sk-mode-3d');

    const modesWrap = headerBar.querySelector('.sk-modes');
    const modePill = headerBar.querySelector('.sk-mode-pill');
    const modeBtns = Array.from(headerBar.querySelectorAll('.sk-mode-btn'));
    const liveText = headerBar.querySelector('.sk-live-text');
    const stage = showcase.querySelector('.sk-stage');
    const track = showcase.querySelector('.sk-track');
    const dotsWrap = showcase.querySelector('.sk-dots');
    const readout = showcase.querySelector('.sk-active-readout');
    const prevBtn = showcase.querySelector('.sk-prev');
    const nextBtn = showcase.querySelector('.sk-next');

    const plates = [];
    const dots = [];

    skills.forEach((s, i) => {
      const cat = s.catEl ? s.catEl.textContent.trim() : '';
      const title = s.titleEl ? s.titleEl.textContent.trim() : '';
      const plate = document.createElement('div');
      plate.className = 'sk-plate';
      plate.dataset.idx = String(i);
      plate.style.setProperty('--sk-accent', s.accent.main);
      plate.style.setProperty('--sk-accent-soft', s.accent.soft);
      plate.innerHTML = `
        <div class="sk-plate-top">
          <div class="sk-plate-icon"><i class="${s.iconClass}"></i></div>
          <div class="sk-plate-meta">
            <span class="sk-plate-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="sk-plate-count">${String(s.tags.length).padStart(2, '0')} ${isAr() ? 'مهارة' : 'SKILLS'}</span>
          </div>
        </div>
        <div class="sk-plate-cat">${cat}</div>
        <div class="sk-plate-title">${title}</div>
        <div class="sk-plate-tags">
          ${s.tags.map(t => `<span class="sk-chip${t.hot ? ' is-hot' : ''}">${t.text}</span>`).join('')}
        </div>
        <div class="sk-plate-shade"></div>
      `;
      track.appendChild(plate);
      plates.push(plate);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'sk-dot';
      dot.setAttribute('aria-label', title);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function syncModePill(instant) {
      const active = modesWrap.querySelector('.sk-mode-btn.active');
      if (!active) return;
      const wr = modesWrap.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      const x = ar.left - wr.left + modesWrap.scrollLeft;
      const w = ar.width;
      const motion = M();
      if (instant || prefersReduced() || !motion?.animate) {
        modePill.style.width = w + 'px';
        modePill.style.transform = `translate3d(${x}px, 0, 0)`;
      } else {
        motion.animate(modePill, { x, width: w }, { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 });
      }
    }

    function getActiveIdx() {
      const n = skills.length;
      return ((Math.round(targetIdx) % n) + n) % n;
    }

    let lastActiveSkill = -1;

    function updateReadout(explicitIdx) {
      const n = skills.length;
      const idx = (typeof explicitIdx === 'number' && !Number.isNaN(explicitIdx))
        ? ((explicitIdx % n) + n) % n
        : getActiveIdx();
      if (idx === lastActiveSkill && readout.textContent) return;
      lastActiveSkill = idx;
      const s = skills[idx];
      const title = s.titleEl ? s.titleEl.textContent.trim() : '';
      const hint = isAr() ? 'اسحب أو اضغط على البطاقات' : 'Drag or click cards';
      readout.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')} · ${title} · ${hint}`;
      dots.forEach((d, k) => d.classList.toggle('active', k === idx));
      const activeDot = dots[idx];
      if (activeDot && dotsWrap && dotsWrap.scrollWidth > dotsWrap.clientWidth) {
        const targetScroll = activeDot.offsetLeft - (dotsWrap.clientWidth - activeDot.offsetWidth) / 2;
        dotsWrap.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
      }
    }

    function render() {
      const n = skills.length;
      const w = stage.clientWidth || window.innerWidth;
      const mobile = w < 640;
      const activeIdx = ((Math.round(currentPos) % n) + n) % n;

      plates.forEach((plate, i) => {
        const d = wrapDelta(i, currentPos, n);
        const absD = Math.abs(d);
        let x = 0, y = 0, z = 0, rotY = 0, rotX = 0, scale = 1, op = 1, zIdx = 100, shade = 0;

        if (currentMode === 'helix') {
          // Matches motion.dev/ui HELIX spiral — crisp outward fan, ZERO center overlap on mobile!
          if (mobile) {
            const gapX = Math.min(258, w * 0.68);
            x = d * gapX;
            z = -absD * 110;
            y = d * 22;
            rotY = -d * 24;
            rotX = -d * 1.8;
            scale = clamp(1 - absD * 0.16, 0.72, 1.0);
            op = absD > 2.15 ? 0 : clamp(1 - absD * 0.34, 0, 1);
            shade = clamp(absD * 0.32, 0, 0.72);
            zIdx = Math.round(300 - absD * 50);
          } else {
            const stepDeg = 44;
            const ang = (d * stepDeg * Math.PI) / 180;
            const radius = Math.min(410, w * 0.36);
            x = Math.sin(ang) * radius;
            z = Math.cos(ang) * radius - radius;
            y = d * 48;
            rotY = -d * stepDeg * 0.62;
            rotX = -d * 2.2;
            scale = clamp(1 - absD * 0.095, 0.64, 1.0);
            op = absD > 3.5 ? 0 : clamp(1.08 - absD * 0.24, 0.18, 1);
            shade = clamp(absD * 0.22, 0, 0.64);
            zIdx = Math.round(300 - absD * 40);
          }
        } else if (currentMode === 'slider') {
          // Sleek horizontal panoramic 3D card ribbon
          const gap = mobile ? Math.min(268, w * 0.74) : Math.min(395, w * 0.34);
          x = d * gap;
          z = -absD * (mobile ? 85 : 95);
          rotY = -d * (mobile ? 18 : 22);
          scale = clamp(1 - absD * 0.13, 0.70, 1);
          op = absD > (mobile ? 2.1 : 3.4) ? 0 : clamp(1.04 - absD * 0.28, 0, 1);
          shade = clamp(absD * 0.26, 0, 0.64);
          zIdx = Math.round(300 - absD * 40);
        }

        plate.style.transform =
          `perspective(${mobile ? 1050 : 1350}px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        plate.style.opacity = op.toFixed(3);
        plate.style.zIndex = String(zIdx);
        plate.style.setProperty('--sk-shade', shade.toFixed(3));
        plate.style.pointerEvents = op > 0.18 ? 'auto' : 'none';
        plate.classList.toggle('is-center', i === activeIdx);
      });

      // Keep readout & active dot synced live while dragging/swiping!
      if (isDragging && activeIdx !== lastActiveSkill) {
        updateReadout(activeIdx);
      }
    }

    function tick(now) {
      if (currentMode === 'grid') { rafId = 0; return; }
      const dt = Math.min(0.05, (now - (lastFrame || now)) / 1000 || 0.016);
      lastFrame = now;

      if (prefersReduced()) {
        currentPos = targetIdx;
        velocity = 0;
        render();
        updateReadout(getActiveIdx());
        rafId = 0;
        return;
      }

      if (!isDragging) {
        // Exponential damping never stalls on slow mobile frames!
        const force = (targetIdx - currentPos) * 180;
        velocity = (velocity + force * dt) * Math.exp(-17 * dt);
        currentPos += velocity * dt;

        const visualIdx = ((Math.round(currentPos) % skills.length) + skills.length) % skills.length;
        if (visualIdx !== lastActiveSkill) {
          updateReadout(visualIdx);
        }

        if (Math.abs(targetIdx - currentPos) < 0.002 && Math.abs(velocity) < 0.008) {
          currentPos = targetIdx;
          velocity = 0;
          render();
          updateReadout(getActiveIdx());
          rafId = 0;
          return;
        }
      }
      render();
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && currentMode !== 'grid') {
        lastFrame = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function goTo(i) {
      const n = skills.length;
      const cur = ((targetIdx % n) + n) % n;
      let diff = i - cur;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      targetIdx += diff;
      updateReadout(getActiveIdx());
      startLoop();
    }

    function step(dir) {
      targetIdx = Math.round(targetIdx) + dir;
      updateReadout(getActiveIdx());
      startLoop();
    }

    // Drag-safe & direction-locked pointer handlers (yield cleanly to vertical scroll!)
    let dragStartY = 0;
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
      velocity = 0;
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));

      if (!gestureAxis && dragMoved > 8) {
        if (Math.abs(dy) > Math.abs(dx) * 1.1) {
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
      currentPos = dragStartPos - dx / (stage.clientWidth < 640 ? 150 : 225);
      render();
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
      if (wasCancelled) {
        dragVelocity = 0;
        velocity = 0;
        targetIdx = Math.round(currentPos);
        updateReadout(getActiveIdx());
        startLoop();
        return;
      }
      if (!wasDrag && e && typeof e.clientX === 'number') {
        const hitPlate = document.elementFromPoint(e.clientX, e.clientY)?.closest('.sk-plate');
        if (hitPlate) {
          const idx = parseInt(hitPlate.dataset.idx, 10);
          if (!Number.isNaN(idx)) goTo(idx);
        }
        return;
      }
      const proj = currentPos + clamp(-dragVelocity * 1.9, -2, 2);
      targetIdx = Math.round(proj);
      velocity = -dragVelocity * 2.2;
      updateReadout(getActiveIdx());
      startLoop();
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    prevBtn.addEventListener('click', () => step(isAr() ? 1 : -1));
    nextBtn.addEventListener('click', () => step(isAr() ? -1 : 1));
    showcase.addEventListener('keydown', (e) => {
      if (currentMode === 'grid') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(isAr() ? 1 : -1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(isAr() ? -1 : 1); }
    });

    let wheelLock = false;
    stage.addEventListener('wheel', (e) => {
      if (currentMode === 'grid') return;
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1;
      if (!horiz && !e.shiftKey) return;
      e.preventDefault();
      if (wheelLock) return;
      wheelLock = true;
      step((horiz ? e.deltaX : e.deltaY) > 0 ? 1 : -1);
      setTimeout(() => { wheelLock = false; }, 200);
    }, { passive: false });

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
        section.classList.remove('sk-mode-3d');
        section.classList.add('sk-mode-grid');
        const cards = Array.from(grid.querySelectorAll('.skill-card'));
        cards.forEach(c => c.classList.add('visible'));
        const motion = M();
        if (motion?.animate && !prefersReduced()) {
          motion.animate(
            cards,
            { opacity: [0, 1], y: [22, 0], scale: [0.95, 1] },
            { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: motion.stagger ? motion.stagger(0.05) : 0 }
          );
        }
      } else {
        section.classList.remove('sk-mode-grid');
        section.classList.add('sk-mode-3d');
        stage.className = 'sk-stage mode-' + mode;
        velocity = 0;
        const motion = M();
        if (motion?.animate && !prefersReduced()) {
          motion.animate(stage, { opacity: [0.55, 1], scale: [0.96, 1] }, { duration: 0.42, ease: [0.16, 1, 0.3, 1] });
        }
        render();
        startLoop();
      }
    }

    modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));

    function syncLang() {
      const ar = isAr();
      liveText.textContent = ar ? 'مباشر · المهارات التقنية' : 'LIVE · STACK';
      modeBtns.forEach(b => {
        const def = MODES.find(m => m.id === b.dataset.mode);
        if (def) b.textContent = ar ? def.ar : def.en;
      });
      prevBtn.querySelector('i').className = ar ? 'fas fa-arrow-right' : 'fas fa-arrow-left';
      nextBtn.querySelector('i').className = ar ? 'fas fa-arrow-left' : 'fas fa-arrow-right';
      skills.forEach((s, i) => {
        const p = plates[i];
        p.querySelector('.sk-plate-cat').textContent = s.catEl ? s.catEl.textContent.trim() : '';
        p.querySelector('.sk-plate-title').textContent = s.titleEl ? s.titleEl.textContent.trim() : '';
        p.querySelector('.sk-plate-count').textContent = `${String(s.tags.length).padStart(2, '0')} ${ar ? 'مهارة' : 'SKILLS'}`;
      });
      syncModePill(true);
      lastActiveSkill = -1;
      updateReadout(getActiveIdx());
    }

    window.addEventListener('resize', () => { syncModePill(true); render(); }, { passive: true });
    window.addEventListener('langChanged', () => setTimeout(syncLang, 80));
    window.addEventListener('portfolioReady', () => setTimeout(() => { syncModePill(true); render(); }, 160));

    render();
    syncLang();
    requestAnimationFrame(() => syncModePill(true));
  }

  function boot() {
    enhanceExperience();
    initSkillsShowcase();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
