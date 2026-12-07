// White Line site engine: the 3D shirt, scroll story, touge run, shop and UI behaviour.
// React renders the markup once (see src/components); initSite() then drives it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { WLShirt } from './wl-shirt.js';
import * as shop from './shop.js';
import { makeSakura, initMenu, brushLogo } from './extras.js';
import { createTouge, CARS } from './touge.js';

/* ═════ data ═════ */
export const DROPS = [
 {slug:'mclaren-720s',name:'Savage',car:'720S',jp:'野性',tag:'Built to move like liquid.',f:'euro'},
 {slug:'audi-rs6-gt',name:'Quattro',car:'RS6 GT',jp:'四駆',tag:'Five doors. Zero mercy.',f:'euro'},
 {slug:'alfa-romeo',name:'Serpente',car:'Giulia',jp:'血統',tag:'Italian blood. Racing pulse.',f:'euro'},
 {slug:'audi-tt-rs',name:'Rōnin',car:'TT RS',jp:'浪人',tag:'A lone warrior needs no audience.',f:'euro'},
 {slug:'corvette-stingray',name:'Stingray',car:'C8',jp:'レーシング',tag:'Mid-engine. Full send.',f:'us'},
 {slug:'g80-deadly',name:'Deadly',car:'G80',jp:'致命的',tag:'It doesn’t know mercy.',f:'bmw'},
 {slug:'g80-is-king',name:'King',car:'G80',jp:'王',tag:'Cold enough to stay composed.',f:'bmw'},
 {slug:'gtr-nismo',name:'Oni',car:'Godhand',jp:'鬼',tag:'The demon that never lifts.',f:'jdm'},
 {slug:'corvette-ls3',name:'LS3',car:'The World',jp:'世界',tag:'6.2L. LS3 V8. RWD.',f:'us'},
 {slug:'m3-f80',name:'Akuma',car:'F80',jp:'悪魔',tag:'Beautiful. Deceptive. Untouchable.',f:'bmw'},
 {slug:'m5-cs',name:'Nightmare',car:'M5 CS',jp:'悪夢',tag:'Elegance in the daylight. Violence after dark.',f:'bmw'},
 {slug:'m8',name:'Composure',car:'M8',jp:'静寂',tag:'The one everyone makes space for.',f:'bmw'},
 {slug:'amg-gtr',name:'Shogun',car:'AMG GTR',jp:'将軍',tag:'Built to command chaos.',f:'amg'},
 {slug:'c63-amg',name:'C63',car:'6.2L',jp:'咆哮',tag:'Built before filters. Before restraint.',f:'amg'},
 {slug:'need-money-for-porsche',name:'Need money',car:'Porsche',jp:'夢',tag:'Manifesting, one shift at a time.',f:'euro'},
 {slug:'e46-pur3st',name:'Pur3st',car:'E46',jp:'純粋',tag:'Perfection, unfiltered.',f:'bmw'},
 {slug:'toyota-supra',name:'Kitsune',car:'A90',jp:'狐',tag:'Circles of smoke. Precision in motion.',f:'jdm'},
 {slug:'b58-is-king',name:'King',car:'B58',jp:'キング',tag:'Performance. Reliability. Refinement.',f:'bmw'}];
const PRICE = 'GHS 350';
// Colourways per design. White is off until the white-tee artwork file arrives:
// add a slug here (e.g. 'amg-gtr') once its white version is mapped.
const WHITE = new Set([]);
const CUSTOM_WHITE = false;
const cwsOf = d => WHITE.has(d.slug) ? ['black', 'white'] : ['black'];
const FEAT = ['amg-gtr','m3-f80','toyota-supra','gtr-nismo','mclaren-720s','m5-cs'].map(s => DROPS.findIndex(d => d.slug === s));
let started = false;
export function initSite() {
if (started) return; started = true;
function syncCw(d, bar) {
  const has = cwsOf(d).includes('white');
  bar.querySelectorAll('.cw button[data-cw=white]').forEach(b => b.hidden = !has);
  bar.querySelector('.cw').hidden = !has;
  if (!has && cw === 'white') cw = 'black';
  bar.querySelectorAll('.cw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cw === cw));
}
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const nameOf = d => `${d.name} // ${d.car}`.toUpperCase();
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9"/></svg>';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer:fine) and (hover:hover)').matches;
const isMobile = () => innerWidth <= 900;
const hasLibs = true;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let toastT; const toastMsg = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); };
const glitch = el => { el.classList.remove('glitching'); void el.offsetWidth; el.classList.add('glitching'); };

/* ═════ DOM: featured list, grid, chips ═════ */
FEAT.forEach((di, k) => { const d = DROPS[di]; const li = document.createElement('li'); li.innerHTML = `<button data-k="${k}">${d.name} // ${d.car}<i></i></button>`; $('#collList').appendChild(li); $('#collProg').appendChild(document.createElement('i')); });
DROPS.forEach((d, i) => { const a = document.createElement('a'); a.className = 'card'; a.href = '#view-' + d.slug; a.dataset.i = i; a.dataset.f = d.f;
  a.setAttribute('aria-label', `${d.name} ${d.car}, ${PRICE}. View in 3D`);
  a.innerHTML = `<img class="bk" src="assets/shirts/${d.slug}.webp" alt="" loading="lazy" decoding="async"><img class="fr" src="assets/shirts/front.webp" alt="" loading="lazy"><span class="no">No.${pad(i + 1)}</span><span class="kj" aria-hidden="true">${d.jp}</span>
  <div class="meta"><h3>${d.name} // ${d.car}</h3><p>${d.tag}</p><span class="pr">${PRICE}</span><span class="go" aria-hidden="true">${ARROW}</span></div>`; $('#grid').appendChild(a); });
[['all','All'],['bmw','BMW'],['amg','AMG'],['jdm','JDM'],['euro','Euro'],['us','US']].forEach(([k, l], i) => { const b = document.createElement('button'); b.textContent = l; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => { $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.card').forEach(c => c.hidden = !(k === 'all' || c.dataset.f === k)); hasLibs && ScrollTrigger.refresh(); }; $('#chips').appendChild(b); });

/* ═════ scroll engine ═════ */
let lenis = null;
if (hasLibs) { gsap.registerPlugin(ScrollTrigger);
  if (!reduce) { lenis = new Lenis({ lerp: .085 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); } }
const scrollToY = y => lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo(0, y);
const scrollToEl = (t, o = 0) => lenis ? lenis.scrollTo(t, { offset: o, duration: 1.4 }) : t.scrollIntoView();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length < 2 || id.startsWith('#view-') || a.id === 'ccLink') return; const t = document.querySelector(id); if (!t) return; e.preventDefault(); if (viewerOpen) closeViewer(); scrollToEl(t); }));

/* ═════ smoke overlay (white tyre smoke) ═════ */
const smoke = (() => {
  const api = { density: 0, base: 0, bursts: 0, burst(v) { api.bursts = Math.max(api.bursts, v); }, frame() {} };
  const cv = $('#smoke'); const gl = !reduce && cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
  if (!gl) { cv.remove(); return api; }
  const fs = `precision highp float;uniform vec2 R;uniform float T,D;uniform vec2 M;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<6;i++){v+=a*n(p);p=r*p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
  void main(){vec2 uv=gl_FragCoord.xy/R;vec2 q=uv*vec2(R.x/R.y,1.)*2.;float t=T*.07;q.y-=t*2.;q.x+=sin(t)*.3;
    vec2 w=vec2(fbm(q+vec2(0.,t)),fbm(q+vec2(5.2,1.3)-t));float d=fbm(q+2.6*w);
    float low=smoothstep(1.1,-.15,uv.y);float field=d*(.45+.85*low);
    float md=length((uv-M)*vec2(R.x/R.y,1.));field-=.3*smoothstep(.25,0.,md);
    float a=smoothstep(1.0-D*.75,1.16-D*.5,field+.1)*clamp(D*1.2,0.,1.);
    vec3 c=mix(vec3(.5,.5,.52),vec3(.93,.93,.92),smoothstep(.25,.85,d));gl_FragColor=vec4(c*a*.9,a*.9);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['R', 'T', 'D', 'M'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  const scale = (navigator.hardwareConcurrency || 8) <= 4 ? .33 : .45;
  const size = () => { cv.width = Math.round(innerWidth * scale); cv.height = Math.round(innerHeight * scale); gl.viewport(0, 0, cv.width, cv.height); }; size(); addEventListener('resize', size);
  let mx = .5, my = .5, lx = .5, ly = .5, cleared = false; addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; });
  const t0 = performance.now();
  api.frame = () => { api.bursts *= .968; const D = Math.min(1.2, Math.max(api.base, api.bursts)); api.density += (D - api.density) * .07;
    if (api.density < .01) { if (!cleared) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); cleared = true; } return; } cleared = false;
    lx += (mx - lx) * .06; ly += (my - ly) * .06; gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, (performance.now() - t0) / 1000); gl.uniform1f(U.D, api.density); gl.uniform2f(U.M, lx, ly); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return api;
})();

/* ═════ renderer + scenes ═════ */
const canvas = $('#gl');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
let shirt = null, touge = null, shirtScene = null, camera = null;
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);
  shirtScene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); shirtScene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 60); camera.position.set(0, 0, 9);
  shirtScene.add(new THREE.HemisphereLight(0xffffff, 0x303030, .55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-3, 5, 6); shirtScene.add(key);
  const rimL = new THREE.DirectionalLight(0xdfe6ff, 1.8); rimL.position.set(-6, 2, -5); shirtScene.add(rimL);
  const rimR = new THREE.DirectionalLight(0xfff1d0, 1.4); rimR.position.set(6, 3, -4); shirtScene.add(rimR);
}

/* ═════ loader (once per session, tied to real loading) ═════ */
let loadP = 0; const setLoad = p => { loadP = Math.max(loadP, p); $('#lnum').textContent = String(Math.round(loadP * 100)).padStart(3, '0'); $('#lbar').style.transform = `scaleX(${loadP})`; };
const seen = document.documentElement.classList.contains('seen');
const S = { intro: 0, swing: 0 };
(async () => {
  const t0 = performance.now(); let done = false;
  (function tick() { if (done) return; setLoad(Math.min(.86, (performance.now() - t0) / 1300)); requestAnimationFrame(tick); })();
  if (renderer) { try { const c = await WLShirt.create(renderer, { base: 'assets/' }); c.mode = reduce ? 'idle' : 'wind';
      await c.set({ print: DROPS[FEAT[0]].slug }, false);
      const inner = new THREE.Group(); inner.scale.setScalar(3.57); inner.add(c.object3D);   // match the old garment's scene size
      const pivot = new THREE.Group(); pivot.add(inner);
      shirt = { comp: c, pivot, mesh: c.mesh, swap: (slug, _cw, g) => c.set({ print: slug }, !!g), prefetch: s => c.prefetch(s) };
      shirtScene.add(pivot); document.documentElement.classList.add('has3d'); hasLibs && requestAnimationFrame(() => ScrollTrigger.refresh()); } catch (e) { console.warn('3D unavailable', e); shirt = null; } }
  done = true; setLoad(1);
  setTimeout(start, seen ? 0 : 220);
  if (shirt) FEAT.slice(1).forEach((di, k) => setTimeout(() => shirt.prefetch(DROPS[di].slug), 500 + k * 220));
  // build the touge scene once the page is idle
  const buildTouge = () => { if (touge || !renderer || reduce) return; try { touge = createTouge(renderer, { mobile: isMobile() }); initMinimap(); } catch (e) { console.warn('touge', e); } };
  (window.requestIdleCallback || (f => setTimeout(f, 600)))(buildTouge, { timeout: 1500 });
})();
function start() {
  const L = $('#loader');
  try { sessionStorage.setItem('wl:loader', '1'); } catch (e) {}
  if (!hasLibs || reduce) { L.remove(); S.intro = 1; fromHash(); return; }
  const tl = gsap.timeline({ onComplete: () => { L.remove(); fromHash(); } });
  if (!seen) tl.to(L, { yPercent: -100, duration: .9, ease: 'expo.inOut' }); else L.remove();
  tl.to(S, { intro: 1, duration: 2.4, ease: 'expo.out' }, seen ? 0 : '-=.35')
    .from('.hero h1 .l span', { yPercent: 110, duration: 1.1, stagger: .12, ease: 'expo.out' }, '-=2.1')
    .from('.hero-copy > *,.hero-hint', { y: 24, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out' }, '-=1.6')
    .from('.hero .ghost-jp', { xPercent: -8, opacity: 0, duration: 1.6, ease: 'expo.out' }, '-=1.9');
}

/* ═════ pointer: drag to spin ═════ */
let drag = 0, dragVel = 0, dragging = false, lastX = 0; const ptr = { x: 0, y: 0 };
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
function hitShirt(e) { if (!shirt || !shirt.pivot.visible) return false; v2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); ray.setFromCamera(v2, camera); return ray.intersectObject(shirt.mesh, false).length > 0; }
canvas.addEventListener('pointerdown', e => { if (!hitShirt(e)) return; dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); $('#cursor').classList.add('big'); $('#cursor span').textContent = 'DRAG'; });
addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = -(e.clientY / innerHeight * 2 - 1);
  if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; dragVel = dx * .012; drag += dragVel; }
  else if (fine && shirt && canvas.classList.contains('live')) { const h = hitShirt(e); $('#cursor').classList.toggle('big', h); canvas.style.cursor = h ? 'grab' : ''; } });
addEventListener('pointerup', () => { if (dragging) { dragging = false; $('#cursor').classList.remove('big'); } });
canvas.addEventListener('pointercancel', () => dragging = false);
let zoom = 1; canvas.addEventListener('wheel', e => { if (viewerOpen) { e.preventDefault(); zoom = clamp(zoom - e.deltaY * .001, .75, 1.8); } }, { passive: false });

/* ═════ scroll choreography ═════ */
let pTurn = 0, pColl = 0, pExit = 0, collIdx = 0, footSmoke = 0, tgApproach = 0, tgRun = 0, tgOn = false, buildP = 0;
const bg = $('#bg');
let cw = 'black';
queueMicrotask(() => syncCw(DROPS[FEAT[0]], document.querySelector('#cBar')));
if (hasLibs) {
  ScrollTrigger.create({ trigger: '#turn', start: 'top bottom', end: 'bottom bottom', onUpdate: s => pTurn = s.progress });
  ScrollTrigger.create({ trigger: '#collection', start: 'top top', end: 'bottom bottom', onUpdate: s => { pColl = s.progress; const k = Math.min(5, Math.floor(s.progress * 6.0001)); if (k !== collIdx) setColl(k); } });
  ScrollTrigger.create({ trigger: '#collection', start: 'bottom bottom', end: 'bottom 10%', onUpdate: s => pExit = s.progress });
  ScrollTrigger.create({ trigger: '#touge', start: 'top bottom', end: 'top top', onUpdate: s => tgApproach = s.progress });
  ScrollTrigger.create({ trigger: '#touge', start: 'top top', end: 'bottom bottom', onUpdate: s => tgRun = s.progress });
  ScrollTrigger.create({ trigger: '#touge', start: 'top bottom', end: 'bottom top', onToggle: s => tgOn = s.isActive });
  // theme: light hero, dark from the turn on, light drafting sheet, dark footer
  const themed = [['#hero', 'light'], ['#collection', 'dark'], ['#touge', 'dark'], ['#drops', 'dark'], ['#custom', 'light'], ['#contact', 'dark']];
  themed.forEach(([sel, th]) => ScrollTrigger.create({ trigger: sel, start: 'top 50%', end: 'bottom 50%', onToggle: s => { if (s.isActive) document.body.classList.toggle('t-dark', th === 'dark'); } }));
  ScrollTrigger.create({ trigger: '#turn', start: 'top top', end: 'bottom bottom', onUpdate: s => { if (s.isActive) document.body.classList.toggle('t-dark', s.progress > .5); } });
  gsap.timeline({ scrollTrigger: { trigger: '#turn', start: 'top top', end: 'bottom bottom', scrub: true } })
    .to(bg, { backgroundColor: '#151515', ease: 'none', duration: .3 }, .35)
    .to('.turn h2 b,.turn .para,#warrior', { color: '#f6f6f6', ease: 'none', duration: .3 }, .35)
    .to('.turn h2 .g', { color: '#7a7a7a', ease: 'none', duration: .3 }, .35);
  
  if (!reduce) {
    gsap.to('.hero h1', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .ghost-jp', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.timeline({ scrollTrigger: { trigger: '#turn', start: 'top top', end: 'bottom bottom', scrub: true } })
      .from('.turn h2', { y: 60, opacity: 0, duration: .25 }, 0).from('.turn .para', { y: 60, opacity: 0, duration: .25 }, .15).from('#warrior', { opacity: 0, x: -30, duration: .2 }, .55)
      .to('.turn h2,.turn .para,#warrior', { opacity: 0, y: -40, duration: .15 }, .86);
    gsap.from('.coll-head,.info,.list,.coll-progress', { opacity: 0, y: 30, stagger: .06, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '#collection', start: 'top 40%' } });
    gsap.from('.drops-head > *', { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#drops', start: 'top 70%' } });
    ScrollTrigger.batch('.card', { start: 'top 92%', onEnter: b => gsap.from(b, { y: 60, opacity: 0, stagger: .07, duration: 1, ease: 'expo.out', overwrite: true }) });
    gsap.from('.foot-mid > *', { y: 60, opacity: 0, stagger: .12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#contact', start: 'top 60%' } });
  }
}

/* collection step */
function setColl(k) {
  collIdx = k; const d = DROPS[FEAT[k]];
  $$('#collList button').forEach((b, i) => b.setAttribute('aria-current', i === k));
  $$('#collProg i').forEach((b, i) => b.classList.toggle('on', i <= k));
  syncCw(d, $('#cBar'));
  $('#cIdx').textContent = pad(k + 1); $('#cName').textContent = nameOf(d); $('#cTag').textContent = d.tag; $('#collJp').textContent = d.jp; $('#collFallback').src = `assets/shirts/${d.slug}.webp`;
  if (hasLibs && !reduce) { glitch($('#cBar')); glitch($('#collJp')); if (k || pColl > 0) smoke.burst(.45); }
  shirt && shirt.swap(d.slug, cw, hasLibs && !reduce ? gsap : null);
}
$$('#collList button').forEach(b => b.onclick = () => { const k = +b.dataset.k, sec = $('#collection'); const top = sec.getBoundingClientRect().top + scrollY; scrollToY(top + (sec.offsetHeight - innerHeight) * ((k + .5) / 6)); });
$('#cView').onclick = () => openViewer(FEAT[collIdx]);
function setCw(v) { cw = v; $$('.cw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cw === v)); glitch($('#cBar')); glitch($('#vBar'));
  const slug = viewerOpen ? DROPS[vIdx].slug : DROPS[FEAT[collIdx]].slug; shirt && shirt.swap(slug, v, hasLibs && !reduce ? gsap : null); }
$$('.cw button').forEach(b => b.onclick = () => setCw(b.dataset.cw));

/* ═════ touge HUD ═════ */
let sector = -1;
function initMinimap() {
  const P = touge.mini; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; P.forEach(([x, z]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
  const sc = Math.min(148 / (x1 - x0), 118 / (z1 - z0)); const map = ([x, z]) => [6 + (x - x0) * sc, 6 + (z - z0) * sc];
  touge.mmPts = P.map(map); const d = 'M' + touge.mmPts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L');
  $('#mmPath').setAttribute('d', d); $('#mmDone').setAttribute('d', d);
  const len = $('#mmDone').getTotalLength(); touge.mmLen = len; $('#mmDone').style.strokeDasharray = `${len} ${len}`;
  $$('#sectors i').forEach(i => i.innerHTML = '<b></b>');
}
const CARINFO = [
  { link: '#custom', label: 'Want it on a tee?', pick: 0 },
  { view: 'm3-f80', label: 'Shop AKUMA // F80' },
  { view: 'g80-deadly', label: 'Shop DEADLY // G80' }];
function setSector(k) {
  if (k === sector) return; const first = sector < 0; sector = k; const c = CARS[k], info = CARINFO[k];
  $('#sectorLbl').textContent = `Sector ${pad(k + 1)} / 03`; $('#ccSector').textContent = `Sector ${pad(k + 1)}`;
  $('#ccJp').textContent = c.jp; $('#ccName').textContent = c.short; $('#ccEngine').textContent = c.engine;
  $('#ccLinkT').textContent = $('#ccLinkT2').textContent = info.label;
  $('#ccLink').href = info.view ? '#view-' + info.view : '#custom';
  if (touge) touge.setCar(k);
  if (first || reduce || !hasLibs) return;
  glitch($('#carCard'));
  $('#secFlash').innerHTML = `Sector ${pad(k + 1)}<small>${c.jp} · ${c.short}</small>`;
  gsap.fromTo('#secFlash', { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: .35, ease: 'expo.out', yoyo: true, repeat: 1, repeatDelay: .7 });
  gsap.fromTo('#flash', { opacity: .55 }, { opacity: 0, duration: .7, ease: 'power2.out' });
  smoke.burst(.9);
}
$('#ccLink').addEventListener('click', e => { const info = CARINFO[sector]; e.preventDefault();
  if (info.view) openViewer(DROPS.findIndex(d => d.slug === info.view)); else { pickCar(0); scrollToEl($('#custom')); } });
setSector(0);

/* ═════ viewer ═════ */
const viewer = $('#viewer'); let vIdx = 0, lastFocus = null, viewerOpen = false, vView = 'back', viewerRy = Math.PI, spinView = false;
function fillViewer(i) { vIdx = (i + DROPS.length) % DROPS.length; const d = DROPS[vIdx];
  syncCw(d, $('#vBar')); $('#vCws').textContent = cwsOf(d).length > 1 ? 'Black ☾ · White ☀' : 'Black ☾';
  $('#vNo').textContent = `No. ${pad(vIdx + 1)} / 18`; $('#vJp').textContent = d.jp; $('#vName').textContent = nameOf(d); $('#vTag').textContent = d.tag; $('#vGhost').textContent = d.jp;
  $('#vArt').src = `assets/art/${d.slug}.webp`; $('#vArt').alt = `${d.name} ${d.car} artwork, flat`;
  $('#vFallback').src = `assets/shirts/${d.slug}.webp`; $('#vFallback').alt = `${d.name} ${d.car} tee, back`;
  renderSizes();
  glitch($('#vBar')); shirt && shirt.swap(d.slug, cw, hasLibs && !reduce ? gsap : null); history.replaceState(null, '', '#view-' + d.slug); }
let vSize = 'L';
function renderSizes() { const d = DROPS[vIdx], box = $('#vSizes'); if (!box) return;
  const out = sz => { const n = shop.left(d.slug, sz); return n !== null && n <= 0; };
  if (out(vSize)) vSize = shop.SIZES.find(sz => !out(sz)) || vSize;
  box.innerHTML = ''; shop.SIZES.forEach(sz => { const b = document.createElement('button'); b.type = 'button'; b.textContent = sz; b.disabled = out(sz);
    b.setAttribute('aria-pressed', sz === vSize); if (b.disabled) b.title = 'Sold out';
    b.onclick = () => { vSize = sz; renderSizes(); }; box.appendChild(b); });
  const all = shop.SIZES.every(out); $('#vSizeNote').textContent = all ? 'Sold out' : shop.sizeNote(d.slug, vSize);
  const ob = $('#vOrder'); ob.disabled = all || !shop.canAdd(d.slug, vSize);
  ob.querySelectorAll('.lbl span').forEach(x => x.textContent = all ? 'Sold out' : ob.disabled ? 'All in your bag' : 'Add to bag'); }
shop.onStock(() => viewerOpen && renderSizes()); shop.onBag(() => viewerOpen && renderSizes());
$('#vOrder').onclick = () => { const d = DROPS[vIdx];
  if (!shop.add(d, cw, vSize)) return toastMsg(shop.sizeNote(d.slug, vSize) || 'No more in stock');
  toastMsg(`Added · ${d.name} // ${d.car} · ${vSize}`); hasLibs && !reduce && gsap.fromTo('.cart', { scale: 1.35 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); };
function setView(v) { vView = v; viewer.classList.toggle('art-on', v === 'art'); $$('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  spinView = v === 'walk'; if (v === 'front') viewerRy = 0; if (v === 'back') viewerRy = Math.PI; drag = 0;
  $('#vFallback').src = v === 'front' ? 'assets/shirts/front.webp' : `assets/shirts/${DROPS[vIdx].slug}.webp`; }
function openViewer(i) { lastFocus = document.activeElement; fillViewer(i); viewer.hidden = false; viewer.classList.add('open'); $('#vBack').classList.add('open'); viewerOpen = true; zoom = 1; setView('back');
  canvas.style.zIndex = 72; lenis && lenis.stop(); document.body.classList.add('t-dark');
  if (hasLibs && !reduce) { gsap.fromTo('.viewer-bg', { opacity: 0 }, { opacity: 1, duration: .6 }); gsap.from('.viewer-panel > *', { x: 40, opacity: 0, stagger: .05, duration: .9, ease: 'expo.out' }); S.swing += 1.2; }
  setTimeout(() => $('#vClose').focus(), 60); }
function closeViewer() { if (!viewerOpen) return; viewerOpen = false; viewer.classList.remove('open'); $('#vBack').classList.remove('open'); viewer.hidden = true; canvas.style.zIndex = ''; lenis && lenis.start();
  history.replaceState(null, '', location.pathname + location.search); shirt && shirt.swap(DROPS[FEAT[collIdx]].slug, cw, null); lastFocus && lastFocus.focus(); }
$$('.views button').forEach(b => b.onclick = () => setView(b.dataset.v));
$('#vClose').onclick = closeViewer; $('#vPrev').onclick = () => fillViewer(vIdx - 1); $('#vNext').onclick = () => fillViewer(vIdx + 1);
$$('.card').forEach(c => c.addEventListener('click', e => { e.preventDefault(); openViewer(+c.dataset.i); }));
addEventListener('keydown', e => { if (!viewerOpen) return; if (e.key === 'Escape') closeViewer(); if (e.key === 'ArrowRight') fillViewer(vIdx + 1); if (e.key === 'ArrowLeft') fillViewer(vIdx - 1);
  if (e.key === 'Tab') { const f = $$('#viewer button,#viewer a').filter(x => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
function fromHash() { const m = location.hash.match(/^#view-(.+)$/); if (m) { const i = DROPS.findIndex(d => d.slug === m[1]); if (i > -1) openViewer(i); } }

/* ═════ CUSTOM: the drafting sheet ═════ */
const SIZES = { S: [56, 70, 24], M: [58, 72, 25], L: [61, 74, 26], XL: [64, 76, 27], XXL: [67, 78, 28] };   // illustrative cm
const B = { car: 0, cw: 'black', size: 'L', step: -1 };
const OUTLINE = "M357,338 L348,342 L342,350 L325,361 L290,374 L264,388 L233,397 L201,415 L184,435 L168,461 L153,475 L128,528 L106,601 L86,674 L33,821 L21,848 L129,895 L173,909 L211,917 L219,895 L222,970 L229,1107 L231,1198 L240,1225 L333,1231 L438,1232 L542,1231 L636,1225 L645,1198 L647,1107 L654,970 L657,895 L665,917 L703,909 L747,895 L855,848 L843,821 L790,674 L770,601 L748,528 L723,475 L708,461 L692,435 L675,415 L643,397 L612,388 L586,374 L551,361 L534,350 L528,342 L519,338 Z";
const ns = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
function carPath(spec, box) {
  const [bx, by, bw] = box; const s = bw / spec.L; const X = x => (bx + x * s).toFixed(1), Y = y => (by - y * s).toFixed(1);
  let d = `M${X(spec.lower[0][0])},${Y(spec.lower[0][1])}`; spec.lower.slice(1).forEach(p => d += ` L${X(p[0])},${Y(p[1])}`);
  const ar = (spec.wr + .07) * s, base = .3, [rx, fx] = spec.wb;
  d += ` L${X(fx + spec.wr + .07)},${Y(base)} A${ar},${ar} 0 0 0 ${X(fx - spec.wr - .07)},${Y(base)} L${X(rx + spec.wr + .07)},${Y(base)} A${ar},${ar} 0 0 0 ${X(rx - spec.wr - .07)},${Y(base)} Z`;
  let c = `M${X(spec.cabin[0][0])},${Y(spec.cabin[0][1])}`; spec.cabin.slice(1).forEach(p => c += ` L${X(p[0])},${Y(p[1])}`); c += ' Z';
  const wheels = spec.wb.map(x => [X(x), Y(spec.wr), spec.wr * s]);
  return { d, c, wheels };
}
const svg = $('#draw');
const G = {};
(function buildDrawing() {
  const defs = el('defs', {}, svg);
  const mk = el('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs); el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#1f1f1f' }, mk);
  G.tee = el('path', { d: OUTLINE, class: 'tee ink' }, svg);
  G.seams = el('g', {}, svg);
  [['M216,406 L219,899'], ['M660,406 L657,899'], ['M240,1210 L636,1210'], ['M30,833 L205,903'], ['M846,833 L671,903'], ['M350,352 Q438,392 526,352']].forEach(([d]) => el('path', { d, class: 'dash seam' }, G.seams));
  G.print = el('g', {}, svg);
  el('rect', { x: 206, y: 455, width: 470, height: 680, class: 'acc' }, G.print);
  el('text', { x: 206, y: 445, class: 'lbl' }, G.print).textContent = 'PRINT AREA · BACK';
  G.car = el('g', {}, svg);
  G.dims = el('g', {}, svg);
  G.chest = el('line', { x1: 222, y1: 700, x2: 654, y2: 700, class: 'thin dimc', 'marker-start': 'url(#arr)', 'marker-end': 'url(#arr)' }, G.dims);
  G.chestT = el('text', { x: 438, y: 688, 'text-anchor': 'middle', class: 'dimc' }, G.dims);
  el('line', { x1: 700, y1: 338, x2: 790, y2: 338, class: 'thin' }, G.dims); el('line', { x1: 660, y1: 1232, x2: 790, y2: 1232, class: 'thin' }, G.dims);
  G.len = el('line', { x1: 775, y1: 338, x2: 775, y2: 1232, class: 'thin', 'marker-start': 'url(#arr)', 'marker-end': 'url(#arr)' }, G.dims);
  G.lenT = el('text', { x: 790, y: 790, transform: 'rotate(90 790 790)', 'text-anchor': 'middle' }, G.dims);
  G.slT = el('text', { x: 40, y: 640, transform: 'rotate(-62 40 640)', 'text-anchor': 'middle' }, G.dims);
  el('line', { x1: 96, y1: 560, x2: 20, y2: 760, class: 'thin', 'marker-start': 'url(#arr)', 'marker-end': 'url(#arr)' }, G.dims);
  G.sig = el('g', {}, svg);
  const kanji = el('text', { x: 236, y: 520, style: 'font-family:"Noto Sans JP",sans-serif;font-weight:900;font-size:54px;writing-mode:vertical-rl;letter-spacing:6px', class: 'sigfill' }, G.sig); kanji.textContent = '白い線';
  [0, 1, 2].forEach(i => el('rect', { x: 560 + i * 26, y: 478, width: 16, height: 70, transform: `skewX(-18)`, class: 'sigbar', fill: i === 2 ? '#e0a800' : '#1f1f1f' }, G.sig));
  G.sigT = el('text', { x: 441, y: 1095, 'text-anchor': 'middle', style: 'font-family:Orbitron,sans-serif;font-weight:800;font-size:40px;letter-spacing:2px', class: 'sigfill' }, G.sig);
  el('text', { x: 441, y: 1124, 'text-anchor': 'middle', style: 'font-size:13px', class: 'sigfill' }, G.sig).textContent = 'BUILT FROM PASSION. DRIVEN BY CULTURE.';
  const stamp = el('g', { transform: 'translate(612 1000) rotate(-10)' }, G.sig);
  el('rect', { x: -38, y: -38, width: 76, height: 76, rx: 8, fill: 'none', stroke: '#e0a800', 'stroke-width': 3 }, stamp);
  const st = el('text', { x: 0, y: 8, 'text-anchor': 'middle', style: 'font-family:"Noto Sans JP",sans-serif;font-weight:900;font-size:22px', fill: '#e0a800' }, stamp); st.textContent = '承認';
  G.labels = el('g', {}, svg);
  [['A · COLLAR RIB', 560, 330], ['B · DROP SHOULDER', 686, 470], ['C · HEM 2.5CM', 520, 1262]].forEach(([t, x, y]) => el('text', { x, y, class: 'lbl' }, G.labels).textContent = t);
})();
function drawCar() {
  G.car.innerHTML = '';
  const spec = CARS[B.car] || CARS[1];
  const { d, c, wheels } = carPath(spec, [236, 905, 410]);
  const lineCol = B.cw === 'black' && B.step >= 1 ? '#f2f2f2' : '#1f1f1f';
  const paths = [el('path', { d, fill: 'none', stroke: lineCol, 'stroke-width': 2.2 }, G.car), el('path', { d: c, fill: 'none', stroke: lineCol, 'stroke-width': 1.6 }, G.car)];
  wheels.forEach(([x, y, r]) => { paths.push(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: lineCol, 'stroke-width': 2 }, G.car)); el('circle', { cx: x, cy: y, r: r * .55, fill: 'none', stroke: '#e0a800', 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, G.car); });
  if (B.car === 3) { const q = el('text', { x: 441, y: 820, 'text-anchor': 'middle', style: `font-family:Orbitron;font-size:120px;font-weight:800;fill:${lineCol}` }, G.car); q.textContent = '?'; paths.forEach(p => p.setAttribute('stroke-dasharray', '8 8')); }
  el('text', { x: 441, y: 960, 'text-anchor': 'middle', class: 'lbl', style: `fill:${lineCol}` }, G.car).textContent = B.car === 3 ? 'YOUR CAR · SEND US PHOTOS' : spec.name.toUpperCase();
  if (hasLibs && !reduce) paths.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 1000; gsap.fromTo(p, { strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', onComplete: () => B.car === 3 && p.setAttribute('stroke-dasharray', '8 8') }); });
}
function paintSheet() {
  G.tee.style.fill = B.step >= 1 || B.step === undefined ? (B.cw === 'black' ? '#151515' : '#f7f7f5') : 'rgba(255,255,255,.6)';
  const inv = B.cw === 'black' ? '#f2f2f2' : '#1f1f1f';
  $$('#draw .sigfill').forEach(t => t.style.fill = B.step >= 1 ? inv : '#1f1f1f'); $$('#draw .sigbar').forEach((r, i) => i < 2 && (r.style.fill = B.step >= 1 ? inv : '#1f1f1f'));
  $$('#draw .seam').forEach(s => s.style.stroke = B.cw === 'black' ? '#8a8a8a' : '#1f1f1f');
  const [ch, ln, sl] = SIZES[B.size]; G.chestT.textContent = `CHEST ${ch} CM`; G.lenT.textContent = `LENGTH ${ln} CM`; G.slT.textContent = `SLEEVE ${sl} CM`;
  const spec = CARS[B.car];
  G.sigT.textContent = B.car === 3 ? 'CUSTOM // YOUR BUILD' : `CUSTOM // ${spec.short}`;
  $('#tbCar').textContent = B.car === 3 ? 'Your car' : spec.name; $('#tbCw').textContent = B.cw === 'black' ? 'Black ☾' : 'White ☀'; $('#tbSize').textContent = `${B.size} · Oversized`;
  $('#bSend').href = shop.waLink(`Hi White Line! I'd like a custom tee.\n\nCar: ${$('#tbCar').textContent}${B.car === 3 ? ' (I\'ll send photos)' : ''}\nColourway: ${B.cw === 'black' ? 'Black' : 'White'}\nSize: ${B.size} (oversized)\n\nWhat's the price and lead time?`); $('#bSend').target = '_blank'; $('#bSend').rel = 'noopener';
  drawCar();
}
const carOpts = [...CARS.map(c => c.short), 'Your car'];
carOpts.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', i === 0); b.onclick = () => pickCar(i); $('#optCar').appendChild(b); });
Object.keys(SIZES).forEach(sz => { const b = document.createElement('button'); b.textContent = sz; b.setAttribute('aria-pressed', sz === 'L'); b.onclick = () => { B.size = sz; $$('#optSize button').forEach(x => x.setAttribute('aria-pressed', x === b)); paintSheet(); hasLibs && !reduce && gsap.fromTo(G.dims, { opacity: .2 }, { opacity: 1, duration: .5 }); }; $('#optSize').appendChild(b); });
$$('#optCw button[data-v=white]').forEach(b => b.hidden = !CUSTOM_WHITE);
$$('#optCw button').forEach(b => b.onclick = () => { B.cw = b.dataset.v; $$('#optCw button').forEach(x => x.setAttribute('aria-pressed', x === b)); paintSheet(); });
function pickCar(i) { B.car = i; $$('#optCar button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); paintSheet(); }
const TYPED = ['> STEP 01 · LOAD CHASSIS — pick the car, or keep scrolling. [SCROLL TO CONTINUE]', '> STEP 02 · PAINT — black ☾ or white ☀ blank. [SCROLL TO CONTINUE]', '> STEP 03 · MEASURE — choose a size. Oversized, drop shoulder. [SCROLL TO CONTINUE]', '> STEP 04 · SIGN — White Line art style applied. Build ready. [SEND THIS BUILD]'];
let typeTimer = null;
function typeLine(t) { clearInterval(typeTimer); const o = $('#typedT'); if (reduce || !hasLibs) { o.textContent = t; return; } let i = 0; o.textContent = ''; typeTimer = setInterval(() => { o.textContent = t.slice(0, ++i); if (i >= t.length) clearInterval(typeTimer); }, 16); }
function setBuildStep(k, all = false) {
  if (k === B.step && !all) return; B.step = k;
  $$('#bsteps li').forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('done', i < k || all); });
  typeLine(TYPED[k]);
  const show = (g, on) => { if (hasLibs && !reduce) gsap.to(g, { opacity: on ? 1 : 0, duration: .6 }); else g.style.opacity = on ? 1 : 0; };
  show(G.car, k >= 0); show(G.dims, k >= 2 || all); show(G.labels, k >= 2 || all); show(G.sig, k >= 3 || all);
  G.tee.style.fill = k >= 1 || all ? (B.cw === 'black' ? '#151515' : '#f7f7f5') : 'rgba(255,255,255,.6)';
  if ((k <= 1) && hasLibs && !reduce && !all) drawCar(); else if (all) drawCar();
  const sf = B.cw === 'black' && (k >= 1 || all) ? '#f2f2f2' : '#1f1f1f'; $$('#draw .sigfill').forEach(t => t.style.fill = sf); $$('#draw .sigbar').forEach((r, i) => i < 2 && (r.style.fill = sf));
  if (k === 3 && hasLibs && !reduce) gsap.from('#draw .sigfill,#draw .sigbar', { opacity: 0, y: -30, stagger: .08, duration: .7, ease: 'back.out(2)' });
}
paintSheet(); [G.dims, G.labels, G.sig].forEach(g => g.style.opacity = 0); setBuildStep(0);
if (!hasLibs || reduce) setBuildStep(3, true);
if (hasLibs && !reduce) {
  if (!isMobile()) ScrollTrigger.create({ trigger: '#custom', start: 'top top', end: 'bottom bottom', onUpdate: s => { buildP = s.progress; setBuildStep(Math.min(3, Math.floor(s.progress * 4.0001))); } });
  else ScrollTrigger.create({ trigger: '#custom', start: 'top 70%', onEnter: () => setBuildStep(3, true) });
}

/* newsletter (demo) + nav */
$('#news').addEventListener('submit', e => { e.preventDefault(); const v = $('#em').value.trim(), m = $('#nmsg'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { m.className = 'msg err'; m.textContent = 'Check that email and try again.'; $('#em').focus(); return; } m.className = 'msg'; m.textContent = 'You’re on the list ✓ (Demo: nothing was sent.)'; });
let lastY = 0; const nav = $('#nav'); addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('hide', y > lastY && y > 160 && !viewerOpen); lastY = y; }, { passive: true });
if (fine) { const c = $('#cursor'); let x = -100, y = -100, cx = -100, cy = -100; addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }); (function f() { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
  $$('.card').forEach(el => { el.addEventListener('pointerenter', () => { c.classList.add('big'); $('#cursor span').textContent = '3D'; }); el.addEventListener('pointerleave', () => c.classList.remove('big')); }); }

/* ═════ frame loop ═════ */
const clock = new THREE.Clock(); const cur = { x: 0, y: 0, s: 1, ry: 0, rx: 0 }; let phase = 0, hudShown = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  smoke.base = viewerOpen ? 0 : Math.max(pColl > 0 && pExit < .6 ? .2 * (1 - pExit * 1.6) : 0, footSmoke, tgOn && tgRun > .02 && tgRun < .98 ? .12 : 0);
  smoke.frame();
  if (!renderer) return;
  renderer.clear();
  // ── touge ──
  const tgVisible = touge && tgOn && !viewerOpen;
  if (tgVisible) {
    const r = touge.update(dt, t, tgApproach, tgRun, ptr);
    renderer.render(touge.scene, touge.camera);
    setSector(r.sector);
    if (touge.mmPts) { const p = touge.mmPts[Math.min(touge.mmPts.length - 1, Math.round(r.carP * (touge.mmPts.length - 1)))]; $('#mmDot').setAttribute('cx', p[0]); $('#mmDot').setAttribute('cy', p[1]); $('#mmDone').style.strokeDashoffset = touge.mmLen * (1 - r.carP); }
    const kmh = Math.min(299, Math.round(r.speed)); $('#kmh').textContent = String(kmh).padStart(3, '0');
    const gears = [0, 40, 80, 125, 170, 220, 300]; const gi = Math.max(0, gears.findIndex(g => kmh < g) - 1);
    $('#gear').textContent = kmh < 3 ? 'N' : String(gi + 1); $('#rev').style.transform = `scaleX(${kmh < 3 ? 0 : clamp((kmh - gears[gi]) / (gears[gi + 1] - gears[gi]))})`;
    $$('#sectors i b').forEach((b, i) => b.style.transform = `scaleX(${clamp(r.carP * 3 - i)})`);
    const hud = clamp((tgRun - .05) / .04); if (Math.abs(hud - hudShown) > .01) { hudShown = hud; $('#hud').style.opacity = hud; $('#tgIntro').style.opacity = 1 - clamp((tgRun - .01) / .05); }
  }
  // ── shirt ──
  if (!shirt) return;
  const mob = isMobile();
  const hero = { fx: mob ? 0 : .34, fy: mob ? .1 : -.27, s: mob ? .66 : .9, ry: 0 };
  const turn = { fx: mob ? 0 : -.02, fy: mob ? .14 : -.14, s: mob ? .6 : .78, ry: Math.PI };
  const coll = { fx: mob ? 0 : -.02, fy: mob ? .2 : -.02, s: mob ? .68 : 1.12, ry: Math.PI };
  const exit = { fx: 0, fy: 1.9, s: .9, ry: Math.PI * 1.5 };
  const a = ease(clamp(pTurn * 1.25 - .1));
  let tg = { fx: lerp(hero.fx, turn.fx, a), fy: lerp(hero.fy, turn.fy, a), s: lerp(hero.s, turn.s, a), ry: lerp(hero.ry, turn.ry, a) };
  if (pColl > 0) { tg.fy = lerp(tg.fy, coll.fy, clamp(pColl * 8)); tg.s = lerp(tg.s, coll.s, clamp(pColl * 8)); tg.fx = lerp(tg.fx, coll.fx, clamp(pColl * 8)); }
  if (pExit > 0) { const e = ease(pExit); tg = { fx: lerp(tg.fx, exit.fx, e), fy: lerp(tg.fy, exit.fy, e), s: lerp(tg.s, exit.s, e), ry: lerp(tg.ry, exit.ry, e) }; }
  let vis = pExit < .999;
  if (viewerOpen) { tg = { fx: mob ? 0 : -.36, fy: mob ? .38 : -.02, s: (mob ? .62 : 1.1) * zoom, ry: viewerRy }; vis = vView !== 'art'; }
  tg.fy += (1 - S.intro) * 1.7; tg.ry += (1 - S.intro) * Math.PI * 2;
  if (!dragging) { dragVel *= .94; drag += dragVel; if (!viewerOpen) drag += (Math.round(drag / (Math.PI * 2)) * Math.PI * 2 - drag) * .02; }
  S.swing *= .95;
  const halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 9, halfW = halfH * camera.aspect, k = 1 - Math.pow(.0009, dt);
  cur.x += (tg.fx * halfW - cur.x) * k; cur.y += (tg.fy * halfH - cur.y) * k; cur.s += (tg.s - cur.s) * k;
  // walk cycle (ghost mannequin): phase drives stride, bob, sway and sleeve swing
  const walk = 0;   // no baked walk yet: the tee breathes in the wind instead
  phase += dt * 3.6 * (reduce ? 0 : 1);
  const heroSpin = (1 - a) * (pColl > 0 ? 0 : 1) * (viewerOpen ? 0 : 1);
  const showcase = viewerOpen && spinView ? t * .55 : 0;
  const idle = reduce ? 0 : Math.sin(t * .45) * .22 * heroSpin + Math.sin(t * .5) * .1 * (1 - heroSpin);
  // scroll-walk: walks while it turns (the turn section) and while it browses the trending products,
  // each product turning from a ¾ left to a ¾ right view as you scroll past it
  const inTurn = !viewerOpen && pTurn > .08 && pTurn < .92 && pColl === 0;
  const inColl = !viewerOpen && pColl > 0 && pExit < .05;
  const local = inColl ? (pColl * 6) % 1 : 0;
  const collTurn = inColl && !reduce ? (ease(local) - .5) * 1.25 : 0;
  shirt.walkOn = !reduce && !dragging && (inTurn || inColl);
  const ryT = tg.ry + collTurn + drag + idle + showcase + Math.sin(t * 1.7) * S.swing * .5 + (fine && !dragging ? ptr.x * .12 : 0);
  cur.ry += (ryT - cur.ry) * Math.min(1, k * 1.4);
  cur.rx += ((fine ? -ptr.y * .05 : 0) + .04 - cur.rx) * k;
  const bob = (Math.abs(Math.sin(phase)) - .55) * .07 * walk;
  shirt.pivot.position.set(cur.x, cur.y + bob, 0); shirt.pivot.scale.setScalar(cur.s);
  shirt.pivot.rotation.set(cur.rx + Math.sin(phase * 2) * .012 * walk, cur.ry, Math.sin(phase) * .028 * walk);
  shirt.pivot.visible = vis;
  canvas.classList.toggle('live', vis && (viewerOpen || pTurn < .02 || (pColl > 0 && pExit < .05)));
  shirt.comp.mode = reduce ? 'idle' : shirt.walkOn ? 'walk' : 'wind'; shirt.comp.update(dt, t); shirt.comp.U.uWind.value *= 1 + Math.min(2, Math.abs(dragVel) * 6);
  if (vis) { renderer.clearDepth(); renderer.render(shirtScene, camera); }
}
if (hasLibs) gsap.ticker.add(frame); else (function f() { frame(); requestAnimationFrame(f); })();
addEventListener('resize', () => { if (!renderer) return; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); touge && touge.resize(innerWidth, innerHeight); });
document.addEventListener('visibilitychange', () => { if (hasLibs) document.hidden ? gsap.ticker.sleep() : gsap.ticker.wake(); });
addEventListener('load', () => hasLibs && ScrollTrigger.refresh());
if (reduce) document.documentElement.classList.add('rm');
/* menu, footer blossoms, brush-painted logo */
initMenu({ lenis, onBeforeOpen: () => { nav.classList.remove('hide'); if (viewerOpen) closeViewer(); } });
shop.initShop({
  onOpen: () => { lenis && lenis.stop(); document.documentElement.classList.add('bag-open'); },
  onClose: () => { if (!viewerOpen) lenis && lenis.start(); document.documentElement.classList.remove('bag-open'); },
  scrollTo: id => { const t = document.querySelector(id); if (t) { if (viewerOpen) closeViewer(); lenis && lenis.start(); scrollToEl(t); } },
  toast: m => toastMsg(m),
});
{ const fp = makeSakura($('#footSakura'), $('#contact')); if (fp) new IntersectionObserver(([e]) => e.isIntersecting ? fp.start() : fp.stop()).observe($('#contact')); }
brushLogo($('#brushLogo'), 'assets/brand/wordmark-white.png');
window.__wl = { get touge() { return touge; }, get renderer() { return renderer; }, get shirt() { return shirt; }, S, cur, get st() { return { tgOn, tgRun, tgApproach, pExit, sector }; } };
}
