/* ══════════════════════════════════════════════════════════════
   cinematic.js — Motion v15 Section Choreography & Atmosphere
   · Injects parallax editorial watermarks, scanning beam, sonar
     rings, gallery live eyebrow, and closing footer wordmark
   · Continuous Motion scroll parallax across watermarks & Hero
   · Cascading Motion spring pop-ins for skill tags & badges
   · Smart bottom-capsule auto-tuck over Coverflow dock & footer
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const M = () => window.Motion || null;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAr = () => document.documentElement.lang === 'ar';

  /* ── 1. INJECT CINEMATIC SECTION BACKDROPS ────────────────── */
  const WATERMARKS = [
    { id: 'about',      en: 'ABOUT ME',     ar: 'عني' },
    { id: 'projects',   en: 'PROJECTS',     ar: 'المشاريع' },
    { id: 'experience', en: 'EXPERIENCE',   ar: 'الخبرة' },
    { id: 'skills',     en: 'CAPABILITIES', ar: 'المهارات' },
    { id: 'gallery',    en: 'SHOWCASE',     ar: 'المعرض' },
    { id: 'education',  en: 'ACADEMICS',    ar: 'التعليم' },
    { id: 'contact',    en: "LET'S TALK",   ar: 'تواصل' },
  ];

  const watermarkNodes = [];

  function injectBackdrops() {
    const ar = isAr();

    WATERMARKS.forEach((cfg, idx) => {
      const sec = document.getElementById(cfg.id);
      if (!sec || sec.querySelector('.cx-watermark')) return;
      const wm = document.createElement('div');
      wm.className = 'cx-watermark';
      wm.setAttribute('aria-hidden', 'true');
      wm.dataset.en = cfg.en;
      wm.dataset.ar = cfg.ar;
      wm.dataset.dir = idx % 2 === 0 ? '1' : '-1';
      wm.textContent = ar ? cfg.ar : cfg.en;
      sec.insertBefore(wm, sec.firstChild);
      watermarkNodes.push({ sec, el: wm, dir: idx % 2 === 0 ? 1 : -1 });
    });

    // Skills scanning beam
    const skills = document.getElementById('skills');
    if (skills && !skills.querySelector('.cx-scan-beam')) {
      const beam = document.createElement('div');
      beam.className = 'cx-scan-beam';
      beam.setAttribute('aria-hidden', 'true');
      skills.insertBefore(beam, skills.firstChild);
    }

    // Contact pulsing sonar rings
    const contact = document.getElementById('contact');
    if (contact && !contact.querySelector('.cx-sonar')) {
      const sonar = document.createElement('div');
      sonar.className = 'cx-sonar';
      sonar.setAttribute('aria-hidden', 'true');
      sonar.innerHTML = '<span></span><span></span><span></span>';
      contact.insertBefore(sonar, contact.firstChild);
    }

    // Gallery live eyebrow pill
    const galFilters = document.querySelector('#gallery .gallery-filters');
    if (galFilters && !document.querySelector('#gallery .cx-eyebrow')) {
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.justifyContent = 'flex-start';
      const pill = document.createElement('span');
      pill.className = 'cx-eyebrow';
      pill.innerHTML = `<span class="cx-eyebrow-dot"></span><span class="cx-eyebrow-txt">${ar ? 'مباشر · لقطات بصرية' : 'LIVE · VISUAL ARCHIVE'}</span>`;
      wrap.appendChild(pill);
      galFilters.parentNode.insertBefore(wrap, galFilters);
    }

    // Footer embossed closing wordmark
    const footer = document.querySelector('footer');
    if (footer && !footer.querySelector('.cx-footer-mark')) {
      const mark = document.createElement('div');
      mark.className = 'cx-footer-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = 'NAF•';
      footer.appendChild(mark);
    }
  }

  function syncLanguage() {
    const ar = isAr();
    watermarkNodes.forEach(({ el }) => {
      el.textContent = ar ? el.dataset.ar : el.dataset.en;
    });
    const galTxt = document.querySelector('#gallery .cx-eyebrow-txt');
    if (galTxt) galTxt.textContent = ar ? 'مباشر · لقطات بصرية' : 'LIVE · VISUAL ARCHIVE';
  }

  /* ── 2. SCROLL-LINKED WATERMARK DRIFT & SMART CAPSULE TUCK ── */
  function initScrollChoreography() {
    const capsule = document.getElementById('jetonBottomNav');
    const footer = document.querySelector('footer');
    let cachedDock = document.querySelector('#projects .cf-dock');
    let ticking = false;

    function update() {
      ticking = false;
      const vh = window.innerHeight;
      const rtl = document.documentElement.dir === 'rtl';

      // Parallax horizontal glide on each visible section watermark
      if (!prefersReduced()) {
        for (let i = 0; i < watermarkNodes.length; i++) {
          const item = watermarkNodes[i];
          const r = item.sec.getBoundingClientRect();
          if (r.bottom < -120 || r.top > vh + 120) continue;
          const progress = (vh - r.top) / (vh + r.height);
          const shift = (progress - 0.5) * 140 * item.dir;
          item.el.style.transform = rtl
            ? `translate3d(calc(50% + ${(-shift).toFixed(1)}px), 0, 0)`
            : `translate3d(calc(-50% + ${shift.toFixed(1)}px), 0, 0)`;
        }
      }

      // Gently tuck bottom capsule nav while reading Coverflow dock or Footer
      if (capsule) {
        let shouldTuck = false;
        if (!cachedDock || !document.body.contains(cachedDock)) {
          cachedDock = document.querySelector('#projects .cf-dock');
        }
        if (cachedDock && cachedDock.offsetParent !== null) {
          const dr = cachedDock.getBoundingClientRect();
          if (dr.top < vh - 10 && dr.bottom > vh - 120) shouldTuck = true;
        }
        if (footer) {
          const fr = footer.getBoundingClientRect();
          if (fr.top < vh - 40) shouldTuck = true;
        }
        capsule.classList.toggle('is-tucked', shouldTuck);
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

  /* ── 3. MOTION.INVIEW STAGGERED TAG & BADGE POP-INS ───────── */
  function initMotionStaggers() {
    const motion = M();
    if (!motion?.inView || !motion?.animate || prefersReduced()) return;

    // Skill tags pop in with crisp spring cascade
    document.querySelectorAll('.skill-card').forEach(card => {
      const tags = card.querySelectorAll('.tag');
      if (!tags.length) return;
      motion.inView(card, () => {
        motion.animate(
          tags,
          { opacity: [0, 1], y: [10, 0], scale: [0.88, 1] },
          {
            type: 'spring',
            stiffness: 340,
            damping: 26,
            delay: motion.stagger ? motion.stagger(0.032, { startDelay: 0.14 }) : 0
          }
        );
      }, { margin: '0px 0px -30px 0px' });
    });

    // Education grade pills bounce softly into place
    document.querySelectorAll('.edu-card').forEach(card => {
      const grades = card.querySelectorAll('.edu-grade');
      if (!grades.length) return;
      motion.inView(card, () => {
        motion.animate(
          grades,
          { opacity: [0, 1], scale: [0.82, 1], y: [12, 0] },
          {
            type: 'spring',
            stiffness: 360,
            damping: 24,
            delay: motion.stagger ? motion.stagger(0.09, { startDelay: 0.2 }) : 0
          }
        );
      }, { margin: '0px 0px -30px 0px' });
    });

    // Footer social buttons cascade cleanly
    const footerSocials = document.querySelectorAll('footer .soc-btn');
    const footer = document.querySelector('footer');
    if (footer && footerSocials.length) {
      motion.inView(footer, () => {
        motion.animate(
          footerSocials,
          { opacity: [0, 1], y: [18, 0], scale: [0.85, 1] },
          {
            type: 'spring',
            stiffness: 320,
            damping: 24,
            delay: motion.stagger ? motion.stagger(0.06, { startDelay: 0.12 }) : 0
          }
        );
      }, { margin: '0px 0px -20px 0px' });
    }
  }

  /* ── 4. HERO INTERACTIVE 3D DEPTH TILT (Right Cluster) ────── */
  function initHeroParallax() {
    if (prefersReduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const hero = document.getElementById('hero');
    const right = hero?.querySelector('.jh-right:not(.hs-open-stage)');
    if (!hero || !right) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

    function tick() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      right.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.08 || Math.abs(ty - cy) > 0.08) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    }

    hero.addEventListener('mousemove', (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * -14;
      ty = (e.clientY / window.innerHeight - 0.5) * -10;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    });
  }

  function boot() {
    injectBackdrops();
    initScrollChoreography();
    initMotionStaggers();
    initHeroParallax();
    window.addEventListener('langChanged', () => setTimeout(syncLanguage, 60));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
