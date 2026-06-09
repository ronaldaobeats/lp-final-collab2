(function () {
  'use strict';

  /* ═══════════════════════════════════════════
     CONFIG
     ═══════════════════════════════════════════ */
  const WA         = '554187627267';
  const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbySANkv8nF6Nlx33OcN6ITdfgLmafoKNJPywLp07FW1pCfdqoKIAraIiLgKps4EyywBfw/exec';
  const $          = id => document.getElementById(id);
  const STORE_KEY  = 'lucca_porta:unlocked';
  const STORE_LEAD = 'lucca_porta:lead';

  // Lançamento — 17/06/2026 (evento de dia inteiro p/ add-to-calendar)
  const LAUNCH = {
    title:   'Lançamento — Collab Lucca, Blums & Royalty',
    details: 'Três torrefações, uma collab inédita. Apenas 30 unidades. Você será avisado assim que o lançamento começar.',
    start:   '20260617',
    end:     '20260618' // exclusivo (dia inteiro)
  };

  /* ═══════════════════════════════════════════
     LENIS SMOOTH SCROLL
     ═══════════════════════════════════════════ */
  let lenis;

  function initLenis() {
    if (typeof Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.4,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(performance.now());
    }
  }

  /* ═══════════════════════════════════════════
     GSAP + SCROLLTRIGGER INIT
     ═══════════════════════════════════════════ */
  function initGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);
  }

  /* ═══════════════════════════════════════════
     TEXT SPLITTING — ENHANCED CASCADE
     ═══════════════════════════════════════════ */
  function splitTextIntoChars(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach(node => {
      const text = node.textContent;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const span = document.createElement('span');
        span.className = ch === ' ' ? 'char is-space' : 'char';
        span.style.display = 'inline-block';
        span.textContent = ch === ' ' ? ' ' : ch;
        fragment.appendChild(span);
      }
      node.parentNode.replaceChild(fragment, node);
    });

    return element.querySelectorAll('.char');
  }

  function initCascadeText() {
    const elements = document.querySelectorAll('[data-split]');
    if (!elements.length) return;

    elements.forEach((el, elIdx) => {
      const chars = splitTextIntoChars(el);
      if (typeof gsap === 'undefined') {
        chars.forEach(c => { c.style.opacity = '1'; c.style.transform = 'none'; c.style.filter = 'none'; });
        return;
      }

      const isHero = el.closest('.hero') !== null;

      if (isHero) {
        // Hero: slow cascade on load — explicit fromTo
        gsap.fromTo(chars,
          { opacity: 0, y: '110%' },
          {
            opacity: 1, y: '0%',
            duration: 1.3,
            ease: 'power4.out',
            stagger: { each: 0.04, from: 'start' },
            delay: 0.6 + elIdx * 0.3
          }
        );
      } else {
        // Sections: slow cascade on scroll — explicit fromTo
        gsap.fromTo(chars,
          { opacity: 0, y: '110%' },
          {
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            opacity: 1, y: '0%',
            duration: 1.2,
            ease: 'power4.out',
            stagger: { each: 0.035, from: 'start' }
          }
        );
      }
    });
  }

  /* ═══════════════════════════════════════════
     SCROLL-DRIVEN REVEALS (data-reveal)
     ═══════════════════════════════════════════ */
  function initReveals() {
    const reveals = document.querySelectorAll('[data-reveal]');
    if (!reveals.length) return;

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      reveals.forEach(el => {
        gsap.fromTo(el,
          { opacity: 0, y: 50 },
          {
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            opacity: 1, y: 0,
            duration: 1.1, ease: 'power2.out'
          }
        );
      });
    } else {
      // Fallback
      const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.1 });
      reveals.forEach(el => {
        el.style.opacity = '0'; el.style.transform = 'translateY(40px)';
        el.style.transition = 'all 1s ease';
        obs.observe(el);
      });
    }
  }

  /* ═══════════════════════════════════════════
     PARALLAX IMAGES — DEPTH EFFECT
     ═══════════════════════════════════════════ */
  function initParallaxImages() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Hero image — moves slower on scroll, creating depth
    const heroImg = document.querySelector('.hero-img');
    if (heroImg) {
      gsap.to(heroImg, {
        scrollTrigger: {
          trigger: '.hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        },
        y: '25%',
        scale: 1.08,
        ease: 'none'
      });
    }

    // Hero layers at different speeds for depth
    const heroArch = document.querySelector('.hero-arch');
    const heroLight = document.querySelector('.hero-light');
    if (heroArch) {
      gsap.to(heroArch, {
        scrollTrigger: {
          trigger: '.hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6
        },
        y: '15%',
        opacity: 0,
        ease: 'none'
      });
    }
    if (heroLight) {
      gsap.to(heroLight, {
        scrollTrigger: {
          trigger: '.hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6
        },
        y: '20%',
        opacity: 0,
        ease: 'none'
      });
    }

    // Hero inner content — moves faster than bg, adds depth
    const heroInner = document.querySelector('.hero-inner');
    if (heroInner) {
      gsap.to(heroInner, {
        scrollTrigger: {
          trigger: '.hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4
        },
        y: '-8%',
        opacity: 0.3,
        ease: 'none'
      });
    }

    // Band image parallax
    const bandImg = document.querySelector('.band-img');
    if (bandImg) {
      gsap.fromTo(bandImg,
        { y: '-10%' },
        {
          scrollTrigger: {
            trigger: '.band',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          },
          y: '10%',
          ease: 'none'
        }
      );
    }

    // Gate image parallax
    const gateImg = document.querySelector('.gate-img');
    if (gateImg) {
      gsap.fromTo(gateImg,
        { y: '-15%' },
        {
          scrollTrigger: {
            trigger: '.gate',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          },
          y: '10%',
          ease: 'none'
        }
      );
    }
  }

  /* ═══════════════════════════════════════════
     SECTION PARALLAX & DEPTH
     ═══════════════════════════════════════════ */
  function initSectionDepth() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Band quote parallax
    const bandInner = document.querySelector('.band-inner');
    if (bandInner) {
      gsap.fromTo(bandInner,
        { y: 60 },
        {
          scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: 1.2 },
          y: -50, ease: 'none'
        }
      );
    }

    // Pillar stagger with scale
    const pillars = document.querySelectorAll('.pillar');
    if (pillars.length) {
      gsap.fromTo(pillars,
        { opacity: 0, y: 40, scale: 0.95 },
        {
          scrollTrigger: { trigger: '.pillars', start: 'top 80%', once: true },
          opacity: 1, y: 0, scale: 1,
          duration: 0.9, ease: 'power2.out', stagger: 0.15
        }
      );
    }

    // Collab cards stagger with depth
    const collabCards = document.querySelectorAll('.collab-card');
    if (collabCards.length) {
      gsap.fromTo(collabCards,
        { opacity: 0, y: 60, scale: 0.94 },
        {
          scrollTrigger: { trigger: '.collab-grid', start: 'top 82%', once: true },
          opacity: 1, y: 0, scale: 1,
          duration: 1, ease: 'power3.out', stagger: 0.2
        }
      );
    }

    // Manifesto body parallax
    const manifBody = document.querySelector('.manifesto-body');
    if (manifBody) {
      gsap.fromTo(manifBody,
        { y: 30 },
        {
          scrollTrigger: { trigger: manifBody, start: 'top 90%', end: 'bottom 30%', scrub: 1 },
          y: -15, ease: 'none'
        }
      );
    }

    // Gate form — slides up with depth
    const gateForm = document.querySelector('.gate-form');
    if (gateForm) {
      gsap.fromTo(gateForm,
        { opacity: 0, y: 60, scale: 0.96 },
        {
          scrollTrigger: { trigger: gateForm, start: 'top 85%', once: true },
          opacity: 1, y: 0, scale: 1,
          duration: 1.2, ease: 'power3.out'
        }
      );
    }
  }

  /* ═══════════════════════════════════════════
     HERO INTRO ANIMATIONS
     ═══════════════════════════════════════════ */
  function initHeroAnimations() {
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline({ delay: 0.1 });

    // Eyebrow fade + slide
    tl.fromTo('.hero-eyebrow',
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 1, ease: 'power2.out' }, 0.3
    );

    // Foot content
    tl.fromTo('.hero-foot',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, 1.4
    );

    // Hero image subtle zoom-in on load
    tl.fromTo('.hero-img',
      { scale: 1.2 },
      { scale: 1.1, duration: 4, ease: 'power2.out' }, 0
    );
  }

  /* ═══════════════════════════════════════════
     PARTICLES
     ═══════════════════════════════════════════ */
  function initParticles() {
    const container = $('heroParticles');
    if (!container) return;
    const count = window.innerWidth < 600 ? 15 : 35;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = (Math.random() * 100) + '%';
      const size = 1 + Math.random() * 2.5;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.animationDuration = (6 + Math.random() * 12) + 's';
      p.style.animationDelay = (Math.random() * 8) + 's';
      container.appendChild(p);
    }
  }

  /* ═══════════════════════════════════════════
     SCROLL HANDLER (hero shrink + progress)
     ═══════════════════════════════════════════ */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const vh = window.innerHeight;

      const nav = $('nav');
      const progress = $('progress');
      const hero = $('hero');
      const fab = $('fab');

      if (nav) nav.classList.toggle('scrolled', y > 60);
      if (progress) progress.style.width = (docH > 0 ? (y / docH * 100) : 0) + '%';
      if (hero) {
        const shrink = Math.min(1, y / (vh * 0.7));
        hero.style.setProperty('--hero-progress', shrink.toFixed(4));
      }
      if (fab) fab.classList.toggle('on', y > vh * 0.85);

      const mobileSticky = $('mobileSticky');
      if (mobileSticky) {
        const gateEl = $('gate');
        const gateTop = gateEl ? gateEl.getBoundingClientRect().top : Infinity;
        mobileSticky.classList.toggle('on', y > vh * 0.85 && gateTop > vh * 0.5);
      }

      ticking = false;
    });
  }

  /* ═══════════════════════════════════════════
     TOAST
     ═══════════════════════════════════════════ */
  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
  }

  /* ═══════════════════════════════════════════
     STORAGE
     ═══════════════════════════════════════════ */
  function getUnlocked() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) === true; } catch { return false; }
  }
  function setUnlocked() {
    try { localStorage.setItem(STORE_KEY, 'true'); } catch {}
  }
  function saveLead(name, email, phone) {
    try { localStorage.setItem(STORE_LEAD, JSON.stringify({ name, email, phone, date: new Date().toISOString() })); } catch {}
  }
  function getLead() {
    try { return JSON.parse(localStorage.getItem(STORE_LEAD)) || null; } catch { return null; }
  }

  /* ═══════════════════════════════════════════
     ADD TO CALENDAR + CONFIRMAÇÃO
     ═══════════════════════════════════════════ */
  function googleCalUrl() {
    const p = new URLSearchParams({
      action:  'TEMPLATE',
      text:    LAUNCH.title,
      dates:   LAUNCH.start + '/' + LAUNCH.end,
      details: LAUNCH.details
    });
    return 'https://calendar.google.com/calendar/render?' + p.toString();
  }
  function showConfirmation(name, animate) {
    const form = $('gateForm');
    const confirm = $('gateConfirm');
    const nameEl = $('confirmName');
    if (nameEl && name) {
      const first = String(name).trim().split(/\s+/)[0];
      if (first) nameEl.textContent = first.charAt(0).toUpperCase() + first.slice(1);
    }
    if (!form || !confirm) { toast('Sua presença está confirmada'); return; }
    const reveal = () => {
      form.style.display = 'none';
      confirm.hidden = false;
      if (animate && typeof gsap !== 'undefined') {
        gsap.fromTo(confirm, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, ease: 'power3.out' });
      }
    };
    if (animate && typeof gsap !== 'undefined') {
      gsap.to(form, { opacity: 0, y: -18, duration: .5, ease: 'power2.inOut', onComplete: reveal });
    } else {
      reveal();
    }
  }
  function initConfirm() {
    const g = $('calGoogle'), cont = $('gateContinue');
    if (g) g.addEventListener('click', () => window.open(googleCalUrl(), '_blank', 'noopener'));
    if (cont) cont.addEventListener('click', () => {
      const grid = $('collabGrid');
      if (grid && lenis) lenis.scrollTo(grid, { offset: -80, duration: 1.5 });
      else if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* Dispara a revelação quando o grid entra na viewport (após o cadastro).
     Assim o usuário assiste à descoberta, em vez de ela rodar fora da tela. */
  function armRevealOnScroll() {
    const grid = $('collabGrid');
    if (!grid) return;
    if (!('IntersectionObserver' in window)) { unlockCards(true, { autoFollow: false }); return; }
    let fired = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !fired) {
          fired = true;
          io.disconnect();
          unlockCards(true, { autoFollow: false });
        }
      });
    }, { threshold: 0.25 });
    io.observe(grid);
  }

  /* ═══════════════════════════════════════════
     UNLOCK — CINEMATIC GSAP ANIMATION
     ═══════════════════════════════════════════ */
  function unlockCards(animate, opts) {
    opts = opts || {};
    const autoFollow = opts.autoFollow !== false; // default: segue até o grid
    setUnlocked();
    const lockNotice = $('lockNotice');
    const cards = document.querySelectorAll('.collab-card.locked');
    const launchDate = document.querySelector('.launch-date');

    if (!animate || typeof gsap === 'undefined') {
      cards.forEach(c => { c.classList.remove('locked'); c.classList.add('unlocked'); });
      if (lockNotice) lockNotice.style.display = 'none';
      if (launchDate) {
        launchDate.classList.add('unlocked');
        const dv = launchDate.querySelector('.launch-date-value');
        if (dv && dv.dataset.date) dv.textContent = dv.dataset.date;
      }
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (!autoFollow) return;
        toast('Agora você faz parte. Conheça as torrefações.');
        setTimeout(() => {
          const grid = $('collabGrid');
          if (grid && lenis) lenis.scrollTo(grid, { offset: -80, duration: 1.5 });
          else if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    });

    // 1) Pulso de luz em tela cheia — anuncia a descoberta
    const flash = $('revealFlash');
    if (flash) {
      tl.set(flash, { display: 'block', opacity: 0, scale: 1.15 }, 0);
      tl.to(flash, { opacity: 0.6, scale: 1, duration: 0.45, ease: 'power2.out' }, 0);
      tl.to(flash, { opacity: 0, duration: 1.1, ease: 'power2.in', onComplete: () => { flash.style.display = 'none'; } }, 0.45);
    }

    // 2) Fade out do aviso de bloqueio
    if (lockNotice) {
      tl.to(lockNotice, { opacity: 0, height: 0, marginBottom: 0, duration: 0.5, ease: 'power2.inOut' }, 0.1);
    }

    // 3) Desbloqueio cinematográfico, card a card
    cards.forEach((card, i) => {
      const locked = card.querySelector('.collab-locked-state');
      const unlocked = card.querySelector('.collab-unlocked-state');
      const lockIcon = card.querySelector('.collab-lock-icon');
      const offset = 0.2 + 0.45 * i;

      // 3a) O cadeado "abre": estica, brilha e some
      if (lockIcon) {
        lockIcon.style.animation = 'none';
        tl.to(lockIcon, { scale: 1.4, color: '#E8743C', duration: 0.32, ease: 'back.out(2.4)' }, offset);
        tl.to(lockIcon, { scale: 0.5, opacity: 0, duration: 0.4, ease: 'power2.in' }, offset + 0.34);
      }

      // 3b) Estado bloqueado se dissolve em luz
      tl.to(locked, {
        opacity: 0, scale: 0.92, filter: 'blur(18px) brightness(1.35)',
        duration: 0.7, ease: 'power2.inOut'
      }, offset + 0.3);

      tl.add(() => {
        card.classList.remove('locked');
        card.classList.add('unlocked');
      }, offset + 1.0);

      // 3c) Varredura de luz cruzando o card no momento do reveal
      const sweep = document.createElement('div');
      sweep.className = 'reveal-sweep';
      card.appendChild(sweep);
      tl.set(sweep, { opacity: 1, left: '-55%' }, offset + 0.9);
      tl.to(sweep, { left: '115%', duration: 0.85, ease: 'power2.inOut' }, offset + 0.9);
      tl.to(sweep, { opacity: 0, duration: 0.3, onComplete: () => sweep.remove() }, offset + 1.55);

      // 3d) Identidade revelada sobe e entra em foco
      tl.fromTo(unlocked,
        { opacity: 0, y: 48, scale: 0.93, filter: 'blur(10px)' },
        { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.25, ease: 'power3.out' },
        offset + 1.0
      );
    });

    // 4) Data do lançamento — "decodifica" e entra em foco
    if (launchDate) {
      const dateOffset = 0.2 + 0.45 * cards.length;
      const dateVal = launchDate.querySelector('.launch-date-value');
      const dLock = launchDate.querySelector('.launch-date-lock');
      const dateHint = launchDate.querySelector('.launch-date-hint');

      tl.add(() => launchDate.classList.add('unlocked'), dateOffset);
      if (dLock) tl.to(dLock, { opacity: 0, scale: 0.5, duration: 0.5, ease: 'power2.in' }, dateOffset);
      if (dateVal) {
        tl.add(() => { if (dateVal.dataset.date) dateVal.textContent = dateVal.dataset.date; }, dateOffset + 0.15);
        tl.to(dateVal, { filter: 'blur(0px)', duration: 0.9, ease: 'power2.out' }, dateOffset + 0.15);
        tl.fromTo(dateVal, { scale: 0.78 }, { scale: 1, duration: 1, ease: 'back.out(1.8)' }, dateOffset + 0.15);
      }
      if (dateHint) {
        tl.to(dateHint, { opacity: 0, height: 0, duration: 0.5, ease: 'power2.inOut' }, dateOffset);
      }
    }
  }

  /* ═══════════════════════════════════════════
     FORM HANDLING
     ═══════════════════════════════════════════ */
 function sendToSheets(name, email, phone) {
  return fetch(SHEETS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      nome:     name,
      email:    email,
      telefone: phone,
      origem:   'LP Collab Lucca'
    })
  }).catch(() => {
    // Silently fail — lead salvo localmente como backup
  });
}

  /* ═══════════════════════════════════════════
     PHONE MASK (BR) — (XX) XXXXX-XXXX
     ═══════════════════════════════════════════ */
  function initPhoneMask() {
    const input = $('userPhone');
    if (!input) return;
    input.setAttribute('maxlength', '16');
    input.addEventListener('input', () => {
      let v = input.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) {
        input.value = '(' + v.slice(0, 2) + ') ' + v.slice(2, 7) + '-' + v.slice(7);
      } else if (v.length > 2) {
        input.value = '(' + v.slice(0, 2) + ') ' + v.slice(2);
      } else if (v.length > 0) {
        input.value = '(' + v;
      }
    });
  }

  /* ═══════════════════════════════════════════
     EMAIL LIVE VALIDATION
     ═══════════════════════════════════════════ */
  function initEmailValidation() {
    const input = $('userEmail');
    if (!input) return;
    input.addEventListener('blur', () => {
      const field = input.closest('.form-field');
      if (input.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        field.classList.add('error');
      } else {
        field.classList.remove('error');
      }
    });
    input.addEventListener('input', () => {
      input.closest('.form-field').classList.remove('error');
    });
  }

  function initForm() {
    const form = $('gateForm');
    if (!form) return;

    initPhoneMask();
    initEmailValidation();

    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl = $('userName'), emailEl = $('userEmail'), phoneEl = $('userPhone'), btn = $('gateSubmit');
      const name = nameEl?.value.trim() || '';
      const email = emailEl?.value.trim() || '';
      const phone = phoneEl?.value.trim() || '';

      // Reset errors
      document.querySelectorAll('.form-field').forEach(f => f.classList.remove('error'));
      let hasError = false;

      if (!name || name.length < 2) { nameEl?.closest('.form-field')?.classList.add('error'); hasError = true; }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { emailEl?.closest('.form-field')?.classList.add('error'); hasError = true; }
      if (!phone || phone.replace(/\D/g, '').length < 10) { phoneEl?.closest('.form-field')?.classList.add('error'); hasError = true; }

      if (hasError) { toast('Preencha todos os campos corretamente'); return; }

      // Save locally as backup
      saveLead(name, email, phone);

      // Loading state
      if (btn) { btn.classList.add('loading'); btn.textContent = 'Confirmando...'; }

      // Send to Google Sheets (no redirect, no-cors)
      sendToSheets(name, email, phone).then(() => {
        // Persiste o desbloqueio e mostra a confirmação (recompensa imediata).
        setUnlocked();
        toast('Sua presença está confirmada');
        // Troca o formulário pela confirmação + add-to-calendar
        showConfirmation(name, true);
        // A revelação cinematográfica dispara quando o usuário chega aos cards
        armRevealOnScroll();
      });
    });
  }

  /* ═══════════════════════════════════════════
     COUNTER ANIMATION
     ═══════════════════════════════════════════ */
  function initCounter() {
    const el = $('counterNum');
    if (!el || typeof gsap === 'undefined') return;
    const target = parseInt(el.textContent, 10);
    if (isNaN(target)) return;
    const obj = { val: 0 };
    gsap.to(obj, {
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      val: target, duration: 2, ease: 'power3.out',
      onUpdate: () => { el.textContent = Math.round(obj.val); }
    });
  }

  /* ═══════════════════════════════════════════
     CTA BINDINGS
     ═══════════════════════════════════════════ */
  function scrollToGate() {
    const gate = $('gate');
    if (!gate) return;
    if (lenis) lenis.scrollTo(gate, { duration: 1.5 });
    else gate.scrollIntoView({ behavior: 'smooth' });
  }

  function initCardFlip() {
    const grid = $('collabGrid');
    if (!grid) return;
    const isTouch = window.matchMedia('(hover: none)').matches;
    if (!isTouch) return;
    grid.addEventListener('click', e => {
      const card = e.target.closest('.collab-card.unlocked');
      if (!card || e.target.closest('.collab-narrative-cta')) return;
      card.classList.toggle('flipped');
    });
  }

  function initCTAs() {
    [$('navCta'), $('heroCta'), $('fab')].forEach(btn => {
      if (btn) btn.addEventListener('click', e => { e.preventDefault(); scrollToGate(); });
    });
    const lockLink = $('lockNoticeLink');
    if (lockLink) lockLink.addEventListener('click', scrollToGate);
    const mobileBtn = $('mobileStickyBtn');
    if (mobileBtn) mobileBtn.addEventListener('click', e => { e.preventDefault(); scrollToGate(); });
  }

  /* ═══════════════════════════════════════════
     INIT
     ═══════════════════════════════════════════ */
  function initPreloader() {
    const preloader = $('preloader');
    if (!preloader) return;
    setTimeout(() => preloader.classList.add('done'), 800);
    setTimeout(() => { if (preloader.parentNode) preloader.remove(); }, 1800);
  }

  function init() {
    const wasUnlocked = getUnlocked();
    if (wasUnlocked) unlockCards(false);

    initPreloader();
    initLenis();
    initGSAP();
    initParticles();
    initHeroAnimations();
    initCascadeText();
    initReveals();
    initParallaxImages();
    initSectionDepth();
    initForm();
    initConfirm();
    initCounter();
    initCTAs();
    initCardFlip();

    // Visitante que já aceitou o convite: mostra a confirmação, não o formulário
    if (wasUnlocked) {
      const lead = getLead();
      showConfirmation(lead && lead.name, false);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    requestAnimationFrame(() => requestAnimationFrame(onScroll));
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
