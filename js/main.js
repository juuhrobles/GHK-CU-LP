/**
 * GHK-CU Sérum — Pele Coreana por Dermo Club
 * Landing Page — Interações & Formulário
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '5511965833906';
  const LAUNCH_DATE = new Date('2026-07-30T00:00:00-03:00');

  /* ── Scroll Reveal ── */
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach((el) => revealObserver.observe(el));

  /* Hero immediate reveal */
  const heroReveals = document.querySelectorAll('.hero .reveal');
  setTimeout(() => {
    heroReveals.forEach((el) => el.classList.add('visible'));
  }, 200);

  /* ── GHK-CU Letter Animation ── */
  const ghkTitle = document.getElementById('ghk-title');
  if (ghkTitle) {
    const ghkObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const letters = ghkTitle.querySelectorAll('.ghk-letter, .ghk-dash');
            letters.forEach((letter, i) => {
              setTimeout(() => letter.classList.add('revealed'), i * 180);
            });
            ghkObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    ghkObserver.observe(ghkTitle);
  }

  /* ── Countdown ── */
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');

  let prevCountdown = '';

  function updateCountdown() {
    const now = new Date();
    const diff = LAUNCH_DATE - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    const d = String(days).padStart(2, '0');
    const h = String(hours).padStart(2, '0');
    const m = String(minutes).padStart(2, '0');

    const current = d + h + m;
    if (current !== prevCountdown) {
      [daysEl, hoursEl, minutesEl].forEach((el) => {
        el.classList.add('is-updating');
        setTimeout(() => el.classList.remove('is-updating'), 600);
      });
      prevCountdown = current;
    }

    daysEl.textContent = d;
    hoursEl.textContent = h;
    minutesEl.textContent = m;
  }

  updateCountdown();
  setInterval(updateCountdown, 30000);

  /* ── Serum Canvas Animation ── */
  const canvas = document.getElementById('serum-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let animId;
    let scrollY = 0;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const blobs = [];
    const blobCount = window.innerWidth < 768 ? 4 : 6;

    for (let i = 0; i < blobCount; i++) {
      blobs.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.08 + Math.random() * 0.12,
        speed: 0.00015 + Math.random() * 0.0002,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.04 + Math.random() * 0.06
      });
    }

    let time = 0;

    function drawSerum() {
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      ctx.clearRect(0, 0, w, h);

      time += 1;
      const parallax = scrollY * 0.0003;

      blobs.forEach((blob, i) => {
        const bx = (blob.x + Math.sin(time * blob.speed * 100 + blob.phase) * 0.05) * w;
        const by = (blob.y + Math.cos(time * blob.speed * 80 + blob.phase) * 0.04 + parallax) * h;
        const br = blob.r * Math.min(w, h);

        const gradient = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        gradient.addColorStop(0, `rgba(168, 216, 240, ${blob.opacity * 1.5})`);
        gradient.addColorStop(0.4, `rgba(136, 198, 233, ${blob.opacity})`);
        gradient.addColorStop(1, 'rgba(136, 198, 233, 0)');

        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animId = requestAnimationFrame(drawSerum);
    }

    resizeCanvas();
    drawSerum();

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', () => {
      scrollY = window.scrollY;
    }, { passive: true });

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          cancelAnimationFrame(animId);
        } else {
          drawSerum();
        }
      },
      { threshold: 0 }
    );
    heroObserver.observe(canvas.parentElement);
  }

  /* ── Parallax on scroll ── */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scroll = window.scrollY;
        parallaxEls.forEach((el) => {
          const speed = parseFloat(el.dataset.parallax) || 0.03;
          el.style.transform = `translateY(${scroll * speed}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ── Sound Engine ── */
  let audioCtx = null;
  let soundEnabled = false;

  const soundToggle = document.getElementById('sound-toggle');

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playTone(freq, duration, type = 'sine', volume = 0.08) {
    if (!soundEnabled || !audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.7, audioCtx.currentTime + duration);

    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
  }

  function playSoftChime() {
    playTone(523, 0.3, 'sine', 0.05);
    setTimeout(() => playTone(659, 0.4, 'sine', 0.04), 100);
  }

  function playSignalSound() {
    playTone(392, 0.5, 'sine', 0.06);
    setTimeout(() => playTone(523, 0.6, 'sine', 0.05), 150);
    setTimeout(() => playTone(659, 0.8, 'sine', 0.04), 300);
  }

  function playLiquidSound() {
    if (!soundEnabled || !audioCtx) return;

    const bufferSize = audioCtx.sampleRate * 0.3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3)) * 0.15;
    }

    const source = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    filter.type = 'lowpass';
    filter.frequency.value = 800;

    source.buffer = buffer;
    gain.gain.value = 0.08;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    source.start();
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      initAudio();
      soundEnabled = !soundEnabled;
      soundToggle.classList.toggle('active', soundEnabled);
      soundToggle.setAttribute('aria-label', soundEnabled ? 'Desativar sons sensoriais' : 'Ativar sons sensoriais');

      if (soundEnabled) {
        playSoftChime();
      }
    });
  }

  document.querySelectorAll('[data-sound]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!soundEnabled) return;
      const type = el.dataset.sound;
      if (type === 'soft') playSoftChime();
      if (type === 'signal') playSignalSound();
    });
  });

  /* ── Form Validation & WhatsApp Redirect ── */
  const form = document.getElementById('lead-form');
  const successState = document.getElementById('success-state');

  function formatWhatsApp(value) {
    return value.replace(/\D/g, '');
  }

  function validatePhone(phone) {
    const digits = formatWhatsApp(phone);
    return digits.length >= 10 && digits.length <= 13;
  }

  function clearErrors() {
    document.querySelectorAll('.form__error').forEach((el) => (el.textContent = ''));
    document.querySelectorAll('.form__input').forEach((el) => el.classList.remove('error'));
  }

  function showError(fieldId, message) {
    const errorEl = document.getElementById(fieldId + '-error');
    const inputEl = document.getElementById(fieldId);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add('error');
  }

  function buildWhatsAppMessage(nome, whatsapp, email) {
    let msg = `Olá! Vi o QR Code da campanha Pele Coreana por Dermo Club, me inscrevi na lista de acesso antecipado e desejo adquirir o Sérum GHK-CU no lançamento antes de todo mundo.\n\n`;
    msg += `Meu nome: ${nome}\n`;
    msg += `WhatsApp: ${whatsapp}`;
    if (email) {
      msg += `\nE-mail: ${email}`;
    }
    return msg;
  }

  if (form) {
    const whatsappInput = document.getElementById('whatsapp');

    whatsappInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.startsWith('55')) {
        value = value.slice(2);
      }
      if (value.length > 0) {
        let formatted = '+55 ';
        if (value.length > 0) formatted += '(' + value.slice(0, 2);
        if (value.length > 2) formatted += ') ' + value.slice(2, 7);
        if (value.length > 7) formatted += '-' + value.slice(7, 11);
        e.target.value = formatted;
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      const nome = document.getElementById('nome').value.trim();
      const whatsapp = document.getElementById('whatsapp').value.trim();
      const email = document.getElementById('email').value.trim();
      const consent = document.getElementById('consent').checked;

      let valid = true;

      if (!nome || nome.length < 2) {
        showError('nome', 'Informe seu primeiro nome.');
        valid = false;
      }

      if (!whatsapp || !validatePhone(whatsapp)) {
        showError('whatsapp', 'Informe um WhatsApp válido com DDD.');
        valid = false;
      }

      if (!consent) {
        showError('consent', 'É necessário aceitar para continuar.');
        valid = false;
      }

      if (!valid) return;

      if (soundEnabled) {
        playSignalSound();
        setTimeout(playLiquidSound, 400);
      }

      form.hidden = true;
      successState.hidden = false;

      if (window.GHKImmersive && window.GHKImmersive.initSuccessLiquid) {
        setTimeout(() => window.GHKImmersive.initSuccessLiquid(), 100);
      }

      const message = buildWhatsAppMessage(nome, whatsapp, email);
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 1800);

      successState.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* ── Smooth anchor scroll offset ── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ── Scroll progress ── */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = progress + '%';
    }, { passive: true });
  }

  /* ── Custom cursor (desktop) ── */
  const cursorGlow = document.getElementById('cursor-glow');
  const cursorDrop = document.getElementById('cursor-drop');
  const isTouch = 'ontouchstart' in window || window.innerWidth < 768;

  if (!isTouch && cursorGlow && cursorDrop && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('has-custom-cursor');

    let cx = 0, cy = 0;
    let gx = 0, gy = 0;

    window.addEventListener('mousemove', (e) => {
      cx = e.clientX;
      cy = e.clientY;
      cursorDrop.style.left = cx + 'px';
      cursorDrop.style.top = cy + 'px';
    }, { passive: true });

    function animateCursor() {
      gx += (cx - gx) * 0.08;
      gy += (cy - gy) * 0.08;
      cursorGlow.style.left = gx + 'px';
      cursorGlow.style.top = gy + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll('a, button, .form__input, [data-tilt]').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorDrop.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => cursorDrop.classList.remove('is-hovering'));
    });
  }

  /* ── Magnetic buttons ── */
  document.querySelectorAll('.btn--magnetic').forEach((btn) => {
    if (isTouch) return;
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.2}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  /* ── Card tilt ── */
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    if (isTouch) return;
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ── Section fade on scroll ── */
  const sections = document.querySelectorAll('.section');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-active');
        }
      });
    },
    { threshold: 0.2 }
  );
  sections.forEach((s) => sectionObserver.observe(s));

})();
