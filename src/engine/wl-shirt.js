// <WL Shirt> — White Line 3D tee component, built on the VirtualThreads garment export.
// The .glb is static (no baked animation), so walk / wind are added in the vertex shader.
//
//   const shirt = await WLShirt.create(renderer, { base: 'assets/' });
//   scene.add(shirt.object3D);
//   shirt.setPrint('amg-gtr');          // any design in assets/art/<slug>.webp
//   shirt.mode = 'walk' | 'wind' | 'idle';
//   // every frame: shirt.update(dt, elapsed)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { gsap as GSAP } from 'gsap';

// Back print area in the garment's UV atlas (2048² px, top-left origin) — taken from the
// AMG GTR placement in the VirtualThreads export, so every design matches that size.
const PRINT = { cx: 1546.5, top: 755, maxW: 533, maxH: 772, size: 2048 };
const SLEEVE_V = 0.82;          // UV islands below this line are the sleeves
const HEIGHT = 0.75;            // target garment height in scene units

export class WLShirt {
  static async create(renderer, opts = {}) { const s = new WLShirt(renderer, opts); await s._load(); return s; }

  constructor(renderer, { base = 'assets/', model = 'vt-tee.glb', gsap = GSAP } = {}) {
    this.renderer = renderer; this.base = base; this.model = model; this.gsap = gsap;
    this.object3D = new THREE.Group();
    this.mode = 'walk';
    this.state = { print: null, cw: 'black' };
    this._phase = 0; this._tex = {}; this._w = 1; this._wind = .35;
  }

  _loadTex(url) {
    if (!this._tex[url]) this._tex[url] = new Promise((res, rej) => new THREE.TextureLoader().load(this.base + url, t => {
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy()); res(t);
    }, undefined, rej));
    return this._tex[url];
  }
  _rectFor(tex) {
    const { width: w, height: h } = tex.image, r = Math.min(PRINT.maxW / w, PRINT.maxH / h), dw = w * r, dh = h * r;
    return new THREE.Vector4((PRINT.cx - dw / 2) / PRINT.size, PRINT.top / PRINT.size, dw / PRINT.size, dh / PRINT.size);
  }

  async _loadGLB() {
    const url = this.base + this.model;
    if (url.endsWith('.js')) {
      const m = await import(new URL(url, document.baseURI).href);
      const bin = Uint8Array.from(atob(m.default), c => c.charCodeAt(0));
      return new GLTFLoader().parseAsync(bin.buffer, '');
    }
    return new GLTFLoader().loadAsync(url);
  }

  async _load() {
    const [gltf, atlas] = await Promise.all([this._loadGLB(), this._loadTex('vt_atlas_black.webp')]);
    const src = gltf.scene.getObjectByProperty('isMesh', true);
    const geo = src.geometry.clone();
    const normalMap = src.material.normalMap || null;

    // normalise: centre and scale to HEIGHT
    geo.computeBoundingBox();
    const bb = geo.boundingBox, s = HEIGHT / (bb.max.y - bb.min.y), cy = (bb.max.y + bb.min.y) / 2;
    geo.translate(0, -cy, 0); geo.scale(s, s, s);
    geo.computeBoundingBox();

    // per-vertex walk attributes: sleeves = UV islands below SLEEVE_V
    const P = geo.attributes.position, UV = geo.attributes.uv, n = P.count;
    const side = new Float32Array(n), along = new Float32Array(n);
    let seam = 1e9, tip = 0, pivY = 0, pc = 0;
    for (let i = 0; i < n; i++) if (UV.getY(i) > SLEEVE_V) { const ax = Math.abs(P.getX(i)); seam = Math.min(seam, ax); tip = Math.max(tip, ax); }
    // armhole edge per height band, per side: 'along' starts at exactly 0 on the seam,
    // so the sleeve stays stitched to the body when it swings
    const B = 48, y0 = geo.boundingBox.min.y, y1 = geo.boundingBox.max.y, bin = y => Math.min(B - 1, Math.max(0, Math.floor((y - y0) / (y1 - y0) * B)));
    const arm = { '-1': new Float32Array(B).fill(1e9), '1': new Float32Array(B).fill(1e9) };
    for (let i = 0; i < n; i++) if (UV.getY(i) > SLEEVE_V) { const sd = Math.sign(P.getX(i)), b = bin(P.getY(i)); arm[sd][b] = Math.min(arm[sd][b], Math.abs(P.getX(i))); }
    for (const sd of ['-1', '1']) for (let pass = 0; pass < 2; pass++) for (let b = 0; b < B; b++) {   // fill empty bands from neighbours
      if (arm[sd][b] > 1e8) arm[sd][b] = Math.min(arm[sd][Math.max(0, b - 1)], arm[sd][Math.min(B - 1, b + 1)]);
    }
    for (let i = 0; i < n; i++) {
      if (UV.getY(i) > SLEEVE_V) {
        const sd = Math.sign(P.getX(i)), ax = Math.abs(P.getX(i)), a0 = arm[sd][bin(P.getY(i))];
        side[i] = sd; along[i] = Math.min(1, Math.max(0, (ax - Math.min(a0, ax)) / (tip - seam)));
        if (along[i] < .03) { pivY += P.getY(i); pc++; }
      }
    }
    pivY = pc ? pivY / pc + .03 : .1;
    geo.setAttribute('_side', new THREE.BufferAttribute(side, 1));
    geo.setAttribute('_along', new THREE.BufferAttribute(along, 1));

    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
    const zero = () => new THREE.Vector4(0, 0, 1e-4, 1e-4);
    const U = this.U = {
      uAtlas: { value: atlas }, uAtlasN: { value: atlas },
      uPrint: { value: blank }, uPrintN: { value: blank }, uRect: { value: zero() }, uRectN: { value: zero() },
      uSwap: { value: 0 }, uGlitch: { value: 0 }, uTime: { value: 0 }, uPhase: { value: 0 }, uWalk: { value: 1 }, uWind: { value: .35 },
      uH: { value: HEIGHT / 2 },
      uPivL: { value: new THREE.Vector3(-seam, pivY, 0) }, uPivR: { value: new THREE.Vector3(seam, pivY, 0) },
    };
    const mat = this.material = new THREE.MeshPhysicalMaterial({
      map: atlas, normalMap, normalScale: new THREE.Vector2(1, 1), roughness: .92, metalness: 0,
      sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color(0x5e5e5e), side: THREE.DoubleSide, envMapIntensity: .55 });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float _side; attribute float _along;
          uniform float uTime,uPhase,uWalk,uWind,uH; uniform vec3 uPivL,uPivR;
          mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
          mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
          mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          float yN=clamp(position.y/uH,-1.,1.);
          float hemW=smoothstep(.2,-1.,yN);
          mat3 R=rY(sin(uPhase)*.1*uWalk*yN);
          float sw=0.;   // sleeve swing off until the baked VirtualThreads walk arrives
          mat3 RS=rX(sw)*rZ(-_side*abs(sw)*.18);
          vec3 piv=_side<0.?uPivL:uPivR;
          objectNormal=R*(_side!=0.?RS*objectNormal:objectNormal);`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          if(_side!=0.) transformed=RS*(transformed-piv)+piv;
          // walk: hem swings with the stride
          transformed.z+=sin(uPhase+position.x*9.)*.016*hemW*uWalk;
          transformed.x+=cos(uPhase+position.y*5.)*.006*hemW*uWalk;
          // wind: travelling ripples, stronger toward the hem and sleeve ends
          float wl=hemW*.8+_along*.6+.12;
          transformed.z+=(sin(uTime*2.3+position.y*14.+position.x*6.)*.006+sin(uTime*3.7+position.x*19.)*.003)*uWind*wl;
          transformed.x+=sin(uTime*1.9+position.y*11.)*.003*uWind*wl;
          transformed=R*transformed;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uAtlas,uAtlasN,uPrint,uPrintN; uniform vec4 uRect,uRectN; uniform float uSwap,uGlitch,uTime;
          float gh(float n){return fract(sin(n*91.345)*47453.21);}
          vec4 layer(sampler2D at, sampler2D pr, vec4 rc, vec2 uv){
            vec4 base=texture2D(at,uv); vec2 pu=(uv-rc.xy)/rc.zw;
            vec4 p=texture2D(pr,clamp(pu,0.,1.));
            float inside=step(0.,pu.x)*step(pu.x,1.)*step(0.,pu.y)*step(pu.y,1.);
            return vec4(mix(base.rgb,p.rgb,p.a*inside),p.a*inside);
          }`)
        .replace('#include <map_fragment>', `
          float band=floor(vMapUv.y*60.), tk=floor(uTime*24.);
          float off=(gh(band+tk)-.5)*.05*uGlitch*step(.55,gh(band*1.7+tk));
          vec2 uv=vMapUv+vec2(off,0.), sp=vec2(.006*uGlitch,0.);
          vec4 a0=layer(uAtlas,uPrint,uRect,uv), b0=layer(uAtlasN,uPrintN,uRectN,uv);
          vec3 A=a0.rgb, Bc=b0.rgb;
          if(uGlitch>.001){
            A=vec3(layer(uAtlas,uPrint,uRect,uv+sp).r,a0.g,layer(uAtlas,uPrint,uRect,uv-sp).b);
            Bc=vec3(layer(uAtlasN,uPrintN,uRectN,uv+sp).r,b0.g,layer(uAtlasN,uPrintN,uRectN,uv-sp).b);
          }
          vec3 col=mix(A,Bc,uSwap);
          float inkMask=mix(a0.a,b0.a,uSwap);
          if(!gl_FrontFacing) col*=.45;                               // inside of the garment
          diffuseColor.rgb*=col;`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          roughnessFactor=mix(roughnessFactor,.6,inkMask);`);
      this.shader = sh;
    };
    const mesh = this.mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    this.object3D.add(mesh);
    this.triangles = geo.index ? geo.index.count / 3 : P.count / 3;
    this.bottom = geo.boundingBox.min.y;
  }

  /** Glitch-swap to a print. Only the black colourway exists for now. */
  async set({ print = this.state.print } = {}, animate = true) {
    if (print === this.state.print) return;
    this.state.print = print;
    const pr = print ? await this._loadTex(`art/${print}.webp`) : null;
    if (this.state.print !== print) return;
    const U = this.U, rect = pr ? this._rectFor(pr) : new THREE.Vector4(0, 0, 1e-4, 1e-4);
    U.uPrintN.value = pr || U.uPrint.value; U.uRectN.value = rect;
    const commit = () => { U.uPrint.value = U.uPrintN.value; U.uRect.value = rect; U.uSwap.value = 0; U.uGlitch.value = 0; };
    this._tl && this._tl.kill();
    if (!animate || !this.gsap) { commit(); return; }
    U.uSwap.value = 0;
    this._tl = this.gsap.timeline({ onComplete: commit })
      .to(U.uGlitch, { value: 1, duration: .2, ease: 'power2.in' }).set(U.uSwap, { value: 1 })
      .to(U.uGlitch, { value: 0, duration: .45, ease: 'power2.out' });
  }
  setPrint(slug, animate) { return this.set({ print: slug }, animate); }
  prefetch(slug) { return this._loadTex(`art/${slug}.webp`); }

  update(dt, t) {
    if (!this.U) return;
    const wt = this.mode === 'walk' ? 1 : 0, wd = this.mode === 'wind' ? 1.6 : this.mode === 'walk' ? .35 : .18;
    const k = Math.min(1, dt * 3);
    this._w += (wt - this._w) * k; this._wind += (wd - this._wind) * k;
    this._phase += dt * 3.3 * this._w;
    const w = this._w, ph = this._phase, g = this.object3D;
    g.position.y = (Math.abs(Math.sin(ph)) - .55) * .024 * w;
    g.rotation.z = Math.sin(ph) * .032 * w;
    g.rotation.x = Math.sin(ph * 2) * .01 * w;
    this.U.uTime.value = t; this.U.uPhase.value = ph; this.U.uWalk.value = w; this.U.uWind.value = this._wind;
  }
}
