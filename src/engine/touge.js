// White Line — night touge downhill. Procedural mountain pass, three procedural cars,
// chase camera driven by scroll progress, drift smoke and tail-light trails.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
const ASSET = import.meta.env.BASE_URL + 'assets/cars/';

/* ───────── cars (side profiles in metres, x from rear bumper → front) ───────── */
export const CARS = [
  { key: 'yaris', name: 'Toyota GR Yaris', short: 'GR YARIS', jp: '疾風', engine: 'G16E-GTS · 1.6L turbo three', color: 0xf2c300, L: 4.0, W: 1.81, wb: [0.72, 3.28], wr: 0.33,
    lower: [[0, .34], [.03, .66], [.12, 1.0], [2.72, 1.03], [3.55, .93], [3.9, .82], [4.0, .6], [3.97, .3]],
    cabin: [[.12, 1.0], [.4, 1.37], [1.25, 1.47], [2.05, 1.45], [2.74, 1.03]], wing: true, kidney: 0 },
  { key: 'f80', name: 'BMW M3 F80', short: 'M3 F80', jp: '悪魔', engine: 'S55 · 3.0L twin-turbo straight six', color: 0xc40c1e, L: 4.67, W: 1.88, wb: [.86, 3.67], wr: .34,
    lower: [[0, .42], [.02, .8], [.08, .99], [1.0, 1.01], [3.36, 1.02], [4.3, .86], [4.6, .72], [4.67, .46], [4.6, .3]],
    cabin: [[1.0, 1.01], [1.47, 1.36], [2.35, 1.43], [2.95, 1.4], [3.4, 1.02]], wing: false, kidney: .16, shirt: 'm3-f80' },
  { key: 'g80', name: 'BMW M3 G80', short: 'M3 G80', jp: '致命的', engine: 'S58 · 3.0L twin-turbo straight six', color: 0x9e1658, L: 4.79, W: 1.9, wb: [.9, 3.76], wr: .35,
    lower: [[0, .42], [.02, .82], [.08, 1.0], [1.04, 1.02], [3.45, 1.03], [4.42, .88], [4.72, .74], [4.79, .46], [4.72, .3]],
    cabin: [[1.04, 1.02], [1.52, 1.37], [2.42, 1.44], [3.02, 1.41], [3.5, 1.03]], wing: false, kidney: .34, shirt: 'g80-deadly' },
];

function profileShape(spec) {
  const s = new THREE.Shape(); const P = spec.lower;
  s.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]);
  // underside with wheel arches, front → rear
  const ar = spec.wr + .07, base = .3, [rx, fx] = spec.wb;
  s.lineTo(fx + ar, base); s.absarc(fx, base, ar, 0, Math.PI, false);
  s.lineTo(rx + ar, base); s.absarc(rx, base, ar, 0, Math.PI, false);
  s.lineTo(P[0][0] + .02, base); s.lineTo(P[0][0], P[0][1]);
  return s;
}
function polyShape(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], p[1])); s.closePath(); return s; }

function extrude(shape, width, bevel, L) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .8, bevelSegments: 4, curveSegments: 14 });
  g.translate(-L / 2, 0, -(width - bevel * 2) / 2);
  // round the plan view at nose and tail, and pull the sides in toward the roof
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i); let z = p.getZ(i);
    const t = Math.abs(x) / (L / 2);
    z *= 1 - .14 * Math.pow(t, 6);
    if (y > .95) z *= 1 - (y - .95) * .32;
    p.setZ(i, z);
  }
  g.computeVertexNormals();
  return g;
}

export function buildCar(spec, env) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: spec.color, metalness: .55, roughness: .32, clearcoat: 1, clearcoatRoughness: .05, envMap: env, envMapIntensity: 1.1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x07080a, metalness: .2, roughness: .05, clearcoat: 1, envMap: env, envMapIntensity: 1.4 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: .55, metalness: .3, envMap: env });
  const body = new THREE.Mesh(extrude(profileShape(spec), spec.W, .09, spec.L), paint);
  const cab = new THREE.Mesh(extrude(polyShape(spec.cabin), spec.W * .86, .07, spec.L), glass);
  g.add(body, cab);
  // wheels
  const tireG = new THREE.CylinderGeometry(spec.wr, spec.wr, .26, 28); tireG.rotateX(Math.PI / 2);
  const rimG = new THREE.CylinderGeometry(spec.wr * .7, spec.wr * .7, .27, 20); rimG.rotateX(Math.PI / 2);
  const spokeG = new THREE.BoxGeometry(.05, spec.wr * 1.3, .02);
  const tire = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .9 });
  const rim = new THREE.MeshStandardMaterial({ color: spec.key === 'yaris' ? 0x1a1a1a : 0x2a2a2c, metalness: .9, roughness: .3, envMap: env });
  g.userData.wheels = [];
  spec.wb.forEach(wx => [-1, 1].forEach(sd => {
    const w = new THREE.Group(); w.position.set(wx - spec.L / 2, spec.wr, sd * (spec.W / 2 - .14));
    w.add(new THREE.Mesh(tireG, tire), new THREE.Mesh(rimG, rim));
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(spokeG, rim); sp.rotation.z = k / 5 * Math.PI * 2; sp.position.z = sd * .14; w.add(sp); }
    g.add(w); g.userData.wheels.push(w);
  }));
  // lights
  const head = new THREE.MeshBasicMaterial({ color: 0xffffff }), tail = new THREE.MeshBasicMaterial({ color: 0xff1a1a });
  const hg = new THREE.BoxGeometry(.06, .07, .42), tg = new THREE.BoxGeometry(.05, .06, spec.key === 'yaris' ? spec.W * .8 : .5);
  [-1, 1].forEach(sd => {
    const h = new THREE.Mesh(hg, head); h.position.set(spec.L / 2 - .04, spec.lower.at(-2)[1] - .04, sd * spec.W * .3); g.add(h);
    if (spec.key !== 'yaris') { const t = new THREE.Mesh(tg, tail); t.position.set(-spec.L / 2 + .03, .9, sd * spec.W * .3); g.add(t); }
  });
  if (spec.key === 'yaris') { const t = new THREE.Mesh(tg, tail); t.position.set(-spec.L / 2 + .1, .96, 0); g.add(t); }
  if (spec.kidney) [-1, 1].forEach(sd => { const k = new THREE.Mesh(new THREE.BoxGeometry(.05, spec.kidney, .22), black); k.position.set(spec.L / 2 + .005, .66, sd * .14); g.add(k); });
  if (spec.wing) { const w = new THREE.Mesh(new THREE.BoxGeometry(.32, .04, spec.W * .8), black); w.position.set(-spec.L / 2 + .3, 1.38, 0); w.rotation.z = -.12; g.add(w); }
  else { const l = new THREE.Mesh(new THREE.BoxGeometry(.18, .025, spec.W * .78), black); l.position.set(-spec.L / 2 + .12, 1.0, 0); g.add(l); }
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(.3, .04, spec.W * .9), black); splitter.position.set(spec.L / 2 - .1, .29, 0); g.add(splitter);
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}

/* ───────── real car models (Sketchfab, see credits in the footer) ─────────
   Each GLB is baked into metres with the nose on +x, wheels split into four spinning hubs. */
const MODELS = {
  yaris: { url: ASSET + 'yaris.glb', front: '-z', paint: /Intbody|Bonnet/i, tint: true, wheels: /Whbody/i, wheelFilter: true, hide: /Numberplate/i, lights: /Puncheff.*addlight/i },
  f80: { url: ASSET + 'f80.glb', front: '-z', paintMesh: /^paint$/i, wheels: /^piece_/i, lights: /^lights/i },
  g80: { url: ASSET + 'g80.glb', front: '+z', paint: /^bodyColor$/i, wheels: /^(tyre|disk)_/i, lights: /^lights$/i },
};
function toFloat(geo) {
  for (const [k, a] of Object.entries(geo.attributes)) {
    if (a.array instanceof Float32Array && !a.normalized && !a.isInterleavedBufferAttribute) continue;
    const n = a.count, s = a.itemSize, f = new Float32Array(n * s);
    for (let i = 0; i < n; i++) { f[i * s] = a.getX(i); if (s > 1) f[i * s + 1] = a.getY(i); if (s > 2) f[i * s + 2] = a.getZ(i); if (s > 3) f[i * s + 3] = a.getW(i); }
    geo.setAttribute(k, new THREE.BufferAttribute(f, s));
  }
  return geo;
}
function splitQuadrants(geo, spec, rest) { // → [{geo, hub}] one per wheel corner; off-hub triangles go to rest[]
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, buckets = [[], [], [], []];
  const R = spec.wr * 1.12, hubX = [0, 0];
  if (rest) { // find each axle from where the tyres touch the ground
    const acc = [[0, 0], [0, 0]];
    for (let i = 0; i < P.count; i++) if (P.getY(i) < .03) { const k = P.getX(i) > 0 ? 1 : 0; acc[k][0] += P.getX(i); acc[k][1]++; }
    hubX[0] = acc[0][0] / Math.max(1, acc[0][1]); hubX[1] = acc[1][0] / Math.max(1, acc[1][1]);
  }
  for (let t = 0; t < P.count; t += 3) {
    const cx = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, cy = (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, cz = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3;
    if (rest) { // keep only triangles inside a wheel disc
      const hx = cx > 0 ? hubX[1] : hubX[0], d = Math.hypot(cx - hx, cy - spec.wr);
      let inside = true; for (let v = 0; v < 3; v++) if (Math.hypot(P.getX(t + v) - hx, P.getY(t + v) - spec.wr) > R) inside = false;
      if (!inside || d > R) { rest.push(t); continue; }
    }
    buckets[(cx > 0 ? 2 : 0) + (cz > 0 ? 1 : 0)].push(t);
  }
  if (rest) rest.geo = g;
  return buckets.filter(b => b.length).map(b => {
    const out = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) {
      const s = a.itemSize, arr = new Float32Array(b.length * 3 * s);
      b.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let c = 0; c < s; c++) arr[(j * 3 + v) * s + c] = a.array[(t + v) * s + c]; });
      out.setAttribute(k, new THREE.BufferAttribute(arr, s));
    }
    out.computeBoundingBox(); const hub = out.boundingBox.getCenter(new THREE.Vector3()); out.translate(-hub.x, -hub.y, -hub.z);
    return { geo: out, hub };
  });
}
export async function loadCarModel(spec, env) {
  const cfg = MODELS[spec.key]; if (!cfg) return null;
  const gltf = await new GLTFLoader().loadAsync(cfg.url);
  gltf.scene.updateMatrixWorld(true);
  const rot = new THREE.Matrix4().makeRotationY(cfg.front === '-z' ? -Math.PI / 2 : Math.PI / 2);
  const parts = [];
  gltf.scene.traverse(o => {
    if (!o.isMesh || (cfg.hide && (cfg.hide.test(o.name) || cfg.hide.test(o.material.name)))) return;
    const geo = toFloat(o.geometry.clone()).applyMatrix4(o.matrixWorld).applyMatrix4(rot);
    parts.push({ o, geo });
  });
  // scale to the car's real length, centre on x/z, wheels on the ground
  const bb = new THREE.Box3(); parts.forEach(p => { p.geo.computeBoundingBox(); bb.union(p.geo.boundingBox); });
  const sc = spec.L / (bb.max.x - bb.min.x), c = bb.getCenter(new THREE.Vector3());
  const fix = new THREE.Matrix4().makeScale(sc, sc, sc).multiply(new THREE.Matrix4().makeTranslation(-c.x, -bb.min.y, -c.z));
  const paint = new THREE.MeshPhysicalMaterial({ color: spec.color, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .05, envMap: env, envMapIntensity: 1.2 });
  const g = new THREE.Group(), wheelParts = [];
  const mats = new Map();
  const matFor = (m, name) => {
    if (mats.has(m)) return mats.get(m);
    let out;
    if (cfg.paint && cfg.paint.test(m.name)) {
      out = cfg.tint ? new THREE.MeshPhysicalMaterial({ map: m.map, color: spec.color, metalness: .45, roughness: .34, clearcoat: 1, clearcoatRoughness: .06, envMap: env, envMapIntensity: 1.1 }) : paint;
    } else {
      out = m.clone(); out.envMap = env; out.envMapIntensity = 1;
      // real transmission forces an extra render pass (and a second set of shaders) the moment a car appears
      if (out.transmission > 0) { out.transmission = 0; out.transparent = true; out.opacity = .55; out.color.setHex(0x0b0d10); out.roughness = .05; out.metalness = .2; }
      if (cfg.lights && (cfg.lights.test(m.name) || cfg.lights.test(name))) { out.emissive = new THREE.Color(0xffffff); out.emissiveMap = m.map || null; out.emissiveIntensity = 1.6; }
    }
    mats.set(m, out); return out;
  };
  parts.forEach(({ o, geo }) => {
    geo.applyMatrix4(fix); geo.computeVertexNormals && !geo.attributes.normal && geo.computeVertexNormals();
    const mat = cfg.paintMesh && cfg.paintMesh.test(o.name) ? paint : matFor(o.material, o.name);
    if (cfg.wheels.test(o.name) || cfg.wheels.test(o.material.name)) wheelParts.push({ geo, mat });
    else g.add(new THREE.Mesh(geo, mat));
  });
  // four spinning hubs
  const hubs = new Map();
  wheelParts.forEach(({ geo, mat }) => { const rest = cfg.wheelFilter ? [] : null; const qs = splitQuadrants(geo, spec, rest);
    if (rest && rest.length) { // body panels that shared the wheel mesh stay on the body
      const out = new THREE.BufferGeometry(), gg = rest.geo;
      for (const [k, a] of Object.entries(gg.attributes)) { const sz = a.itemSize, arr = new Float32Array(rest.length * 3 * sz);
        rest.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let c2 = 0; c2 < sz; c2++) arr[(j * 3 + v) * sz + c2] = a.array[(t + v) * sz + c2]; });
        out.setAttribute(k, new THREE.BufferAttribute(arr, sz)); }
      g.add(new THREE.Mesh(out, cfg.tint ? matFor({ name: 'Intbody', map: mat.map }, '') : mat));
    }
    qs.forEach(({ geo: wg, hub }) => {
    const key = (hub.x > 0 ? 'f' : 'r') + (hub.z > 0 ? 'l' : 'r');
    let w = hubs.get(key); if (!w) { w = new THREE.Group(); w.userData.hubs = []; hubs.set(key, w); g.add(w); }
    w.userData.hubs.push({ wg, hub, mat });
  }); });
  g.userData.wheels = [];
  hubs.forEach(w => { // pivot each corner at the centre of its tyre
    const hb = new THREE.Box3(); w.userData.hubs.forEach(h => hb.union(h.wg.boundingBox.clone().translate(h.hub)));
    const ctr = hb.getCenter(new THREE.Vector3()); w.position.copy(ctr);
    w.userData.hubs.forEach(h => { const m = new THREE.Mesh(h.wg, h.mat); m.position.copy(h.hub).sub(ctr); w.add(m); });
    g.userData.wheels.push(w);
  });
  return g;
}

/* ───────── the pass ───────── */
const WAY = [[-60, 72, -92], [-22, 70, -96], [30, 66, -86], [68, 62, -72], [84, 60, -56], [70, 57, -42], [22, 52, -38], [-28, 47, -30], [-70, 43, -18], [-84, 41, -2], [-68, 38, 11], [-22, 33, 15], [24, 28, 22], [64, 24, 34], [80, 22, 50], [64, 19, 63], [16, 14, 69], [-34, 9, 80], [-78, 6, 96], [-104, 5, 112]];

function glowTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function smokeTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 26; i++) { const r = 18 + Math.random() * 30, px = 64 + (Math.random() - .5) * 46, py = 64 + (Math.random() - .5) * 46;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  return new THREE.CanvasTexture(c);
}
function textTex(lines, w = 1024, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,255,255,.92)'; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, font, y]) => { x.font = font; x.fillText(t, w / 2, y); });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export function createTouge(renderer, { mobile = false } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050607);
  scene.fog = new THREE.FogExp2(0x07080b, .0085);
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 1600);

  const pmrem = new THREE.PMREMGenerator(renderer);
  // a dim, cool night environment for paint reflections
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x0d0f14);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); lamp.position.set(0, 6, -3); lamp.scale.set(4, .3, 1); envScene.add(lamp);
  const lamp2 = lamp.clone(); lamp2.material = new THREE.MeshBasicMaterial({ color: 0x9fb4ff }); lamp2.position.set(-6, 3, 6); envScene.add(lamp2);
  const env = pmrem.fromScene(envScene, .04).texture;

  scene.add(new THREE.HemisphereLight(0x5a6a8a, 0x0a0a0a, .5));
  const moon = new THREE.DirectionalLight(0x8fa6d6, .9); moon.position.set(-120, 200, -60); scene.add(moon);

  /* road curve + samples */
  const curve = new THREE.CatmullRomCurve3(WAY.map(p => new THREE.Vector3(...p)), false, 'centripetal', .5);
  const LEN = curve.getLength();
  const NS = mobile ? 900 : 1500;
  const pts = curve.getSpacedPoints(NS), tans = [], rights = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= NS; i++) { const t = curve.getTangentAt(i / NS); tans.push(t); rights.push(new THREE.Vector3().crossVectors(t, up).normalize()); }
  const RW = 8.6;

  /* road ribbon with painted white lines */
  {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= NS; i++) { const p = pts[i], r = rights[i];
      for (const s of [-1, 1]) { pos.push(p.x + r.x * s * RW / 2, p.y + .06, p.z + r.z * s * RW / 2); uv.push(s < 0 ? 0 : 1, i / NS * LEN); } }
    for (let i = 0; i < NS; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(4) < 0) { for (let q = 0; q < idx.length; q += 3) { const s = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = s; } g.setIndex(idx); g.computeVertexNormals(); }
    const m = new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: .78, metalness: .05 });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvR=uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;\nfloat rh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float edge=step(vR.x,.035)+step(.965,vR.x);
          float centre=step(abs(vR.x-.5),.011)*step(.5,fract(vR.y/7.));
          float line=clamp(edge+centre,0.,1.);
          float grain=rh(floor(vR*vec2(240.,40.)))*.06;
          diffuseColor.rgb=mix(diffuseColor.rgb*(1.-grain),vec3(.86),line);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance+=vec3(.9)*line*.18;`);
    };
    scene.add(new THREE.Mesh(g, m));
  }

  /* terrain: follows the slope, flattened under the road, topo contour lines */
  {
    const S = mobile ? 150 : 210, size = 420;
    const g = new THREE.PlaneGeometry(size, size, S, S); g.rotateX(-Math.PI / 2); g.translate(-10, 0, 10);
    const p = g.attributes.position;
    const sub = pts.filter((_, i) => i % 6 === 0);
    const n2 = (x, z) => Math.sin(x * .045) * Math.cos(z * .038) * 6 + Math.sin(x * .11 + z * .07) * 2.6 + Math.sin(x * .23 - z * .19) * 1.1;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      let best = 1e9, by = 0;
      for (const q of sub) { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < best) { best = d; by = q.y; } }
      const d = Math.sqrt(best);
      const base = 40 - z * .36 + n2(x, z) + Math.max(0, d - 40) * .05 * Math.sign(-z + 10);
      const k = THREE.MathUtils.smoothstep(d, 6, 22);
      p.setY(i, THREE.MathUtils.lerp(by - .35, base, k));
    }
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: .95 });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float h=vW.y/2.2; float f=.5-abs(fract(h)-.5); float w=fwidth(h);
          float c=1.-smoothstep(0.,w*1.3,f);
          float major=step(.5,fract(vW.y/11.+.25))*0.;
          totalEmissiveRadiance+=vec3(.16,.17,.19)*c*.38;`);
    };
    scene.add(new THREE.Mesh(g, m));
  }

  /* guard rail on the downhill side, reflector posts both sides, lamp glows */
  {
    const postG = new THREE.BoxGeometry(.12, .9, .12), metal = new THREE.MeshStandardMaterial({ color: 0x8b8f96, metalness: .85, roughness: .35, envMap: env });
    const reflG = new THREE.BoxGeometry(.1, 1.1, .1), refl = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: .6 });
    const tipG = new THREE.BoxGeometry(.11, .14, .11), tip = new THREE.MeshBasicMaterial({ color: 0xffb21e });
    const railPos = [], railIdx = [];
    const posts = [], refls = [], tips = [];
    const step = Math.round(NS / LEN * 4);
    let k = 0;
    for (let i = 0; i <= NS; i += 2) {
      const p = pts[i], r = rights[i];
      const s = Math.sign(r.z || 1);     // downhill is +z
      const o = new THREE.Vector3(p.x + r.x * s * (RW / 2 + .7), p.y, p.z + r.z * s * (RW / 2 + .7));
      railPos.push(o.x, o.y + .55, o.z, o.x, o.y + .85, o.z);
      if (k > 0) { const a = (k - 1) * 2; railIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      if (i % step < 2) posts.push(o.clone());
      if (i % (step * 6) < 2) [-1, 1].forEach(sd => { const q = new THREE.Vector3(p.x + r.x * sd * (RW / 2 + 1.4), p.y, p.z + r.z * sd * (RW / 2 + 1.4)); refls.push(q); });
      k++;
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3)); rg.setIndex(railIdx); rg.computeVertexNormals();
    scene.add(new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0xa3a7ad, metalness: .9, roughness: .3, side: THREE.DoubleSide, envMap: env })));
    const inst = (geo, mat, list, dy) => { const m = new THREE.InstancedMesh(geo, mat, list.length); const d = new THREE.Object3D(); list.forEach((q, i) => { d.position.set(q.x, q.y + dy, q.z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); scene.add(m); };
    inst(postG, metal, posts, .45); inst(reflG, refl, refls, .55); inst(tipG, tip, refls, 1.05);
    // sodium lamp pools every ~90 m
    const pool = new THREE.MeshBasicMaterial({ map: glowTex('rgba(255,170,70,.55)', 'rgba(255,140,40,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const head = new THREE.SpriteMaterial({ map: glowTex('rgba(255,210,150,1)', 'rgba(255,150,60,0)'), blending: THREE.AdditiveBlending, depthWrite: false });
    const poleG = new THREE.CylinderGeometry(.08, .1, 7, 6), poleM = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: .6 });
    for (let i = 40; i < NS - 40; i += Math.round(NS / LEN * 90)) {
      const p = pts[i], r = rights[i], s = -Math.sign(r.z || 1);
      const q = new THREE.Vector3(p.x + r.x * s * (RW / 2 + 1.2), p.y, p.z + r.z * s * (RW / 2 + 1.2));
      const pole = new THREE.Mesh(poleG, poleM); pole.position.set(q.x, q.y + 3.5, q.z); scene.add(pole);
      const h = new THREE.Sprite(head); h.position.set(q.x - r.x * s * 1.2, q.y + 7, q.z - r.z * s * 1.2); h.scale.setScalar(5); scene.add(h);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), pool); pl.rotation.x = -Math.PI / 2; pl.position.set(p.x, p.y + .3, p.z); scene.add(pl);
    }
  }

  /* start + finish lines painted on the road */
  {
    const paint = (i, lines) => { const p = pts[i], t = tans[i];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(RW * .95, RW * .48), new THREE.MeshBasicMaterial({ map: textTex(lines), transparent: true, depthWrite: false, opacity: .9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(t.x, t.z) + Math.PI; m.position.set(p.x, p.y + .14, p.z); scene.add(m); };
    paint(8, [['白い線', '900 230px "Noto Sans JP", sans-serif', 230], ['START', '700 70px Orbitron, sans-serif', 440]]);
    paint(NS - 70, [['FINISH', '700 120px Orbitron, sans-serif', 170], ['白い線', '900 200px "Noto Sans JP", sans-serif', 380]]);
  }

  /* sky: stars, moon, city lights far below */
  {
    const N = 1400, g = new THREE.BufferGeometry(), a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * .45; const R = 700; a.set([Math.cos(th) * Math.cos(ph) * R, Math.sin(ph) * R + 60, Math.sin(th) * Math.cos(ph) * R], i * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .7 })));
    const mo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(230,236,255,1)', 'rgba(140,160,220,0)'), fog: false, depthWrite: false })); mo.position.set(-260, 260, -420); mo.scale.setScalar(90); scene.add(mo);
    const C = 900, cg = new THREE.BufferGeometry(), ca = new Float32Array(C * 3), cc = new Float32Array(C * 3);
    for (let i = 0; i < C; i++) { ca.set([(Math.random() - .5) * 700, -18 + Math.random() * 4, 170 + Math.random() * 380], i * 3); const w = Math.random(); cc.set(w > .7 ? [1, .85, .6] : w > .4 ? [1, .6, .3] : [.8, .85, 1], i * 3); }
    cg.setAttribute('position', new THREE.BufferAttribute(ca, 3)); cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    scene.add(new THREE.Points(cg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: .85 })));
  }

  /* cars */
  const cars = CARS.map(s => { const c = buildCar(s, env); c.visible = false; scene.add(c); return c; });
  cars[0].visible = true;
  // swap the stand-in shapes for the real models as each one loads (active car first)
  // and warm each one up (shaders compiled, textures on the GPU) so a swap never stalls a frame
  const idle = () => new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 400 }));
  const warm = async c => {
    await renderer.compileAsync(c, camera, scene);
    c.traverse(o => { if (!o.isMesh) return; [o.material].flat().forEach(m => ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap'].forEach(k => m[k] && renderer.initTexture(m[k]))); });
  };
  (async () => {
    await idle();
    const loads = CARS.map(s => loadCarModel(s, env).catch(e => (console.warn('car model', s.key, e), null))); // fetch + parse all three at once
    for (const i of [0, 1, 2]) {
      try {
        const m = await loads[i]; if (!m) continue;
        await idle();
        const c = cars[i], next = new THREE.Group(); m.children.slice().forEach(ch => next.add(ch));
        next.userData.wheels = m.userData.wheels; next.visible = false; c.add(next);
        await warm(next);                       // compiled while the stand-in is still showing
        c.children.slice().forEach(ch => ch !== next && c.remove(ch)); next.visible = true; c.userData.wheels = next.userData.wheels; c.userData.real = performance.now();
      } catch (e) { console.warn('car model', CARS[i].key, e); }
    }
  })();
  // the stand-ins themselves are warmed up front, so even an early swap is smooth
  setTimeout(() => cars.forEach(c => renderer.compileAsync(c, camera, scene).catch(() => {})), 0);
  const head = new THREE.SpotLight(0xfff4e0, 900, 0, .62, .55, 1.6); scene.add(head); scene.add(head.target);
  const rim = new THREE.PointLight(0xdfe6ff, 30, 14, 1.4); scene.add(rim);
  const tailGlow = new THREE.PointLight(0xff2020, 8, 9, 1.6); scene.add(tailGlow);

  /* drift smoke */
  const SM = mobile ? 160 : 320;
  const smG = new THREE.BufferGeometry();
  const smP = new Float32Array(SM * 3), smA = new Float32Array(SM), smS = new Float32Array(SM);
  const smV = Array.from({ length: SM }, () => new THREE.Vector3()), smL = new Float32Array(SM);
  smG.setAttribute('position', new THREE.BufferAttribute(smP, 3)); smG.setAttribute('aA', new THREE.BufferAttribute(smA, 1)); smG.setAttribute('aS', new THREE.BufferAttribute(smS, 1));
  const smM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: smokeTex() }, uH: { value: innerHeight } },
    vertexShader: `attribute float aA,aS;varying float vA;uniform float uH;void main(){vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uH*.9/-mv.z;}`,
    fragmentShader: `uniform sampler2D map;varying float vA;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vec3(.82,.83,.85),t.a*vA);}` });
  const smoke = new THREE.Points(smG, smM); smoke.frustumCulled = false; scene.add(smoke);
  let smI = 0;
  const puff = (p, v, size = 2.5, life = 2.6) => { const i = smI++ % SM; smP.set([p.x, p.y, p.z], i * 3); smV[i].copy(v); smL[i] = life; smA[i] = .0; smS[i] = size; };

  /* tail-light trails */
  const TN = 44;
  const trail = [0, 1].map(() => {
    const g = new THREE.BufferGeometry(); const P = new Float32Array(TN * 2 * 3), A = new Float32Array(TN * 2), I = [];
    for (let i = 0; i < TN - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float vA;void main(){gl_FragColor=vec4(1.,.08,.06,vA*.85);}' });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    return { P, A, g, hist: [] };
  });

  /* state */
  let carP = 0, prevP = 0, active = 0, drift = 0, speed = 0, roll = 0, wheelRot = 0;
  const camPos = new THREE.Vector3(60, 220, 260), camLook = new THREE.Vector3(0, 30, 0);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3();
  const AERIAL = new THREE.Vector3(70, 215, 245), AERIAL_LOOK = new THREE.Vector3(-5, 28, 5);

  function sample(p) { const f = Math.min(.99999, Math.max(0, p)) * NS, i = Math.floor(f), t = f - i; const a = pts[i], b = pts[Math.min(NS, i + 1)]; return { pos: a.clone().lerp(b, t), tan: tans[i], right: rights[i], i }; }

  function setCar(k) { if (k === active) return; cars[active].visible = false; active = k; cars[k].visible = true; cars[k].scale.setScalar(.6);
    // burst of smoke on the swap
    const c = cars[k].position; for (let i = 0; i < 70; i++) puff(tmp2.set(c.x + (Math.random() - .5) * 5, c.y + .4, c.z + (Math.random() - .5) * 5), new THREE.Vector3((Math.random() - .5) * 4, 1 + Math.random() * 2, (Math.random() - .5) * 4), 4 + Math.random() * 3, 2.4); }

  /* per frame: approach (0..1 before pin), run (0..1 while pinned) */
  function update(dt, t, approach, run, ptr) {
    const target = run;
    carP += (target - carP) * (1 - Math.exp(-dt * 2.4));
    const dP = carP - prevP; prevP = carP;
    const v = Math.abs(dP) * LEN / Math.max(dt, 1e-3);            // m/s along the road
    speed += (v - speed) * Math.min(1, dt * 4);
    const s = sample(carP + .0005), s2 = sample(carP + .012);
    const turn = new THREE.Vector3().crossVectors(s.tan, s2.tan).y;    // >0 left-hand bend
    const dTarget = THREE.MathUtils.clamp(turn * Math.min(1, speed / 28) * 14, -.62, .62);
    drift += (dTarget - drift) * Math.min(1, dt * 3);
    roll += ((-turn * Math.min(1, speed / 30) * 2.2) - roll) * Math.min(1, dt * 4);

    const car = cars[active];
    car.position.copy(s.pos).addScaledVector(s.right, -1.1 + drift * 1.4); car.position.y += .02;
    const heading = Math.atan2(-s.tan.z, s.tan.x);
    car.rotation.set(0, heading + drift, 0); car.rotateX(roll * .06);
    car.scale.setScalar(Math.min(1, car.scale.x + dt * 2.2));
    wheelRot -= speed * dt / .34; car.userData.wheels.forEach(w => w.rotation.z = wheelRot);
    fwd.set(Math.cos(heading + drift), 0, -Math.sin(heading + drift)); right.crossVectors(fwd, up);

    // headlights + rim light follow the car
    head.position.copy(car.position).addScaledVector(fwd, 2.2).setY(car.position.y + .8);
    head.target.position.copy(car.position).addScaledVector(s.tan, 26).setY(car.position.y - 1.5);
    rim.position.copy(car.position).add(tmp2.set(0, 3.2, 0)).addScaledVector(fwd, -2);
    tailGlow.position.copy(car.position).addScaledVector(fwd, -2.8).setY(car.position.y + .9);

    // drift smoke from the rear wheels
    if (Math.abs(drift) > .14 && speed > 7) for (let k = 0; k < 3; k++) [-1, 1].forEach(sd => {
      const p = tmp2.copy(car.position).addScaledVector(fwd, -1.4).addScaledVector(right, sd * .9); p.y += .25;
      puff(p, new THREE.Vector3((Math.random() - .5) * 1.6, .6 + Math.random() * .9, (Math.random() - .5) * 1.6).addScaledVector(fwd, -speed * .08), 2.2 + Math.random() * 1.6, 2.2 + Math.random());
    });
    for (let i = 0; i < SM; i++) { if (smL[i] <= 0) { smA[i] = 0; continue; } smL[i] -= dt; const age = 1 - smL[i] / 2.6;
      smP[i * 3] += smV[i].x * dt; smP[i * 3 + 1] += smV[i].y * dt; smP[i * 3 + 2] += smV[i].z * dt; smV[i].multiplyScalar(1 - dt * .6);
      smS[i] += dt * 2.4; smA[i] = Math.min(1, age * 6) * Math.max(0, smL[i] / 2.6) * .55; }
    smG.attributes.position.needsUpdate = smG.attributes.aA.needsUpdate = smG.attributes.aS.needsUpdate = true;

    // tail-light trails
    trail.forEach((tr, k) => {
      const sd = k ? 1 : -1; const p = car.position.clone().addScaledVector(fwd, -car.userData.len || -2.3).addScaledVector(right, sd * .62); p.y += .9;
      if (tr.hist.length && tr.hist[0].distanceTo(p) > 4) tr.hist.length = 0;
      tr.hist.unshift(p); if (tr.hist.length > TN) tr.hist.pop();
      for (let i = 0; i < TN; i++) { const q = tr.hist[Math.min(i, tr.hist.length - 1)]; const a = (1 - i / TN) * Math.min(1, speed / 12);
        tr.P.set([q.x, q.y - .022, q.z], i * 6); tr.P.set([q.x, q.y + .022, q.z], i * 6 + 3); tr.A[i * 2] = tr.A[i * 2 + 1] = a * a * .55; }
      tr.g.attributes.position.needsUpdate = tr.g.attributes.aA.needsUpdate = true;
    });

    // camera: aerial establishing shot → swoop into chase → orbit at the finish
    const port = camera.aspect < 1 ? 1 : 0;
    const chase = tmp.copy(car.position).addScaledVector(fwd, port ? -11 : -7.2).addScaledVector(right, drift * 2.6 + (port ? .4 : 1.2)).add(tmp2.set(0, port ? 3.4 : 2.1, 0));
    const look = car.position.clone().addScaledVector(s.tan, 5).add(tmp2.set(0, .9, 0));
    const orbitA = t * .15;
    const aerial = AERIAL.clone().applyAxisAngle(up, (1 - approach) * .5 + orbitA * .2);
    let k = THREE.MathUtils.smoothstep(run, .0, .085);
    if (approach < 1) k = 0;
    const want = aerial.lerp(chase, k), wantLook = AERIAL_LOOK.clone().lerp(look, k);
    if (run > .955) { const e = THREE.MathUtils.smoothstep(run, .955, 1); const orb = car.position.clone().add(tmp2.set(Math.cos(t * .4) * 9, 3, Math.sin(t * .4) * 9)); want.lerp(orb, e); }
    want.x += ptr.x * 1.2; want.y += ptr.y * .6;
    const sm = 1 - Math.exp(-dt * (k > .98 ? 9 : 2.4));
    camPos.lerp(want, sm); camLook.lerp(wantLook, sm);
    camera.position.copy(camPos); camera.lookAt(camLook);
    camera.fov += (42 + Math.min(12, speed * .25) - camera.fov) * Math.min(1, dt * 2); camera.updateProjectionMatrix();

    return { speed: speed * 3.6 * .5, sector: carP < .34 ? 0 : carP < .67 ? 1 : 2, carP, idx: s.i };
  }
  cars.forEach((c, i) => c.userData.len = CARS[i].L / 2);

  const mini = pts.filter((_, i) => i % 10 === 0).map(p => [p.x, p.z]);
  function resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); smM.uniforms.uH.value = h; }
  return { scene, camera, update, setCar, resize, mini, NS, CARS, cars };
}
