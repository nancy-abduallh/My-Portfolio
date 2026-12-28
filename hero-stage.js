/* ══════════════════════════════════════════════════════════════
   hero-stage.js — Interactive 3D Hero Video Showcase & Canvas FX
   · Swaps desktop 16:9 & mobile 4:3 bespoke 3D looping videos
   · Syncs mobile video sharply into rounded 4:3 showcase window
     with ZERO DOM reparenting & ZERO playback interruption
   · 4 interactive orbiting pillar hotspots linked by a live laser
     targeting beam to the crystal core (EN/AR + click/hover/tap)
   · Interactive video controls dock: Play/Pause, live clickable
     progress scrubber, Speed (1×/1.5×/0.5×), Stage Mode
     (ORBIT/HYPER/FOCUS) & Energy Pulse Burst shockwave
   · Drag-to-orbit / pointer parallax / click-core burst sparks
   · Auto-pauses off-screen & hidden tab; honours reduced motion
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileMQ = window.matchMedia('(max-width: 960px)');
  const isMobile = () => mobileMQ.matches;
  const isAr = () => document.documentElement.lang === 'ar';

  const VIDEOS = {
    desktop: {
      src: 'assets/videos/hero-cinematic-v3.mp4',
      poster: 'assets/videos/hero-cinematic-v3-poster.jpg',
    },
    mobile: {
      src: 'assets/videos/hero-cinematic-v3-mobile.mp4',
      poster: 'assets/videos/hero-cinematic-v3-mobile-poster.jpg',
    },
  };

  const PILLARS = [
    {
      id: 'frontend',
      num: '01',
      icon: 'fas fa-layer-group',
      rgb: '247, 59, 32',
      accent: '#f73b20',
      accent2: '#ffd166',
      href: '#projects',
      en: { short: 'Next.js & TS', kicker: 'FRONTEND · SSR & SEO', title: 'Next.js 15 & TypeScript', sub: 'App Router · React · Tailwind · 99 Lighthouse', cta: 'Projects' },
      ar: { short: 'Next.js · TS', kicker: 'الواجهة الأمامية · SSR', title: 'Next.js 15 & TypeScript', sub: 'React · Tailwind · أداء فائق وتجربة سلسة', cta: 'المشاريع' },
    },
    {
      id: 'backend',
      num: '02',
      icon: 'fas fa-server',
      rgb: '255, 184, 72',
      accent: '#ffb848',
      accent2: '#ff7d54',
      href: '#experience',
      en: { short: 'Laravel & APIs', kicker: 'BACKEND · SCALABLE SYSTEMS', title: 'Laravel, MySQL & Docker', sub: 'RESTful APIs · Auth · MyFatoorah · Caching', cta: 'Experience' },
      ar: { short: 'Laravel · APIs', kicker: 'الأنظمة الخلفية · قابلة للتوسع', title: 'Laravel · MySQL · Docker', sub: 'REST APIs · بوابات دفع · تحسين الأداء', cta: 'الخبرات' },
    },
    {
      id: 'ai',
      num: '03',
      icon: 'fas fa-brain',
      rgb: '74, 212, 255',
      accent: '#4ad4ff',
      accent2: '#ffd166',
      href: '#skills',
      en: { short: 'AI & RAG', kicker: 'APPLIED AI · LLMs & NLP', title: 'Generative AI & RAG', sub: 'Prompt Eng · Fine-Tuning · Computer Vision', cta: 'Skills' },
      ar: { short: 'الذكاء الاصطناعي', kicker: 'ذكاء اصطناعي تطبيقي · LLMs', title: 'تطبيقات الذكاء الاصطناعي وRAG', sub: 'هندسة الأوامر · NLP · الرؤية الحاسوبية', cta: 'المهارات' },
    },
    {
      id: 'motion',
      num: '04',
      icon: 'fas fa-cube',
      rgb: '255, 98, 152',
      accent: '#ff6298',
      accent2: '#ffd166',
      href: '#projects',
      en: { short: '3D & Motion', kicker: 'INTERACTIVE · WEBGL & UX', title: 'Three.js & Motion UI', sub: 'Coverflow 3D · Shaders · Smooth 60fps FX', cta: 'Showcase' },
      ar: { short: 'ثلاثي الأبعاد', kicker: 'تفاعلية · 3D وحركة', title: 'Three.js & Motion UI', sub: 'تصاميم سينمائية · حركة سلسة 60fps', cta: 'المعرض' },
    },
  ];

  const SPEEDS = [1, 1.5, 0.5];
  const MODES = [
    { id: 'orbit', en: 'ORBIT', ar: 'مدار' },
    { id: 'hyper', en: 'HYPER', ar: 'فائق' },
    { id: 'focus', en: 'FOCUS', ar: 'تركيز' },
  ];

  function swapVideoVariant(video, forceMobile) {
    if (!video) return;
    const cfg = forceMobile ? VIDEOS.mobile : VIDEOS.desktop;
    const source = video.querySelector('source');
    const curSrc = (source && source.getAttribute('src')) || video.getAttribute('src') || '';
    if (curSrc === cfg.src) return;
    const wasPaused = video.dataset.userPaused === '1';
    video.setAttribute('poster', cfg.poster);
    if (source) source.setAttribute('src', cfg.src);
    else video.setAttribute('src', cfg.src);
    video.load();
    if (!wasPaused) video.play().catch(() => {});
  }

  function initHero3DStage() {
    const hero = document.getElementById('hero');
    const stage = document.getElementById('heroShowcaseStage');
    const viewport = document.getElementById('heroStageViewport');
    const videoWrap = document.getElementById('heroVideoWrap');
    const video = document.getElementById('heroVideo');
    if (!hero || !stage || !viewport || hero.querySelector('#heroFxCanvas')) return;

    // 1) Swap initial desktop vs mobile 3D video source cleanly
    swapVideoVariant(video, isMobile());
    const onMQChange = (e) => {
      swapVideoVariant(video, e.matches);
      syncMobileWindow();
      resize();
    };
    if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', onMQChange);
    else if (mobileMQ.addListener) mobileMQ.addListener(onMQChange);

    // 2) Inject accent wash glow, live 3D FX canvas & corner ticks
    const wash = document.createElement('div');
    wash.className = 'hs-accent-wash';
    wash.setAttribute('aria-hidden', 'true');
    const shade = hero.querySelector('.jh-shade');
    hero.insertBefore(wash, shade || hero.firstChild);

    const cv = document.createElement('canvas');
    cv.id = 'heroFxCanvas';
    cv.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cv, shade || hero.firstChild);

    const hud = document.createElement('div');
    hud.className = 'hs-hud';
    hud.setAttribute('aria-hidden', 'true');
    hud.innerHTML = `<span class="hs-tick hs-tick--bl"></span><span class="hs-tick hs-tick--br"></span>`;
    hero.appendChild(hud);

    const mark = document.createElement('div');
    mark.className = 'hs-studio-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = `<span class="hs-studio-dot"></span><span>STUDIO · 2026</span>`;
    hero.appendChild(mark);

    // 3) Corner reticles + hint inside open viewport
    viewport.innerHTML = `
      <span class="hs-reticle hs-reticle--tl" aria-hidden="true"></span>
      <span class="hs-reticle hs-reticle--tr" aria-hidden="true"></span>
      <span class="hs-reticle hs-reticle--bl" aria-hidden="true"></span>
      <span class="hs-reticle hs-reticle--br" aria-hidden="true"></span>
      <div class="hs-hint" id="hsHint">
        <i class="fas fa-hand-pointer"></i>
        <span id="hsHintTxt"></span>
      </div>
    `;

    // 4) 4 Interactive Orbiting Pillar Hotspots (perimeter on desktop; 2x2 grid below video on mobile)
    const nodesWrap = document.createElement('div');
    nodesWrap.className = 'hs-nodes';
    nodesWrap.setAttribute('role', 'tablist');
    nodesWrap.setAttribute('aria-label', 'Engineering pillars');
    const nodeBtns = PILLARS.map((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hs-node hs-node--${idx}${idx === 0 ? ' is-active' : ''}`;
      btn.style.setProperty('--node-rgb', p.rgb);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      btn.dataset.idx = String(idx);
      btn.innerHTML = `<span class="hs-node-dot"></span><span class="hs-node-num">${p.num}</span><span class="hs-node-lbl" dir="auto"></span>`;
      nodesWrap.appendChild(btn);
      return btn;
    });
    stage.appendChild(nodesWrap);

    // 5) Slim Interactive Readout + Video Controls Dock
    const dock = document.createElement('div');
    dock.className = 'hs-dock';
    dock.innerHTML = `
      <div class="hs-scrubber" id="hsScrub" role="slider" aria-label="Video progress" tabindex="0">
        <div class="hs-scrubber-fill" id="hsScrubFill"></div>
      </div>
      <div class="hs-dock-top">
        <div class="hs-readout">
          <span class="hs-readout-icon" id="hsReadIcon"><i class="fas fa-layer-group"></i></span>
          <span class="hs-readout-body">
            <span class="hs-readout-kicker" id="hsReadKicker"></span>
            <span class="hs-readout-title" id="hsReadTitle" dir="auto"></span>
            <span class="hs-readout-sub" id="hsReadSub"></span>
          </span>
        </div>
        <a class="hs-explore-link" id="hsExploreLink" href="#projects">
          <span id="hsExploreTxt">Projects</span>
          <i class="fas fa-arrow-right"></i>
        </a>
      </div>
      <div class="hs-dock-controls">
        <div class="hs-ctrl-group">
          <button type="button" class="hs-ctrl hs-ctrl--icon" id="hsPlayBtn" aria-label="Pause video" title="Play / Pause">
            <i class="fas fa-pause"></i>
          </button>
          <button type="button" class="hs-ctrl" id="hsSpeedBtn" title="Playback speed">1×</button>
          <button type="button" class="hs-ctrl" id="hsModeBtn" title="3D Stage mode">ORBIT</button>
          <button type="button" class="hs-ctrl hs-ctrl--burst" id="hsBurstBtn" title="Trigger energy pulse">
            <i class="fas fa-bolt"></i><span id="hsBurstTxt">Pulse</span>
          </button>
        </div>
        <span class="hs-live-status">
          <span class="hs-live-dot" id="hsLiveDot"></span>
          <span id="hsLiveTxt">LIVE 3D</span>
        </span>
      </div>
    `;
    stage.appendChild(dock);

    // Move .hs-nodes inside viewport on desktop, outside below viewport on mobile via CSS placement helper
    function placeNodes() {
      if (isMobile()) {
        if (nodesWrap.parentNode !== stage) stage.insertBefore(nodesWrap, dock);
      } else {
        if (nodesWrap.parentNode !== viewport) viewport.appendChild(nodesWrap);
      }
    }
    placeNodes();

    // Sync mobile rounded 4:3 video wrap + canvas exact bounds via CSS vars (never fought by !important!)
    function syncMobileWindow() {
      placeNodes();
      if (!videoWrap) return;
      if (isMobile()) {
        const hr = hero.getBoundingClientRect();
        const vr = viewport.getBoundingClientRect();
        if (vr.width < 10 || vr.height < 10) return;
        const top = vr.top - hr.top;
        const left = vr.left - hr.left;
        hero.style.setProperty('--hs-vid-top', `${top.toFixed(1)}px`);
        hero.style.setProperty('--hs-vid-left', `${left.toFixed(1)}px`);
        hero.style.setProperty('--hs-vid-w', `${vr.width.toFixed(1)}px`);
        hero.style.setProperty('--hs-vid-h', `${vr.height.toFixed(1)}px`);
        hero.classList.add('hs-mobile-ready');
      } else {
        hero.classList.remove('hs-mobile-ready');
        hero.style.removeProperty('--hs-vid-top');
        hero.style.removeProperty('--hs-vid-left');
        hero.style.removeProperty('--hs-vid-w');
        hero.style.removeProperty('--hs-vid-h');
        videoWrap.style.top = '';
        videoWrap.style.left = '';
        videoWrap.style.width = '';
        videoWrap.style.height = '';
        cv.style.top = '';
        cv.style.left = '';
        cv.style.right = '';
        cv.style.bottom = '';
        cv.style.width = '';
        cv.style.height = '';
        cv.style.borderRadius = '';
      }
    }

    // UI References
    const hintEl = viewport.querySelector('#hsHint');
    const hintTxt = viewport.querySelector('#hsHintTxt');
    const readIcon = dock.querySelector('#hsReadIcon i');
    const readKicker = dock.querySelector('#hsReadKicker');
    const readTitle = dock.querySelector('#hsReadTitle');
    const readSub = dock.querySelector('#hsReadSub');
    const exploreLink = dock.querySelector('#hsExploreLink');
    const exploreTxt = dock.querySelector('#hsExploreTxt');
    const playBtn = dock.querySelector('#hsPlayBtn');
    const speedBtn = dock.querySelector('#hsSpeedBtn');
    const modeBtn = dock.querySelector('#hsModeBtn');
    const burstBtn = dock.querySelector('#hsBurstBtn');
    const burstTxt = dock.querySelector('#hsBurstTxt');
    const liveDot = dock.querySelector('#hsLiveDot');
    const liveTxt = dock.querySelector('#hsLiveTxt');
    const scrub = dock.querySelector('#hsScrub');
    const scrubFill = dock.querySelector('#hsScrubFill');

    let activeIdx = 0;
    let speedIdx = 0;
    let modeIdx = 0;
    let userPaused = false;
    let hintUsed = false;
    let spinOffset = 0;
    let targetSpin = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartSpin = 0;
    let dragMoved = 0;
    const shockwaves = [];

    function markHintUsed() {
      if (hintUsed) return;
      hintUsed = true;
      hintEl?.classList.add('is-used');
    }

    function applyPillar(idx, fireBurst) {
      activeIdx = (idx + PILLARS.length) % PILLARS.length;
      const p = PILLARS[activeIdx];
      const t = isAr() ? p.ar : p.en;

      hero.style.setProperty('--hs-accent', p.accent);
      hero.style.setProperty('--hs-accent-2', p.accent2);
      hero.style.setProperty('--hs-accent-rgb', p.rgb);

      nodeBtns.forEach((b, i) => {
        const on = i === activeIdx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });

      if (readIcon) readIcon.className = p.icon;
      if (readKicker) readKicker.textContent = t.kicker;
      if (readTitle) readTitle.textContent = t.title;
      if (readSub) readSub.textContent = t.sub;
      if (exploreLink) exploreLink.href = p.href;
      if (exploreTxt) exploreTxt.textContent = t.cta;

      targetSpin += 0.95;
      if (fireBurst) spawnShockwave(p.rgb, 1.0);
    }

    function syncLabels() {
      const ar = isAr();
      nodeBtns.forEach((b, i) => {
        const lbl = b.querySelector('.hs-node-lbl');
        if (lbl) lbl.textContent = ar ? PILLARS[i].ar.short : PILLARS[i].en.short;
      });
      if (hintTxt) hintTxt.textContent = ar ? (isMobile() ? 'انقر للتفاعل' : 'اسحب للتدوير · انقر النواة') : (isMobile() ? 'Tap core for energy pulse' : 'Drag to orbit · Click core');
      if (modeBtn) modeBtn.textContent = ar ? MODES[modeIdx].ar : MODES[modeIdx].en;
      if (burstTxt) burstTxt.textContent = ar ? 'نبضة' : 'Pulse';
      if (liveTxt) liveTxt.textContent = userPaused ? (ar ? 'متوقف' : 'PAUSED') : (ar ? '3D مباشر' : 'LIVE 3D');
      applyPillar(activeIdx, false);
    }

    syncLabels();
    window.addEventListener('langChanged', () => setTimeout(() => { syncLabels(); syncMobileWindow(); }, 50));

    // Hotspot click / hover interaction
    nodeBtns.forEach((btn, idx) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        markHintUsed();
        applyPillar(idx, true);
      });
      btn.addEventListener('mouseenter', () => {
        if (window.matchMedia('(hover: hover)').matches && idx !== activeIdx) {
          applyPillar(idx, false);
        }
      });
    });

    // Play / Pause control
    function setPaused(nextPaused) {
      userPaused = nextPaused;
      if (video) {
        video.dataset.userPaused = userPaused ? '1' : '0';
        if (userPaused) video.pause();
        else video.play().catch(() => {});
      }
      if (playBtn) {
        playBtn.innerHTML = userPaused ? '<i class="fas fa-play"></i>' : '<i class="fas fa-pause"></i>';
        playBtn.setAttribute('aria-label', userPaused ? 'Play video' : 'Pause video');
      }
      liveDot?.classList.toggle('is-paused', userPaused);
      if (liveTxt) liveTxt.textContent = userPaused ? (isAr() ? 'متوقف' : 'PAUSED') : (isAr() ? '3D مباشر' : 'LIVE 3D');
    }

    playBtn?.addEventListener('click', () => { markHintUsed(); setPaused(!userPaused); });

    // Speed toggle
    speedBtn?.addEventListener('click', () => {
      markHintUsed();
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const spd = SPEEDS[speedIdx];
      if (video) video.playbackRate = spd;
      speedBtn.textContent = `${spd}×`;
      spawnShockwave(PILLARS[activeIdx].rgb, 0.72);
    });

    // Mode toggle (ORBIT / HYPER / FOCUS)
    modeBtn?.addEventListener('click', () => {
      markHintUsed();
      modeIdx = (modeIdx + 1) % MODES.length;
      modeBtn.textContent = isAr() ? MODES[modeIdx].ar : MODES[modeIdx].en;
      targetSpin += 1.4;
      spawnShockwave(PILLARS[activeIdx].rgb, 1.15);
    });

    // Energy Pulse Burst button
    burstBtn?.addEventListener('click', () => {
      markHintUsed();
      spawnShockwave(PILLARS[activeIdx].rgb, 1.4);
      targetSpin += 1.25;
      if (video && !prefersReduced()) {
        video.style.filter = 'brightness(1.24) saturate(1.2)';
        setTimeout(() => { if (video) video.style.filter = ''; }, 340);
      }
    });

    // Clickable video scrubber
    function seekFromEvent(e) {
      if (!video || !scrub || !video.duration || !Number.isFinite(video.duration)) return;
      const rect = scrub.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      video.currentTime = pct * video.duration;
      if (scrubFill) scrubFill.style.width = `${(pct * 100).toFixed(1)}%`;
    }
    scrub?.addEventListener('click', (e) => { markHintUsed(); seekFromEvent(e); });

    // Live scrubber sync
    if (video) {
      video.addEventListener('timeupdate', () => {
        if (!scrubFill || !video.duration || !Number.isFinite(video.duration)) return;
        const pct = (video.currentTime / video.duration) * 100;
        scrubFill.style.width = `${Math.min(100, pct).toFixed(1)}%`;
      });
    }

    // Drag-to-orbit & click-core burst directly on open showcase viewport
    viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.hs-node')) return;
      isDragging = true;
      dragMoved = 0;
      dragStartX = e.clientX;
      dragStartSpin = targetSpin;
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      dragMoved = Math.max(dragMoved, Math.abs(dx));
      targetSpin = dragStartSpin + dx * 0.012;
      if (dragMoved > 8) markHintUsed();
    }, { passive: true });
    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragMoved < 8 && !e.target.closest('.hs-node')) {
        markHintUsed();
        spawnShockwave(PILLARS[activeIdx].rgb, 1.2);
        applyPillar((activeIdx + 1) % PILLARS.length, false);
      }
    });

    // Keyboard support for scrubbing
    scrub?.addEventListener('keydown', (e) => {
      if (!video || !video.duration) return;
      if (e.key === 'ArrowRight') video.currentTime = Math.min(video.duration, video.currentTime + 1);
      if (e.key === 'ArrowLeft') video.currentTime = Math.max(0, video.currentTime - 1);
    });

    function spawnShockwave(rgb, power) {
      shockwaves.push({ r: 0.04, max: 0.56 * power, alpha: 0.92, rgb: rgb || PILLARS[activeIdx].rgb, w: 3.2 });
      // Spawn quick outward burst sparks
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2 + Math.random() * 0.25;
        const spd = (1.1 + Math.random() * 1.4) * power;
        burstParticles.push({ a, dist: 16, spd, life: 1, rgb: rgb || PILLARS[activeIdx].rgb });
      }
    }

    // ── Canvas 3D Interactive Overlay Engine ─────────────────────
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, running = true, visible = true, raf = 0;
    let mx = 0, my = 0, sx = 0, sy = 0;
    let simT = 0, lastNow = performance.now();
    const burstParticles = [];

    function resize() {
      syncMobileWindow();
      const targetRect = isMobile() ? viewport.getBoundingClientRect() : hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, targetRect.width);
      h = Math.max(1, targetRect.height);
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    requestAnimationFrame(resize);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(resize, 120), { passive: true });
    window.addEventListener('load', () => { resize(); setTimeout(resize, 250); setTimeout(resize, 700); });
    window.addEventListener('portfolioReady', () => { resize(); setTimeout(() => spawnShockwave(PILLARS[0].rgb, 1.0), 400); }, { once: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { resize(); setTimeout(resize, 100); }).catch(() => {});
    }
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(viewport);
      ro.observe(hero);
      const innerEl = hero.querySelector('.jh-inner');
      if (innerEl) ro.observe(innerEl);
      const roleEl = hero.querySelector('.jh-role');
      if (roleEl) ro.observe(roleEl);
    }

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      hero.addEventListener('pointermove', (e) => {
        mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { mx = 0; my = 0; });
    }

    // 3D Orbiting Ambient Sparks
    const sparks = Array.from({ length: 44 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.014 + Math.random() * 0.026,
      r: 0.8 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.42,
    }));

    function rot3D(x, y, z, rx, ry, rz) {
      const y1 = y * Math.cos(rx) - z * Math.sin(rx);
      const z1 = y * Math.sin(rx) + z * Math.cos(rx);
      const x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
      const z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
      const x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
      const y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
      return [x3, y3, z2];
    }

    function draw(now) {
      if (!running || !visible || !ctx) { raf = 0; return; }
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const mode = MODES[modeIdx].id;
      const spdMul = (userPaused ? 0.0 : SPEEDS[speedIdx]) * (mode === 'hyper' ? 2.2 : mode === 'focus' ? 0.55 : 1.0);
      simT += dt * spdMul;

      sx += (mx - sx) * 0.06;
      sy += (my - sy) * 0.06;
      spinOffset += (targetSpin - spinOffset) * 0.08;

      // Subtle 3D perspective tilt on DESKTOP full-bleed video only
      if (videoWrap && !isMobile() && window.scrollY < hero.offsetHeight * 1.1) {
        const scrollP = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
        if (fine) {
          videoWrap.style.transform =
            `translate3d(${(-sx * 14).toFixed(1)}px, ${(scrollP * 68 - sy * 9).toFixed(1)}px, 0) ` +
            `scale(${(1.04 + scrollP * 0.06).toFixed(3)}) ` +
            `rotateY(${(sx * 1.6 + spinOffset * 0.15).toFixed(2)}deg) rotateX(${(-sy * 1.2).toFixed(2)}deg)`;
        }
      }

      ctx.clearRect(0, 0, w, h);

      const mobile = isMobile();
      const rtl = document.documentElement.dir === 'rtl';
      const activeRgb = PILLARS[activeIdx].rgb;
      const anchorX = mobile ? w * 0.50 : (rtl ? w * 0.308 : w * 0.692);
      const anchorY = mobile ? h * 0.47 : h * 0.478;
      const baseR = mobile ? Math.min(w, h) * 0.34 : Math.min(w, h) * 0.32;
      const fov = 720;

      // 1) Precision rotating radar reticle around the crystal core
      const dialR = baseR * (mode === 'focus' ? 0.92 : 1.08);
      const ticks = mobile ? 40 : 64;
      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.rotate(simT * 0.08 + spinOffset * 0.2);
      ctx.beginPath();
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        const long = i % 8 === 0;
        const r0 = dialR - (long ? 9 : 4);
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * dialR, Math.sin(a) * dialR);
      }
      ctx.strokeStyle = `rgba(${activeRgb}, ${mode === 'focus' ? 0.34 : 0.22})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 2) Interactive 3D orbital rings responding to active pillar, pointer & drag!
      const ringSpecs = mode === 'hyper'
        ? [
            { r: baseR * 0.86, tx: 1.15, ty: -0.35, s: 0.9, col: activeRgb, al: 0.62, n: 3 },
            { r: baseR * 1.06, tx: -0.82, ty: 0.65, s: -0.75, col: '255,214,122', al: 0.48, n: 3 },
            { r: baseR * 1.24, tx: 0.44, ty: 1.12, s: 0.58, col: '255,255,255', al: 0.26, n: 2 },
          ]
        : [
            { r: baseR * 0.92, tx: 1.12, ty: -0.32, s: 0.38, col: activeRgb, al: mode === 'focus' ? 0.58 : 0.44, n: 2 },
            { r: baseR * 1.14, tx: -0.78, ty: 0.55, s: -0.26, col: '255,204,116', al: mode === 'focus' ? 0.34 : 0.28, n: 2 },
          ];

      const satCoords = [];
      ringSpecs.forEach((rg, ri) => {
        const rx = rg.tx + sy * 0.42 + Math.sin(simT * 0.3 + ri) * 0.08;
        const ry = rg.ty + sx * 0.48 + simT * rg.s + spinOffset * (ri % 2 === 0 ? 0.65 : -0.45);
        const rz = simT * rg.s * 0.32;
        ctx.beginPath();
        const segs = mobile ? 56 : 84;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const [px, py, pz] = rot3D(Math.cos(a) * rg.r, Math.sin(a) * rg.r, 0, rx, ry, rz);
          const sc = fov / (fov + pz + 420);
          const fx = anchorX + px * sc;
          const fy = anchorY + py * sc;
          if (s === 0) ctx.moveTo(fx, fy);
          else ctx.lineTo(fx, fy);
        }
        ctx.strokeStyle = `rgba(${rg.col},${rg.al})`;
        ctx.lineWidth = ri === 0 ? 1.4 : 0.95;
        ctx.stroke();

        for (let k = 0; k < rg.n; k++) {
          const a = simT * (rg.s * 1.85 + 0.4) + spinOffset + (k * Math.PI * 2) / rg.n;
          const [px, py, pz] = rot3D(Math.cos(a) * rg.r, Math.sin(a) * rg.r, 0, rx, ry, rz);
          const sc = fov / (fov + pz + 420);
          const fx = anchorX + px * sc;
          const fy = anchorY + py * sc;
          satCoords.push({ x: fx, y: fy });
          const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 14 * sc);
          g.addColorStop(0, 'rgba(255,248,232,0.96)');
          g.addColorStop(0.35, `rgba(${rg.col},0.68)`);
          g.addColorStop(1, `rgba(${rg.col},0)`);
          ctx.beginPath();
          ctx.fillStyle = g;
          ctx.arc(fx, fy, 14 * sc, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 3) Live targeting laser beam linking active hotspot button → crystal core (Desktop!)
      if (!mobile && nodeBtns[activeIdx]) {
        const cr = cv.getBoundingClientRect();
        const br = nodeBtns[activeIdx].getBoundingClientRect();
        const nx = (br.left + br.width * 0.5) - cr.left;
        const ny = (br.top + br.height * 0.5) - cr.top;
        const grad = ctx.createLinearGradient(nx, ny, anchorX, anchorY);
        grad.addColorStop(0, `rgba(${activeRgb}, 0.72)`);
        grad.addColorStop(0.7, `rgba(255, 224, 158, 0.35)`);
        grad.addColorStop(1, `rgba(${activeRgb}, 0.05)`);
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.lineDashOffset = -now * 0.04;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(anchorX, anchorY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // 4) Expanding energy shockwave rings (triggered by clicking core / Pulse / pillars)
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += dt * 0.72;
        sw.alpha -= dt * 1.15;
        if (sw.alpha <= 0) { shockwaves.splice(i, 1); continue; }
        const rr = sw.r * Math.min(w, h);
        ctx.beginPath();
        ctx.arc(anchorX, anchorY, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sw.rgb}, ${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, sw.w * sw.alpha);
        ctx.stroke();
      }

      // 5) Outward burst sparks
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.dist += bp.spd * dt * 180;
        bp.life -= dt * 1.65;
        if (bp.life <= 0) { burstParticles.splice(i, 1); continue; }
        const fx = anchorX + Math.cos(bp.a) * bp.dist;
        const fy = anchorY + Math.sin(bp.a) * bp.dist;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2 * bp.life + 0.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${bp.rgb}, ${(bp.life * 0.92).toFixed(3)})`;
        ctx.fill();
      }

      // 6) Ambient ascending ember dust
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        if (!userPaused) sp.y -= sp.vy * dt * (mode === 'hyper' ? 2.4 : 1);
        if (sp.y < -0.02) {
          sp.y = 1.02;
          sp.x = mobile ? Math.random() : (rtl ? 0.04 + Math.random() * 0.50 : 0.44 + Math.random() * 0.54);
        }
        const px = sp.x * w + Math.sin(simT * 1.3 + sp.phase) * 10;
        const py = sp.y * h;
        const tw = 0.4 + 0.6 * Math.sin(simT * 2.2 + sp.phase);
        const rgb = sp.gold ? '255,212,130' : activeRgb;
        ctx.beginPath();
        ctx.arc(px, py, sp.r * (0.7 + 0.3 * tw), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${(0.42 * tw).toFixed(3)})`;
        ctx.fill();
      }

      // Subtle neural filament connecting closest satellite nodes
      if (satCoords.length > 1) {
        for (let i = 0; i < satCoords.length; i++) {
          for (let j = i + 1; j < satCoords.length; j++) {
            const d = Math.hypot(satCoords[i].x - satCoords[j].x, satCoords[i].y - satCoords[j].y);
            if (d < baseR * 1.25) {
              ctx.beginPath();
              ctx.moveTo(satCoords[i].x, satCoords[i].y);
              ctx.lineTo(satCoords[j].x, satCoords[j].y);
              ctx.strokeStyle = `rgba(${activeRgb}, ${((1 - d / (baseR * 1.25)) * 0.24).toFixed(3)})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }

      raf = requestAnimationFrame(draw);
    }

    function play() {
      if (!raf && running && visible && !document.hidden && !prefersReduced()) {
        lastNow = performance.now();
        raf = requestAnimationFrame(draw);
      }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
        if (visible) play();
      }, { threshold: 0.02 }).observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) running = false;
      else { running = true; play(); }
    });

    play();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHero3DStage);
  } else {
    initHero3DStage();
  }
})();
