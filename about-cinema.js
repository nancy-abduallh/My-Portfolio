/* ══════════════════════════════════════════════════════════════
   about-cinema.js — Interactive Motion & UX Enhancements for #about
   · Injects top telemetry chrome + KPI mini-strip inside monolith
   · Enhances .detail-item bento tiles with icons, spotlight hover
     tracking & click-to-copy email/phone feedback (EN / AR)
   · Enhances .lang-item cards with live animated % counters synced
     to IntersectionObserver / Motion.inView
   · Subtle 3D perspective tilt + specular glare on profile card
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const M = () => window.Motion || null;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAr = () => document.documentElement.lang === 'ar';

  const DETAIL_ICONS = {
    lbl_location:   'fas fa-map-marker-alt',
    lbl_email:      'fas fa-envelope',
    lbl_phone:      'fas fa-phone-alt',
    lbl_university: 'fas fa-university',
    lbl_major:      'fas fa-microchip',
    lbl_gpa:        'fas fa-award',
  };

  function enhanceProfileCard(about) {
    const card = about.querySelector('.about-profile-card');
    if (!card || card.dataset.abEnhanced) return;
    card.dataset.abEnhanced = '1';

    // Top telemetry chrome header
    const chrome = document.createElement('div');
    chrome.className = 'ab-card-chrome';
    chrome.setAttribute('aria-hidden', 'true');
    chrome.innerHTML = `
      <span class="ab-chrome-tag"><span class="ab-chrome-dot"></span><span>PROFILE // 01</span></span>
      <span id="abChromeLoc">CAIRO · EG</span>
    `;
    card.insertBefore(chrome, card.firstChild);

    // Compact 3-KPI strip placed right before the divider
    const divider = card.querySelector('.about-card-divider');
    if (divider) {
      const kpi = document.createElement('div');
      kpi.className = 'ab-kpi-strip';
      kpi.innerHTML = `
        <div class="ab-kpi"><strong>3+</strong><small data-ab-en="YRS EXP" data-ab-ar="خبرة">YRS EXP</small></div>
        <div class="ab-kpi"><strong>12+</strong><small data-ab-en="BUILDS" data-ab-ar="مشروع">BUILDS</small></div>
        <div class="ab-kpi"><strong>3.68</strong><small data-ab-en="GPA" data-ab-ar="المعدل">GPA</small></div>
      `;
      card.insertBefore(kpi, divider);
    }

    // Interactive cursor-tracking specular glass glare (Tilt3d.js owns 3D transform so zero conflict!)
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine && !prefersReduced()) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
        const y = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
        card.style.setProperty('--ab-mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--ab-my', `${y.toFixed(1)}%`);
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ab-mx', '50%');
        card.style.setProperty('--ab-my', '28%');
      });
    }
  }

  function enhanceDetailTiles(about) {
    const items = about.querySelectorAll('.detail-item');
    items.forEach((item) => {
      if (item.dataset.abEnhanced) return;
      item.dataset.abEnhanced = '1';

      const lbl = item.querySelector('label');
      const val = item.querySelector('span');
      if (!lbl) return;

      const key = lbl.dataset.i18n || '';
      const iconCls = DETAIL_ICONS[key] || 'fas fa-circle';
      const isCopyable = key === 'lbl_email' || key === 'lbl_phone';

      const head = document.createElement('div');
      head.className = 'ab-detail-head';

      const lblWrap = document.createElement('div');
      lblWrap.className = 'ab-detail-lbl-wrap';

      const ic = document.createElement('span');
      ic.className = 'ab-detail-icon';
      ic.innerHTML = `<i class="${iconCls}"></i>`;

      lblWrap.appendChild(ic);
      lblWrap.appendChild(lbl);
      head.appendChild(lblWrap);

      if (isCopyable && val) {
        item.classList.add('is-copyable');
        const badge = document.createElement('span');
        badge.className = 'ab-copy-badge';
        badge.innerHTML = `<i class="far fa-copy"></i> <span>${isAr() ? 'نسخ' : 'COPY'}</span>`;
        head.appendChild(badge);

        item.addEventListener('click', () => {
          const text = val.textContent.trim();
          const ok = () => {
            badge.classList.add('is-copied');
            badge.innerHTML = `<i class="fas fa-check"></i> <span>${isAr() ? 'تم' : 'COPIED'}</span>`;
            setTimeout(() => {
              badge.classList.remove('is-copied');
              badge.innerHTML = `<i class="far fa-copy"></i> <span>${isAr() ? 'نسخ' : 'COPY'}</span>`;
            }, 1800);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(ok).catch(() => {});
          } else {
            ok();
          }
        });
      }

      item.insertBefore(head, item.firstChild);

      // Spotlight hover coordinates
      item.addEventListener('pointermove', (e) => {
        const r = item.getBoundingClientRect();
        item.style.setProperty('--dx', `${(e.clientX - r.left).toFixed(0)}px`);
        item.style.setProperty('--dy', `${(e.clientY - r.top).toFixed(0)}px`);
      }, { passive: true });
    });
  }

  function enhanceLangMeters(about) {
    const items = about.querySelectorAll('.lang-item');
    items.forEach((item) => {
      if (item.dataset.abEnhanced) return;
      item.dataset.abEnhanced = '1';

      const nameEl = item.querySelector('.lang-name');
      const fill = item.querySelector('.lang-fill');
      if (!nameEl || !fill) return;
      const target = Math.max(0, Math.min(100, parseInt(fill.dataset.w || '0', 10)));

      const top = document.createElement('div');
      top.className = 'ab-lang-top';
      const pct = document.createElement('span');
      pct.className = 'ab-lang-pct';
      pct.textContent = '0%';
      item.insertBefore(top, nameEl);
      top.appendChild(nameEl);
      top.appendChild(pct);

      const animate = () => {
        if (!fill.style.width || fill.style.width === '0%') fill.style.width = `${target}%`;
        if (prefersReduced()) { pct.textContent = `${target}%`; return; }
        const start = performance.now();
        const dur = 1100;
        const step = (now) => {
          const k = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - k, 3);
          pct.textContent = `${Math.round(target * eased)}%`;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((en) => {
          if (en[0].isIntersecting) {
            animate();
            io.disconnect();
          }
        }, { threshold: 0.25 });
        io.observe(item);
      } else {
        animate();
      }
    });
  }

  function initAboutMotion(about) {
    const lead = about.querySelector('.about-lead');
    const motion = M();

    if (lead) {
      if ('IntersectionObserver' in window) {
        const lio = new IntersectionObserver((en) => {
          if (en[0].isIntersecting) {
            lead.classList.add('ab-in');
            lio.disconnect();
          }
        }, { threshold: 0.25 });
        lio.observe(lead);
      } else {
        lead.classList.add('ab-in');
      }
    }

    if (motion && motion.inView && motion.animate && !prefersReduced()) {
      const tiles = about.querySelectorAll('.detail-item');
      tiles.forEach((el, idx) => {
        motion.inView(el, () => {
          motion.animate(
            el,
            { opacity: [0.35, 1], y: [18, 0] },
            { duration: 0.55, delay: idx * 0.06, easing: [0.16, 1, 0.3, 1] }
          );
        }, { amount: 0.15 });
      });

      const rows = about.querySelectorAll('.ach-item');
      rows.forEach((el, idx) => {
        motion.inView(el, () => {
          motion.animate(
            el,
            { opacity: [0.3, 1], x: [isAr() ? 14 : -14, 0] },
            { duration: 0.5, delay: 0.1 + idx * 0.08, easing: [0.16, 1, 0.3, 1] }
          );
        }, { amount: 0.15 });
      });
    }
  }

  function syncLang(about) {
    const ar = isAr();
    const loc = about.querySelector('#abChromeLoc');
    if (loc) loc.textContent = ar ? 'القاهرة · مصر' : 'CAIRO · EG';
    about.querySelectorAll('[data-ab-en]').forEach((el) => {
      el.textContent = ar ? el.dataset.abAr : el.dataset.abEn;
    });
    about.querySelectorAll('.ab-copy-badge').forEach((b) => {
      if (!b.classList.contains('is-copied')) {
        b.innerHTML = `<i class="far fa-copy"></i> <span>${ar ? 'نسخ' : 'COPY'}</span>`;
      }
    });
  }

  function boot() {
    const about = document.getElementById('about');
    if (!about) return;
    enhanceProfileCard(about);
    enhanceDetailTiles(about);
    enhanceLangMeters(about);
    initAboutMotion(about);
    syncLang(about);
    window.addEventListener('langChanged', () => setTimeout(() => syncLang(about), 50));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
