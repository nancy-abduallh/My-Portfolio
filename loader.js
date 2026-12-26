/* ══════════════════════════════════════════════════════════════
   loader.js — Cinematic Real-Time 3D Preloader Engine
   · Zero external wait — paints real 3D projected geometry on frame 1
   · 3D Gyroscope orbital rings (Rx/Ry/Rz rotation matrices) with
     depth-faded coral/amber lighting & glowing orbiting satellites
   · 3D Star/Ember warp tunnel particles with speed-boost streaks
   · Pointer parallax tilt on the 3D sculpture
   · Smooth status ticker (EN / AR), tabular % counter, Skip button
   · Warps + splits open cinema shutters & fires `portfolioReady`
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const loader = document.getElementById('loader');
  const canvas = document.getElementById('loaderCanvas');
  const progBar = document.getElementById('lp');
  const pctNum = document.getElementById('loaderPctNum');
  const statusEl = document.getElementById('loaderStatus');
  const skipBtn = document.getElementById('ldSkip');

  if (!loader) {
    document.documentElement.classList.remove('is-loading');
    window.dispatchEvent(new CustomEvent('portfolioReady'));
    return;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const isAr = (localStorage.getItem('naf_lang') || document.documentElement.lang) === 'ar';

  // Localized telemetry messages
  const PHASES = isAr
    ? [
        'جاري تجهيز التجربة الرقمية',
        'تحميل المعرض ثلاثي الأبعاد',
        'مزامنة المشاريع والتأثيرات',
        'جاهز للانطلاق',
      ]
    : [
        'CRAFTING DIGITAL EXPERIENCE',
        'ASSEMBLING 3D SHOWCASE',
        'SYNCING PROJECTS & MOTION',
        'READY TO LAUNCH',
      ];

  if (skipBtn) skipBtn.textContent = isAr ? 'تخطي ←' : 'SKIP →';
  if (statusEl) statusEl.textContent = PHASES[0];

  let finished = false;
  let rafId = 0;
  let phaseIdx = 0;
  let warpBoost = 1; // jumps up during finale warp!
  let ringExpand = 1;

  // ── Exit sequence (Warp -> Seam Flash -> Split Curtains) ───
  function triggerExit(immediate) {
    if (finished) return;
    finished = true;

    if (progBar) progBar.style.width = '100%';
    if (pctNum) pctNum.textContent = '100';
    if (statusEl) statusEl.textContent = PHASES[3];

    if (immediate || prefersReduced) {
      document.documentElement.classList.remove('is-loading');
      loader.classList.add('is-splitting', 'hide');
      cancelAnimationFrame(rafId);
      window.dispatchEvent(new CustomEvent('portfolioReady'));
      return;
    }

    // 1) Finale warp burst
    loader.classList.add('is-warping');
    const warpStart = performance.now();
    (function warpTick(now) {
      const p = Math.min(1, (now - warpStart) / 360);
      warpBoost = 1 + p * 7.5;
      ringExpand = 1 + p * p * 1.45;
      if (p < 1) requestAnimationFrame(warpTick);
    })(warpStart);

    // 2) Split cinema shutters cleanly revealing live Hero
    setTimeout(() => {
      document.documentElement.classList.remove('is-loading');
      loader.classList.add('is-splitting');
      // Fire Hero choreography right as the curtain parts!
      window.dispatchEvent(new CustomEvent('portfolioReady'));
    }, 290);

    // 3) Hide & stop canvas loop after curtains exit
    setTimeout(() => {
      loader.classList.add('hide');
      cancelAnimationFrame(rafId);
    }, 1220);
  }

  // Hard fallback so visitors can never get trapped
  const safetyTimer = setTimeout(() => triggerExit(true), 4200);

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      clearTimeout(safetyTimer);
      triggerExit(false);
    });
  }

  // Reduced motion: quick clean release
  if (prefersReduced) {
    setTimeout(() => {
      clearTimeout(safetyTimer);
      triggerExit(true);
    }, 260);
    return;
  }

  // ── Real-Time 3D Canvas Projection Engine ──────────────────
  let ctx = null;
  let w = 0, h = 0, cx = 0, cy = 0;
  let mouseX = 0, mouseY = 0, tiltX = 0, tiltY = 0;

  // Tunnel star/ember particles in 3D space
  const PARTICLE_COUNT = isMobile ? 75 : 165;
  const DEPTH = 1100;
  const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: (Math.random() - 0.5) * 1800,
    y: (Math.random() - 0.5) * 1200,
    z: Math.random() * DEPTH,
    pz: 0,
    hue: Math.random() > 0.25 ? 'coral' : 'amber',
    size: Math.random() * 1.8 + 0.7,
  }));
  particles.forEach(p => { p.pz = p.z; });

  // Orbital 3D gyroscope rings (each has Euler tilt & orbiting light nodes)
  const rings = [
    { r: 190, tiltX: 1.08, tiltY: -0.25, speed: 0.55, segs: 96, color: '247,59,32', alpha: 0.52, nodes: 3 },
    { r: 235, tiltX: -0.88, tiltY: 0.62, speed: -0.42, segs: 96, color: '255,159,67', alpha: 0.34, nodes: 2 },
    { r: 285, tiltX: 0.38, tiltY: 1.12, speed: 0.32, segs: 96, color: '255,255,255', alpha: 0.22, nodes: 4 },
  ];

  // Floating 3D geometric octahedron wireframe vertices around center
  const octR = 132;
  const octVerts = [
    [0, octR, 0], [0, -octR, 0],
    [octR, 0, 0], [-octR, 0, 0],
    [0, 0, octR], [0, 0, -octR],
  ];
  const octEdges = [
    [0,2],[0,3],[0,4],[0,5],
    [1,2],[1,3],[1,4],[1,5],
    [2,4],[4,3],[3,5],[5,2],
  ];

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    cx = w / 2;
    cy = h / 2;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rot3D(x, y, z, rx, ry, rz) {
    // Rotate X
    let y1 = y * Math.cos(rx) - z * Math.sin(rx);
    let z1 = y * Math.sin(rx) + z * Math.cos(rx);
    // Rotate Y
    let x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
    let z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
    // Rotate Z
    let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
    let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
    return [x3, y3, z2];
  }

  function project(x, y, z, fov) {
    const scale = fov / (fov + z + 420);
    return {
      x: cx + x * scale,
      y: cy + y * scale,
      scale,
      z,
    };
  }

  if (canvas) {
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / Math.max(1, w) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, h) - 0.5) * 2;
    }, { passive: true });
  }

  // ── Render Frame ───────────────────────────────────────────
  const startTime = performance.now();
  const DURATION_MS = 2050; // Cinematic yet snappy!

  function render(now) {
    const elapsed = (now - startTime) / 1000;
    const progressT = Math.min(1, (now - startTime) / DURATION_MS);

    // Eased progress readout (gentle deceleration near 100% with real feel)
    const eased = 1 - Math.pow(1 - progressT, 2.7);
    const pct = Math.round(eased * 100);

    if (!finished) {
      if (progBar) progBar.style.width = (eased * 100).toFixed(2) + '%';
      if (pctNum) pctNum.textContent = String(pct).padStart(2, '0');

      const nextPhase = pct < 34 ? 0 : pct < 68 ? 1 : pct < 96 ? 2 : 3;
      if (nextPhase !== phaseIdx && statusEl) {
        phaseIdx = nextPhase;
        statusEl.textContent = PHASES[phaseIdx];
      }
    }

    if (ctx) {
      ctx.clearRect(0, 0, w, h);

      // Damped mouse tilt
      tiltX += (mouseY * 0.28 - tiltX) * 0.06;
      tiltY += (mouseX * 0.34 - tiltY) * 0.06;

      const fov = isMobile ? 540 : 680;
      const baseScale = isMobile ? 0.68 : Math.min(1.18, Math.max(0.82, Math.min(w, h) / 760));

      // 1) 3D Warp Tunnel Particles with motion-blur streaks
      const speed = (2.6 + eased * 4.5) * warpBoost;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.pz = p.z;
        p.z -= speed;
        if (p.z <= 2) {
          p.x = (Math.random() - 0.5) * 1800;
          p.y = (Math.random() - 0.5) * 1200;
          p.z = DEPTH;
          p.pz = DEPTH;
        }

        const ox = p.x + tiltY * 140;
        const oy = p.y + tiltX * 110;
        const a = project(ox, oy, p.z, fov);
        const b = project(ox, oy, p.pz, fov);
        const depthAlpha = Math.max(0, Math.min(1, 1 - p.z / DEPTH));
        const rgb = p.hue === 'coral' ? '255,104,84' : '255,210,125';

        // Streak line
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(a.x, a.y);
        ctx.strokeStyle = `rgba(${rgb},${(depthAlpha * (warpBoost > 1.5 ? 0.72 : 0.42)).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, p.size * a.scale * (warpBoost > 1.5 ? 1.8 : 1.0));
        ctx.stroke();

        // Head glow dot
        ctx.beginPath();
        ctx.arc(a.x, a.y, Math.max(0.7, p.size * a.scale * 1.15), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${(depthAlpha * 0.9).toFixed(3)})`;
        ctx.fill();
      }

      // 2) Subtle 3D wireframe octahedron crystal rotating at core
      ctx.beginPath();
      const projOct = octVerts.map(([vx, vy, vz]) => {
        const [rx, ry, rz] = rot3D(
          vx * baseScale * ringExpand,
          vy * baseScale * ringExpand,
          vz * baseScale * ringExpand,
          elapsed * 0.48 + tiltX,
          elapsed * 0.65 + tiltY,
          elapsed * 0.18
        );
        return project(rx, ry, rz, fov);
      });
      for (let i = 0; i < octEdges.length; i++) {
        const [aIdx, bIdx] = octEdges[i];
        ctx.moveTo(projOct[aIdx].x, projOct[aIdx].y);
        ctx.lineTo(projOct[bIdx].x, projOct[bIdx].y);
      }
      ctx.strokeStyle = `rgba(255, 130, 96, ${Math.max(0.06, 0.22 / ringExpand).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // 3) Real 3D Orbital Gyroscope Rings + Specular Satellite Nodes
      rings.forEach((ring, ri) => {
        const rad = ring.r * baseScale * ringExpand;
        const rx = ring.tiltX + tiltX * 0.7 + Math.sin(elapsed * 0.4 + ri) * 0.12;
        const ry = ring.tiltY + tiltY * 0.7 + elapsed * ring.speed;
        const rz = elapsed * ring.speed * 0.5;

        ctx.beginPath();
        for (let s = 0; s <= ring.segs; s++) {
          const ang = (s / ring.segs) * Math.PI * 2;
          const [px, py, pz] = rot3D(Math.cos(ang) * rad, Math.sin(ang) * rad, 0, rx, ry, rz);
          const pt = project(px, py, pz, fov);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = `rgba(${ring.color},${(ring.alpha / Math.sqrt(ringExpand)).toFixed(3)})`;
        ctx.lineWidth = ri === 0 ? 1.5 : 1.05;
        ctx.stroke();

        // Glowing orbiting nodes on ring
        for (let k = 0; k < ring.nodes; k++) {
          const ang = elapsed * (ring.speed * 2.1 + 0.5) + (k * Math.PI * 2) / ring.nodes;
          const [px, py, pz] = rot3D(Math.cos(ang) * rad, Math.sin(ang) * rad, 0, rx, ry, rz);
          const pt = project(px, py, pz, fov);
          const rDot = Math.max(1.8, (ri === 0 ? 3.8 : 2.8) * pt.scale * 1.4);

          const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, rDot * 3.5);
          grad.addColorStop(0, `rgba(255, 240, 210, 0.95)`);
          grad.addColorStop(0.35, `rgba(${ring.color}, 0.72)`);
          grad.addColorStop(1, `rgba(${ring.color}, 0)`);
          ctx.beginPath();
          ctx.fillStyle = grad;
          ctx.arc(pt.x, pt.y, rDot * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    if (!finished && progressT >= 1) {
      clearTimeout(safetyTimer);
      triggerExit(false);
    }

    if (!loader.classList.contains('hide')) {
      rafId = requestAnimationFrame(render);
    }
  }

  rafId = requestAnimationFrame(render);
})();
