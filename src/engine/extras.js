// White Line extras: 三 burger + full-screen menu, cherry blossoms on gusty wind,
// and the footer logo painted in with a Japanese brush, then glitching.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══ Sakura: petals and blossoms on gusty wind (same physics as the KirkWolf portfolio) ═══ */
export function makeSakura(c, sec) {
  if (!c || reduce) return null;
  const x = c.getContext('2d'); let W, H, dpr = Math.min(devicePixelRatio || 1, 2), on = false, raf, t0 = 0, time = 0;
  const size = () => { W = sec.clientWidth; H = sec.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const R = (a, b) => a + Math.random() * (b - a);
  const cols = ['#F7C6D0', '#F9D7DE', '#F3B3C2', '#FDE8EC', '#EFA3B5'];
  let parts = [], gust = 0, gustT = 0, mx = -1e4, my = -1e4, pmx = 0, pmy = 0, mvx = 0, mvy = 0;
  function spawn(initial) {
    const flower = Math.random() < .14;
    parts.push({ x: initial ? R(-W * .1, W) : R(-W * .25, W * .9), y: initial ? R(-H, H * .6) : R(-80, -20),
      vx: R(-.2, .6), vy: R(.3, .9), r: flower ? R(7, 11) : R(4, 7.5), rot: R(0, 6.3), vr: R(-.04, .04),
      flip: R(0, 6.3), vf: R(.03, .08), sway: R(0, 6.3), col: cols[Math.floor(R(0, cols.length))], flower, a: R(.75, 1) });
  }
  for (let i = 0; i < 46; i++) spawn(true);
  // wind = slow base breeze + layered noise + occasional gusts
  const wind = (t, y) => .55 + Math.sin(t * .0004) * .35 + Math.sin(t * .0011 + y * .004) * .25 + gust;
  sec.addEventListener('pointermove', e => { const b = sec.getBoundingClientRect(); const nx = e.clientX - b.left, ny = e.clientY - b.top; mvx = nx - pmx; mvy = ny - pmy; pmx = mx = nx; pmy = my = ny; }, { passive: true });
  sec.addEventListener('pointerleave', () => { mx = my = -1e4; });
  function petal(p) {
    const sx = Math.cos(p.flip); x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, .35 + .65 * Math.abs(sx)); x.globalAlpha = p.a;
    if (p.flower) {
      for (let k = 0; k < 5; k++) { x.rotate(Math.PI * 2 / 5); drawPetal(p.r * .62, p.col, true); }
      x.beginPath(); x.arc(0, 0, p.r * .18, 0, 7); x.fillStyle = '#dfb400'; x.fill();
    } else drawPetal(p.r, sx > 0 ? p.col : '#F0B7C4', false);
    x.restore();
  }
  function drawPetal(r, col, off) {
    const o = off ? -r * 1.05 : 0; x.beginPath();
    x.moveTo(0, o + r); x.bezierCurveTo(r * .95, o + r * .55, r * .8, o - r * .7, r * .22, o - r);
    x.lineTo(0, o - r * .72); x.lineTo(-r * .22, o - r);
    x.bezierCurveTo(-r * .8, o - r * .7, -r * .95, o + r * .55, 0, o + r); x.fillStyle = col; x.fill();
    x.beginPath(); x.moveTo(0, o + r * .8); x.lineTo(0, o - r * .5); x.strokeStyle = 'rgba(188,0,45,.18)'; x.lineWidth = .6; x.stroke();
  }
  function frame(t) {
    const dt = Math.min(2.5, (t - t0) / 16.7 || 1); t0 = t; time += 16.7 * dt;
    if (time > gustT) { gust = R(.8, 2.4); gustT = time + R(3000, 7000); }
    gust *= Math.pow(.985, dt);
    x.clearRect(0, 0, W, H);
    if (Math.random() < .5 * dt && parts.length < 90) spawn(false);
    mvx *= .9; mvy *= .9;
    parts = parts.filter(p => p.y < H + 30 && p.x < W + 60);
    for (const p of parts) {
      const w = wind(time, p.y);
      p.sway += .02 * dt;
      p.vx += ((w + Math.sin(p.sway) * .6) - p.vx) * .02 * dt;
      p.vy += (.012 + Math.cos(p.flip) * .006) * dt; p.vy = Math.min(p.vy, p.flower ? 1.4 : 1.1);
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 16000) { const f = (1 - d2 / 16000) * .35; p.vx += (dx / 120 * f + mvx * .02) * dt; p.vy += (dy / 120 * f + mvy * .02) * dt; p.vr += R(-.01, .01); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.vr + p.vx * .004) * dt; p.flip += p.vf * dt * (1 + gust * .3);
      petal(p);
    }
    if (on) raf = requestAnimationFrame(frame);
  }
  return { start() { if (on) return; on = true; t0 = 0; size(); raf = requestAnimationFrame(frame); }, stop() { on = false; cancelAnimationFrame(raf); } };
}

/* ═══ Menu: 三 burger → ink circle → links ═══ */
export function initMenu({ lenis, onBeforeOpen } = {}) {
  const btn = $('#burger'), menu = $('#menu'); if (!btn || !menu) return;
  const petals = makeSakura($('#menuSakura'), menu);
  let open = false, last = null, clockT;
  const tick = () => { const el = $('#mclock'); if (el) el.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Accra' }); };
  function set(v, after) {
    if (v === open) return; open = v;
    if (v) {
      onBeforeOpen && onBeforeOpen();
      const b = btn.getBoundingClientRect();
      menu.style.setProperty('--mx', (b.left + b.width / 2) + 'px'); menu.style.setProperty('--my', (b.top + b.height / 2) + 'px');
      last = document.activeElement; menu.hidden = false;
      const cur = [...$$('a.ml', menu)].find(a => { const s = $(a.getAttribute('href')); if (!s) return false; const r = s.getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .5; });
      $$('a.ml', menu).forEach(a => a.classList.toggle('current', a === cur));
      requestAnimationFrame(() => { menu.classList.add('open'); document.documentElement.classList.add('menu-open'); });
      lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden';
      petals && petals.start(); tick(); clockT = setInterval(tick, 30000);
      setTimeout(() => $('a.ml', menu).focus({ preventScroll: true }), 350);
    } else {
      menu.classList.remove('open'); document.documentElement.classList.remove('menu-open');
      lenis && lenis.start(); document.documentElement.style.overflow = '';
      clearInterval(clockT);
      setTimeout(() => { if (!open) { menu.hidden = true; petals && petals.stop(); } }, reduce ? 0 : 900);
      if (after) after(); else last && last.focus({ preventScroll: true });
    }
    btn.setAttribute('aria-expanded', v); btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', () => set(!open));
  $$('a.ml', menu).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const t = $(a.getAttribute('href'));
    set(false, () => setTimeout(() => { if (!t) return; lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, reduce ? 0 : 450));
  }));
  addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { set(false); btn.focus(); }
    if (e.key === 'Tab') { const f = [btn, ...$$('a', menu)]; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
  addEventListener('resize', () => { if (open && innerWidth > 900) set(false); });
  return { close: () => set(false) };
}

/* ═══ Footer logo: painted in with a dry Japanese brush, then glitches ═══ */
export function brushLogo(canvas, src) {
  if (!canvas) return;
  const img = new Image(); img.decoding = 'async'; img.src = src;
  const ctx = canvas.getContext('2d');
  const mask = document.createElement('canvas'), m = mask.getContext('2d');
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), state = 'idle', painted = 0, raf, glitchT = 0, visible = false, splats = [], tints;
  const R = (a, b) => a + Math.random() * (b - a);
  // brush strokes in logo space (0..1): the mark, then three sweeping rows across the kanji
  const STROKES = [
    { a: [.085, -.08], c: [.06, .5], b: [.1, 1.08], w: .26, dur: .55 },
    { a: [.17, .2], c: [.6, .08], b: [1.03, .16], w: .42, dur: .7 },
    { a: [1.02, .48], c: [.6, .6], b: [.16, .5], w: .42, dur: .7 },
    { a: [.17, .82], c: [.6, .74], b: [1.03, .86], w: .4, dur: .65 },
  ];
  const bristles = STROKES.map(() => Array.from({ length: 46 }, (_, i) => ({ o: (i / 45 - .5) + R(-.012, .012), a: R(.55, 1), end: R(.72, 1.06), r: R(.6, 1.4) })));
  const at = (s, t) => { const u = 1 - t; return [u * u * s.a[0] + 2 * u * t * s.c[0] + t * t * s.b[0], u * u * s.a[1] + 2 * u * t * s.c[1] + t * t * s.b[1]]; };
  function size() {
    if (!img.naturalWidth) return;
    W = canvas.clientWidth; H = Math.round(W * img.naturalHeight / img.naturalWidth); canvas.style.height = H + 'px';
    for (const c of [canvas, mask]) { c.width = W * dpr; c.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); m.setTransform(dpr, 0, 0, dpr, 0, 0);
    tints = ['#ff2a6d', '#00e5ff'].map(col => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; });
    if (state === 'done') { m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); draw(); }
  }
  function dab(si, t0, t1) {  // paint stroke si from t0 to t1 into the mask
    const s = STROKES[si], br = bristles[si], wpx = s.w * H, steps = Math.max(2, Math.ceil((t1 - t0) * W * 1.1));
    for (let k = 0; k <= steps; k++) {
      const t = t0 + (t1 - t0) * k / steps, [px, py] = at(s, t), [qx, qy] = at(s, Math.min(1, t + .01));
      let nx = -(qy - py) * H, ny = (qx - px) * W; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      const press = Math.min(1, t / .1) * (t > .82 ? 1 - (t - .82) * 2.2 : 1);
      for (const b of br) {
        if (t > b.end) continue;
        const off = b.o * wpx * press;
        m.globalAlpha = b.a * (t > b.end - .08 ? (b.end - t) / .08 : 1);
        m.beginPath(); m.arc(px * W + nx * off, py * H + ny * off, b.r * wpx / 46 * 1.6, 0, 7); m.fill();
      }
    }
    m.globalAlpha = 1;
    if (t1 >= 1 && Math.random() < .9) for (let i = 0; i < 9; i++) { const [ex, ey] = at(s, 1); splats.push([ex * W + R(-30, 30), ey * H + R(-26, 26), R(.8, 3.2), R(.25, .7)]); }
  }
  function draw(glitch = 0) {
    ctx.clearRect(0, 0, W, H);
    if (state === 'done' && !glitch) { ctx.drawImage(img, 0, 0, W, H); }
    else if (state !== 'done') { ctx.drawImage(mask, 0, 0, W, H); ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(img, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    else {
      const d = R(6, 16) * glitch;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .9;
      ctx.drawImage(tints[0], d, R(-2, 2), W, H); ctx.drawImage(tints[1], -d, R(-2, 2), W, H);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      for (let i = 0; i < 9; i++) {   // sliced, shifted bands
        const y = R(0, H), h = R(3, H * .12), sx = R(-28, 28) * glitch;
        ctx.drawImage(img, 0, y / H * img.naturalHeight, img.naturalWidth, h / H * img.naturalHeight, sx, y, W, h);
      }
    }
    ctx.fillStyle = '#fff';
    for (const [x, y, r, a] of splats) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function paint() {
    state = 'painting'; m.fillStyle = '#fff'; let si = 0, prog = 0, last = performance.now();
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const s = STROKES[si], before = prog;
      prog = Math.min(1, prog + dt / s.dur * (.55 + 1.6 * Math.sin(Math.PI * Math.min(.999, prog + .02))));   // slow in, fast middle, slow out
      dab(si, before, prog);
      if (prog >= 1) { si++; prog = 0; }
      draw();
      if (si < STROKES.length) raf = requestAnimationFrame(step);
      else { state = 'done'; m.fillRect(0, 0, W, H); setTimeout(() => burst(true), 260); }
    };
    raf = requestAnimationFrame(step);
  }
  function burst(first) {
    if (state !== 'done') return;
    const len = first ? 700 : R(220, 520), start = performance.now();
    const loop = now => { const p = (now - start) / len; if (p >= 1) { draw(); schedule(); return; }
      draw(p < .15 || Math.random() < .7 ? (first ? 1.2 : 1) * (1 - p * .6) : 0); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function schedule() { clearTimeout(glitchT); if (visible && !reduce) glitchT = setTimeout(() => burst(false), R(2600, 5600)); }
  img.onload = () => {
    size(); addEventListener('resize', size);
    if (reduce) { state = 'done'; draw(); return; }
    draw();
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && state === 'idle') paint(); else if (visible && state === 'done') schedule(); else clearTimeout(glitchT);
    }, { threshold: .45 }).observe(canvas);
  };
}
