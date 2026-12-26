/* ══════════════════════════════════════════════════════════════
   education-timeline.js — Unified Experience-Style Timeline for
   #education (Degrees + Certificates) with Scroll Plasma Beam
   · Moves existing DOM cards (keeps 100% EN/AR data-i18n intact!)
   · Adds center/mobile spine, glowing plasma progress beam,
     connector milestone dots, chapter numbers (01..07), active
     `Present` pulse dot, and certificate period pill chips
   · Cached rAF scroll engine (zero layout thrash off-screen!)
   · Motion.inView staggered directional slide-ins (desktop & mobile)
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const M = () => window.Motion || null;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAr = () => document.documentElement.lang === 'ar';

  function extractCertPeriod(issuerEl) {
    if (!issuerEl) return { issuer: '', period: '' };
    const raw = issuerEl.textContent.trim();
    const parts = raw.split(/\s*[·•—]\s*/);
    if (parts.length >= 2) {
      return {
        issuer: parts.slice(0, -1).join(' · ').trim(),
        period: parts[parts.length - 1].trim(),
      };
    }
    return { issuer: raw, period: isAr() ? 'شهادة' : 'CERTIFIED' };
  }

  function buildEducationTimeline() {
    const section = document.getElementById('education');
    if (!section || section.querySelector('.edu-timeline')) return;

    const eduGrid = section.querySelector('.edu-grid');
    const certList = section.querySelector('.cert-list');
    if (!eduGrid || !certList) return;

    const eduCards = Array.from(eduGrid.querySelectorAll('.edu-card'));
    const certCards = Array.from(certList.querySelectorAll('.cert-item'));
    if (!eduCards.length && !certCards.length) return;

    // Create unified timeline container mirroring #experience .timeline
    const tl = document.createElement('div');
    tl.className = 'edu-timeline';

    const beam = document.createElement('div');
    beam.className = 'edu-tl-progress-bar';
    beam.setAttribute('aria-hidden', 'true');
    tl.appendChild(beam);

    const allItems = [];

    // 1) Degree / Education cards (chapters 01, 02)
    eduCards.forEach((card, i) => {
      card.classList.remove('reveal', 'fx-reveal', 'fx-from-left', 'fx-from-right');
      card.classList.add('edu-tl-item', 'visible');
      if (!card.classList.contains('fx-spot-card')) card.classList.add('fx-spot-card');
      card.classList.add(i % 2 === 0 ? 'edu-left' : 'edu-right');
      if (i === 0) card.classList.add('edu-first');

      const dot = document.createElement('span');
      dot.className = 'edu-tl-dot';
      dot.setAttribute('aria-hidden', 'true');
      card.appendChild(dot);

      const num = document.createElement('span');
      num.className = 'edu-num-tag';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(i + 1).padStart(2, '0');
      card.appendChild(num);

      const yearTxt = card.querySelector('.edu-year')?.textContent || '';
      if (/present|حتى الآن|الآن/i.test(yearTxt)) {
        card.classList.add('is-current');
      }

      tl.appendChild(card);
      allItems.push({ el: card, dot, side: i % 2 === 0 ? -1 : 1 });
    });

    // 2) Milestone separator pill introducing Certificates
    let sepLabel = null;
    if (certCards.length) {
      const sep = document.createElement('div');
      sep.className = 'edu-milestone-sep';
      sep.innerHTML = `<span class="edu-milestone-pill"><span class="edu-milestone-dot"></span><span class="edu-milestone-txt">${isAr() ? 'الشهادات والاعتمادات' : 'CERTIFICATES & CREDENTIALS'}</span></span>`;
      sepLabel = sep.querySelector('.edu-milestone-txt');
      tl.appendChild(sep);
    }

    // 3) Certificate cards (chapters 03..07, continuing exact alternating rhythm!)
    certCards.forEach((card, idx) => {
      const globalIdx = eduCards.length + idx;
      card.classList.remove('reveal', 'fx-reveal', 'fx-from-left', 'fx-from-right');
      card.classList.add('edu-tl-item', 'visible');
      if (!card.classList.contains('fx-spot-card')) card.classList.add('fx-spot-card');
      card.classList.add(idx % 2 === 0 ? 'edu-left' : 'edu-right');
      if (idx === 0) card.classList.add('edu-first');

      // Reorganize inner markup cleanly into Period Pill + Icon + Title/Issuer row
      const iconEl = card.querySelector('.cert-icon');
      const nameEl = card.querySelector('.cert-name');
      const issuerEl = card.querySelector('.cert-issuer');
      const textWrap = nameEl ? nameEl.parentElement : null;

      const parsed = extractCertPeriod(issuerEl);
      const periodPill = document.createElement('div');
      periodPill.className = 'cert-period';
      periodPill.textContent = parsed.period || (isAr() ? 'شهادة' : 'CERTIFIED');

      const row = document.createElement('div');
      row.className = 'cert-head-row';
      const body = document.createElement('div');
      body.className = 'cert-body';
      if (nameEl) body.appendChild(nameEl);
      if (issuerEl) {
        if (parsed.issuer) issuerEl.dataset.baseIssuer = parsed.issuer;
        body.appendChild(issuerEl);
      }
      if (iconEl) row.appendChild(iconEl);
      row.appendChild(body);

      if (textWrap && textWrap !== card) textWrap.remove();
      card.insertBefore(row, card.firstChild);
      card.insertBefore(periodPill, card.firstChild);

      const dot = document.createElement('span');
      dot.className = 'edu-tl-dot';
      dot.setAttribute('aria-hidden', 'true');
      card.appendChild(dot);

      const num = document.createElement('span');
      num.className = 'edu-num-tag';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(globalIdx + 1).padStart(2, '0');
      card.appendChild(num);

      tl.appendChild(card);
      allItems.push({ el: card, dot, side: idx % 2 === 0 ? -1 : 1 });
    });

    // Mount unified timeline right in place of old grids (hide empty shells cleanly via CSS display:contents)
    eduGrid.parentNode.insertBefore(tl, eduGrid);

    // Sync divider pill + certificate period chips cleanly when EN/AR toggles
    const syncLang = () => {
      if (sepLabel) {
        sepLabel.textContent = isAr() ? 'الشهادات والاعتمادات' : 'CERTIFICATES & CREDENTIALS';
      }
      certCards.forEach((card) => {
        const issuerEl = card.querySelector('.cert-issuer');
        const pill = card.querySelector('.cert-period');
        if (issuerEl && pill) {
          const parsed = extractCertPeriod(issuerEl);
          if (parsed.period) pill.textContent = parsed.period;
        }
      });
    };
    window.addEventListener('langChanged', () => setTimeout(syncLang, 80));

    // Attach cursor spotlight border coordinates on desktop fine pointers
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      allItems.forEach(({ el }) => {
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--sx-mx', `${(e.clientX - r.left).toFixed(0)}px`);
          el.style.setProperty('--sx-my', `${(e.clientY - r.top).toFixed(0)}px`);
        }, { passive: true });
      });
    }

    // ── Cached rAF Scroll-Drawn Plasma Beam + Dot Ignition ──────
    let tlTop = 0;
    let tlBottom = 0;
    let ticking = false;

    function measure() {
      const r = tl.getBoundingClientRect();
      tlTop = r.top + window.scrollY;
      tlBottom = tlTop + r.height;
    }
    measure();
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('load', () => { measure(); setTimeout(measure, 350); }, { passive: true });
    window.addEventListener('langChanged', () => setTimeout(measure, 100));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    function update() {
      ticking = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      if (sy + vh < tlTop - 160 || sy > tlBottom + 160) return;

      const r = tl.getBoundingClientRect();
      const triggerY = vh * 0.64;
      const progress = Math.min(1, Math.max(0, (triggerY - r.top) / Math.max(1, r.height)));
      beam.style.transform = `scaleY(${progress.toFixed(4)})`;

      for (let i = 0; i < allItems.length; i++) {
        const it = allItems[i];
        const dr = it.dot.getBoundingClientRect();
        it.el.classList.toggle('dot-lit', dr.top + dr.height / 2 <= triggerY + 14);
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

    // ── Motion.inView Directional Staggered Entry (Matches Experience!) ──
    const motion = M();
    if (motion && motion.inView && motion.animate && !prefersReduced()) {
      const desktop = () => window.innerWidth >= 960;
      allItems.forEach((it) => {
        motion.inView(it.el, () => {
          const rtlSign = document.documentElement.dir === 'rtl' ? -1 : 1;
          const shiftX = desktop() ? it.side * rtlSign * 22 : 0;
          motion.animate(
            it.el,
            { opacity: [0.25, 1], x: [shiftX, 0], y: [22, 0] },
            { duration: 0.62, easing: [0.16, 1, 0.3, 1] }
          );
        }, { amount: 0.12 });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildEducationTimeline);
  } else {
    buildEducationTimeline();
  }
})();
