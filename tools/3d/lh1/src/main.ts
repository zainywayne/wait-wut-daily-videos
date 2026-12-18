// The Lighthouse, Part 1 "The Rule" (Figment Animations). Painted look from the cartoon-3d-short skill, without Remotion:
// a plain three.js page driven frame by frame (frame(t)), postprocessing chain InkPass -> lens blur pre/main ->
// bloom + NEUTRAL tone map + night grade, MSAA 4. Characters are 2D toon.ts cards on the NOINK layer (cardShade).
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BlendFunction } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES } from "./grade";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { cardShade, CARD_K } from "./cardshade";
import { LIGHTS } from "./lights";
import { Pen, bodyFront, Outfit, FrontOpts } from "./toon";
import { ctex, rep, stoneHD, planksHD, rng, cloudHD } from "./paint";

const W = 1080, H = 1920;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const sm = (x: number) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------------- renderer + post ----------------
const canvas = document.getElementById("c") as HTMLCanvasElement;
const R = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 1500);
cam.layers.enable(NOINK);
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
composer.addPass(new RenderPass(scene, cam));
const ink = new InkPass(scene, cam);
composer.addPass(ink);
const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
composer.addPass(new EffectPass(cam, lens.pre));
composer.addPass(new EffectPass(cam, lens.main));
const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 } as any);
const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
const grade = new GradeEffect(GRADES.night, 1);
composer.addPass(new EffectPass(cam, bloom, tone, grade));
composer.setSize(W, H, false);

// ---------------- lights ----------------
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0x3a4a80, 0x2a2440, 0.35); scene.add(hemi);
type LP = typeof LIGHTS.night;
const EXT: LP = { ...LIGHTS.night, lit: [0.42, 0.5, 0.86], shade: [0.07, 0.08, 0.19], lift: [0.02, 0.03, 0.07] };
// inside the tower the "sun" is the oil lamp: warm key, plum shade, lantern-lit faces
const INT: LP = { ...LIGHTS.night, lit: [1.35, 0.92, 0.55], shade: [0.16, 0.11, 0.17], lift: [0.05, 0.035, 0.045], term: 0.25,
  charTint: [1.08, 0.88, 0.7], charShade: 0.8, charGrad: 0.16, bodyGrad: 0.3, sideTint: [0.78, 0.7, 0.9] };

// ---------------- materials ----------------
const MC = new Map<string, THREE.Material>();
const lam = (key: string, p: THREE.MeshLambertMaterialParameters, lift = 1) => {
  let m = MC.get(key);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(p), lift); MC.set(key, m); }
  return m;
};
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, w, h, draw);
const stripes = tex("lhStripes", 512, 1024, (g, r) => {
  const bands = ["#efe7da", "#b8343a", "#efe7da", "#b8343a", "#efe7da", "#b8343a"];
  bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 1024 / 6, 512, 1024 / 6 + 1); });
  for (let i = 0; i < 900; i++) { // brush flecks + weather streaks
    const x = r() * 512, y = r() * 1024; g.fillStyle = `rgba(${r() < 0.5 ? "60,40,50" : "255,250,240"},${0.04 + r() * 0.06})`;
    g.fillRect(x, y, 2 + r() * 6, 8 + r() * 40);
  }
  g.strokeStyle = "rgba(40,30,40,0.35)"; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 1024 / 6); g.lineTo(512, i * 1024 / 6); g.stroke(); }
});
const seaTex = tex("seaPaint", 1024, 1024, (g, r) => {
  g.fillStyle = "#16284c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, w = 30 + r() * 70; g.strokeStyle = `rgba(${r() < 0.3 ? "120,150,205" : "10,20,45"},${0.25 + r() * 0.35})`; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 10 - r() * 8, x + w, y); g.stroke(); }
});
const rockTex = stoneHD("rockHD", ["#5d5a66", "#55525e", "#67636e", "#4c4a56"], "#3a3844");
const wallTex = stoneHD("wallHD", ["#bfae96", "#b3a28a", "#c8b9a2", "#a99880"], "#857560");
const plank = planksHD();
const doorTex = tex("doorPlanks", 512, 1024, (g, r) => {
  for (let i = 0; i < 5; i++) { g.fillStyle = ["#6b4a33", "#5f402c", "#74513a", "#644530", "#6e4c35"][i]; g.fillRect(i * 512 / 5, 0, 512 / 5, 1024); }
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(30,18,12,${0.15 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; const x = r() * 512, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + 30 + r() * 80); g.stroke(); }
  g.fillStyle = "rgba(25,15,12,0.85)"; for (let i = 1; i < 5; i++) g.fillRect(i * 512 / 5 - 2, 0, 4, 1024);
});
const M = {
  rock: lam("rock", { map: rep(rockTex, 3, 2) }),
  tower: lam("tower", { map: stripes }),
  white: lam("white", { color: "#e9e2d4" }),
  red: lam("red", { color: "#a8323a" }),
  iron: lam("iron", { color: "#2b2d36" }),
  dark: lam("dark", { color: "#1c1a24" }),
  sea: lam("sea", { map: rep(seaTex, 40, 40) }),
  wall: lam("wall", { map: rep(wallTex, 6, 2) }),
  floor: lam("floor", { map: rep(plank, 3, 3) }),
  wood: lam("wood", { color: "#7a5236" }),
  woodD: lam("woodD", { color: "#5a3b28" }),
  door: lam("door", { map: doorTex }),
  hull: lam("hull", { color: "#3f5f78" }),
  hullR: lam("hullR", { color: "#8a3a32" }),
  hullG: lam("hullG", { color: "#47684a" }),
  gun: lam("gun", { color: "#d8cfb8" }),
  brass: lam("brass", { color: "#c9a24e" }),
  rope: lam("rope", { color: "#b49a6a" }),
  oil: lam("oil", { color: "#d7a63a" }),
  book: lam("book", { color: "#6e2a2a" }),
  page: lam("page", { color: "#efe6cf" }),
  roof: lam("roofM", { color: "#3f3a4c" }),
  cot: lam("cot", { color: "#d9d0bf" }),
};
const glassMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 1.2) });
const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0, cast = true) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rb: number, h: number, n = 20, open = false) => new THREE.CylinderGeometry(rt, rb, h, n, 1, open);

// ---------------- sky, clouds, rain ----------------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { cTop: { value: untone("#060a1e") }, cHor: { value: untone("#1d2a56") }, flash: { value: 0 } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform vec3 cTop; uniform vec3 cHor; uniform float flash; varying vec3 vP; void main(){ float e = clamp(vP.y,0.0,1.0); vec3 c = mix(cHor, cTop, smoothstep(0.0,0.45,e)); c += flash * vec3(0.35,0.42,0.7) * (1.0 - e*0.6); gl_FragColor = vec4(c,1.0); }",
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), skyMat); sky.layers.set(NOINK); sky.renderOrder = -10; scene.add(sky);
const NIGHTCLOUD = { lit: "#4e5b8e", mid: "#36416e", shade: "#232b52" };
const clouds: THREE.Mesh[] = [];
for (let i = 0; i < 9; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 130), new THREE.MeshBasicMaterial({ map: cloudHD(i + 3, NIGHTCLOUD), transparent: true, depthWrite: false, fog: false }));
  const a = (i / 9) * Math.PI * 2 + 0.3; m.position.set(Math.sin(a) * 600, 90 + (i % 3) * 45, Math.cos(a) * 600 - 0); m.layers.set(NOINK); scene.add(m); clouds.push(m);
}
const rainN = 1400, rainPos = new Float32Array(rainN * 6), rainSeed: number[] = [];
for (let i = 0; i < rainN; i++) rainSeed.push(hash(i + 1), hash(i + 7.3), hash(i + 13.1), hash(i * 3.7 + 1));
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: new THREE.Color(0.55, 0.62, 0.85), transparent: true, opacity: 0.55, depthWrite: false, fog: false });
const rain = new THREE.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; rain.layers.set(NOINK); scene.add(rain);
const updRain = (t: number, inside: boolean) => {
  rain.visible = !inside;
  if (inside) return;
  const f = new THREE.Vector3(); cam.getWorldDirection(f);
  const c = cam.position.clone().addScaledVector(f, 9), S = 18, wind = V(-2.5, -16, 1.2), len = 0.06;
  for (let i = 0; i < rainN; i++) {
    const s = rainSeed.slice(i * 4, i * 4 + 4) as unknown as number[];
    const a = rainSeed[i * 4], b = rainSeed[i * 4 + 1], d = rainSeed[i * 4 + 2], ph = rainSeed[i * 4 + 3];
    const y = ((ph * 20 - t * 16 + 1000) % 20) - 10;
    const x = c.x + (a - 0.5) * S + (wind.x / 16) * -y, z = c.z + (d - 0.5) * S + (wind.z / 16) * -y, yy = c.y + y * 0.9;
    const o = i * 6; rainPos[o] = x; rainPos[o + 1] = yy; rainPos[o + 2] = z;
    rainPos[o + 3] = x + wind.x * len; rainPos[o + 4] = yy + wind.y * len; rainPos[o + 5] = z + wind.z * len; void s; void b;
  }
  rainGeo.attributes.position.needsUpdate = true;
};

// ---------------- exterior: sea, rock, lighthouse, boats ----------------
const EXTG = new THREE.Group(); scene.add(EXTG);
const sea = add(EXTG, new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), M.sea, 0, 0, 0, 0, false);
const rockGeo = (() => {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + 0.22 * Math.sin(v.x * 5.1 + v.z * 3.3) * Math.cos(v.y * 4.2 - v.z * 2.1) + 0.1 * Math.sin(v.x * 11 + v.y * 9);
    v.multiplyScalar(n); if (v.y < -0.1) v.y = -0.1; p.setXYZ(i, v.x, v.y, v.z);
  }
  const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
})();
const ROCK = new THREE.Group(); EXTG.add(ROCK);
add(ROCK, rockGeo, M.rock).scale.set(17, 5.5, 15);
for (const [x, z, s] of [[14, 9, 4], [-15, 7, 3.2], [6, -15, 3.6], [-9, -13, 2.6], [18, -4, 2.2], [-6, 16, 2.4]]) { const m = add(ROCK, rockGeo, M.rock, x, -0.4, z); m.scale.set(s, s * 0.6, s * 0.9); m.rotation.y = x; }
// tower
const TOWER = new THREE.Group(); TOWER.position.set(0, 5.0, 0); EXTG.add(TOWER);
add(TOWER, cyl(2.3, 3.3, 20, 28), M.tower, 0, 10, 0);
add(TOWER, cyl(3.5, 3.5, 0.6, 28), M.white, 0, 0.3, 0);
add(TOWER, cyl(3.1, 2.4, 0.5, 28), M.iron, 0, 20.2, 0);          // gallery deck
for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; add(TOWER, cyl(0.04, 0.04, 1.1, 5), M.iron, Math.sin(a) * 3.0, 20.9, Math.cos(a) * 3.0); }
add(TOWER, new THREE.TorusGeometry(3.0, 0.06, 5, 40).rotateX(Math.PI / 2), M.iron, 0, 21.45, 0);
add(TOWER, cyl(1.7, 1.7, 0.5, 16), M.iron, 0, 20.7, 0);
const lantern = add(TOWER, cyl(1.55, 1.55, 2.4, 16), glassMat, 0, 22.1, 0, 0, false);
for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(TOWER, box(0.12, 2.5, 0.12), M.iron, Math.sin(a) * 1.6, 22.1, Math.cos(a) * 1.6); }
add(TOWER, new THREE.SphereGeometry(1.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.red, 0, 23.3, 0);
add(TOWER, cyl(0.05, 0.25, 1.4, 6), M.iron, 0, 25.5, 0);
// windows + door on the tower
for (const [y, a] of [[6, 0.4], [11, -0.3], [16, 0.5]]) { const w = add(TOWER, box(0.7, 1.1, 0.3), M.dark, Math.sin(a) * 2.95, y, Math.cos(a) * 2.95, a); w.scale.z = 1; }
const extDoor = add(TOWER, box(1.3, 2.3, 0.3), M.door, 0, 1.75, 3.25);
add(TOWER, box(1.6, 0.25, 0.4), M.white, 0, 3.0, 3.25);
// keeper's cottage
const COT = new THREE.Group(); COT.position.set(-6.5, 4.6, 2); COT.rotation.y = 0.5; EXTG.add(COT);
add(COT, box(5, 3, 4), M.cot, 0, 1.5, 0);
{ const sh = new THREE.Shape(); sh.moveTo(-2.8, 0); sh.lineTo(0, 1.9); sh.lineTo(2.8, 0); sh.lineTo(-2.8, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: false }); g.translate(0, 0, -2.3); add(COT, g, M.roof, 0, 3, 0, Math.PI / 2); }
const cotWin = add(COT, box(0.9, 0.8, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.7) }), 1.2, 1.8, 2.02, 0, false);
add(COT, box(0.25, 1.4, 0.25), M.wall, 1.6, 4.0, -0.8);
// beam: two additive cones from the lantern
const beamMat = new THREE.MeshBasicMaterial({ map: tex("beamGrad", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(0.85, "rgba(255,240,200,0.6)"); gr.addColorStop(1, "rgba(255,240,200,1)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); }), color: new THREE.Color(0.9, 0.85, 0.65), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const BEAM = new THREE.Group(); BEAM.position.set(0, 27.1, 0); EXTG.add(BEAM);
for (const s of [1, -1]) { const g = new THREE.ConeGeometry(14, 160, 24, 1, true); g.translate(0, -80, 0); g.rotateZ(s * Math.PI / 2); const m = new THREE.Mesh(g, beamMat); m.layers.set(NOINK); BEAM.add(m); }
// boats
type Boat = { g: THREE.Group; a0: number; r: number; crew: Card[]; lamps: THREE.Mesh[] };
const hullGeo = (() => {
  const g = new THREE.BoxGeometry(1.6, 0.8, 4.2, 2, 1, 6), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const bow = cl((z - 0.6) / 1.5); x *= 1 - 0.92 * bow * bow; const stern = cl((-z - 1.4) / 0.7); x *= 1 - 0.25 * stern;
    if (y < 0) x *= 0.55; y += 0.35 * bow * bow * (y > 0 ? 1 : 0.3);
    p.setXYZ(i, x, y, z);
  }
  const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
})();
const lampGeo = new THREE.SphereGeometry(0.13, 10, 8);
const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.2, 0.5) });

// ---------------- character cards ----------------
const SU = 0.00216;
const _q = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _wp = new THREE.Vector3();
/** yaw-only billboard in world space, whatever the parent's rotation */
const faceCam = (m: THREE.Object3D) => {
  m.parent!.updateMatrixWorld(); m.getWorldPosition(_wp);
  _q.setFromAxisAngle(V(0, 1, 0), Math.atan2(cam.position.x - _wp.x, cam.position.z - _wp.z));
  m.parent!.getWorldQuaternion(_qp); m.quaternion.copy(_qp.invert().multiply(_q));
};
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const blank = new THREE.CanvasTexture(document.createElement("canvas"));
type Extra = (g: CanvasRenderingContext2D) => void;
const TC = new Map<string, { tex: THREE.CanvasTexture; used: number }>();
let frameNo = 0;
const cardTex = (key: string, k: number, draw: (p: Pen) => void) => {
  const e = TC.get(key);
  if (e) { e.used = frameNo; return e.tex; }
  const cv = document.createElement("canvas"); cv.width = Math.round(600 * k); cv.height = Math.round(1000 * k);
  const g = cv.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); draw(new Pen(g));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  TC.set(key, { tex: t, used: frameNo });
  if (TC.size > 30) for (const [kk, v] of TC) if (v.used < frameNo) { v.tex.dispose(); TC.delete(kk); }
  return t;
};
class Card {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; o: Outfit; seed: number; blob: THREE.Mesh;
  constructor(parent: THREE.Object3D, o: Outfit, seed: number) {
    this.o = o; this.seed = seed;
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : H) / 1920; };
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobMat); this.blob.layers.set(NOINK); this.blob.renderOrder = 0.5; parent.add(this.blob);
  }
  /** place the card (feet at world x,y,z), turned to the camera; o = pose opts, k = texture scale */
  pose(x: number, y: number, z: number, opts: FrontOpts, k = 1.2, scale = 1, extra?: Extra, extraKey = "", blob = true) {
    const key = this.seed + "|" + k + "|" + JSON.stringify(opts) + "|" + extraKey;
    const t = cardTex(key, k, (p) => { bodyFront(p, this.o, { seed: this.seed, light: -2.3, ...opts }); if (extra) extra(p.g); });
    this.mat.map = t; this.dmat.map = t;
    this.mesh.visible = true; this.mesh.position.set(x, y, z); this.mesh.scale.setScalar(scale);
    faceCam(this.mesh);
    this.blob.visible = blob; this.blob.position.set(x, y + 0.012, z); this.blob.scale.set(0.95 * scale, 1, 0.5 * scale);
  }
  hide() { this.mesh.visible = false; this.blob.visible = false; }
  /** world position of a design-space point (dx, dy) on the card */
  at(dx: number, dy: number) {
    const v = new THREE.Vector3((dx - 300) * SU, (975 - dy) * SU, 0.02); return this.mesh.localToWorld(v);
  }
}
const blobMat = new THREE.MeshBasicMaterial({
  map: tex("blob", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(70,55,80,1)"; g.globalAlpha = 1; const r2 = g.createRadialGradient(64, 64, 6, 64, 64, 62); r2.addColorStop(0, "rgba(90,70,100,1)"); r2.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = r2; g.fillRect(0, 0, 128, 128); }),
  depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});
/** flat effect / drawing card (lantern glows, the boot, the watch close-up) */
class FxCard {
  mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, map: THREE.Texture, mode: "cut" | "soft" | "add", w: number, h: number, col = 1) {
    const mat = mode === "add" ? new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(col, col, col), fog: false })
      : mode === "soft" ? new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(col, col, col) })
      : cardShade(new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = mode === "add" ? 3 : 1;
    if (mode === "cut") { this.mesh.receiveShadow = true; this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : H) / 1920; }; }
    parent.add(this.mesh);
  }
  face() { faceCam(this.mesh); }
}
const glowTex = tex("glow", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,220,150,1)"); gr.addColorStop(0.25, "rgba(255,170,80,0.55)"); gr.addColorStop(1, "rgba(255,140,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// cast (bald by default; hair / caps only where the story needs them)
const WALT: Outfit = { jacket: "#d6a23a", pants: "#3b4152", boots: "#4a3426", hat: "hair", hair: "#5a3a26", skin: "#f5d3b8" };
const MAC: Outfit = { jacket: "#2c3d5e", pants: "#2a2a33", boots: "#3a2a22", hat: "cap", beanie: true, cap: "#8a3330", beard: "#d9d4cc", moustache: "#d9d4cc", skin: "#f1cfb4", watch: true, build: "stout" } as Outfit;
const JUNE: Outfit = { jacket: "#e0b52c", pants: "#2f3a4a", boots: "#2a2a30", hat: "hair", hair: "#2a1c18", skin: "#f0c9a8", hairdo: "bun" };
const FOLK: Outfit[] = [
  { jacket: "#d9b13a", pants: "#2f3a4a", boots: "#2a2a30", hat: "cap", cap: "#d9b13a", skin: "#f3cdb0" },
  { jacket: "#2f5f6a", pants: "#2f3a4a", boots: "#2a2a30", hat: "cap", cap: "#3a3a44", moustache: "#4a3426", skin: "#e9c09c" },
  { jacket: "#8c3b4a", pants: "#2f3a4a", boots: "#2a2a30", hat: "hair", hair: "#7a5a3a", skin: "#f6d6bd" },
  { jacket: "#c9a032", pants: "#2f3a4a", boots: "#2a2a30", hat: "cap", cap: "#c9a032", beard: "#5a4634", skin: "#eec4a2", build: "stout" },
  { jacket: "#3f6fb5", pants: "#2f3a4a", boots: "#2a2a30", hat: "cap", cap: "#2b3550", skin: "#f1cdb2" },
] as Outfit[];
/** a boat hook drawn into the card: pole from the hand up/out, iron hook at the end */
const hookX = (hx: number, hy: number, ang: number, len = 520) => (g: CanvasRenderingContext2D) => {
  const ex = hx + Math.cos(ang) * len, ey = hy + Math.sin(ang) * len, bx = hx - Math.cos(ang) * 120, by = hy - Math.sin(ang) * 120;
  g.lineCap = "round"; g.strokeStyle = "#241726"; g.lineWidth = 17; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
  g.strokeStyle = "#9a7448"; g.lineWidth = 10; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
  g.save(); g.translate(ex, ey); g.rotate(ang + Math.PI / 2);
  g.strokeStyle = "#241726"; g.lineWidth = 15; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.arc(-22, -40, 22, 0, Math.PI, true); g.stroke();
  g.strokeStyle = "#8f98a6"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.arc(-22, -40, 22, 0, Math.PI, true); g.stroke(); g.restore();
};
const lanternX = (hx: number, hy: number) => (g: CanvasRenderingContext2D) => {
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy + 22); g.stroke();
  g.fillStyle = "#241726"; g.fillRect(hx - 30, hy + 20, 60, 86); g.fillStyle = "#ffd77a"; g.fillRect(hx - 22, hy + 30, 44, 64);
  g.fillStyle = "#fff6d0"; g.beginPath(); g.ellipse(hx, hy + 66, 9, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2a2d36"; g.fillRect(hx - 34, hy + 14, 68, 10); g.fillRect(hx - 34, hy + 100, 68, 10);
};
const boats: Boat[] = [];
const hullMats = [M.hull, M.hullR, M.hullG];
for (let i = 0; i < 12; i++) {
  const g = new THREE.Group(); EXTG.add(g);
  add(g, hullGeo, hullMats[i % 3], 0, 0.25, 0);
  add(g, box(1.3, 0.08, 0.35), M.wood, 0, 0.55, 0.4); add(g, box(1.3, 0.08, 0.35), M.wood, 0, 0.55, -1.0);
  const lamps: THREE.Mesh[] = [];
  const lp = add(g, lampGeo, lampMat, 0.4, 1.95, 1.2, 0, false); lamps.push(lp);
  const gl = new FxCard(g, glowTex, "add", 1.4, 1.4, 1.0); gl.mesh.position.copy(lp.position);
  (gl as any).isGlow = true; lamps.push(gl.mesh);
  const crew: Card[] = []; for (let c = 0; c < 2; c++) crew.push(new Card(g, FOLK[(i * 2 + c) % FOLK.length], 10 + i * 2 + c));
  boats.push({ g, a0: (i / 12) * Math.PI * 2 + hash(i) * 0.3, r: 34 + hash(i + 3) * 14, crew, lamps });
}
// June's boat (close shots): its own group so it can sit where the camera needs it
const JB = new THREE.Group(); EXTG.add(JB);
add(JB, hullGeo, M.hullR, 0, 0.25, 0); add(JB, box(1.3, 0.08, 0.35), M.wood, 0, 0.55, -0.6);
const june = new Card(JB, JUNE, 77), mate = new Card(JB, FOLK[1], 78);
const jLamp = add(JB, lampGeo, lampMat, 0, 0, 0, 0, false); const jGlow = new FxCard(JB, glowTex, "add", 0.8, 0.8, 0.9);
// the floating boot (r2): a child's red rain boot drawn on a card, lying in the water
const bootTex = tex("boot", 256, 256, (g) => {
  g.translate(128, 140); g.rotate(-0.35); g.lineJoin = "round";
  const path = () => { g.beginPath(); g.moveTo(-40, -90); g.lineTo(30, -90); g.lineTo(32, 20); g.quadraticCurveTo(95, 22, 98, 55); g.lineTo(98, 72); g.lineTo(-46, 72); g.lineTo(-46, 20); g.closePath(); };
  path(); g.fillStyle = "#d9342e"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.fillStyle = "#f3efe6"; g.fillRect(-46, 52, 144, 20); g.strokeRect(-46, 52, 144, 20);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(-28, -78, 12, 80);
});
const BOOT = new THREE.Group(); EXTG.add(BOOT);
const boot = new FxCard(BOOT, bootTex, "cut", 0.55, 0.55);
const ringTex = tex("ring", 256, 256, (g) => { g.strokeStyle = "rgba(190,210,255,0.9)"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 70, 0, Math.PI * 2); g.stroke(); });
const ripple = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(0.8, 0.85, 1.1) }));
ripple.layers.set(NOINK); BOOT.add(ripple);
const hookPole = new FxCard(BOOT, tex("hookPole", 128, 1024, (g) => { hookX(64, 980, -Math.PI / 2, 900)(g); }), "cut", 0.35, 2.8);

// ---------------- interior: the tower's ground floor ----------------
const INTG = new THREE.Group(); INTG.position.set(1000, 0, 0); scene.add(INTG);
const RAD = 3.8;
{
  const wall = new THREE.Mesh(cyl(RAD, RAD, 5.2, 40, true), M.wall); wall.material = lam("wallIn", { map: rep(wallTex, 7, 2.4), side: THREE.BackSide }); wall.position.y = 2.6; wall.receiveShadow = true; INTG.add(wall);
  add(INTG, new THREE.CircleGeometry(RAD + 0.1, 40).rotateX(-Math.PI / 2), M.floor, 0, 0, 0, 0, false);
  const ceil = add(INTG, new THREE.CircleGeometry(RAD + 0.1, 40).rotateX(Math.PI / 2), M.woodD, 0, 5.2, 0, 0, false);
  for (let i = -3; i <= 3; i++) add(INTG, box(0.22, 0.28, RAD * 2), M.woodD, i * 1.1, 5.05, 0, 0, false);
  void ceil;
}
// the door, in the wall at -z (faces the room)
const DOORG = new THREE.Group(); DOORG.position.set(0, 0, -RAD + 0.16); INTG.add(DOORG);
add(DOORG, box(1.9, 2.9, 0.4), M.dark, 0, 1.45, -0.15, 0, false);                 // the recess
const DOOR = new THREE.Group(); DOOR.position.set(-0.6, 0, 0.05); DOORG.add(DOOR);  // hinge on the left
const doorLeaf = add(DOOR, box(1.2, 2.5, 0.12), M.door, 0.6, 1.25, 0);
for (const y of [0.45, 1.25, 2.05]) add(DOOR, box(1.22, 0.1, 0.04), M.iron, 0.6, y, 0.08);
for (const y of [0.45, 2.05]) add(DOOR, cyl(0.05, 0.05, 0.08, 8).rotateX(Math.PI / 2), M.iron, 0.05, y, 0.1);
const BOLT = new THREE.Group(); BOLT.position.set(1.05, 1.3, 0.12); DOOR.add(BOLT);
add(BOLT, box(0.34, 0.12, 0.06), M.iron, 0, 0, 0); const boltBar = add(BOLT, cyl(0.035, 0.035, 0.5, 8).rotateZ(Math.PI / 2), M.brass, 0.18, 0, 0.04);
add(DOORG, box(2.2, 0.25, 0.5), M.wall, 0, 2.95, 0); for (const x of [-1.0, 1.0]) add(DOORG, box(0.25, 2.95, 0.5), M.wall, x, 1.47, 0);
// the carved board over the door
const RULE = tex("ruleBoard", 1024, 200, (g) => {
  g.fillStyle = "#5e4230"; g.fillRect(0, 0, 1024, 200); g.strokeStyle = "#2a1a12"; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 190);
  g.fillStyle = "#e9d7a8"; g.font = "bold 62px Georgia, serif"; g.textAlign = "center"; g.fillText("WHATEVER THE SEA GIVES BACK,", 512, 92); g.fillText("GIVE BACK.", 512, 165);
});
add(DOORG, box(2.4, 0.46, 0.06), lam("ruleM", { map: RULE }), 0, 3.4, 0.25);
// water under the door (n3): a dark glossy puddle that spreads
const PUDDLE = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
  map: tex("puddle", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, "rgba(20,32,60,0.95)"); gr.addColorStop(0.8, "rgba(30,48,90,0.85)"); gr.addColorStop(1, "rgba(30,48,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,210,150,0.5)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128 + i * 8 - 20, 120 - i * 4, 30 + i * 12, 3.6, 4.4); g.stroke(); } }),
  transparent: true, depthWrite: false, fog: false }));
PUDDLE.layers.set(NOINK); PUDDLE.position.set(0, 0.015, -RAD + 0.35); INTG.add(PUDDLE);
// spiral stairs along the wall (left side), rising from the front-left to the back
const STEPS: THREE.Vector3[] = [];
for (let i = 0; i < 8; i++) {
  const a = 1.25 * Math.PI - i * 0.2, x = Math.cos(a) * (RAD - 0.75), z = Math.sin(a) * (RAD - 0.75), y = 0.22 * (i + 1);
  const s = add(INTG, box(1.35, 0.14, 0.62), M.wood, x, y, z); s.rotation.y = -a; STEPS.push(V(x, y, z));
  add(INTG, box(1.35, y, 0.6), M.wall, x, y / 2, z).rotation.y = -a;
}
for (let i = 0; i < 8; i += 2) { const p = STEPS[i]; const a = 1.25 * Math.PI - i * 0.2; add(INTG, cyl(0.035, 0.035, 0.95, 6), M.iron, Math.cos(a) * (RAD - 1.42), p.y + 0.5, Math.sin(a) * (RAD - 1.42)); }
// table + logbook + oil lamp (the key light), chair, barrel, crates, life ring, coats, rope coil, map
const TBL = V(1.75, 0, 0.55);
add(INTG, box(1.5, 0.08, 0.9), M.wood, TBL.x, 0.86, TBL.z); for (const [dx, dz] of [[-0.65, -0.38], [0.65, -0.38], [-0.65, 0.38], [0.65, 0.38]]) add(INTG, box(0.08, 0.84, 0.08), M.woodD, TBL.x + dx, 0.42, TBL.z + dz);
const BOOK = new THREE.Group(); BOOK.position.set(TBL.x - 0.2, 0.9, TBL.z + 0.05); BOOK.rotation.y = 0.2; INTG.add(BOOK);
add(BOOK, box(0.62, 0.05, 0.44), M.book, 0, 0, 0); add(BOOK, box(0.58, 0.02, 0.4), M.page, 0, 0.035, 0);
add(INTG, box(0.07, 0.06, 0.3), M.dark, TBL.x - 0.5, 0.93, TBL.z + 0.2);
const LAMP = V(TBL.x + 0.45, 0.9, TBL.z - 0.15);
add(INTG, cyl(0.12, 0.15, 0.1, 12), M.brass, LAMP.x, LAMP.y + 0.05, LAMP.z);
const lampGlass = add(INTG, cyl(0.09, 0.11, 0.3, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.5, 1.1) }), LAMP.x, LAMP.y + 0.25, LAMP.z, 0, false);
const lampGlow = new FxCard(INTG, glowTex, "add", 0.9, 0.9, 1.1); lampGlow.mesh.position.set(LAMP.x, LAMP.y + 0.27, LAMP.z);
add(INTG, box(0.5, 0.06, 0.5), M.wood, TBL.x + 0.1, 0.5, TBL.z + 0.9); add(INTG, box(0.5, 0.6, 0.06), M.wood, TBL.x + 0.1, 0.82, TBL.z + 1.15);
for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(INTG, box(0.05, 0.5, 0.05), M.woodD, TBL.x + 0.1 + dx, 0.25, TBL.z + 0.9 + dz);
add(INTG, cyl(0.38, 0.42, 0.95, 14), M.woodD, 2.8, 0.47, -1.6); add(INTG, cyl(0.39, 0.39, 0.06, 14), M.iron, 2.8, 0.3, -1.6); add(INTG, cyl(0.39, 0.39, 0.06, 14), M.iron, 2.8, 0.75, -1.6);
add(INTG, box(0.8, 0.6, 0.6), M.wood, 2.45, 0.3, -2.4, 0.6); add(INTG, box(0.6, 0.45, 0.5), M.woodD, 2.5, 0.83, -2.35, 0.3);
{ const ring = add(INTG, new THREE.TorusGeometry(0.42, 0.12, 8, 20), lam("lifering", { color: "#e9e2d4" }), 1.55, 2.2, -RAD + 0.5); ring.rotation.y = 0.35;
  for (let i = 0; i < 4; i++) { const s = add(INTG, new THREE.TorusGeometry(0.42, 0.125, 8, 5, Math.PI / 4), M.red, 1.55, 2.2, -RAD + 0.5); s.rotation.set(0, 0.35, i * Math.PI / 2); } }
add(INTG, box(2.0, 1.2, 0.04), lam("chart", { map: tex("seaChart", 512, 320, (g, r) => { g.fillStyle = "#d9c9a0"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#7a6a4a"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(250 + r() * 40, 170, 40 + i * 24, 20 + i * 14, 0.2, 0, Math.PI * 2); g.stroke(); } g.fillStyle = "#3a2a20"; g.beginPath(); g.arc(250, 170, 14, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#5a2a2a"; g.lineWidth = 6; g.strokeRect(4, 4, 504, 312); }) }), 3.25, 2.3, 1.0, -1.3);
for (const [x, z, c] of [[-0.9, -RAD + 0.25, "#e0b52c"], [-1.35, -RAD + 0.3, "#3f5f78"]] as [number, number, string][]) {
  const coat = add(INTG, new THREE.CapsuleGeometry(0.22, 0.75, 4, 8), lam("coat" + c, { color: c }), x, 1.55, z); coat.scale.z = 0.5;
  add(INTG, cyl(0.03, 0.03, 0.2, 6).rotateX(Math.PI / 2), M.iron, x, 2.05, z - 0.05);
}
add(INTG, new THREE.TorusGeometry(0.35, 0.09, 6, 18).rotateX(Math.PI / 2), M.rope, 0.9, 0.09, -2.6); add(INTG, new THREE.TorusGeometry(0.26, 0.08, 6, 16).rotateX(Math.PI / 2), M.rope, 0.9, 0.24, -2.6);
// Mac's net across his knees (a hanging fishing net drawn on a card)
const netTex = tex("net", 512, 256, (g) => { g.strokeStyle = "#b49a6a"; g.lineWidth = 5; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 34, 0); g.lineTo(i * 34 + 120, 256); g.stroke(); g.beginPath(); g.moveTo(i * 34 + 120, 0); g.lineTo(i * 34, 256); g.stroke(); } g.globalCompositeOperation = "destination-in"; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0.9)"); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(256, 0, 512, 30); g.lineTo(470, 256); g.lineTo(40, 256); g.fill(); });
const NET = new FxCard(INTG, netTex, "cut", 1.3, 0.5);
// window with rain + lightning
const WIN = add(INTG, box(0.75, 1.0, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.2, 0.42) }), Math.cos(0.4) * (RAD - 0.02), 2.6, Math.sin(0.4) * (RAD - 0.02), 0, false);
WIN.lookAt(INTG.position.x, 2.6, 0);
const intCards = { walt: new Card(INTG, WALT, 1), mac: new Card(INTG, MAC, 2) };
// the watch close-up (k2): a big drawn card of Mac's wrist, the dive watch stopped at 3:12
const watchTex = tex("watchCU", 1024, 1024, (g) => {
  g.fillStyle = "#2c3d5e"; g.beginPath(); g.moveTo(0, 360); g.lineTo(520, 330); g.lineTo(560, 700); g.lineTo(0, 760); g.fill(); g.lineWidth = 14; g.strokeStyle = "#241726"; g.stroke();
  g.fillStyle = "#f1cfb4"; g.beginPath(); g.moveTo(520, 360); g.quadraticCurveTo(1100, 380, 1060, 560); g.quadraticCurveTo(1080, 720, 540, 690); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#2a2d33"; g.fillRect(640, 300, 190, 460); g.strokeRect(640, 300, 190, 460);
  for (let i = 0; i < 9; i++) { g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 3; g.beginPath(); g.moveTo(650, 320 + i * 50); g.lineTo(820, 320 + i * 50); g.stroke(); }
  g.fillStyle = "#3a3d45"; g.beginPath(); g.arc(735, 530, 175, 0, Math.PI * 2); g.fill(); g.lineWidth = 16; g.strokeStyle = "#241726"; g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.strokeStyle = i % 5 ? "#8a8f99" : "#e9ecf0"; g.lineWidth = i % 5 ? 4 : 10; g.beginPath(); g.moveTo(735 + Math.sin(a) * 160, 530 - Math.cos(a) * 160); g.lineTo(735 + Math.sin(a) * 140, 530 - Math.cos(a) * 140); g.stroke(); }
  g.fillStyle = "#0f1218"; g.beginPath(); g.arc(735, 530, 132, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = "#d8e8d0"; g.beginPath(); g.arc(735 + Math.sin(a) * 108, 530 - Math.cos(a) * 108, i % 3 ? 9 : 14, 0, Math.PI * 2); g.fill(); }
  const hand = (a: number, len: number, w: number, c: string) => { g.strokeStyle = "#241726"; g.lineWidth = w + 6; g.lineCap = "round"; g.beginPath(); g.moveTo(735, 530); g.lineTo(735 + Math.sin(a) * len, 530 - Math.cos(a) * len); g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  hand((3 + 12 / 60) / 12 * Math.PI * 2, 70, 18, "#e9ecf0"); hand(12 / 60 * Math.PI * 2, 100, 12, "#e9ecf0"); hand(41 / 60 * Math.PI * 2, 112, 4, "#d9342e");
  g.fillStyle = "#241726"; g.beginPath(); g.arc(735, 530, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(690, 470, 70, 34, -0.6, 0, Math.PI * 2); g.fill();      // glass glint
  g.fillStyle = "rgba(170,200,255,0.45)"; for (const [x, y, r] of [[790, 600, 9], [700, 610, 6], [760, 430, 5]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // condensation
  g.fillStyle = "#b8bec8"; g.fillRect(900, 510, 26, 40);
});
const WATCH = new FxCard(INTG, watchTex, "cut", 1, 1);

// ---------------- shots ----------------
let TIMING: any = null;
const seg = (n: string) => TIMING.segs.find((s: any) => s.shot === n);
const T = (n: string) => seg(n).start;
const wt = (n: string, w: string, k = 0) => seg(n).words.filter((x: any) => x[0].toLowerCase().includes(w))[k][1];
type Cam = { p: number[]; l: number[]; fov: number };
type Shot = { id: string; a: number; b: number; set: "ext" | "int"; c0: Cam; c1: Cam; ease?: (x: number) => number; cInf: number; focus?: () => THREE.Vector3; sunAz?: number; sunEl?: number; pool?: number[] };
let SHOTS: Shot[] = [];
const I = (x: number, y: number, z: number) => [1000 + x, y, z];
const buildShots = () => {
  const two = T("h2"), town = wt("h2", "town"), lant = wt("r1", "lanterns"), and = wt("k2", "dive"), macW = wt("n2", "mac"), end = TIMING.total, kn1 = TIMING.ev.kn1;
  SHOTS = [
    { id: "door", a: 0, b: two, set: "int", c0: { p: I(0.3, 1.6, 0.9), l: I(0.0, 1.75, -3.6), fov: 46 }, c1: { p: I(0.15, 1.55, -0.2), l: I(0.05, 1.7, -3.6), fov: 44 }, cInf: 8, sunAz: 150, sunEl: 45 },
    { id: "sea", a: two, b: town, set: "ext", c0: { p: [-30, 70, 190], l: [0, 14, 0], fov: 38 }, c1: { p: [-22, 58, 150], l: [0, 14, 0], fov: 38 }, cInf: 0, sunAz: 150, sunEl: 35 },
    { id: "ring", a: town, b: T("r1"), set: "ext", c0: { p: [62, 26, 62], l: [0, 10, 0], fov: 42 }, c1: { p: [52, 20, 52], l: [4, 8, 4], fov: 40 }, cInf: 0, sunAz: 160, sunEl: 35 },
    { id: "boat", a: T("r1"), b: lant, set: "ext", c0: { p: [36.2, 2.4, 41.0], l: [30, 1.2, 34.6], fov: 38 }, c1: { p: [35.4, 2.2, 40.1], l: [30, 1.3, 34.6], fov: 36 }, cInf: 6, sunAz: 150, sunEl: 30 },
    { id: "june", a: lant, b: T("r2"), set: "ext", c0: { p: [32.9, 1.75, 37.6], l: [30.4, 1.45, 35.0], fov: 36 }, c1: { p: [32.5, 1.7, 37.2], l: [30.4, 1.5, 35.0], fov: 34 }, cInf: 12, sunAz: 120, sunEl: 30 },
    { id: "boot", a: T("r2"), b: T("k1"), set: "ext", c0: { p: [32.9, 1.05, 34.9], l: [31.2, 0.2, 33.5], fov: 40 }, c1: { p: [32.6, 0.95, 34.6], l: [31.2, 0.15, 33.5], fov: 38 }, cInf: 10, sunAz: 120, sunEl: 40 },
    { id: "walt", a: T("k1"), b: T("k2"), set: "int", c0: { p: I(-0.5, 1.55, 3.25), l: I(1.4, 1.3, 1.3), fov: 40 }, c1: { p: I(-0.15, 1.5, 3.0), l: I(1.4, 1.35, 1.3), fov: 36 }, cInf: 11, sunAz: -70, sunEl: 45 },
    { id: "mac", a: T("k2"), b: and, set: "int", c0: { p: I(0.7, 1.45, 0.7), l: I(-2.7, 1.2, -0.5), fov: 40 }, c1: { p: I(0.2, 1.4, 0.5), l: I(-2.7, 1.25, -0.5), fov: 34 }, cInf: 11, sunAz: 80, sunEl: 40 },
    { id: "watch", a: and, b: kn1, set: "int", c0: { p: I(0, 1.2, 1.15), l: I(0, 1.2, 0), fov: 40 }, c1: { p: I(0, 1.2, 0.95), l: I(0, 1.2, 0), fov: 40 }, cInf: 14, sunAz: 60, sunEl: 30 },
    { id: "bolt", a: kn1, b: T("m1"), set: "int", c0: { p: I(1.9, 1.6, 0.6), l: I(0.3, 1.3, -3.3), fov: 40 }, c1: { p: I(1.5, 1.55, 0.0), l: I(0.3, 1.3, -3.3), fov: 38 }, cInf: 10, sunAz: -150, sunEl: 45 },
    { id: "mac2", a: T("m1"), b: T("n2"), set: "int", c0: { p: I(1.15, 1.5, -2.35), l: I(-2.7, 1.2, -0.5), fov: 36 }, c1: { p: I(0.95, 1.48, -2.25), l: I(-2.7, 1.25, -0.5), fov: 33 }, cInf: 12, sunAz: 110, sunEl: 40 },
    { id: "waltCU", a: T("n2"), b: macW, set: "int", c0: { p: I(-0.55, 1.45, -1.55), l: I(0.55, 1.5, -2.85), fov: 34 }, c1: { p: I(-0.4, 1.45, -1.75), l: I(0.55, 1.5, -2.85), fov: 32 }, cInf: 14, sunAz: -120, sunEl: 35 },
    { id: "macCU", a: macW, b: T("n3"), set: "int", c0: { p: I(-1.4, 1.35, -0.28), l: I(-2.7, 1.32, -0.5), fov: 38 }, c1: { p: I(-1.55, 1.35, -0.3), l: I(-2.7, 1.32, -0.5), fov: 36 }, cInf: 15, sunAz: 120, sunEl: 35 },
    { id: "doorW", a: T("n3"), b: end + 1, set: "int", c0: { p: I(0.9, 1.6, 2.4), l: I(0, 1.5, -3.6), fov: 46 }, c1: { p: I(0.6, 1.55, 0.9), l: I(0, 1.6, -3.6), fov: 44 }, cInf: 8, sunAz: 160, sunEl: 40 },
  ];
};
const shotAt = (t: number) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- per-frame posing ----------------
const blinkAt = (t: number, seed: number) => { const p = 2.6 + hash(seed) * 1.6, ph = (t + hash(seed + 1) * 3) % p; return ph < 0.12; };
const talkAt = (t: number, shot: string) => {
  const s = seg(shot); if (!s) return 0;
  for (const w of s.words) if (t >= w[1] && t < w[2]) { const k = (t - w[1]) / Math.max(0.08, w[2] - w[1]); return 0.35 + 0.65 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round(w[0].length / 3)))); }
  return 0;
};
const knocks = (t: number, list: number[]) => { let k = 0; for (const x of list) { const e = t - x; if (e >= 0 && e < 0.35) k = Math.max(k, Math.exp(-e * 14) * Math.cos(e * 40)); } return k; };
const flashAt = (t: number) => { let f = 0; for (const x of [TIMING.ev.thunder1 - 0.2, TIMING.ev.kn2 + 1.4]) { const e = t - x; if (e > 0 && e < 0.5) f = Math.max(f, (e < 0.06 ? 1 : Math.exp(-(e - 0.06) * 8)) * (e > 0.12 && e < 0.17 ? 0.3 : 1)); } return f; };

const sunVec = new THREE.Vector3();
function frame(t: number) {
  frameNo++;
  const s = shotAt(t), u = (t - s.a) / (s.b - s.a), k = (s.ease ?? sm)(u), inside = s.set === "int";
  const c = { p: L3(s.c0.p, s.c1.p, k), l: L3(s.c0.l, s.c1.l, k), fov: lerp(s.c0.fov, s.c1.fov, k) };
  cam.position.set(c.p[0], c.p[1], c.p[2]); cam.up.set(0, 1, 0); cam.lookAt(c.l[0], c.l[1], c.l[2]);
  cam.fov = c.fov; cam.near = inside ? 0.05 : 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  EXTG.visible = !inside; INTG.visible = inside; sky.visible = !inside; clouds.forEach((m) => (m.visible = !inside));
  // ---- light rig ----
  const Lp = inside ? INT : EXT, look = V(c.l[0], c.l[1], c.l[2]);
  const fx = look.x - cam.position.x, fz = look.z - cam.position.z, n = Math.hypot(fx, fz) || 1;
  const az = THREE.MathUtils.degToRad(s.sunAz ?? Lp.az), el = THREE.MathUtils.degToRad(s.sunEl ?? Lp.el);
  const hx = (fx / n) * Math.cos(az) - (fz / n) * Math.sin(az), hz = (fz / n) * Math.cos(az) + (fx / n) * Math.sin(az);
  sunVec.set(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
  const fl = inside ? 0 : flashAt(t);
  const Rr = inside ? 6 : cl(cam.position.distanceTo(look) * 1.15 + 7, 10, 95);
  sun.position.copy(look).addScaledVector(sunVec, inside ? 30 : 220); sun.target.position.copy(look); sun.target.updateMatrixWorld();
  const sc = sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = inside ? 60 : 480; sc.updateProjectionMatrix();
  sun.shadow.bias = Lp.bias; sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
  // the lamp flickers (deterministic), and gutters when the door is hammered at the end
  const gut = inside ? 1 - 0.35 * cl((t - TIMING.ev.kn2) / 0.4) * (1 - cl((t - TIMING.ev.kn2 - 2.2) / 1.2)) * (0.6 + 0.4 * Math.sin(t * 31)) : 1;
  const flick = inside ? (0.94 + 0.04 * Math.sin(t * 13.1) + 0.03 * Math.sin(t * 29.7)) * gut : 1 + fl * 1.6;
  TONE.uLitCol.value.set(Lp.lit[0] * flick, Lp.lit[1] * flick, Lp.lit[2] * flick);
  TONE.uShadeCol.value.set(...(Lp.shade as [number, number, number])); TONE.uShadeLift.value.set(...(Lp.lift as [number, number, number]));
  TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1;
  const pool = s.pool; if (pool) { const pv = V(pool[0], pool[1], pool[2]).applyMatrix4(cam.matrixWorldInverse); TONE.uPool.value.set(pv.x, pv.y, pv.z, pool[3]); } else TONE.uPool.value.set(0, 0, 0, 0);
  CHAR.uCharTint.value.set(...(Lp.charTint as [number, number, number])); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad; CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...(Lp.sideTint as [number, number, number]));
  if (!inside) CHAR.uCharTint.value.set(0.9 + fl, 0.8 + fl, 0.78 + fl);  // lantern-warmed faces on the water
  else CHAR.uCharTint.value.multiplyScalar(flick);
  sun.color.set(Lp.sunCol); sun.intensity = Lp.sunI;
  skyMat.uniforms.flash.value = fl;
  scene.fog = inside ? null : new THREE.Fog(untone("#141c3c"), 30, 420);
  sky.position.copy(cam.position);
  for (const m of clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
  updRain(t, inside);
  // ---- exterior animation ----
  if (!inside) {
    (M.sea as any).map.offset.set(t * 0.004, t * 0.011);
    BEAM.rotation.y = t * 0.9;
    boats.forEach((b, i) => {
      const a = b.a0 + t * 0.018, x = Math.sin(a) * b.r, z = Math.cos(a) * b.r;
      b.g.position.set(x, 0.05 * Math.sin(t * 1.3 + i) - 0.12, z); b.g.rotation.set(0.04 * Math.sin(t * 1.1 + i), a + Math.PI / 2, 0.05 * Math.sin(t * 1.4 + i * 2));
      b.crew.forEach((cr, j) => {
        const up = (i + j) % 2 === 0; const sway = Math.sin(t * 1.7 + i + j) * 3;
        cr.pose(0.25 - j * 0.5, 0.18, 0.7 - j * 1.4, { mode: "stand", expr: up ? "stern" : "worried", blink: blinkAt(t, i * 7 + j), headTilt: sway * 0.5, handR: up ? [470, 300] : [430, 560], arm: undefined } as FrontOpts, 0.6, 0.95,
          up ? hookX(470, 300, -1.2 + sway * 0.01, 420) : lanternX(430, 560), up ? "h" : "l");
      });
      b.lamps[0].position.set(0.4, 1.95, 1.2);
      b.lamps[1].position.copy(b.lamps[0].position); b.lamps[1].lookAt(cam.position); { const d = cam.position.distanceTo(b.lamps[0].getWorldPosition(new THREE.Vector3())); b.lamps[1].scale.setScalar(Math.max(1, d * 0.03)); }
    });
    // June's boat sits in the ring, close to where the boat / june / boot cameras look
    JB.position.set(30, -0.1 + 0.05 * Math.sin(t * 1.3), 34.6); JB.rotation.set(0.03 * Math.sin(t * 1.2), 0.75, 0.04 * Math.sin(t * 1.5));
    const jt = talkAt(t, "r1") * 0;
    const raise = s.id === "boot" ? eo((t - (wt("r2", "give", 1) - 0.4)) / 0.5) : 0;
    june.pose(0.1, 0.2, 0.5, { mode: "stand", expr: s.id === "boot" ? "determined" : "stern", blink: blinkAt(t, 3), look: s.id === "june" ? -0.6 : 0.3, talk: jt, handR: [470, 290], handL: [150, 560] } as FrontOpts, 1.3, 1,
      (g) => { hookX(470, 290, -1.25, 440)(g); lanternX(150, 560)(g); }, "j");
    mate.pose(-0.3, 0.2, -1.1, { mode: "stand", expr: "worried", blink: blinkAt(t, 9), handL: [150, 560] } as FrontOpts, 0.9, 1, lanternX(150, 560), "m");
    const jl = june.at(150, 640); jLamp.position.copy(JB.worldToLocal(jl.clone())); jGlow.mesh.position.copy(jLamp.position); jGlow.mesh.lookAt(cam.position); jLamp.visible = false;
    // the boot and the hook (r2)
    BOOT.visible = s.id === "boot";
    if (BOOT.visible) {
      const gb = wt("r2", "give", 1), push = cl((t - gb) / 0.5), sink = eo((t - gb - 0.25) / 0.9);
      BOOT.position.set(31.2, 0, 33.5);
      boot.mesh.position.set(0, 0.12 + 0.04 * Math.sin(t * 2.2) - 0.6 * sink, 0); boot.face(); boot.mesh.rotation.z = 0.15 * Math.sin(t * 1.7) + 0.4 * sink;
      hookPole.mesh.visible = t > gb - 0.6; hookPole.mesh.position.set(0.08, lerp(2.6, 1.35, eo((t - gb + 0.6) / 0.6)) - 0.55 * sink, 0); hookPole.face(); hookPole.mesh.rotation.z = -0.25;
      ripple.visible = t > gb; const rk = cl((t - gb) / 1.6); ripple.scale.setScalar(0.3 + rk * 1.6); (ripple.material as THREE.MeshBasicMaterial).opacity = 1 - rk; ripple.position.y = 0.02;
    }
  }
  // ---- interior animation ----
  if (inside) {
    const W_ = intCards.walt, Mc = intCards.mac, ev = TIMING.ev;
    const kn = knocks(t, [...ev.kn0, ev.kn1, ev.kn1 + 0.33, ev.kn1 + 0.66, ev.kn2, ev.kn2 + 0.42, ev.kn2 + 0.84]);
    const big = t > ev.kn2 - 0.1 ? 2.2 : 1;
    DOOR.position.z = 0.05 + kn * 0.03 * big; DOOR.rotation.y = -kn * 0.012 * big; boltBar.position.x = 0.18 + kn * 0.01 * big;
    // puddle seeps in after the last knocks
    const pk = cl((t - ev.water + 0.3) / 3.0); PUDDLE.visible = pk > 0; PUDDLE.scale.set(0.2 + 1.3 * eo(pk), 1, 0.15 + 0.9 * eo(pk)); PUDDLE.position.z = -RAD + 0.35 + 0.5 * eo(pk);
    lampGlow.mesh.lookAt(cam.position); (lampGlass.material as THREE.MeshBasicMaterial).color.setRGB(3.6 * flick, 2.5 * flick, 1.1 * flick);
    (WIN.material as THREE.MeshBasicMaterial).color.setRGB(0.15 + 0.5 * flashAt(t + 0.0), 0.2 + 0.5 * flashAt(t), 0.42 + 0.6 * flashAt(t));
    // Mac on the stairs, step 3 (left wall), mending the net
    const a3 = 1.25 * Math.PI - 3 * 0.2, macPos = V(Math.cos(a3) * 2.72, 0.52, Math.sin(a3) * 2.72);
    const macTalk = talkAt(t, "m1");
    let mExpr: any = "sad", mLook = 0.5, mTilt = -4;
    if (s.id === "mac" || s.id === "watch") { mExpr = "sad"; }
    if (t >= T("m1")) { mExpr = "sad"; mLook = 0.7; }
    if (t >= wt("n2", "mac")) { mExpr = "weep"; mLook = 0.4; mTilt = -6; }
    const mendA = Math.sin(t * 2.4) * 12;
    Mc.pose(macPos.x, macPos.y, macPos.z, { mode: "sit", expr: mExpr, look: mLook, headTilt: mTilt, blink: blinkAt(t, 21) && mExpr !== "weep", talk: macTalk, handR: [420 + mendA, 640], handL: [190 - mendA * 0.6, 650] } as FrontOpts, s.id === "macCU" ? 2.2 : 1.4, 1);
    const np = Mc.at(300, 860); NET.mesh.position.copy(INTG.worldToLocal(np.clone())); NET.face(); NET.mesh.position.addScaledVector(V(Math.sin(NET.mesh.rotation.y), 0, Math.cos(NET.mesh.rotation.y)), 0.06);
    // Walt: table (laughs at the logbook), then walks to the door and reaches for the bolt, then turns to Mac
    const atTable = V(TBL.x - 0.3, 0, TBL.z + 0.8), atDoor = V(0.55, 0, -RAD + 0.95);
    let wp = atTable, wOpts: any = { mode: "stand", expr: "smile", blink: blinkAt(t, 5) };
    if (t < T("k2")) {
      const lk = t - T("k1"); wOpts = { mode: "stand", expr: lk > 0.5 && lk < 2.4 ? "laugh" : "smile", arm: lk > 1.2 ? "shrug" : undefined, armK: eo((lk - 1.2) / 0.3), lean: lk > 0.5 && lk < 2.4 ? -6 : 0, blink: blinkAt(t, 5), look: -0.3 };
      if (t < T("k1")) wOpts = { mode: "stand", expr: "neutral", blink: blinkAt(t, 5) };
    } else if (t < T("n1")) { wOpts = { mode: "stand", expr: "smirk", look: -0.8, blink: blinkAt(t, 5) }; }
    else {
      const wk = eo((t - T("n1") - 0.25) / 1.6); wp = atTable.clone().lerp(atDoor, wk);
      const walking = wk > 0 && wk < 1;
      wOpts = { mode: walking ? "stroll" : "stand", phase: (t * 2.2) % 1, expr: t < T("m1") ? "slygrin" : t < T("n2") ? "aha" : t < wt("n2", "mac") ? "worried" : "alarmed", blink: blinkAt(t, 5), handR: !walking && t < T("m1") + 0.4 ? [560, 470] : undefined, look: t >= T("m1") ? -0.8 : 0 };
      if (t >= T("n3")) { const back = eo((t - ev.kn2) / 0.5); wp = atDoor.clone().lerp(V(0.9, 0, -RAD + 2.3), back); wOpts.expr = t > ev.kn2 ? "terror" : "fear"; wOpts.lean = -10 * back; wOpts.look = 0; }
    }
    W_.pose(wp.x, 0, wp.z, wOpts, s.id === "waltCU" ? 2.2 : 1.4, 1);
    WATCH.mesh.visible = s.id === "watch";
    if (WATCH.mesh.visible) { const f = new THREE.Vector3(); cam.getWorldDirection(f); const p = cam.position.clone().addScaledVector(f, 0.75); WATCH.mesh.position.copy(INTG.worldToLocal(p)); WATCH.mesh.quaternion.copy(cam.quaternion); WATCH.mesh.rotateZ(0.1 * Math.sin(t * 0.7) + 0.08); const sc_ = 0.5 + 0.04 * u; WATCH.mesh.scale.setScalar(sc_); WATCH.mesh.translateX(-0.218 * sc_); WATCH.mesh.translateY(-0.018 * sc_ + 0.04); }
  }
  noInkFallback(scene);
  // ---- lens: focus on what the shot looks at ----
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
  lens.focus = Math.max(0.3, look.clone().sub(cam.position).dot(fwd)); lens.cInf = s.cInf;
  composer.render();
  return s.id;
}
(window as any).setTiming = (t: any) => { TIMING = t; buildShots(); };
(window as any).frame = (t: number) => frame(t);
(window as any).shots = () => SHOTS.map((s) => [s.id, s.a.toFixed(2), s.b.toFixed(2)]);
(window as any).READY = 1;
void rng; void lantern; void extDoor; void cotWin; void doorLeaf; void ss; void L3;
