/* JSYP 2027 · The Intelligence Diwan — motion */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ease = 'expo.out';

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToEl = (el, dur = 1.6) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: dur, easing: t => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); sfx.click(); jumpTo($(a.getAttribute('href'))); });

  /* ---------- sound (synthesised, no files) ---------- */
  const sfx = (() => {
    let ctx = null, muted = false;
    try { muted = localStorage.getItem('jsyp-mute') === '1'; } catch (e) {}
    const btn = document.getElementById('muteBtn');
    const paint = () => btn && btn.classList.toggle('off', muted);
    const noise = dur => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; return s; };
    const env = (g, a, peak, d) => { const t = ctx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
    const ok = () => ctx && !muted;
    const api = {
      init() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ctx && ctx.resume) ctx.resume(); },
      click(v = 0.22) { if (!ok()) return; const n = noise(0.05), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 3; n.connect(f).connect(g).connect(ctx.destination); env(g, 0.002, v, 0.04); n.start(); },
      clunk() { if (!ok()) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.18); o.connect(g).connect(ctx.destination); env(g, 0.004, 0.45, 0.22); o.start(); o.stop(ctx.currentTime + 0.3); api.click(0.3); },
      whirr(dur = 1.5) {
        if (!ok()) return; const t = ctx.currentTime;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 52; f.type = 'lowpass'; f.frequency.value = 380;
        o.connect(f).connect(g).connect(ctx.destination); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.25); g.gain.setValueAtTime(0.04, t + Math.max(0.3, dur - 0.4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.start(); o.stop(t + dur);
        const n = noise(dur), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); nf.type = 'highpass'; nf.frequency.value = 3000; n.connect(nf).connect(ng).connect(ctx.destination);
        ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.018, t + 0.25); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.start();
      },
      stamp() { if (!ok()) return; const n = noise(0.25), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 500; n.connect(f).connect(g).connect(ctx.destination); env(g, 0.003, 0.7, 0.2); n.start(); api.clunk(); },
      paper() { if (!ok()) return; const n = noise(0.5), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.6; n.connect(f).connect(g).connect(ctx.destination); env(g, 0.08, 0.07, 0.35); n.start(); }
    };
    paint();
    if (btn) btn.addEventListener('click', () => { muted = !muted; paint(); try { localStorage.setItem('jsyp-mute', muted ? '1' : '0'); } catch (e) {} api.init(); api.click(); });
    return api;
  })();

  /* ---------- lattice transition ---------- */
  const tiles = $$('#lattice i');
  const lattice = mid => {
    const L = $('#lattice');
    if (reduce) { if (mid) mid(); return; }
    L.classList.add('on'); sfx.whirr(1.1);
    gsap.timeline()
      .fromTo(tiles, { scale: 0, rotate: 45 }, { scale: 1.02, rotate: 0, duration: 0.5, ease: 'power3.in', stagger: { grid: [8, 12], from: 'center', amount: 0.45 } })
      .add(() => { if (mid) mid(); })
      .to(tiles, { scale: 0, rotate: -45, duration: 0.55, ease: 'power3.out', stagger: { grid: [8, 12], from: 'edges', amount: 0.45 } }, '+=.12')
      .add(() => L.classList.remove('on'));
  };
  const jumpTo = el => { if (!el) return; lattice(() => { if (lenis) lenis.scrollTo(el, { immediate: true, force: true }); else el.scrollIntoView(); ScrollTrigger.update(); }); };

  /* ---------- intro ---------- */
  const intro = $('#intro');
  const introSplit = $$('.intro-title .split').map(el => new SplitText(el, { type: 'chars' }));
  if (!reduce && !window.earlyPlay) {
    gsap.timeline({ defaults: { ease } })
      .from('.intro-icon', { y: -40, opacity: 0, rotate: -20, duration: 1.2 })
      .from(introSplit.flatMap(s => s.chars), { yPercent: 110, rotateX: -80, opacity: 0, stagger: 0.035, duration: 1.1 }, '-=.8')
      .from(['.intro-ar'], { y: 20, opacity: 0, stagger: 0.12, duration: 1 }, '-=.7')
      .from('.intro-tape', { y: 80, opacity: 0, rotate: 8, duration: 1.3 }, '-=.8')
      .from('.play-btn', { scale: 0, opacity: 0, duration: 0.9, ease: 'back.out(2)' }, '-=.6');
  }
  let started = false;
  const start = () => {
    if (started) return; started = true;
    intro.classList.add('playing');
    const btn = $('#playBtn').getBoundingClientRect();
    const cx = btn.left + btn.width / 2, cy = btn.top + 37;
    const tl = gsap.timeline({
      onComplete: () => {
        intro.remove(); document.body.classList.remove('is-intro');
        lenis && lenis.start(); heroIn(); ScrollTrigger.refresh();
        // opened from a play button in the PDF: start at that section, while the pattern still covers the screen
        const at = /^#[a-z]+$/.test(location.hash) && $(location.hash);
        if (at) { if (lenis) lenis.scrollTo(at, { immediate: true, force: true }); else at.scrollIntoView(); ScrollTrigger.update(); }
      }
    });
    if (reduce) { tl.to(intro, { opacity: 0, duration: 0.3 }); return; }
    sfx.init(); sfx.clunk(); sfx.whirr(2.2);
    tl.to('.intro-tape', { x: 30, rotate: 0, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' })
      .to(['.intro-title', '.intro-ar', '.intro-icon'], { y: -40, opacity: 0, stagger: 0.05, duration: 0.6, ease: 'power3.in' }, 0.2)
      .to('.intro-tape', { scale: 1.25, y: -40, duration: 0.7, ease: 'power2.inOut' }, 0.3)
      .add(() => { tl.pause(); lattice(() => { tl.resume(); }); }, 0.9);
  };
  $('#playBtn').addEventListener('click', start);
  addEventListener('keydown', e => { if (!started && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); start(); } });
  addEventListener('wheel', () => { if (!started) start(); }, { passive: true, once: true });
  addEventListener('touchmove', () => { if (!started) start(); }, { passive: true, once: true });

  /* ---------- hero ---------- */
  const heroProp = new SplitText('.hero-proposal', { type: 'chars' });
  const heroTitle = new SplitText('.hero-title', { type: 'words' });
  if (!reduce) gsap.set(['.hero-band', '.hero-logos img', '.hero-logo', heroProp.chars, '.hero-orn', heroTitle.words, '.hero-tag', '.hero-img', '.hero-ar', '.scroll-cue'], { opacity: 0 });
  function heroIn() {
    if (reduce) return;
    gsap.timeline({ defaults: { ease } })
      .fromTo('.hero-band', { yPercent: -110, opacity: 1 }, { yPercent: 0, duration: 1.1 })
      .fromTo('.hero-logos img', { y: -24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.8 }, '-=.5')
      .fromTo('.hero-logo', { scale: 0.6, rotate: -12, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.4, ease: 'elastic.out(1,.6)' }, '-=.7')
      .fromTo(heroProp.chars, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 1 }, '-=1.1')
      .fromTo('.hero-orn', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.2 }, '-=.7')
      .fromTo(heroTitle.words, { y: 30, opacity: 0, filter: 'blur(6px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', stagger: 0.08, duration: 1 }, '-=.9')
      .fromTo('.hero-tag', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, '-=.6')
      .fromTo('.hero-img', { clipPath: 'inset(0 0 100% 0)', opacity: 1, y: 40 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.6, ease: 'expo.inOut' }, '-=.8')
      .fromTo('.hero-img img', { filter: 'sepia(1) brightness(1.5) contrast(.45) blur(12px)', scale: 1.08 }, { filter: 'sepia(0) brightness(1) contrast(1) blur(0px)', scale: 1, duration: 2.4, ease: 'power2.out' }, '<')
      .fromTo('.hero-ar', { opacity: 0, letterSpacing: '.4em' }, { opacity: 1, letterSpacing: '0em', duration: 1.4 }, '-=.8')
      .to('.scroll-cue', { opacity: 1, duration: 0.6 }, '-=.6');
  }
  if (!reduce) {
    gsap.to('.hero-star', { rotate: 90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-img img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-mid', { yPercent: -30, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
  }

  /* ---------- section heads ---------- */
  $$('.sec-head').forEach(h => {
    const t = h.querySelector('.title');
    const s = new SplitText(t, { type: 'chars,words', charsClass: 'char' });
    if (reduce) return;
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 82%' }, defaults: { ease } })
      .from(h.querySelector('.tag'), { x: -30, opacity: 0, duration: 0.8 })
      .from(h.querySelector('.run'), { opacity: 0, duration: 0.8 }, '<')
      .from(s.chars, { rotateX: -95, yPercent: 40, opacity: 0, stagger: { each: 0.03, from: 'start' }, duration: 1.2 }, '-=.5')
      .fromTo(h.querySelector('.ar-title'), { clipPath: 'inset(-20% 0 -20% 100%)' }, { clipPath: 'inset(-20% 0 -20% 0%)', duration: 1.6, ease: 'power2.inOut' }, '-=1')
      .from(h.querySelector('.orn'), { scaleX: 0, opacity: 0, transformOrigin: '50% 50%', duration: 1.4 }, '-=1.2');
  });

  /* ---------- decorative stars ---------- */
  if (!reduce) $$('.deco-star').forEach(d => gsap.fromTo(d, { rotate: -30, yPercent: -10 }, { rotate: 40, yPercent: 20, ease: 'none', scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- generic reveals ---------- */
  if (!reduce) {
    gsap.set('[data-reveal]', { opacity: 0, y: 46 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease, stagger: { amount: Math.min(0.6, b.length * 0.09) }, overwrite: 'auto' })
    });
    // windows rise like opening shutters
    $$('.person .win, .diwan .win').forEach(w => gsap.from(w, { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: w, start: 'top 88%' } }));
    $$('.spin-in').forEach(s => gsap.from(s, { rotate: -180, scale: 0, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: s, start: 'top 88%' } }));
  }

  /* ---------- word scrub ---------- */
  $$('.scrub-words').forEach(p => {
    const s = new SplitText(p, { type: 'words', wordsClass: 'w' });
    if (reduce) return;
    gsap.to(s.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });
  const q = $('.question .split-lines');
  if (q && !reduce) {
    const s = new SplitText(q, { type: 'words' });
    gsap.from(s.words, { y: 40, opacity: 0, rotateX: -60, stagger: 0.06, duration: 1, ease, scrollTrigger: { trigger: q, start: 'top 80%' } });
  }

  /* ---------- counters ---------- */
  $$('[data-count]').forEach(el => {
    const to = +el.dataset.count, fmt = v => Math.round(v).toLocaleString('en-US');
    if (reduce) { el.textContent = fmt(to); return; }
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => el.textContent = fmt(o.v) }) });
  });

  /* ---------- bars ---------- */
  $$('.bt i').forEach((b, i) => {
    if (reduce) return;
    gsap.to(b, { scaleX: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 92%' } });
  });

  /* ---------- parallax ---------- */
  if (!reduce) {
    $$('[data-parallax] img').forEach(img => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    const souq = $('.souq img');
    if (souq) gsap.fromTo(souq, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.souq', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- agenda: astrolabe ---------- */
  const ag = $('.agenda');
  if (ag) {
    const mids = ag.dataset.mids.split(',').map(Number);
    const segs = $$('.astro .seg'), items = $$('.ag'), nowT = $('#agNowT'), nowA = $('#agNowA');
    let cur = -1;
    const setStep = i => {
      if (i === cur) return; cur = i;
      segs.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('dim', k !== i); });
      items.forEach((it, k) => it.classList.toggle('on', k === i));
      if (!reduce) gsap.to('#alidade', { rotate: mids[i], svgOrigin: '210 262', duration: 0.7, overwrite: true, ease: 'back.out(1.4)' }); else gsap.set('#alidade', { rotate: mids[i], svgOrigin: '210 262' });
      const it = items[i];
      nowT.textContent = it.querySelector('.ag-t').textContent;
      nowA.textContent = it.querySelector('b').textContent;
      if (!reduce) gsap.fromTo([nowT, nowA], { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease });
    };
    setStep(0);
    gsap.set(['#alidade', '#rete'], { svgOrigin: '210 262' });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const st = ScrollTrigger.create({
        trigger: ag, start: 'center center', end: '+=1600', pin: '.agenda-sec', scrub: 0.6,
        onUpdate: self => {
          const p = self.progress, i = Math.min(9, Math.floor(p * 10));
          setStep(i);
          gsap.set('#rete', { rotate: -p * 140 });
        }
      });
      gsap.set('#alidade', { rotate: mids[0] });
      return () => st.kill();
    });
    mm.add('(max-width: 900px), (prefers-reduced-motion: reduce)', () => {
      items.forEach((it, k) => ScrollTrigger.create({ trigger: it, start: 'top 60%', end: 'bottom 60%', onToggle: s => s.isActive && setStep(k) }));
      const rot = { r: mids[0] };
    });
    items.forEach((it, k) => it.addEventListener('mouseenter', () => setStep(k)));
  }

  /* ---------- activities: horizontal ---------- */
  gsap.matchMedia().add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    const track = $('.h-track'); if (!track) return;
    const dist = () => track.scrollWidth - track.parentElement.clientWidth;
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.act-sec', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
    return () => tw.scrollTrigger && tw.scrollTrigger.kill();
  });

  /* ---------- work plan line: runs exactly from the first reel to the last ---------- */
  const fitLine = () => $$('.workplan').forEach(w => {
    const ln = w.querySelector('.wp-line'), n = w.querySelectorAll('.wp-node > svg'); if (!ln || n.length < 2) return;
    const b = w.getBoundingClientRect(), f = n[0].getBoundingClientRect(), l = n[n.length - 1].getBoundingClientRect();
    ln.style.top = (f.top + f.height / 2 - b.top) + 'px'; ln.style.height = (l.top + l.height / 2 - f.top - f.height / 2) + 'px';
    ln.style.left = (f.left + f.width / 2 - b.left - ln.getBoundingClientRect().width / 2) + 'px';
  });
  fitLine(); addEventListener('resize', fitLine); document.fonts && document.fonts.ready.then(fitLine); addEventListener('load', fitLine); ScrollTrigger.addEventListener('refreshInit', fitLine);
  if (!reduce) {
    gsap.from('.wp-line path', { drawSVG: '0%', ease: 'none', scrollTrigger: { trigger: '.workplan', start: 'top 70%', end: 'bottom 80%', scrub: true } });
    gsap.to('.wp-hub', { rotate: 720, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: '.workplan', start: 'top bottom', end: 'bottom top', scrub: true } });
    $$('.wp-node > svg').forEach(s => gsap.from(s, { scale: 0, rotate: -180, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: s, start: 'top 75%' } }));
  }

  /* ---------- finale ---------- */
  const fin = new SplitText('.fin-title', { type: 'chars' });
  if (!reduce) {
    gsap.timeline({ scrollTrigger: { trigger: '.finale', start: 'top 60%' }, defaults: { ease } })
      .from('.fin-ink', { y: -60, rotate: -14, opacity: 0, duration: 1.1 })
      .fromTo('.bayt, .poet', { clipPath: 'inset(-40% 0 -40% 100%)' }, { clipPath: 'inset(-40% -4% -40% -4%)', duration: 1.5, stagger: 0.55, ease: 'power1.inOut' }, '-=.5')
      .from('.fin-logo', { y: 40, opacity: 0, duration: 1 }, '-=.6')
      .from(fin.chars, { yPercent: 120, opacity: 0, stagger: 0.05, duration: 1 }, '-=.6')
      .from('.fin-ar', { opacity: 0, scale: 1.3, filter: 'blur(10px)', duration: 1.2 }, '-=.7')
      .from('.replay', { opacity: 0, y: 20, duration: 0.8 });
  }
  $('#replay').addEventListener('click', () => { sfx.whirr(1.6); jumpTo($('#cover')); });

  /* ---------- deck ---------- */
  const deck = $('#deck'), trk = $('#trk'), trkName = $('#trkName');
  const sections = $$('[data-track]');
  let active = 0;
  const marks = sections.map(s => ScrollTrigger.create({ trigger: s, start: 'top 55%' }));
  const syncTrack = () => {
    const y = ScrollTrigger.isScrolling ? window.scrollY : window.scrollY;
    let i = 0;
    marks.forEach((m, k) => { if (m.start <= y) i = k; });
    if (i === active && trk.dataset.init) return;
    trk.dataset.init = 1; active = i;
    const s = sections[i];
    const n = +s.dataset.track; trk.textContent = n ? `Tape ${Math.ceil(n / 2)} · Side ${n % 2 ? 'A' : 'B'}` : 'JSYP 2027';
    trkName.textContent = s.dataset.name;
    if (!reduce) gsap.fromTo(trk, { opacity: 0.2 }, { opacity: 1, duration: 0.4 });
  };
  ScrollTrigger.addEventListener('refresh', syncTrack);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: syncTrack });
  ScrollTrigger.create({ trigger: '#contents', start: 'top 80%', onEnter: () => deck.classList.add('show'), onLeaveBack: () => deck.classList.remove('show') });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const p = s.progress;
    gsap.set('#reelL', { attr: { r: 16 - p * 10 } });
    gsap.set('#reelR', { attr: { r: 6 + p * 10 } });
  } });
  const go = (d, smooth) => { const i = Math.max(0, Math.min(sections.length - 1, active + d)); sfx.click(); smooth ? scrollToEl(sections[i]) : jumpTo(sections[i]); };
  $('#prevBtn').addEventListener('click', () => { stopTour(); go(-1); });
  $('#nextBtn').addEventListener('click', () => { stopTour(); go(1); });
  let tour = null;
  const stopTour = () => { if (tour) { clearInterval(tour); tour = null; deck.classList.remove('touring'); } };
  $('#tourBtn').addEventListener('click', () => {
    if (tour) return stopTour();
    deck.classList.add('touring'); sfx.init(); sfx.whirr(1); go(1, true);
    tour = setInterval(() => { if (active >= sections.length - 1) return stopTour(); go(1, true); }, 7000);
  });
  addEventListener('wheel', () => tour && stopTour(), { passive: true });
  addEventListener('keydown', e => {
    if (!started) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); stopTour(); go(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); stopTour(); go(-1); }
  });

  /* =================== v2 motion layer =================== */
  // scroll progress bar
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // marquees: constant drift, boosted and reversed by scroll velocity
  const mqs = $$('.mq-track').map((t, i) => {
    const dir = i % 2 ? 1 : -1;
    gsap.set(t, { xPercent: dir < 0 ? 0 : -50 });
    return { t, dir, x: dir < 0 ? 0 : -50 };
  });
  if (!reduce) {
    let vel = 0;
    lenis && lenis.on('scroll', e => { vel = e.velocity; });
    gsap.ticker.add(() => {
      const boost = 1 + Math.min(Math.abs(vel) * 0.12, 6);
      const sign = vel < -0.5 ? -1 : 1;
      mqs.forEach(m => {
        m.x += m.dir * sign * 0.025 * boost;
        if (m.x <= -50) m.x += 50; if (m.x > 0) m.x -= 50;
        gsap.set(m.t, { xPercent: m.x });
      });
      vel *= 0.92;
    });
  }

  // watermark numbers drift
  if (!reduce) $$('.wm').forEach(w => gsap.fromTo(w, { yPercent: -30 }, { yPercent: 40, ease: 'none', scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // dark sections open like an arch
  if (!reduce) $$('.tape.dark').forEach(s => gsap.fromTo(s, { clipPath: 'inset(6% 7% 0% 7% round 48vw 48vw 0 0)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0 0)', ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 25%', scrub: true } }));

  // stagger cards inside grids
  if (!reduce) $$('.grid, .people, .diwans, .swatches, .frames, .prizes, .plogos, .tickets').forEach(g => {
    const kids = [...g.children];
    gsap.fromTo(kids, { rotateX: 14, transformPerspective: 900, transformOrigin: '50% 100%' }, { rotateX: 0, duration: 1.2, ease, stagger: 0.08, scrollTrigger: { trigger: g, start: 'top 88%' } });
  });

  // hero mouse parallax
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduce && fine) {
    const layers = [['.hero-star', 30], ['.hero-logo', -14], ['.hero-img', 10], ['.hero-proposal', -6]];
    const qx = layers.map(([s]) => gsap.quickTo(s, 'x', { duration: 1.2, ease: 'power3' }));
    const qy = layers.map(([s]) => gsap.quickTo(s, 'y', { duration: 1.2, ease: 'power3' }));
    $('.hero').addEventListener('mousemove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      layers.forEach(([, d], i) => { qx[i](nx * d); qy[i](ny * d); });
    });
  }

  // cursor
  if (fine && !reduce) {
    const cur = $('#cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('mousemove', e => { document.body.classList.add('has-cursor'); cx(e.clientX); cy(e.clientY); });
    document.addEventListener('mouseover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.win,.card,.chip,.ag')));
    gsap.to('#cursor polygon', { rotate: 360, transformOrigin: '50% 50%', duration: 8, repeat: -1, ease: 'none' });
  }

  // 3D tilt
  if (fine && !reduce) $$('.person .win, .diwan, .card, .act, .ticket, .logo-box, .prize').forEach(el => {
    const rx = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 10); });
    el.addEventListener('mouseleave', () => { rx(0); ry(0); });
  });

  // magnetic deck buttons
  if (fine && !reduce) $$('.d-btns button, .play-btn, .replay').forEach(b => {
    const mx = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' }), my = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.35); my((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('mouseleave', () => { mx(0); my(0); });
  });

  // gold dust in dark sections
  if (!reduce) $$('canvas.dust').forEach(cv => {
    // canvas memory is capped and released off screen: full-height canvases at 3x crashed Safari on iPhone
    const ctx = cv.getContext('2d'), cap = fine ? 1.6e6 : 3.5e5; let w, h, k = 1, parts = [], on = false;
    const size = () => { const r = cv.getBoundingClientRect(); k = Math.min(devicePixelRatio, Math.sqrt(cap / Math.max(1, r.width * r.height))); w = cv.width = Math.round(r.width * k); h = cv.height = Math.round(r.height * k); };
    const seed = () => { parts = Array.from({ length: fine ? 70 : 34 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.8 + 0.5) * Math.max(k, 0.6), v: Math.random() * 0.25 + 0.05, a: Math.random() * 0.5 + 0.15, p: Math.random() * 6 })); };
    const draw = () => {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      parts.forEach(p => {
        p.y -= p.v * k; p.p += 0.02; if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.p)); ctx.fillStyle = '#E0A05A';
        ctx.beginPath(); ctx.arc(p.x + Math.sin(p.p) * 6, p.y, p.r, 0, 6.283); ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    cv.width = cv.height = 1;
    ScrollTrigger.create({ trigger: cv.parentElement, start: 'top bottom', end: 'bottom top', onToggle: s => {
      if (s.isActive === on) return; on = s.isActive;
      if (on) { size(); seed(); draw(); } else { cv.width = cv.height = 1; }
    } });
  });

  // mashrabiya shutters open
  $$('.win').forEach(w => {
    const l = w.querySelector('.door.l'), r = w.querySelector('.door.r');
    if (!l) return;
    const doors = w.querySelector('.doors');
    if (reduce) { doors.remove(); return; }
    // the leaves fold right into the jambs and are then taken away: nothing stays over the portrait
    gsap.timeline({ scrollTrigger: { trigger: w, start: 'top 78%' }, delay: 0.45, onComplete: () => doors.remove() })
      .to(l, { scaleX: 0, skewY: -4, duration: 1.4, ease: 'power3.inOut' })
      .to(r, { scaleX: 0, skewY: 4, duration: 1.4, ease: 'power3.inOut' }, '<');
  });

  // gazette: unfold the front page, then turn to the last page
  const gz = $('.gazette');
  if (gz) {
    const f2 = $('.gz-fold.f2'), f3 = $('.gz-fold.f3');
    gsap.matchMedia().add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.set([f2, f3], { rotateX: -178, '--shade': 1 });
      const fit = () => gsap.set('.gz-fit', { scale: Math.min(1, (innerHeight * 0.84) / gz.offsetHeight), transformOrigin: '50% 50%' });
      fit(); ScrollTrigger.addEventListener('refreshInit', fit);
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.gz-stage', start: 'top top', end: '+=1700', pin: true, scrub: 0.8, onEnter: () => sfx.paper() } })
        .to('.gz-hint', { opacity: 0, duration: 0.05 })
        .to(f2, { rotateX: 0, '--shade': 0, duration: 0.3, ease: 'power2.inOut' })
        .to(f3, { rotateX: 0, '--shade': 0, duration: 0.3, ease: 'power2.inOut' })
        .to({}, { duration: 0.12 })
        .to({}, { duration: 0.15 });
      return () => { if (tl.scrollTrigger) tl.scrollTrigger.kill(); gsap.set([f2, f3, gz], { clearProps: 'all' }); };
    });
  }

  /* =================== v4 section scenes =================== */
  if (!reduce) {
    // vision tablets swing in like doors of a diwan
    gsap.from('.tablet.left', { xPercent: -30, rotateY: 50, opacity: 0, transformPerspective: 1200, duration: 1.6, ease, scrollTrigger: { trigger: '.tablets', start: 'top 80%' } });
    gsap.from('.tablet.right', { xPercent: 30, rotateY: -50, opacity: 0, transformPerspective: 1200, duration: 1.6, ease, scrollTrigger: { trigger: '.tablets', start: 'top 80%' } });
    gsap.from('.tab-arch svg', { rotate: -360, scale: 0, duration: 1.8, ease: 'back.out(1.4)', stagger: 0.2, scrollTrigger: { trigger: '.tablets', start: 'top 75%' } });

    // split-flap departure board
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    $$('.board').forEach(board => ScrollTrigger.create({ trigger: board, start: 'top 80%', once: true, onEnter: () => {
      $$('.flap-in', board).forEach((el, i) => {
        const final = el.textContent; if (final.trim() === '') return;
        const tl = gsap.timeline({ delay: i * 0.045 });
        for (let k = 0; k < 7; k++) {
          tl.fromTo(el, { rotateX: -90 }, { rotateX: 0, duration: 0.07, ease: 'none', onStart: () => { el.textContent = k === 6 ? final : glyphs[(Math.random() * glyphs.length) | 0]; if (k === 6) sfx.click(0.06); } });
        }
      });
    } }));
    $$('.flap-in').forEach(el => { el.dataset.f = el.textContent; });
    $$('.frame .shine').forEach((sh, i) => gsap.fromTo(sh, { left: '-60%' }, { left: '160%', duration: 1.4, delay: 0.3 + i * 0.12, ease: 'power2.inOut', scrollTrigger: { trigger: sh.parentElement, start: 'top 85%' } }));

    // tickets print out of the slot
    $$('.ticket').forEach((t, i) => gsap.from(t, { xPercent: -105, duration: 1.3, ease: 'power4.out', delay: i * 0.08, scrollTrigger: { trigger: t, start: 'top 88%' } }));

    // the balance (mizan): expenses first look heavier, then income wins
    if ($('#beam')) {
      gsap.timeline({ scrollTrigger: { trigger: '.mizan-wrap', start: 'top 85%', end: 'center 45%', scrub: 1 } })
        .fromTo('#beam', { rotate: -9, svgOrigin: '300 74' }, { rotate: 5, svgOrigin: '300 74', ease: 'power2.inOut' })
        .fromTo('#panL', { rotate: 9, svgOrigin: '92 74' }, { rotate: -5, svgOrigin: '92 74', ease: 'power2.inOut' }, 0)
        .fromTo('#panR', { rotate: 9, svgOrigin: '508 74' }, { rotate: -5, svgOrigin: '508 74', ease: 'power2.inOut' }, 0);
    }

    // colour chips flip like cards
    gsap.from('.sw', { rotateY: 90, transformPerspective: 800, opacity: 0, duration: 1, stagger: 0.06, ease, scrollTrigger: { trigger: '.swatches', start: 'top 85%' } });
    gsap.from('.logo-box img', { scale: 0.6, rotate: -8, opacity: 0, duration: 1.4, stagger: 0.2, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.logos', start: 'top 80%' } });

    // clippings are dropped onto the page
    $$('.clip-w').forEach((c, i) => gsap.from(c, { y: -120, rotate: i % 2 ? 16 : -16, scale: 1.18, opacity: 0, duration: 1, delay: (i % 2) * 0.14, ease: 'power4.out', scrollTrigger: { trigger: c, start: 'top 90%' } }));

    // newspaper pages swing down like a paper being opened
    $$('.np').forEach(n => {
      gsap.from(n, { rotateX: -38, y: 90, transformPerspective: 1600, transformOrigin: '50% 0%', opacity: 0, duration: 1.5, ease, scrollTrigger: { trigger: n, start: 'top 88%' } });
      const hl = n.querySelector('.np-hl'); if (hl) gsap.from(new SplitText(hl, { type: 'words' }).words, { yPercent: 60, opacity: 0, stagger: 0.07, duration: 0.9, ease, delay: 0.35, scrollTrigger: { trigger: n, start: 'top 80%' } });
      const e = n.querySelector('.np-eng'); if (e) gsap.fromTo(e, { objectPosition: '50% 30%' }, { objectPosition: '50% 75%', ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.crn.l', { x: -60, y: -60, opacity: 0, duration: 1.4, ease, scrollTrigger: { trigger: '.toc-head', start: 'top 85%' } });
    $$('.orns').forEach(o => gsap.from(o.children, { y: 60, opacity: 0, rotate: -8, stagger: 0.12, duration: 1.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: o, start: 'top 90%' } }));
    $$('.tab-obj').forEach(o => gsap.from(o, { scale: 0.5, opacity: 0, rotate: -25, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: o, start: 'top 92%' } }));
  }

  // finale dust too
  /* ---------- refresh after assets ---------- */
  ScrollTrigger.sort(); ScrollTrigger.refresh();
  if (window.earlyPlay) start(); // play was pressed before the page finished loading
  document.fonts.ready.then(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
