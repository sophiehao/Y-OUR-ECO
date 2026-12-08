/**
 * The 3D ecosystem scene, ported from the prototype generator
 * (reference/organic-sphere/index.html). Geometry, shaders, particles and
 * camera controls are kept as in the prototype; the tuning panel is replaced
 * by ECOSYSTEM_CONFIG (config.ts).
 *
 * Plain Three.js, no React: Ecosystem.tsx mounts it into a div.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PLANT_COLORS, type EcosystemConfig, type EcosystemView } from './config';

type Rng = () => number;
type V3 = THREE.Vector3;

interface Seg { p0: V3; p1: V3; r: number; color: number }
interface Web { o: V3; ends: V3[]; closed: boolean; skip: number; color: number }
interface Tip { p: V3; n: V3; color: number }
interface Part { m: THREE.Matrix4; c: THREE.Color; mat: THREE.Material; reach: number }
type Parts = Map<THREE.BufferGeometry, Part[]>;
interface Templates {
  lobes: THREE.BufferGeometry[];
  caps: THREE.BufferGeometry[];
  cups: THREE.BufferGeometry[];
  all: THREE.BufferGeometry[];
}
interface Params extends EcosystemConfig { weights: number[] }
interface TreeCtx {
  root: V3; size: number; rng: Rng; P: Params; pick: () => number; stalkColorIdx: number;
  segs: Seg[]; tips: Tip[]; budget: { tips: number }; R: number; webs: Web[]; wrng: Rng; webP: number;
}

/** Which kind of entry a plant stands for. */
export type PlantKind = 'log' | 'memory' | 'reflection';

/** A plant under the pointer or picked: its kind and its place among plants of that kind. */
export interface PlantRef {
  kind: PlantKind;
  /** 0-based index among plants of the same kind (the nth Log plant, ...). */
  ordinal: number;
}

export interface PlantHover extends PlantRef {
  clientX: number;
  clientY: number;
}

export interface EcosystemCallbacks {
  /** The pointer moved onto a plant (or off all plants: null). */
  onHover?(hover: PlantHover | null): void;
  /** A plant was clicked and the camera is zooming to it (null: back to the whole garden). */
  onSelect?(plant: PlantRef | null): void;
}

export interface EcosystemHandle {
  setView(view: EcosystemView): void;
  /** Zoom back out from the selected plant, if any. */
  clearSelection(): void;
  /** Zoom to a plant, as if it had been clicked. */
  selectPlant(plant: PlantRef): void;
  dispose(): void;
}

const KIND_NAMES: PlantKind[] = ['log', 'memory', 'reflection'];

/** Bounds of each plant, for hovering and zooming. */
interface PlantBounds extends PlantRef {
  center: V3;
  radius: number;
  /** Outward direction at the plant's root (up, on the terrain). */
  normal: V3;
}

// Plant parts placed while growing the current plant, so its bounds can be measured.
let partCollector: { p: V3; r: number }[] | null = null;

/* ---------- seeded PRNG ---------- */
function mulberry32(a: number): Rng {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const Y = new THREE.Vector3(0, 1, 0);
const UP = new THREE.Vector3(0, 1, 0);

function weightedPicker(weights: number[], rng: Rng) {
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  return () => {
    let r = rng() * total;
    for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) return i; }
    return weights.length - 1;
  };
}

function randomPerp(dir: V3, rng: Rng) {
  const v = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5);
  v.sub(dir.clone().multiplyScalar(v.dot(dir)));
  if (v.lengthSq() < 1e-6) v.set(dir.y, -dir.x, 0);
  return v.normalize();
}

function hexToVec(h: number) {
  return new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
}

/* ---------- surface web shader ---------- */
function makeSurfaceMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      uMode: { value: 0 }, uR: { value: 100 }, uExtent: { value: 500 }, uOff: { value: new THREE.Vector3() },
      uCov: { value: 0.55 }, uHole: { value: 0.5 }, uScale: { value: 3.4 },
      uOp: { value: 0.6 }, uLines: { value: 0.4 }, uColor: { value: new THREE.Vector3(0.16, 0.2, 0.25) },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
    varying vec3 vP;
    uniform vec3 uOff, uColor; uniform float uCov, uHole, uScale, uOp, uLines, uMode, uR, uExtent;
    vec3 hash3(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453123); }
    float hash1(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
      return mix(mix(mix(hash1(i),hash1(i+vec3(1,0,0)),f.x), mix(hash1(i+vec3(0,1,0)),hash1(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(hash1(i+vec3(0,0,1)),hash1(i+vec3(1,0,1)),f.x), mix(hash1(i+vec3(0,1,1)),hash1(i+vec3(1,1,1)),f.x),f.y), f.z); }
    float fbm(vec3 x){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*vnoise(x); x*=2.03; a*=.5; } return v; }
    vec3 worley(vec3 x){ vec3 i=floor(x), f=fract(x); float F1=8., F2=8., id=0.;
      for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int h=-1;h<=1;h++){
        vec3 b=vec3(float(h),float(j),float(k)); vec3 r=b+hash3(i+b)-f; float d=length(r);
        if(d<F1){ F2=F1; F1=d; id=hash1(i+b); } else if(d<F2){ F2=d; } }
      return vec3(F1,F2,id); }
    // Signed distance to the nearest hole edge (negative = inside a hole). Every
    // feature point is its own round hole with its own size, and the nearest edge
    // over all of them is taken, so neighbouring holes never meet along a
    // straight cell border (the prototype sized each hole by its Voronoi cell,
    // which cut holes off in straight lines where two cell sizes disagreed).
    float holes(vec3 x, float base, float grow, float pick){
      vec3 i=floor(x), f=fract(x); float s=8.;
      for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int h=-1;h<=1;h++){
        vec3 b=vec3(float(h),float(j),float(k)); vec3 r=b+hash3(i+b)-f;
        float id=hash1(i+b);
        float rad = pick > 0.5
          ? base * step(0.5, id) * (0.45 + 0.7*id)
          : base * (0.5 + 0.7*id) * grow;
        // Smooth minimum: where two holes' contour rings meet they round into each other.
        float d=length(r) - rad, hk=clamp(0.5 + 0.5*(d - s)/0.18, 0., 1.);
        s=mix(d, s, hk) - 0.18*hk*(1.0-hk); }
      return s; }
    // 0 → 1 across a one-pixel band at v = 0, for smooth (anti-aliased) edges.
    float aa(float v){ float w = max(fwidth(v), 1e-5); return clamp(v / w + 0.5, 0., 1.); }
    void main(){
      vec3 p; float rim = 1.0;
      if(uMode > 0.5){
        p = vec3(vP.x, 0.0, vP.z) / (uR*1.1);
        float rr = length(vP.xz) / uExtent;
        if(rr > 1.0) discard;
        rim = 1.0 - smoothstep(0.6, 1.0, rr);
      } else p = normalize(vP);
      float cov = fbm(p*1.7 + uOff);
      float t = mix(0.82, 0.18, uCov);
      float m = smoothstep(t-0.07, t+0.07, cov);
      float warp = (fbm(p*7. + uOff*1.3) - 0.5) * 0.35;
      float grow = 1.0 + (1.0-m)*1.6;
      float s1 = holes(p*uScale + uOff*0.37, mix(0.12, 0.78, uHole), grow, 0.) + warp;
      float s2 = holes(p*uScale*3.1 + uOff*0.71, mix(0.04, 0.42, uHole), 1., 1.) + warp*0.5;
      float edge = 1.0 - smoothstep(0.0, 0.07, s1);
      float sl = s1 * 16.0;
      float ln = abs(fract(sl) - 0.5);
      float lw = fwidth(sl);
      // Contour lines widen by a pixel to stay smooth, and fade where they'd get too dense to draw.
      float line = (1.0 - smoothstep(0.03, 0.09 + lw, ln)) * uLines * (1.0 - smoothstep(0.25, 0.6, lw));
      float L = dot(uColor, vec3(.299,.587,.114));
      vec3 lineCol = L < 0.5 ? mix(uColor, vec3(1.), 0.4) : uColor*0.6;
      vec3 col = mix(uColor, lineCol, clamp(line + edge*0.5, 0., 1.));
      float shape = aa(m - 0.02) * aa(s1) * aa(s2);
      float a = uOp * mix(0.55, 1.0, m) * rim * shape;
      if(!gl_FrontFacing) a *= 0.4;
      if(a < 0.002) discard;
      gl_FragColor = vec4(col, a);
    }`,
  });
}

function makeGridMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uExtent: { value: 600 }, uCell: { value: 35 }, uOp: { value: 0.3 } },
    vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vP; uniform float uExtent, uCell, uOp;
    void main(){
      vec2 g = abs(fract(vP.xz/uCell - 0.5) - 0.5) / fwidth(vP.xz/uCell);
      float l = 1.0 - min(min(g.x, g.y), 1.0);
      float rr = length(vP.xz)/uExtent;
      float a = l * uOp * (1.0 - smoothstep(0.35, 1.0, rr));
      if(a < 0.003) discard;
      gl_FragColor = vec4(0.48, 0.46, 0.43, a);
    }`,
  });
}

/* ---------- plant materials (flat, unlit, pale rims) ---------- */
function makePlantMat(rimAmt: number) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uRim: { value: new THREE.Color(0xfffcf4) }, uRimAmt: { value: rimAmt } }]),
    vertexShader: `
      attribute float aShade; attribute float aRim;
      varying vec3 vCol; varying float vRim;
      #include <fog_pars_vertex>
      void main(){
        vec3 c = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          c = instanceColor;
        #endif
        vCol = c * aShade; vRim = aRim;
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform vec3 uRim; uniform float uRimAmt;
      varying vec3 vCol; varying float vRim;
      #include <fog_pars_fragment>
      void main(){
        gl_FragColor = vec4(mix(vCol, uRim, clamp(vRim*uRimAmt, 0.0, 1.0)), 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

interface FanOpts {
  segs: number; rings: number; span: number; edge: number; k1: number; k2: number; p1: number; p2: number;
  round?: boolean; sx: number; sz: number; shift: number; cup: number; ruffle: number; m: number; p3: number;
  centerDark: number; gills: number; gillCount: number; rimW: number;
}

// a fan / lobe / cap: polar grid fanning out from an attachment point at the origin (toward +X)
function makeFan(o: FanOpts) {
  const pos: number[] = [], shade: number[] = [], rim: number[] = [], idx: number[] = [];
  const S = o.segs, Rg = o.rings, span = o.span, th0 = -span / 2;
  for (let i = 0; i <= S; i++) {
    const u = i / S, th = th0 + u * span;
    let re = o.round
      ? 1 + o.edge * (1.2 * Math.abs(Math.sin(o.k1 * th + o.p1)) + 0.8 * Math.abs(Math.sin(o.k2 * th + o.p2)) - 1.0)
      : 1 + o.edge * (0.6 * Math.sin(o.k1 * th + o.p1) + 0.4 * Math.sin(o.k2 * th + o.p2));
    const gap = Math.min(u, 1 - u);
    re *= (o.round ? 0.55 : 0.35) + (o.round ? 0.45 : 0.65) * Math.min(1, gap / 0.18);
    for (let j = 0; j <= Rg; j++) {
      const t = j / Rg, r = t * re;
      const x = Math.cos(th) * r * o.sx + o.shift * t, z = Math.sin(th) * r * o.sz;
      const y = o.cup * t * t + o.ruffle * Math.pow(t, 2.4) * Math.sin(o.m * th + o.p3);
      pos.push(x, y, z);
      let sh = 1 - o.centerDark * (1 - t);
      if (o.gills > 0 && t > 0.12) { const g = Math.pow(Math.max(0, Math.cos(th * o.gillCount)), 6); sh *= 1 - o.gills * 0.32 * g; }
      shade.push(sh);
      rim.push(Math.max(0, Math.min(1, (t - (1 - o.rimW)) / o.rimW)));
    }
  }
  for (let i = 0; i < S; i++) for (let j = 0; j < Rg; j++) {
    const a = i * (Rg + 1) + j, b = (i + 1) * (Rg + 1) + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aShade', new THREE.Float32BufferAttribute(shade, 1));
  g.setAttribute('aRim', new THREE.Float32BufferAttribute(rim, 1));
  g.setIndex(idx);
  return g;
}

// small cup (lichen apothecium): outer wall, pale rolled rim, darker hollow
function makeCup(depth: number) {
  const pts = [[0, 0.02, 1, 0], [0.55, 0.05, 1, 0], [0.86, 0.18, 1, 0], [1.0, 0.36 * depth, 1, 0.6], [0.97, 0.46 * depth, 1, 1], [0.84, 0.44 * depth, 0.9, 0.7], [0.6, 0.33 * depth, 0.74, 0], [0.25, 0.27 * depth, 0.7, 0], [0, 0.26 * depth, 0.7, 0]];
  const g = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), 20);
  const n = g.attributes.position.count, sh = new Float32Array(n), rm = new Float32Array(n);
  for (let k = 0; k < n; k++) { const j = k % pts.length; sh[k] = pts[j][2]; rm[k] = pts[j][3]; }
  g.setAttribute('aShade', new THREE.BufferAttribute(sh, 1));
  g.setAttribute('aRim', new THREE.BufferAttribute(rm, 1));
  return g;
}

function makePlantTemplates(P: Params): Templates {
  const r = mulberry32(((P.seed >>> 0) ^ 0x2f6e2b1) >>> 0);
  const ruf = P.ruffle / 100, wave = P.capWave / 100, gil = P.gills / 100;
  const lobes: THREE.BufferGeometry[] = [], caps: THREE.BufferGeometry[] = [], cups: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) lobes.push(makeFan({
    segs: 72, rings: 6, span: Math.PI * (1.5 + r() * 0.45),
    edge: 0.035 + ruf * 0.07, k1: 3 + Math.floor(r() * 3), k2: 6 + Math.floor(r() * 4), p1: r() * 6.28, p2: r() * 6.28, round: true,
    sx: 1, sz: 0.7 + r() * 0.4, shift: 0.15, cup: 0.05 + r() * 0.12, ruffle: 0.03 + ruf * 0.13, m: 3 + Math.floor(r() * 4), p3: r() * 6.28,
    centerDark: 0.12, gills: 0, gillCount: 0, rimW: 0.16,
  }));
  for (let i = 0; i < 10; i++) caps.push(makeFan({
    segs: 160, rings: 7, span: Math.PI * (1.45 + r() * 0.45),
    edge: 0.03 + wave * 0.12, k1: 3 + Math.floor(r() * 4), k2: 7 + Math.floor(r() * 6), p1: r() * 6.28, p2: r() * 6.28,
    sx: 1, sz: 0.85 + r() * 0.3, shift: 0.05, cup: 0.1 + r() * 0.12, ruffle: 0.02 + wave * 0.12, m: 4 + Math.floor(r() * 5), p3: r() * 6.28,
    centerDark: 0.1, gills: gil, gillCount: 30 + Math.floor(r() * 14), rimW: 0.11,
  }));
  for (let i = 0; i < 3; i++) cups.push(makeCup(0.8 + i * 0.35));
  return { lobes, caps, cups, all: [...lobes, ...caps, ...cups] };
}

function pushPart(parts: Parts, geo: THREE.BufferGeometry, m: THREE.Matrix4, c: THREE.Color, mat: THREE.Material, reach: number) {
  if (!parts.has(geo)) parts.set(geo, []);
  parts.get(geo)!.push({ m, c, mat, reach });
  partCollector?.push({ p: new THREE.Vector3().setFromMatrixPosition(m), r: m.getMaxScaleOnAxis() });
}

// a basis whose +X points along `out` (tilted up toward n by `tilt`), +Y roughly along n
function partMatrix(pos: V3, out: V3, n: V3, tilt: number, scale: number, sy?: number) {
  const X = out.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(n, Math.sin(tilt)).normalize();
  const Yb = n.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(out, -Math.sin(tilt)).normalize();
  const Z = X.clone().cross(Yb).normalize();
  const m = new THREE.Matrix4().makeBasis(X, Yb, Z);
  m.scale(new THREE.Vector3(scale, scale * (sy || 1), scale));
  m.setPosition(pos);
  return m;
}

function varyColor(hex: number, rng: Rng, amt: number) {
  const c = new THREE.Color(hex), hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
  c.setHSL(hsl.h + (rng() - 0.5) * 0.03, Math.min(1, hsl.s * (0.9 + rng() * 0.2)), Math.min(0.92, Math.max(0.08, hsl.l + (rng() - 0.5) * amt)));
  return c;
}

/* ================================================================== */

export function createEcosystem(
  container: HTMLElement,
  cfg: EcosystemConfig,
  initialView: EcosystemView,
  callbacks: EcosystemCallbacks = {},
): EcosystemHandle {
  let VIEW: EcosystemView = initialView;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P: Params = { ...cfg, weights: PLANT_COLORS.map((c) => c.weight) };
  const PALETTE = PLANT_COLORS;
  const surfN = (p: V3) => (VIEW === 'terrain' ? UP.clone() : p.clone().normalize());

  /* ---------- scene ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 4000);
  camera.position.set(0, 40, 360);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = cfg.speed;
  controls.minDistance = 120;
  controls.maxDistance = 900;
  controls.enablePan = false;

  const hemi = new THREE.HemisphereLight(0xffffff, 0xdad6c8, 1.05);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(1, 1.3, 1.1);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(-1, -0.4, -0.8);
  scene.add(fill);

  let modelGroup: THREE.Group | null = null;
  let plants: PlantBounds[] = [];
  let disposables: { dispose?: () => void }[] = [];

  const surfaceMat = makeSurfaceMat();
  const gridMat = makeGridMat();
  const lichenMat = makePlantMat(0.32);
  const mushMat = makePlantMat(cfg.capRim / 100);
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const tipGeo = new THREE.CylinderGeometry(1, 1, 1, 32, 1, false);

  // surface + grid uniforms from the config
  {
    gridMat.uniforms.uOp.value = (cfg.tGrid / 100) * 0.6;
    const u = surfaceMat.uniforms;
    u.uCov.value = cfg.sCov / 100; u.uHole.value = cfg.sHole / 100; u.uScale.value = cfg.sScale;
    u.uOp.value = cfg.sOp / 100; u.uLines.value = cfg.sLines / 100;
    u.uColor.value = hexToVec(cfg.sCol);
  }

  /* ---------- plants ---------- */
  function growLichen(t: { root: V3; size: number; rng: Rng; R: number; stalkColorIdx: number; parts: Parts; tpl: Templates }) {
    const { rng, R, size, parts, tpl } = t;
    const n = surfN(t.root);
    const tA = randomPerp(n, rng), tB = n.clone().cross(tA).normalize();
    const S = R * 0.075 * size;
    const base = PALETTE[t.stalkColorIdx].hex;
    const L = Math.max(3, Math.round(P.lobes * (0.6 + rng() * 0.8)));
    const elong = 0.6 + rng() * 0.8, elongA = rng() * 6.283;
    const lobes: { pos: V3; out: V3; tilt: number; ls: number }[] = [];
    for (let l = 0; l < L; l++) {
      const a = rng() * 6.283;
      const dn = l < 2 ? rng() * 0.15 : Math.pow(rng(), 0.9);
      const stretch = 1 + (elong - 1) * Math.abs(Math.cos(a - elongA));
      const d = S * 0.62 * dn * stretch;
      const out = tA.clone().multiplyScalar(Math.cos(a)).addScaledVector(tB, Math.sin(a));
      const pos = t.root.clone().addScaledVector(out, d).addScaledVector(n, S * 0.04 + S * 0.28 * (1 - dn) * (0.5 + rng() * 0.5) + l * S * 0.006);
      const ls = S * (0.38 + rng() * 0.42) * (1 - 0.3 * dn);
      const tilt = THREE.MathUtils.degToRad(P.rise * (0.4 + rng() * 0.9)) * (0.4 + 0.6 * dn);
      const outJ = out.clone().applyAxisAngle(n, (rng() - 0.5) * 0.9);
      const geo = tpl.lobes[Math.floor(rng() * tpl.lobes.length)];
      pushPart(parts, geo, partMatrix(pos, outJ, n, tilt, ls, 0.9 + rng() * 0.4), varyColor(base, rng, 0.12), lichenMat, pos.length() + ls);
      lobes.push({ pos, out: outJ, tilt, ls });
    }
    const C = Math.round(P.cups * (0.5 + rng()));
    for (let c = 0; c < C && lobes.length; c++) {
      const lb = lobes[Math.floor(rng() * lobes.length)];
      const X = lb.out.clone().multiplyScalar(Math.cos(lb.tilt)).addScaledVector(n, Math.sin(lb.tilt)).normalize();
      const Yb = n.clone().multiplyScalar(Math.cos(lb.tilt)).addScaledVector(lb.out, -Math.sin(lb.tilt)).normalize();
      const Z = X.clone().cross(Yb).normalize();
      const pos = lb.pos.clone().addScaledVector(X, lb.ls * (0.15 + rng() * 0.6)).addScaledVector(Z, lb.ls * (rng() - 0.5) * 0.7).addScaledVector(Yb, lb.ls * 0.14);
      const cs = S * (0.06 + Math.pow(rng(), 1.4) * 0.09) * P.cupSize;
      const geo = tpl.cups[Math.floor(rng() * tpl.cups.length)];
      const up = Yb.clone().add(randomPerp(Yb, rng).multiplyScalar(0.25)).normalize();
      pushPart(parts, geo, partMatrix(pos, randomPerp(up, rng), up, 0, cs, 1), varyColor(base, rng, 0.1).offsetHSL(0.015, 0.08, 0.04), lichenMat, pos.length() + cs);
    }
  }

  function growMushroom(t: { root: V3; size: number; rng: Rng; R: number; stalkColorIdx: number; parts: Parts; tpl: Templates; segs: Seg[] }) {
    const { rng, R, size, parts, tpl, segs } = t;
    const n = surfN(t.root);
    const base = PALETTE[t.stalkColorIdx].hex;
    const H = R * P.stalkH * size * (0.7 + rng() * 0.6);
    const pts = [t.root.clone()];
    const dir = n.clone().addScaledVector(randomPerp(n, rng), 0.12 + rng() * 0.15).normalize();
    const steps = 5;
    for (let k = 0; k < steps; k++) {
      dir.add(randomPerp(dir, rng).multiplyScalar(0.08)).add(n.clone().multiplyScalar(0.05)).normalize();
      const nx = pts[pts.length - 1].clone().addScaledVector(dir, H / steps);
      segs.push({ p0: pts[pts.length - 1].clone(), p1: nx, r: Math.max(0.12, P.thick * 0.9 * (1 - (k / steps) * 0.4) * Math.sqrt(size)), color: base });
      pts.push(nx);
    }
    const at = (h: number) => { const f = h * steps, i = Math.min(steps - 1, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
    const nCl = 1 + Math.floor(rng() * 3);
    const clusters: { h: number; w: number }[] = [];
    for (let c = 0; c < nCl; c++) clusters.push({ h: nCl === 1 ? 0.55 + rng() * 0.4 : 0.25 + (c / (nCl - 1)) * 0.7 + (rng() - 0.5) * 0.08, w: 0.6 + rng() * 0.6 });
    const C = Math.max(1, Math.round(P.caps * (0.6 + rng() * 0.8)));
    let az = rng() * 6.283;
    const tA = randomPerp(n, rng), tB = n.clone().cross(tA).normalize();
    for (let c = 0; c < C; c++) {
      const cl = clusters[Math.floor(rng() * clusters.length)];
      const h = Math.min(0.99, Math.max(0.08, cl.h + (rng() - 0.5) * 0.22));
      az += 2.39996 + (rng() - 0.5) * 0.8;
      const out = tA.clone().multiplyScalar(Math.cos(az)).addScaledVector(tB, Math.sin(az));
      const cr = H * (0.1 + rng() * 0.17) * cl.w * P.capSize * (1 - 0.25 * Math.abs(h - cl.h));
      const tilt = THREE.MathUtils.degToRad(-8 + rng() * 30);
      const pos = at(h).addScaledVector(out, Math.max(0.15, P.thick * 0.6));
      const geo = tpl.caps[Math.floor(rng() * tpl.caps.length)];
      pushPart(parts, geo, partMatrix(pos, out, n, tilt, cr, 0.8 + rng() * 0.4), varyColor(base, rng, 0.08), mushMat, pos.length() + cr * 1.2);
    }
    const B = Math.floor(rng() * 4);
    for (let b = 0; b < B; b++) {
      const h = rng() < 0.5 ? 0.04 + rng() * 0.1 : 0.9 + rng() * 0.1;
      az += 2.4;
      const out = tA.clone().multiplyScalar(Math.cos(az)).addScaledVector(tB, Math.sin(az));
      const cr = H * (0.03 + rng() * 0.04) * P.capSize;
      const pos = at(Math.min(0.99, h)).addScaledVector(out, P.thick * 0.5);
      pushPart(parts, tpl.caps[Math.floor(rng() * tpl.caps.length)], partMatrix(pos, out, n, 0.3, cr, 1), varyColor(base, rng, 0.08), mushMat, pos.length() + cr);
    }
  }

  function growTree(t: TreeCtx) {
    const { rng, R, size } = t;
    const curveAmt = THREE.MathUtils.degToRad(P.curve);
    const color = PALETTE[t.stalkColorIdx].hex;
    let cur = t.root.clone();
    const dir = surfN(t.root);
    const stemLen = R * P.stem * (0.6 + 0.6 * size);
    const stemSteps = 2;
    for (let k = 0; k < stemSteps && stemLen > 0.01; k++) {
      dir.add(randomPerp(dir, rng).multiplyScalar(curveAmt * 0.4 * rng())).normalize();
      const next = cur.clone().addScaledVector(dir, stemLen / stemSteps);
      t.segs.push({ p0: cur.clone(), p1: next, r: Math.max(0.1, P.thick * 1.3 * size), color });
      cur = next;
    }
    growCanopy(t, cur, R * P.length * size, P.thick * size, P.depth, color, rng() * Math.PI * 2);
  }

  function addDisk(t: TreeCtx, base: V3, diskColor: number, twigColor: number) {
    const { rng } = t;
    const n = surfN(base);
    const h = P.lift * (0.25 + rng() * 0.75);
    const top = base.clone().addScaledVector(n, h);
    if (h > 0.05) t.segs.push({ p0: base, p1: top, r: Math.max(0.05, P.thick * 0.25), color: twigColor });
    t.tips.push({ p: top, n, color: diskColor });
  }

  function growCanopy(t: TreeCtx, origin: V3, len: number, thick: number, depth: number, color: number, azOffset: number) {
    const { rng, pick, tips, segs, budget } = t;
    if (tips.length >= budget.tips) return;
    const flat = P.flat / 100;
    const curveAmt = THREE.MathUtils.degToRad(P.curve);
    const spread = THREE.MathUtils.degToRad(P.spread);
    const normal = surfN(origin);
    const tA = randomPerp(normal, rng);
    const tB = normal.clone().cross(tA).normalize();
    const leaf = depth <= 1;
    const n = Math.max(2, Math.round((leaf ? P.branchiness * 1.8 : P.branchiness) + (rng() - 0.5) * 1.5));
    const elev = (Math.PI / 2 - spread) * (1 - flat) + THREE.MathUtils.degToRad(6) * flat;
    const ends: V3[] = [];
    for (let c = 0; c < n; c++) {
      const az = azOffset + (c / n) * Math.PI * 2 + (rng() - 0.5) * (Math.PI * 2 / n) * 0.7;
      const tang = tA.clone().multiplyScalar(Math.cos(az)).addScaledVector(tB, Math.sin(az));
      const e = leaf ? elev * (0.6 + rng() * 0.8) + THREE.MathUtils.degToRad(18 + rng() * 30) : elev * (0.6 + rng() * 0.8);
      const dir = tang.multiplyScalar(Math.cos(e)).addScaledVector(normal, Math.sin(e)).normalize();
      const L = len * (leaf ? 0.7 + rng() * 0.5 : 0.6 + rng() * 0.5);
      let cur = origin.clone();
      const steps = 2;
      for (let k = 0; k < steps; k++) {
        dir.add(randomPerp(dir, rng).multiplyScalar(curveAmt * (0.3 + rng() * 0.7))).normalize();
        const nn = surfN(cur);
        const below = dir.dot(nn);
        if (below < 0.02) dir.addScaledVector(nn, 0.02 - below).normalize();
        const next = cur.clone().addScaledVector(dir, L / steps);
        segs.push({ p0: cur.clone(), p1: next, r: Math.max(0.06, thick), color });
        cur = next;
      }
      ends.push(cur.clone());
      if (depth <= 1) {
        let cidx = t.stalkColorIdx;
        if (rng() * 100 < P.mix) cidx = pick();
        addDisk(t, cur, PALETTE[cidx].hex, color);
      } else {
        if (rng() < 0.5) {
          let cidx = t.stalkColorIdx; if (rng() * 100 < P.mix) cidx = pick();
          addDisk(t, cur.clone(), PALETTE[cidx].hex, color);
        }
        growCanopy(t, cur, len * 0.62, thick * 0.6, depth - 1, color, az);
      }
    }
    if (t.webP > 0 && ends.length >= 2 && t.wrng() < t.webP) {
      t.webs.push({ o: origin.clone(), ends, closed: t.wrng() < 0.45, skip: t.wrng(), color });
    }
  }

  /* ---------- build the garden ---------- */
  function build() {
    if (modelGroup) scene.remove(modelGroup);
    disposables.forEach((d) => d.dispose && d.dispose());
    disposables = [];

    const rng = mulberry32(P.seed >>> 0);
    const pick = weightedPicker(P.weights, rng);
    const segs: Seg[] = [];
    const webs: Web[] = [];
    const wrng = mulberry32(((P.seed >>> 0) ^ 0x9e3779b9) >>> 0);
    const tips: Tip[] = [];
    const R = P.radius;

    const kinds: number[] = [];
    for (let i = 0; i < P.nLogs; i++) kinds.push(0);
    for (let i = 0; i < P.nMems; i++) kinds.push(1);
    for (let i = 0; i < P.nRefs; i++) kinds.push(2);
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const tmp = kinds[i]; kinds[i] = kinds[j]; kinds[j] = tmp; }
    const N = kinds.length;
    const gold = Math.PI * (3 - Math.sqrt(5));
    const budget = { tips: 120000 };
    const roots: { p: V3; size: number }[] = [];
    if (VIEW === 'terrain') {
      const W = R * P.tSize;
      const hot = [{ x: 0, z: 0, s: W * 0.22, w: 1 }];
      const nh = 4 + Math.floor(rng() * 5);
      for (let h = 0; h < nh; h++) { const a = rng() * 6.283, d = W * (0.25 + rng() * 0.6); hot.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, s: W * (0.06 + rng() * 0.12), w: 0.5 + rng() * 0.5 }); }
      const clump = P.tClump / 100;
      let guard = 0;
      while (roots.length < N && guard++ < N * 200 + 200) {
        const a = rng() * 6.283, d = W * Math.sqrt(rng());
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        let dens = 0.12;
        for (const h of hot) { const dx = x - h.x, dz = z - h.z; dens = Math.max(dens, h.w * Math.exp(-(dx * dx + dz * dz) / (2 * h.s * h.s))); }
        if (rng() > (1 - clump) + clump * dens) continue;
        const size = Math.max(0.3, (1 + (P.sizeVar / 100) * (Math.pow(rng(), 1.6) * 2.2 - 0.75)) * (0.75 + dens * 0.5));
        roots.push({ p: new THREE.Vector3(x, 0, z), size });
      }
    } else {
      for (let i = 0; i < N; i++) {
        const y = 1 - ((i + 0.5) / N) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = i * gold;
        const dir = new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad);
        const j = 1.6 / Math.sqrt(Math.max(N, 1));
        dir.add(new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(j * 2)).normalize();
        const size = Math.max(0.3, 1 + (P.sizeVar / 100) * (Math.pow(rng(), 1.6) * 2.2 - 0.75));
        roots.push({ p: dir.multiplyScalar(R), size });
      }
    }
    const tpl = makePlantTemplates(P);
    disposables.push(...tpl.all);
    const parts: Parts = new Map();
    plants = [];
    const kindCount = [0, 0, 0];
    for (let i = 0; i < roots.length; i++) {
      const kind = kinds[i], root = roots[i].p, size = roots[i].size;
      const stalkColorIdx = pick();
      const s0 = segs.length, t0 = tips.length;
      partCollector = [];
      if (kind === 0) {
        const webP = wrng() < P.web / 100 ? 0.55 + wrng() * 0.4 : 0;
        growTree({ root, size: size * P.logSize, rng, P, pick, stalkColorIdx, segs, tips, budget, R, webs, wrng, webP });
      } else if (kind === 1) {
        growLichen({ root, size: size * P.memSize, rng, stalkColorIdx, R, parts, tpl });
      } else {
        growMushroom({ root, size: size * P.refSize, rng, stalkColorIdx, R, parts, tpl, segs });
      }
      // Measure this plant so it can be hovered and zoomed to.
      const box = new THREE.Box3().expandByPoint(root);
      for (let k = s0; k < segs.length; k++) box.expandByPoint(segs[k].p0).expandByPoint(segs[k].p1);
      for (let k = t0; k < tips.length; k++) box.expandByPoint(tips[k].p);
      for (const q of partCollector) {
        box.expandByPoint(q.p.clone().addScalar(q.r)).expandByPoint(q.p.clone().addScalar(-q.r));
      }
      partCollector = null;
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      plants.push({
        kind: KIND_NAMES[kind],
        ordinal: kindCount[kind]++,
        center: sphere.center,
        radius: Math.max(sphere.radius, 2),
        normal: surfN(root),
      });
    }

    const group = new THREE.Group();

    let maxR2 = 0;
    for (let i = 0; i < tips.length; i++) { const d = tips[i].p.lengthSq(); if (d > maxR2) maxR2 = d; }
    for (let i = 0; i < segs.length; i++) { const d = segs[i].p1.lengthSq(); if (d > maxR2) maxR2 = d; }
    for (const list of parts.values()) for (const q of list) { const d = q.reach * q.reach; if (d > maxR2) maxR2 = d; }
    group.userData.radius = Math.sqrt(maxR2) + (P.tip || 1) + P.lift;

    // branches as instanced cylinders
    if (segs.length) {
      const mat = new THREE.MeshBasicMaterial();
      const inst = new THREE.InstancedMesh(cylGeo, mat, segs.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3();
      const col = new THREE.Color();
      const grey = new THREE.Color(0xc9c7c0);
      for (let i = 0; i < segs.length; i++) {
        const g = segs[i];
        const dirv = pos.copy(g.p1).sub(g.p0);
        const h = dirv.length() || 0.0001;
        q.setFromUnitVectors(Y, dirv.normalize());
        s.set(g.r, h, g.r);
        pos.copy(g.p0).add(g.p1).multiplyScalar(0.5);
        m.compose(pos, q, s);
        inst.setMatrixAt(i, m);
        col.setHex(g.color).lerp(grey, P.twigTint / 100);
        inst.setColorAt(i, col);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      group.add(inst);
      disposables.push(mat, inst);
    }

    // Memories + Reflections: instanced plant parts, one mesh per shape template
    for (const [geo, list] of parts) {
      const inst = new THREE.InstancedMesh(geo, list[0].mat, list.length);
      list.forEach((q, i) => { inst.setMatrixAt(i, q.m); inst.setColorAt(i, q.c); });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.renderOrder = 2;
      group.add(inst);
      disposables.push(inst);
    }

    // webbing: translucent scalloped membranes between sibling twigs
    if (webs.length && P.webOp > 0) {
      const pos: number[] = [], col: number[] = [];
      const op = P.webOp / 100, sc = P.webCurve / 100;
      const c = new THREE.Color();
      const push = (v: V3, a: number) => { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b, a); };
      for (const w of webs) {
        c.setHex(w.color);
        const k = w.ends.length;
        const pairs = w.closed ? k : k - 1;
        for (let i = 0; i < pairs; i++) {
          if ((i * 7 + Math.floor(w.skip * 13)) % 5 === 0 && pairs > 2) continue;
          const a = w.ends[i], b = w.ends[(i + 1) % k];
          const mid = a.clone().add(b).multiplyScalar(0.5).lerp(w.o, sc * 0.85);
          const qa = a.clone().lerp(mid, 0.5).lerp(w.o, sc * 0.25);
          const qb = b.clone().lerp(mid, 0.5).lerp(w.o, sc * 0.25);
          const rim = [a, qa, mid, qb, b];
          for (let j = 0; j < rim.length - 1; j++) {
            push(w.o, op); push(rim[j], op * 0.45); push(rim[j + 1], op * 0.45);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false });
      const mesh = new THREE.Mesh(g, mat);
      mesh.renderOrder = 1;
      group.add(mesh);
      disposables.push(g, mat);
    }

    // tips as flat instanced disks facing out from the surface
    if (tips.length) {
      const side = new THREE.MeshBasicMaterial({ color: 0x7a7a7a });
      const cap = new THREE.MeshBasicMaterial();
      const inst = new THREE.InstancedMesh(tipGeo, [side, cap, cap], tips.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      const col = new THREE.Color();
      for (let i = 0; i < tips.length; i++) {
        const t = tips[i];
        q.setFromUnitVectors(Y, t.n);
        s.set(P.tip, P.diskH, P.tip);
        m.compose(t.p, q, s);
        inst.setMatrixAt(i, m);
        col.setHex(t.color);
        inst.setColorAt(i, col);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.renderOrder = 2;
      group.add(inst);
      disposables.push(side, cap, inst);
    }

    // lacy surface shell (shader-driven holes)
    {
      const W = R * P.tSize;
      const g = VIEW === 'terrain'
        ? new THREE.PlaneGeometry(W * 2.2, W * 2.2, 1, 1).rotateX(-Math.PI / 2).translate(0, 0.4, 0)
        : new THREE.SphereGeometry(R + 0.4, 128, 96);
      surfaceMat.uniforms.uMode.value = VIEW === 'terrain' ? 1 : 0;
      surfaceMat.uniforms.uR.value = R;
      surfaceMat.uniforms.uExtent.value = W * 1.05;
      const orng = mulberry32(((P.seed >>> 0) ^ 0x51ed27) >>> 0);
      surfaceMat.uniforms.uOff.value.set(orng() * 97, orng() * 97, orng() * 97);
      const mesh = new THREE.Mesh(g, surfaceMat);
      mesh.renderOrder = 0;
      group.add(mesh);
      disposables.push(g);
      if (VIEW === 'terrain') {
        const gg = new THREE.PlaneGeometry(W * 2.6, W * 2.6, 1, 1).rotateX(-Math.PI / 2);
        gridMat.uniforms.uExtent.value = W * 1.25;
        gridMat.uniforms.uCell.value = R * 0.35;
        const gm = new THREE.Mesh(gg, gridMat); gm.renderOrder = -1;
        group.add(gm); disposables.push(gg);
      }
    }

    modelGroup = group;
    scene.add(group);
    fitCamera(group);
    makeParticles();
  }

  function applyScene() {
    if (cfg.ownBackground) {
      const b = cfg.bg / 100;
      const c = new THREE.Color().setHSL(0.11, 0.18, 0.72 + (b - 0.85) * 1.8);
      scene.background = c;
      if (VIEW === 'terrain') {
        const W = cfg.radius * cfg.tSize;
        scene.fog = new THREE.Fog(c, W * 0.9, W * 2.6);
      } else scene.fog = null;
    } else {
      scene.background = null;
      scene.fog = null;
    }
  }

  // frame the whole garden, preserving the current viewing direction
  function fitCamera(group: THREE.Group) {
    if (VIEW === 'terrain') {
      const W = cfg.radius * cfg.tSize;
      const dir = camera.position.clone().sub(controls.target);
      if (!camera.userData.terrain || dir.y < 0.05) dir.set(0, Math.sin(0.72), Math.cos(0.72));
      dir.normalize();
      const dist = W * 1.3;
      controls.target.set(0, 0, 0);
      camera.position.copy(dir.multiplyScalar(dist));
      camera.near = Math.max(0.5, dist / 400); camera.far = dist * 10; camera.updateProjectionMatrix();
      controls.minDistance = W * 0.08; controls.maxDistance = W * 2.6;
      controls.maxPolarAngle = THREE.MathUtils.degToRad(84);
      controls.enablePan = true; controls.screenSpacePanning = false;
      camera.userData.terrain = true;
      applyScene();
      controls.update();
      return;
    }
    if (camera.userData.terrain) { camera.position.set(0, 40, 360); camera.userData.terrain = false; }
    controls.maxPolarAngle = Math.PI; controls.enablePan = false;
    applyScene();
    const r = group.userData.radius || 160;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const fov = Math.min(vfov, hfov);
    const dist = (r / Math.sin(fov / 2)) * 1.08;
    const dir = camera.position.clone().sub(controls.target);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0.12, 1);
    dir.normalize();
    controls.target.set(0, 0, 0);
    camera.position.copy(dir.multiplyScalar(dist));
    camera.near = Math.max(0.1, dist / 200);
    camera.far = dist * 12;
    camera.updateProjectionMatrix();
    controls.minDistance = r * 0.25;
    controls.maxDistance = dist * 4;
    controls.update();
  }

  /* ---------- atmospheric particles (react to the cursor) ---------- */
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(32, 32, 32, 0, Math.PI * 2); x.fill();
    return new THREE.CanvasTexture(c);
  })();
  const partMat = new THREE.PointsMaterial({
    size: cfg.pSize, map: dotTex, transparent: true, depthWrite: false, sizeAttenuation: true,
    opacity: cfg.pOp / 100, color: cfg.pCol,
  });
  let particles: THREE.Points | null = null;
  let pBase = new Float32Array(0), pOff = new Float32Array(0), pVel = new Float32Array(0), pPhase = new Float32Array(0);
  const mouse = { ndc: new THREE.Vector2(), active: false };
  const raycaster = new THREE.Raycaster();
  const onPointerMove = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    mouse.active = true;
  };
  const onPointerLeave = () => { mouse.active = false; };
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);

  function makeParticles() {
    if (particles) { scene.remove(particles); particles.geometry.dispose(); }
    const n = Math.round(cfg.pCount * (VIEW === 'terrain' ? 2.5 : 1));
    if (!n) { particles = null; return; }
    const R = cfg.radius, spread = cfg.pSpread;
    const prng = mulberry32((cfg.seed ^ 0xa5a5a5) >>> 0);
    pBase = new Float32Array(n * 3); pOff = new Float32Array(n * 3); pVel = new Float32Array(n * 3); pPhase = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = prng() * 2 - 1, th = prng() * Math.PI * 2, sq = Math.sqrt(1 - u * u);
      if (VIEW === 'terrain') {
        const W = R * cfg.tSize;
        const d = W * 1.05 * Math.sqrt(prng()), a = prng() * 6.283;
        pBase[i * 3] = Math.cos(a) * d; pBase[i * 3 + 1] = 3 + Math.pow(prng(), 1.6) * R * (spread - 0.6) * 0.9; pBase[i * 3 + 2] = Math.sin(a) * d;
      } else {
        const rr = R * (0.95 + Math.pow(prng(), 1.7) * (spread - 0.95)) + 8;
        pBase[i * 3] = Math.cos(th) * sq * rr; pBase[i * 3 + 1] = u * rr; pBase[i * 3 + 2] = Math.sin(th) * sq * rr;
      }
      pPhase[i * 3] = prng() * 6.283; pPhase[i * 3 + 1] = prng() * 6.283; pPhase[i * 3 + 2] = 0.4 + prng() * 0.9;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pBase), 3));
    particles = new THREE.Points(g, partMat);
    particles.renderOrder = 3;
    scene.add(particles);
  }

  const _cp = new THREE.Vector3(), _p = new THREE.Vector3(), _d = new THREE.Vector3();
  function stepParticles(dt: number, t: number) {
    if (!particles) return;
    const attr = particles.geometry.attributes.position as THREE.BufferAttribute;
    const pos = attr.array as Float32Array;
    const n = pos.length / 3, drift = reduceMotion ? 0 : cfg.pDrift, push = cfg.pPush / 100;
    const reach = cfg.radius * 0.32, ray = raycaster.ray;
    if (mouse.active) raycaster.setFromCamera(mouse.ndc, camera);
    const k = 6.0, damp = Math.pow(0.04, dt);
    for (let i = 0; i < n; i++) {
      const ix = i * 3, ph = pPhase[ix + 2];
      const bx = pBase[ix] + Math.sin(t * 0.31 * ph + pPhase[ix]) * 4 * drift;
      const by = pBase[ix + 1] + Math.sin(t * 0.27 * ph + pPhase[ix + 1]) * 4 * drift;
      const bz = pBase[ix + 2] + Math.cos(t * 0.23 * ph + pPhase[ix]) * 4 * drift;
      if (mouse.active && push > 0) {
        _p.set(bx + pOff[ix], by + pOff[ix + 1], bz + pOff[ix + 2]);
        ray.closestPointToPoint(_p, _cp);
        _d.subVectors(_p, _cp); const dist = _d.length();
        if (dist < reach && dist > 1e-4) {
          const f = 1 - dist / reach; const s = (f * f * push * 900 * dt) / dist;
          pVel[ix] += _d.x * s; pVel[ix + 1] += _d.y * s; pVel[ix + 2] += _d.z * s;
        }
      }
      for (let a = 0; a < 3; a++) {
        pVel[ix + a] = (pVel[ix + a] - pOff[ix + a] * k * dt) * damp;
        pOff[ix + a] += pVel[ix + a] * dt;
      }
      pos[ix] = bx + pOff[ix]; pos[ix + 1] = by + pOff[ix + 1]; pos[ix + 2] = bz + pOff[ix + 2];
    }
    attr.needsUpdate = true;
  }

  // Terrain: keep the camera target on the ground and within the landscape.
  const onControlsChange = () => {
    if (VIEW !== 'terrain' || selected || tween) return;
    const W = cfg.radius * cfg.tSize, t = controls.target;
    const d = Math.hypot(t.x, t.z), lim = W * 0.9;
    if (d > lim) { const k = lim / d; const dx = t.x * (1 - k), dz = t.z * (1 - k); t.x -= dx; t.z -= dz; camera.position.x -= dx; camera.position.z -= dz; }
    if (t.y !== 0) { camera.position.y -= t.y; t.y = 0; }
  };
  controls.addEventListener('change', onControlsChange);

  /* ---------- hover + click to zoom ---------- */
  const pickRay = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const globe = new THREE.Sphere(new THREE.Vector3(), cfg.radius);
  const _hit = new THREE.Vector3();

  /** The plant under a screen point, nearest the camera; null if none. */
  function pickPlant(clientX: number, clientY: number): PlantBounds | null {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    pickRay.setFromCamera(ndc, camera);
    const ray = pickRay.ray;
    // On the sphere, plants behind the globe can't be picked.
    const globeDist = VIEW === 'sphere' && ray.intersectSphere(globe, _hit) ? ray.origin.distanceTo(_hit) : Infinity;
    let best: PlantBounds | null = null, bestDist = Infinity;
    for (const pl of plants) {
      // The measured sphere is generous; use its inner part for a tighter hit area.
      const hitR = pl.radius * cfg.hoverHitScale;
      if (ray.distanceSqToPoint(pl.center) > hitR * hitR) continue;
      const along = ray.origin.distanceTo(pl.center) - pl.radius;
      if (along > globeDist) continue;
      if (along < bestDist) { bestDist = along; best = pl; }
    }
    return best;
  }

  let hovered: PlantBounds | null = null;
  let selected: PlantBounds | null = null;
  let homePose: { pos: V3; target: V3; minDistance: number } | null = null;
  let tween: { from: V3; to: V3; fromT: V3; toT: V3; start: number; dur: number; done?: () => void } | null = null;

  function setHovered(pl: PlantBounds | null, e?: PointerEvent) {
    hovered = pl;
    renderer.domElement.style.cursor = pl ? 'pointer' : '';
    callbacks.onHover?.(pl && e ? { kind: pl.kind, ordinal: pl.ordinal, clientX: e.clientX, clientY: e.clientY } : null);
  }

  function moveCamera(pos: V3, target: V3, done?: () => void) {
    const dur = reduceMotion ? 0 : cfg.zoomDuration;
    tween = { from: camera.position.clone(), to: pos, fromT: controls.target.clone(), toT: target, start: performance.now(), dur, done };
    controls.enabled = false;
  }

  function selectPlant(pl: PlantBounds) {
    if (!homePose) homePose = { pos: camera.position.clone(), target: controls.target.clone(), minDistance: controls.minDistance };
    selected = pl;
    controls.autoRotate = false;
    // Keep the current viewing direction on the terrain; face the plant head-on on the sphere.
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (VIEW === 'sphere') dir.lerp(pl.normal, 0.8).normalize();
    const dist = Math.max(pl.radius * cfg.zoomFraming, 12);
    controls.minDistance = Math.min(homePose.minDistance, dist * 0.5);
    moveCamera(pl.center.clone().addScaledVector(dir, dist), pl.center.clone());
    callbacks.onSelect?.({ kind: pl.kind, ordinal: pl.ordinal });
  }

  function clearSelection() {
    if (!selected) return;
    selected = null;
    callbacks.onSelect?.(null);
    const pose = homePose;
    homePose = null;
    if (!pose) return;
    moveCamera(pose.pos, pose.target, () => {
      controls.minDistance = pose.minDistance;
      controls.autoRotate = !reduceMotion;
    });
  }

  function stepTween() {
    if (!tween) return;
    const t = tween.dur ? Math.min(1, (performance.now() - tween.start) / tween.dur) : 1;
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease in-out
    camera.position.lerpVectors(tween.from, tween.to, e);
    controls.target.lerpVectors(tween.fromT, tween.toT, e);
    if (t >= 1) {
      const done = tween.done;
      tween = null;
      controls.enabled = true;
      done?.();
    }
  }

  // A click is a press and release without dragging; a drag still rotates or pans.
  let down: { x: number; y: number; t: number } | null = null;
  const onPickDown = (e: PointerEvent) => { if (e.button === 0) down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onPickMove = (e: PointerEvent) => {
    if (e.buttons || tween) { if (hovered) setHovered(null); return; }
    const pl = pickPlant(e.clientX, e.clientY);
    if (pl || hovered) setHovered(pl, e);
  };
  const onPickUp = (e: PointerEvent) => {
    const d = down; down = null;
    if (!d || e.button !== 0) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5 || performance.now() - d.t > 500) return;
    const pl = pickPlant(e.clientX, e.clientY);
    if (pl) { setHovered(null); selectPlant(pl); }
    else clearSelection();
  };
  const onPickLeave = () => { if (hovered) setHovered(null); };
  renderer.domElement.addEventListener('pointerdown', onPickDown);
  renderer.domElement.addEventListener('pointermove', onPickMove);
  renderer.domElement.addEventListener('pointerup', onPickUp);
  renderer.domElement.addEventListener('pointerleave', onPickLeave);

  /* ---------- size: match the container, sharp at the stage's scale ---------- */
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    // The page is drawn on a scaled stage; render at the on-screen size so it stays crisp.
    // Cap the screen's own density at 2, then multiply by the stage's scale: capping
    // the product instead left big screens rendering at a fraction of their pixels,
    // so the canvas was stretched up and looked broken/pixelated.
    const shown = container.getBoundingClientRect().width / w || 1;
    let ratio = Math.min(window.devicePixelRatio, 2) * shown;
    // Stay within a pixel budget and the GPU's largest drawable size.
    ratio = Math.min(ratio, Math.sqrt(cfg.maxRenderPixels / (w * h)));
    const gl = renderer.getContext();
    ratio = Math.min(ratio, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) / Math.max(w, h));
    renderer.setPixelRatio(Math.max(ratio, 0.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  window.addEventListener('resize', resize);

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let frame = 0;
  function animate() {
    frame = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    stepTween();
    controls.update();
    stepParticles(dt, clock.elapsedTime);
    renderer.render(scene, camera);
  }

  resize();
  build();
  animate();

  return {
    setView(view) {
      if (view === VIEW) return;
      // Switching layout drops any selection without animating back.
      if (selected) { selected = null; callbacks.onSelect?.(null); }
      if (homePose) { controls.minDistance = homePose.minDistance; homePose = null; }
      tween = null; controls.enabled = true; controls.autoRotate = !reduceMotion;
      setHovered(null);
      VIEW = view;
      if (view === 'sphere') controls.target.set(0, 0, 0);
      build();
    },
    clearSelection,
    selectPlant(ref) {
      const pl = plants.find((p) => p.kind === ref.kind && p.ordinal === ref.ordinal);
      if (pl) { setHovered(null); selectPlant(pl); }
    },
    dispose() {
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener('pointerdown', onPickDown);
      renderer.domElement.removeEventListener('pointermove', onPickMove);
      renderer.domElement.removeEventListener('pointerup', onPickUp);
      renderer.domElement.removeEventListener('pointerleave', onPickLeave);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      if (particles) particles.geometry.dispose();
      disposables.forEach((d) => d.dispose && d.dispose());
      [surfaceMat, gridMat, lichenMat, mushMat, partMat, cylGeo, tipGeo, dotTex].forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
