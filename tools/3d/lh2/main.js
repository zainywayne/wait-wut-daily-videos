// THE LIGHTHOUSE, Part 2 (Figment Animations). Bunker / Deep low-poly look, upgraded:
// flat-shaded MeshStandard world, real warm/cool light, soft shadows, bloom + vignette + ACES,
// instanced stone tower, richer low-poly characters (sclera eyes, lids, beards, coats), overlap + breathing.
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode, BlendFunction, SMAAEffect } from "postprocessing";

const W = 1080, H = 1920;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const eo = (x) => 1 - Math.pow(1 - cl(x), 3);
const eio = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, u) => a + (b - a) * u;
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------------- renderer / post ----------------
const canvas = document.getElementById("c");
const R = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 600);
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
composer.addPass(new RenderPass(scene, cam));
const bloom = new BloomEffect({ intensity: 0.9, luminanceThreshold: 0.85, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.7 });
const vig = new VignetteEffect({ offset: 0.32, darkness: 0.55 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
composer.addPass(new EffectPass(cam, bloom, vig, tone));
composer.setSize(W, H, false);

// ---------------- helpers ----------------
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, flatShading: true }, o));
const B = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
function mesh(g, m, x = 0, y = 0, z = 0, p = scene, cast = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; }
function grp(x = 0, y = 0, z = 0, p = scene) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
function ctex(w, h, draw, S = 2) { const c = document.createElement("canvas"); c.width = w * S; c.height = h * S; const g = c.getContext("2d"); g.setTransform(S, 0, 0, S, 0, 0); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g, draw, S, w, h }; return t; }
function redraw(t, ...a) { const { c, g, draw, S, w, h } = t.userData; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(S, 0, 0, S, 0, 0); draw(g, w, h, ...a); t.needsUpdate = true; }
const glowT = ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,236,190,1)"); gr.addColorStop(0.3, "rgba(255,190,110,0.5)"); gr.addColorStop(1, "rgba(255,160,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, 1);
const glow = (p, x, y, z, s, op = 0.8, col = 0xffffff) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, color: col })); sp.position.set(x, y, z); sp.scale.setScalar(s); p.add(sp); return sp; };
function beamMat(col) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0.5 } },
  vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
  fragmentShader: "uniform vec3 col; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float along=pow(vUv.y,1.6); float edge=pow(abs(dot(vN,vV)),1.4); gl_FragColor=vec4(col, k*along*(0.3+0.7*edge)); }" }); }

// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0x6a7fb8, 0x1c1620, 0.6); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9fb6ff, 1.2); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.03; scene.add(moon, moon.target);
const rim = new THREE.DirectionalLight(0x7fa8ff, 0.0); scene.add(rim, rim.target);

// ---------------- low-poly characters (upgraded) ----------------
function makeGuy(o = {}) {
  const SK = M(o.skin || 0xf0b98e, { roughness: 0.7 }), SH = M(o.shirt || 0x2f78d6, { roughness: o.oil ? 0.35 : 0.85 }), PA = M(o.pants || 0x283552), HA = M(o.hair || 0x3a2416), BOOT = M(o.boots || 0x2a2220);
  const root = grp(); const j = {}; root.userData.j = j; root.userData.o = o;
  j.hips = grp(0, 0.95, 0, root); mesh(new THREE.BoxGeometry(0.44, 0.18, 0.27), PA, 0, 0, 0, j.hips);
  j.chest = grp(0, 0.06, 0, j.hips);
  const torso = mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.62, 7), SH, 0, 0.31, 0, j.chest); torso.scale.z = 0.62;
  mesh(new THREE.BoxGeometry(0.17, 0.1, 0.16), SK, 0, 0.66, 0, j.chest);
  if (o.coat) { const c = mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.5, 7), SH, 0, -0.2, 0, j.chest); c.scale.z = 0.7; for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(0.045, 0.045, 0.03), M(o.button || 0x2a2a2a), 0.05, 0.12 + k * 0.15, 0.16, j.chest); mesh(new THREE.BoxGeometry(0.42, 0.1, 0.22), M(o.collar || o.shirt), 0, 0.6, 0, j.chest); }
  if (o.sweater) for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.47, 0.025, 0.3), M(0xffffff * 0 + o.sweater), 0, 0.12 + k * 0.13, 0, j.chest);
  j.head = grp(0, 0.7, 0, j.chest);
  const hd = mesh(new THREE.IcosahedronGeometry(0.22, 2), SK, 0, 0.2, 0, j.head); hd.scale.set(0.96, 1.1, 0.94);
  mesh(new THREE.ConeGeometry(0.045, 0.09, 5), SK, 0, 0.16, 0.215, j.head).rotation.x = Math.PI / 2;            // nose
  for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(0.05, 6, 5), SK, sd * 0.212, 0.19, 0, j.head).scale.set(0.6, 1, 0.8); // ears
  if (o.hair) { const hr = mesh(new THREE.SphereGeometry(0.232, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.45), HA, 0, 0.235, -0.02, j.head); hr.scale.set(0.98, 1.1, 1.02); if (o.fringe) { const fr = mesh(new THREE.BoxGeometry(0.3, 0.07, 0.08), HA, 0.04, 0.36, 0.18, j.head); fr.rotation.z = -0.25; } }
  if (o.beanie) { const bn = mesh(new THREE.SphereGeometry(0.238, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5), M(o.beanie), 0, 0.3, -0.01, j.head); bn.scale.set(1, 1.05, 1); mesh(new THREE.CylinderGeometry(0.243, 0.243, 0.08, 12), M(o.beanie, { roughness: 1 }), 0, 0.335, -0.01, j.head); }
  // eyes: sclera + pupil + lids
  j.eyes = []; j.pupils = []; j.lids = []; j.brows = [];
  for (const sd of [-1, 1]) {
    const e = grp(sd * 0.082, 0.235, 0.185, j.head);
    const scl = mesh(new THREE.SphereGeometry(0.046, 10, 8), B(0xf6f4ee), 0, 0, 0, e, false); scl.scale.set(1, 1.15, 0.5);
    const pu = mesh(new THREE.SphereGeometry(0.024, 8, 6), B(0x16141a), 0, -0.004, 0.02, e, false); pu.scale.z = 0.5;
    const lid = mesh(new THREE.SphereGeometry(0.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), SK, 0, 0, 0.002, e, false); lid.scale.set(1.02, 1.2, 0.62);
    const br = mesh(new THREE.BoxGeometry(0.085, 0.024, 0.03), M(o.brow || o.hair || 0x2a1a10), sd * 0.085, 0.31, 0.2, j.head, false);
    j.eyes.push(e); j.pupils.push(pu); j.lids.push(lid); j.brows.push(br);
  }
  j.mouth = grp(0, 0.085, 0.195, j.head);
  j.mIn = mesh(new THREE.BoxGeometry(0.09, 0.02, 0.02), B(0x3a1416), 0, 0, 0, j.mouth, false);
  j.teeth = mesh(new THREE.BoxGeometry(0.07, 0.012, 0.022), B(0xf3efe6), 0, 0.008, 0.002, j.mouth, false);
  if (o.beard) { const bd = mesh(new THREE.IcosahedronGeometry(0.2, 1), M(o.beard, { roughness: 1 }), 0, 0.03, 0.06, j.head); bd.scale.set(1.08, 0.9, 0.9); mesh(new THREE.BoxGeometry(0.17, 0.05, 0.06), M(o.beard, { roughness: 1 }), 0, 0.125, 0.2, j.head); j.mouth.position.set(0, 0.085, 0.235); }
  j.tears = []; if (o.beard) for (const sd of [-1, 1]) { const tr = mesh(new THREE.SphereGeometry(0.014, 6, 5), M(0x9fd8ff, { emissive: 0x3a7aa8, roughness: 0.1 }), sd * 0.085, 0.2, 0.2, j.head, false); tr.scale.y = 1.5; tr.visible = false; j.tears.push(tr); }
  for (const sd of [-1, 1]) {
    const s = sd < 0 ? "l" : "r";
    const S = (j[s + "S"] = grp(sd * 0.31, 0.55, 0, j.chest)); mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.34, 6), SH, 0, -0.15, 0, S);
    const E = (j[s + "E"] = grp(0, -0.32, 0, S)); mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.3, 6), SH, 0, -0.14, 0, E);
    const hand = mesh(new THREE.IcosahedronGeometry(0.065, 1), SK, 0, -0.34, 0.01, E); hand.scale.set(1, 1.1, 0.8); j[s + "Hand"] = hand;
    const Hp = (j[s + "H"] = grp(sd * 0.12, -0.06, 0, j.hips)); mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.46, 6), PA, 0, -0.22, 0, Hp);
    const K = (j[s + "K"] = grp(0, -0.44, 0, Hp)); mesh(new THREE.CylinderGeometry(0.088, 0.08, 0.44, 6), PA, 0, -0.2, 0, K); mesh(new THREE.BoxGeometry(0.19, 0.12, 0.32), BOOT, 0, -0.44, 0.05, K);
  }
  if (o.watch) { const wa = grp(0, -0.27, 0, j.lE); mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 10), M(0x2a2d33, { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, wa); const fc = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), M(0xc7ccd2, { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.05, wa); fc.rotation.x = Math.PI / 2; }
  return root;
}
// pose: rotations for joints; face: expression; look: [x,y] eye target in -1..1
function pose(g, p, t = 0, breathe = 1) {
  const j = g.userData.j; const s = (o, v) => { if (v == null) { o.rotation.set(0, 0, 0); return; } if (Array.isArray(v)) o.rotation.set(v[0], v[2] || 0, v[1] || 0); else o.rotation.set(v, 0, 0); };
  for (const k of ["lS", "rS", "head"]) s(j[k], p[k]); for (const k of ["lE", "rE", "lK", "rK", "lH", "rH"]) j[k].rotation.set(p[k] || 0, 0, 0);
  j.chest.rotation.set(p.chest || 0, p.twist || 0, p.lean || 0); j.hips.rotation.y = p.turn || 0;
  const br = Math.sin(t * 2.1 + (g.userData.ph || 0)) * breathe;
  j.hips.position.y = 0.95 + (p.dip || 0) + br * 0.006; j.chest.scale.set(1 + br * 0.012, 1 + br * 0.016, 1 + br * 0.012);
  if (p.head == null) j.head.rotation.x += br * 0.01;
}
const FACES = { calm: { lid: 0.15, brow: 0, by: 0, m: [1, 1], open: 0 }, worry: { lid: 0.05, brow: 0.35, by: 0.015, m: [0.8, 1], open: 0 }, fear: { lid: 0, brow: 0.45, by: 0.03, m: [0.9, 1], open: 0.5 }, shock: { lid: 0, brow: 0.2, by: 0.045, m: [0.8, 1], open: 1 },
  sad: { lid: 0.45, brow: 0.5, by: 0.01, m: [0.8, 1], open: 0, frown: 1 }, weep: { lid: 0.55, brow: 0.55, by: 0.005, m: [0.9, 1], open: 0.25, frown: 1 }, grim: { lid: 0.25, brow: -0.3, by: -0.01, m: [1.1, 1], open: 0 }, smile: { lid: 0.2, brow: 0, by: 0.005, m: [1.3, 1], open: 0.2 } };
function face(g, f, t = 0, talk = 0, look = [0, 0], blinkSeed = 0) {
  const j = g.userData.j; const F = FACES[f] || FACES.calm;
  const ph = (t + hash(blinkSeed) * 3) % (2.6 + hash(blinkSeed + 1) * 1.4), blink = ph < 0.1 ? 1 : 0;
  j.lids.forEach((l) => { const c = Math.max(F.lid, blink); l.rotation.x = lerp(-1.9, -0.05, c); l.visible = true; });
  j.pupils.forEach((p) => p.position.set(look[0] * 0.016, -0.004 + look[1] * 0.012, 0.02));
  j.brows.forEach((b, i) => { b.position.y = (g.userData.browY || 0.31) + F.by; b.rotation.z = F.brow * (i ? -1 : 1); });
  const op = Math.max(F.open, talk);
  j.mIn.scale.set(F.m[0] * (1 - op * 0.25), 1 + op * 5, 1); j.mIn.rotation.z = 0; j.mouth.rotation.x = 0;
  j.teeth.visible = op > 0.35; j.mIn.position.y = F.frown ? -0.004 : 0;
  j.mIn.geometry === undefined;
}
const lerpPose = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] == null ? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0) : a[k], y = b[k] == null ? (Array.isArray(a[k]) ? a[k].map(() => 0) : 0) : b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] || 0, u)) : lerp(x, y, u); } return o; };
const P = {
  stand: { lS: [0, 0.08], rS: [0, -0.08], lE: -0.15, rE: -0.15 },
  lookUp: { head: [-0.55, 0], chest: -0.08, lS: [0, 0.1], rS: [0, -0.1], lE: -0.2, rE: -0.2 },
  lean: { chest: 0.25, head: [0.1, 0], lS: [-0.5, 0.15], rS: [-0.6, -0.1], lE: -0.9, rE: -0.8 },
  crouch: { dip: -0.42, lH: -1.3, rH: -0.9, lK: 1.7, rK: 1.5, chest: 0.4, head: [0.2, 0], lS: [-0.9, 0.1], rS: [-1.0, -0.1], lE: -0.3, rE: -0.4 },
  hold: { lS: [-1.05, 0.25], rS: [-1.05, -0.25], lE: -0.75, rE: -0.75, head: [0.35, 0] },
  holdUp: { lS: [-1.35, 0.2], rS: [-1.35, -0.2], lE: -0.6, rE: -0.6, head: [0.1, 0] },
  sit: { dip: -0.45, lH: -1.45, rH: -1.45, lK: 1.45, rK: 1.45, lS: [-0.7, 0.15], rS: [-0.7, -0.15], lE: -1.0, rE: -1.0, chest: 0.15, head: [0.25, 0] },
  sitBow: { dip: -0.45, lH: -1.45, rH: -1.45, lK: 1.45, rK: 1.45, lS: [-0.95, 0.2], rS: [-0.95, -0.2], lE: -1.1, rE: -1.1, chest: 0.42, head: [0.45, 0] },
  flinch: { dip: -0.05, chest: -0.1, head: [-0.15, 0], lS: [-0.4, 0.4], rS: [-0.4, -0.4], lE: -1.4, rE: -1.4 },
};
function walkPose(ph, amp = 1) { const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2); return { lH: s * 0.45 * amp, rH: -s * 0.45 * amp, lK: Math.max(0, -c) * 0.7 * amp, rK: Math.max(0, c) * 0.7 * amp, lS: [-s * 0.35 * amp, 0.08], rS: [s * 0.35 * amp, -0.08], lE: -0.3, rE: -0.3, dip: -Math.abs(c) * 0.035, chest: 0.05 }; }

// ---------------- INTERIOR: the tower (ground floor + stairwell to the lantern) ----------------
const INT = grp(); const RAD = 3.5, TOP = 30;
{
  const ROWH = 0.42, rows = Math.ceil(TOP / ROWH), per = 26, n = rows * per;
  const geo = new THREE.BoxGeometry(0.86, ROWH * 0.94, 0.32), mat = M(0xffffff, { roughness: 0.95 });
  const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; im.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let i = 0;
  const pal = [0x9a8a78, 0x8c7c6c, 0xa39484, 0x86786a, 0x95887c];
  for (let r = 0; r < rows; r++) for (let k = 0; k < per; k++) {
    const a = ((k + (r % 2) * 0.5) / per) * Math.PI * 2, rr = RAD + 0.16 + (hash(i) - 0.5) * 0.05;
    q.setFromAxisAngle(V(0, 1, 0), -a + Math.PI / 2);
    m4.compose(V(Math.cos(a) * rr, r * ROWH + ROWH / 2, Math.sin(a) * rr), q, V(1 + (hash(i + 3) - 0.5) * 0.1, 1, 1));
    if (Math.abs(a - Math.PI * 1.5) < 0.24 && r * ROWH < 2.9) m4.makeScale(0, 0, 0); // the doorway
    im.setMatrixAt(i, m4); col.set(pal[Math.floor(hash(i * 7.1) * pal.length)]).multiplyScalar(0.85 + hash(i * 3.3) * 0.3); im.setColorAt(i, col); i++;
  }
  INT.add(im);
  // floor planks
  for (let x = -RAD; x < RAD; x += 0.34) { const L = 2 * Math.sqrt(Math.max(0, RAD * RAD - (x + 0.17) ** 2)); mesh(new THREE.BoxGeometry(0.32, 0.08, L), M([0x6b4a33, 0x5f402c, 0x74513a][Math.floor(hash(x * 9) * 3)]), x + 0.17, -0.04, 0, INT); }
}
// spiral stairs to the top: instanced steps + a helix rail
const STEP_A0 = Math.PI * 0.95, STEP_DA = 0.32, STEP_DY = 0.23, NSTEP = Math.floor(TOP / STEP_DY);
const stepAt = (i, r = 2.75) => { const a = STEP_A0 - i * STEP_DA; return V(Math.cos(a) * r, (i + 1) * STEP_DY, Math.sin(a) * r); };
{
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.35, 0.1, 0.62), M(0x7a5236), NSTEP); im.castShadow = im.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < NSTEP; i++) { const a = STEP_A0 - i * STEP_DA, p = stepAt(i); q.setFromAxisAngle(V(0, 1, 0), -a); m4.compose(p, q, V(1, 1, 1)); im.setMatrixAt(i, m4); }
  INT.add(im);
  const pts = []; for (let i = 0; i < NSTEP; i += 0.5) pts.push(stepAt(i, 2.05).add(V(0, 0.95, 0)));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), NSTEP * 3, 0.035, 5), M(0x2b2d36, { metalness: 0.4, roughness: 0.5 }), 0, 0, 0, INT);
  const post = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 5), M(0x2b2d36, { metalness: 0.4 }), Math.ceil(NSTEP / 2)); post.castShadow = true;
  for (let i = 0, k = 0; i < NSTEP; i += 2, k++) { const p = stepAt(i, 2.05); m4.compose(p.add(V(0, 0.5, 0)), new THREE.Quaternion(), V(1, 1, 1)); post.setMatrixAt(k, m4); }
  INT.add(post);
}
// little windows up the shaft (lightning shows through them)
const WINS = []; for (let k = 0; k < 7; k++) { const a = 0.3 + k * 2.1, y = 3.2 + k * 3.8; const w = mesh(new THREE.BoxGeometry(0.5, 0.8, 0.1), B(0x26345e), Math.cos(a) * (RAD - 0.02), y, Math.sin(a) * (RAD - 0.02), INT, false); w.lookAt(0, y, 0); WINS.push(w); }
// the lantern-room hatch glowing at the top of the shaft
const HATCHG = mesh(new THREE.CircleGeometry(1.1, 16), B(0xffd890), 0, TOP - 0.05, 0, INT, false); HATCHG.rotation.x = Math.PI / 2; const hatchGlow = glow(INT, 0, TOP - 0.3, 0, 6, 0.8);
mesh(new THREE.TorusGeometry(1.15, 0.12, 5, 16), M(0x2b2d36), 0, TOP - 0.05, 0, INT).rotation.x = Math.PI / 2;
// door (in the wall at -z)
const DOORG = grp(0, 0, -RAD + 0.05, INT);
mesh(new THREE.BoxGeometry(1.9, 2.9, 0.3), M(0x14121a), 0, 1.45, -0.25, DOORG, false);
const DOOR = grp(-0.6, 0, 0, DOORG); const PL = [0x6b4a33, 0x5f402c, 0x74513a, 0x644530, 0x6e4c35];
for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(0.235, 2.5, 0.1), M(PL[k]), 0.12 + k * 0.24, 1.25, 0, DOOR);
for (const y of [0.4, 1.25, 2.1]) mesh(new THREE.BoxGeometry(1.24, 0.1, 0.04), M(0x2b2d36, { metalness: 0.5, roughness: 0.4 }), 0.6, y, 0.07, DOOR);
const BOLT = grp(1.05, 1.3, 0.1, DOOR); mesh(new THREE.BoxGeometry(0.3, 0.12, 0.06), M(0x2b2d36, { metalness: 0.5 }), 0, 0, 0, BOLT); mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), M(0xc9a24e, { metalness: 0.7, roughness: 0.3 }), 0.15, 0, 0.04, BOLT).rotation.z = Math.PI / 2;
const ruleT = ctex(512, 100, (g) => { g.fillStyle = "#5e4230"; g.fillRect(0, 0, 512, 100); g.strokeStyle = "#2a1a12"; g.lineWidth = 6; g.strokeRect(3, 3, 506, 94); g.fillStyle = "#e9d7a8"; g.font = "bold 31px Georgia"; g.textAlign = "center"; g.fillText("WHATEVER THE SEA GIVES BACK,", 256, 45); g.fillText("GIVE BACK.", 256, 82); });
mesh(new THREE.BoxGeometry(2.3, 0.45, 0.06), new THREE.MeshStandardMaterial({ map: ruleT, roughness: 0.8 }), 0, 3.35, 0.15, DOORG);
// puddle + the drawing under the door
const puddle = mesh(new THREE.CircleGeometry(1, 20), M(0x0e1a30, { roughness: 0.05, metalness: 0.3, flatShading: false }), 0.1, 0.012, -RAD + 0.55, INT, false); puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.0, 0.55, 1);
const drawT = ctex(256, 300, (g, w, h, wet = 0) => {
  g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e0d8c0"; g.lineWidth = 2; for (let y = 40; y < h; y += 28) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); }
  g.font = "34px L, sans-serif"; g.textAlign = "center"; g.fillStyle = "#ff6f91"; g.fillText("HAPPY B-DAY", w / 2, 44); g.fillStyle = "#3d7bd9"; g.fillText("SEE YOU SAT!", w / 2, 250);
  const fig = (x, y, s, c, hair) => { g.strokeStyle = "#333"; g.lineWidth = 4; g.fillStyle = "#f5c9a0"; g.beginPath(); g.arc(x, y, 18 * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = hair; g.beginPath(); g.arc(x, y - 6 * s, 19 * s, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - 16 * s, y + 18 * s, 32 * s, 46 * s); g.beginPath(); g.moveTo(x - 10 * s, y + 64 * s); g.lineTo(x - 14 * s, y + 96 * s); g.moveTo(x + 10 * s, y + 64 * s); g.lineTo(x + 14 * s, y + 96 * s); g.stroke(); g.fillStyle = "#333"; g.beginPath(); g.arc(x - 6 * s, y - 2 * s, 2.5, 0, 7); g.arc(x + 6 * s, y - 2 * s, 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + 5 * s, 7 * s, 0.2, Math.PI - 0.2); g.stroke(); };
  fig(90, 96, 1.1, "#2f78d6", "#5a3a1a"); fig(170, 116, 0.85, "#ff8ab0", "#c8902a"); g.strokeStyle = "#333"; g.lineWidth = 4; g.beginPath(); g.moveTo(106, 146); g.lineTo(156, 156); g.stroke();
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(210, 70, 18, 0, 7); g.fill();
  g.fillStyle = "#7a3fc8"; g.font = "30px L, sans-serif"; g.textAlign = "right"; g.fillText("love, MIRA", w - 18, 288);
  if (wet) { g.fillStyle = `rgba(90,120,160,${0.22 * wet})`; g.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(60,90,140,${0.18 * wet})`; g.beginPath(); g.ellipse(hash(k) * w, hash(k + 9) * h, 20 + hash(k + 3) * 40, 14 + hash(k + 5) * 30, 0, 0, 7); g.fill(); } }
}, 3);
redraw(drawT, 1);
const DRAWM = new THREE.MeshStandardMaterial({ map: drawT, roughness: 0.6 });
const PAPER = mesh(new THREE.PlaneGeometry(0.42, 0.5, 4, 4), DRAWM, 0, 0, 0, scene, false);
{ const bk = mesh(new THREE.PlaneGeometry(0.42, 0.5), M(0xd8d4c8, { roughness: 0.7, flatShading: false }), 0, 0, -0.002, PAPER, false); bk.rotation.y = Math.PI; }
// table, lamp, radio, chair, barrel, crates, coats, life ring, rope
const TBL = V(1.7, 0, 0.7);
mesh(new THREE.BoxGeometry(1.5, 0.08, 0.9), M(0x7a5236), TBL.x, 0.86, TBL.z, INT); for (const [dx, dz] of [[-0.65, -0.38], [0.65, -0.38], [-0.65, 0.38], [0.65, 0.38]]) mesh(new THREE.BoxGeometry(0.08, 0.84, 0.08), M(0x5a3b28), TBL.x + dx, 0.42, TBL.z + dz, INT);
const LAMPP = V(TBL.x + 0.5, 0.9, TBL.z - 0.2);
mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.1, 10), M(0xc9a24e, { metalness: 0.6, roughness: 0.35 }), LAMPP.x, LAMPP.y + 0.05, LAMPP.z, INT);
const lampGl = mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.3, 10), B(0xffd890), LAMPP.x, LAMPP.y + 0.25, LAMPP.z, INT, false); const lampSpr = glow(INT, LAMPP.x, LAMPP.y + 0.3, LAMPP.z, 1.2, 0.7);
const lampL = new THREE.PointLight(0xffb060, 14, 14, 1.6); lampL.position.set(LAMPP.x, LAMPP.y + 0.35, LAMPP.z); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -0.002; lampL.shadow.radius = 4; INT.add(lampL);
const fillL = new THREE.PointLight(0xffa868, 7, 9, 1.4); fillL.position.set(0.3, 2.5, -1.2); INT.add(fillL);
const SHAFTL = []; for (const y of [5, 10, 15, 20, 25]) { const l = new THREE.PointLight(0x8fa6ff, 5, 10, 1.3); l.position.set(Math.cos(-0.6) * 1.2, y, Math.sin(-0.6) * 1.2); INT.add(l); SHAFTL.push(l); }
const RADIO = grp(TBL.x - 0.35, 0.9, TBL.z - 0.18, INT); RADIO.rotation.y = 0.35;
mesh(new THREE.BoxGeometry(0.62, 0.36, 0.32), M(0x3e4a3a), 0, 0.18, 0, RADIO); mesh(new THREE.BoxGeometry(0.56, 0.3, 0.02), M(0x252a22), 0, 0.2, 0.165, RADIO);
const dial = mesh(new THREE.BoxGeometry(0.24, 0.08, 0.02), B(0x9dffb0), -0.12, 0.27, 0.18, RADIO, false); const dialGlow = glow(RADIO, -0.12, 0.27, 0.22, 0.5, 0.0, 0x9dffb0);
for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(0.2, 0.012, 0.01), B(0x111111), 0.14, 0.12 + k * 0.03, 0.18, RADIO, false);
for (const x of [-0.2, -0.05]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), M(0xd8d0c0), x, 0.12, 0.18, RADIO).rotation.x = Math.PI / 2;
mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 4), M(0x222222), 0.25, 0.6, -0.1, RADIO);
const mic = grp(0.45, 0, 0.1, RADIO); mesh(new THREE.BoxGeometry(0.08, 0.12, 0.05), M(0x222222), 0, 0.06, 0, mic);
const logb = mesh(new THREE.BoxGeometry(0.55, 0.05, 0.4), M(0x6e2a2a), TBL.x + 0.15, 0.92, TBL.z + 0.2, INT); logb.rotation.y = -0.2;
mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), M(0x7a5236), TBL.x + 0.1, 0.5, TBL.z + 0.95, INT); mesh(new THREE.BoxGeometry(0.5, 0.6, 0.06), M(0x7a5236), TBL.x + 0.1, 0.82, TBL.z + 1.2, INT);
mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.95, 10), M(0x5a3b28), 2.7, 0.47, -1.5, INT); for (const y of [0.25, 0.72]) mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 10), M(0x2b2d36), 2.7, y, -1.5, INT);
mesh(new THREE.BoxGeometry(0.75, 0.55, 0.55), M(0x7a5236), 2.25, 0.27, -2.3, INT).rotation.y = 0.6; mesh(new THREE.BoxGeometry(0.55, 0.4, 0.45), M(0x5a3b28), 2.3, 0.75, -2.25, INT).rotation.y = 0.3;
{ const lr = grp(1.5, 2.1, -RAD + 0.4, INT); lr.rotation.y = 0.3; for (let k = 0; k < 8; k++) { const s = mesh(new THREE.TorusGeometry(0.4, 0.12, 6, 4, Math.PI / 4), M(k % 2 ? 0xc8323a : 0xeee8dc), 0, 0, 0, lr); s.rotation.z = k * Math.PI / 4; } }
for (const [x, c] of [[-0.95, 0xe0b52c], [-1.4, 0x3f5f78]]) { const ct = mesh(new THREE.CapsuleGeometry(0.22, 0.75, 3, 7), M(c, { roughness: 0.4 }), x, 1.55, -RAD + 0.35, INT); ct.scale.z = 0.5; }
mesh(new THREE.TorusGeometry(0.35, 0.09, 5, 14), M(0xb49a6a), 0.9, 0.09, -2.5, INT).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.26, 0.08, 5, 12), M(0xb49a6a), 0.9, 0.24, -2.5, INT).rotation.x = Math.PI / 2;
// dust bursts where the knocks hit the wall
const DUST = []; for (let k = 0; k < 90; k++) { const d = mesh(new THREE.IcosahedronGeometry(0.06, 0), M(0xe8d8b8, { transparent: true, opacity: 0, depthWrite: false, emissive: 0x6a5a40 }), 0, -50, 0, INT, false); DUST.push(d); }
const KNOCK_A = -0.35;   // the angle on the wall where the climbing knocks land
// characters inside
const WALT = makeGuy({ shirt: 0xe8b52a, oil: true, coat: true, collar: 0xd8a420, button: 0x3a3a3a, pants: 0x3b4152, hair: 0x4a2e1c, fringe: true, skin: 0xf5d0b0, boots: 0x3a2a20 }); INT.add(WALT); WALT.userData.ph = 0.3;
const MAC = makeGuy({ shirt: 0x2c3d5e, coat: true, collar: 0x24324d, button: 0xc9a24e, pants: 0x2a2a33, beanie: 0xa8322e, beard: 0xe6e1d8, brow: 0xd8d3ca, skin: 0xf1c8a8, watch: true, boots: 0x2a2220 }); INT.add(MAC); MAC.userData.ph = 1.7; MAC.userData.browY = 0.285; MAC.scale.setScalar(1.04);

// ---------------- LANTERN ROOM (its own set) ----------------
const LAN = grp(200, 0, 0);
mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.3, 16), M(0x2b2d36, { metalness: 0.4, roughness: 0.5 }), 0, -0.15, 0, LAN);
const LENS = grp(0, 1.6, 0, LAN);
for (let k = 0; k < 9; k++) { const y = (k - 4) * 0.22, r = 0.75 - Math.abs(k - 4) * 0.06; mesh(new THREE.TorusGeometry(r, 0.06, 4, 16), new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffc860, emissiveIntensity: 0.35, roughness: 0.1, metalness: 0.2, flatShading: true }), 0, y, 0, LENS).rotation.x = Math.PI / 2; }
const core = mesh(new THREE.IcosahedronGeometry(0.32, 1), B(0xfff3d0), 0, 0, 0, LENS, false); const coreGlow = glow(LENS, 0, 0, 0, 3, 0.6);
mesh(new THREE.CylinderGeometry(0.25, 0.4, 1.0, 8), M(0x2b2d36, { metalness: 0.5 }), 0, -1.1, 0, LENS);
const lanL = new THREE.PointLight(0xffd8a0, 18, 20, 1.4); lanL.position.set(0, 1.6, 0); LAN.add(lanL);
const PANES = []; const GLR = 2.3, NP = 10;
const crackT = ctex(256, 256, (g, w, h, k = 0) => { g.clearRect(0, 0, w, h); if (k <= 0) return; g.strokeStyle = "rgba(230,240,255,0.9)"; g.lineWidth = 1.3; g.lineCap = "round"; const cx = 120, cy = 110;
  const arms = Math.floor(3 + k * 7); for (let i = 0; i < arms; i++) { const a = hash(i * 3.1) * 7, L = 30 + k * (60 + hash(i) * 90); let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); for (let s = 1; s <= 5; s++) { x += Math.cos(a + (hash(i * 9 + s) - 0.5) * 0.7) * L / 5; y += Math.sin(a + (hash(i * 7 + s) - 0.5) * 0.7) * L / 5; g.lineTo(x, y); } g.stroke(); }
  if (k > 0.5) for (let r = 1; r < 3; r++) { g.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * 7, rr = r * 22 * k + hash(i + r) * 8; i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); } }, 2);
for (let k = 0; k < NP; k++) {
  const a = (k / NP) * Math.PI * 2, w = 2 * GLR * Math.tan(Math.PI / NP);
  const pg = grp(Math.cos(a) * GLR, 1.7, Math.sin(a) * GLR, LAN); pg.lookAt(200, 1.7, 0); pg.rotateY(Math.PI);
  const gm = mesh(new THREE.PlaneGeometry(w, 3.2), new THREE.MeshStandardMaterial({ color: 0x9ab6d8, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.5, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0, pg, false);
  const ck = mesh(new THREE.PlaneGeometry(w, 3.2), new THREE.MeshBasicMaterial({ map: crackT, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: k === 0 ? 1 : 0 }), 0, 0, 0.01, pg, false);
  ck.visible = k === 0;
  mesh(new THREE.BoxGeometry(0.1, 3.3, 0.1), M(0x2b2d36, { metalness: 0.5 }), w / 2, 0, 0, pg); mesh(new THREE.BoxGeometry(w, 0.08, 0.08), M(0x2b2d36), 0, 0.5, 0, pg);
  PANES.push(pg);
}
mesh(new THREE.ConeGeometry(3.0, 1.6, 10, 1, true), M(0x8a2a2a, { side: THREE.DoubleSide }), 0, 4.1, 0, LAN);
mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 16, 1, true), M(0x2b2d36, { side: THREE.DoubleSide }), 0, 0.15, 0, LAN);
// the thing outside the glass: a hulking dark mass, wet, only its shape reads
const THING = grp(0, 1.4, 0, LAN);
{ const dm = M(0x04060a, { roughness: 0.18, metalness: 0.4 }); const b = mesh(new THREE.IcosahedronGeometry(1.6, 1), dm, 0, 0, 0, THING); b.scale.set(0.45, 1.3, 1.0);
  for (const sd of [-1, 1]) { const arm = grp(-0.45, 0.6, sd * 0.9, THING); arm.rotation.x = sd * 0.75; mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.2, 6), dm, 0, 1.0, 0, arm); for (let f = 0; f < 3; f++) { const fg = mesh(new THREE.ConeGeometry(0.06, 0.55, 5), dm, -0.05, 2.25, (f - 1) * 0.14, arm); fg.rotation.x = (f - 1) * 0.35; } } }
const NIGHT = mesh(new THREE.SphereGeometry(60, 16, 10), B(0x18224a, { side: THREE.BackSide, fog: false }), 0, 0, 0, LAN, false);
const THINGL = new THREE.PointLight(0x8fb0ff, 30, 10, 1.5); THINGL.position.set(6.0, 4.5, -1.5); LAN.add(THINGL);

// ---------------- EXTERIOR ----------------
const EXT = grp(-200, 0, 0);
const SEAG = new THREE.PlaneGeometry(400, 400, 90, 90); SEAG.rotateX(-Math.PI / 2); const seaBase = SEAG.attributes.position.array.slice();
const sea = mesh(SEAG, M(0x15305a, { roughness: 0.35, metalness: 0.15 }), 0, 0, 0, EXT, false);
const seaH = (x, z, t) => Math.sin(x * 0.12 + t * 1.1) * 0.7 + Math.sin(z * 0.17 - t * 0.9) * 0.55 + Math.sin((x + z) * 0.31 + t * 1.7) * 0.22;
function updSea(t) { const p = SEAG.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 1] = seaH(seaBase[i], seaBase[i + 2], t); SEAG.attributes.position.needsUpdate = true; SEAG.computeVertexNormals(); }
for (let i = 0; i < 40; i++) { const a = rnd() * 7, r = 3 + rnd() * 9, s = 1 + rnd() * 3; const rk = mesh(new THREE.DodecahedronGeometry(s, 0), M([0x4d5563, 0x5a6270, 0x434a57][i % 3]), Math.cos(a) * r, -0.6 + rnd() * 1.4, Math.sin(a) * r, EXT); rk.rotation.set(rnd() * 3, rnd() * 3, 0); rk.scale.y = 0.6; }
const TWR = grp(0, 2.2, 0, EXT); const TW = M(0xeeeae2, { roughness: 0.6 }), TR = M(0xc8323a, { roughness: 0.6 }), TD = M(0x2b2d36, { metalness: 0.4, roughness: 0.5 });
mesh(new THREE.CylinderGeometry(2.2, 3.1, 26, 14), TW, 0, 13, 0, TWR); for (const y of [4, 10, 16, 22]) mesh(new THREE.CylinderGeometry(3.15 - (y + 1.6) * 0.0346 + 0.04, 3.15 - (y - 1.6) * 0.0346 + 0.04, 3.2, 14), TR, 0, y, 0, TWR);
for (let k = 0; k < 6; k++) { const a = 1.2 + k * 1.9, y = 5 + k * 3.5, r = 3.1 - y * 0.034; const w = mesh(new THREE.BoxGeometry(0.5, 0.8, 0.2), B(0xffc870), Math.cos(a) * r, y, Math.sin(a) * r, TWR, false); w.lookAt(-200 + Math.cos(a) * 99, 2.2 + y, Math.sin(a) * 99); }
mesh(new THREE.CylinderGeometry(3.0, 2.4, 0.4, 14), TD, 0, 26.2, 0, TWR); for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), TD, Math.cos(a) * 2.9, 26.9, Math.sin(a) * 2.9, TWR); } mesh(new THREE.TorusGeometry(2.9, 0.05, 4, 24), TD, 0, 27.4, 0, TWR).rotation.x = Math.PI / 2;
const lanG = mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.6, 10), new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffc860, emissiveIntensity: 1.6, roughness: 0.2, flatShading: true }), 0, 27.7, 0, TWR, false);
mesh(new THREE.ConeGeometry(2.0, 1.5, 10), TR, 0, 29.8, 0, TWR); const lanSpr = glow(TWR, 0, 27.7, 0, 16, 0.85);
const BEAM = grp(0, 27.7, 0, TWR); for (const sd of [1, -1]) { const b = mesh(new THREE.ConeGeometry(7, 110, 20, 1, true), beamMat(0xfff1c0), 0, 0, 0, BEAM, false); b.geometry.translate(0, -55, 0); b.rotation.z = sd * Math.PI / 2; b.receiveShadow = false; }
const DOORX = mesh(new THREE.BoxGeometry(1.2, 2.2, 0.3), M(0x5f402c), 0, 1.1, 3.05, TWR);
// the climber: a long dark shape clinging to the tower, seen in the lightning
const CLIMB = grp(0, 0, 0, TWR);
{ const dm = M(0x07090e, { roughness: 0.3, metalness: 0.2 }); const body = mesh(new THREE.IcosahedronGeometry(1, 1), dm, 0, 0, 0, CLIMB); body.scale.set(1.3, 2.6, 0.8);
  for (const [sd, yy, ln] of [[-1, 1.6, 3.2], [1, 2.2, 3.6], [-1, -1.2, 2.6], [1, -1.6, 2.4]]) { const arm = grp(sd * 0.9, yy, 0, CLIMB); arm.rotation.z = sd * -(yy > 0 ? 0.5 : 2.2); mesh(new THREE.CylinderGeometry(0.16, 0.26, ln, 5), dm, 0, ln / 2, 0, arm); } }
// the Margaret: a trawler drifting in the swell with five aboard
const MAR = grp(70, 0, -40, EXT);
{ const hull = mesh(new THREE.BoxGeometry(3.2, 1.6, 9), M(0x2f5a3a), 0, 0.3, 0, MAR); const hp = hull.geometry.attributes.position; for (let i = 0; i < hp.count; i++) { if (hp.getZ(i) > 0) hp.setX(i, hp.getX(i) * 0.35); if (hp.getY(i) < 0) hp.setX(i, hp.getX(i) * 0.7); } hull.geometry.computeVertexNormals();
  mesh(new THREE.BoxGeometry(3.25, 0.25, 9.05), M(0xe8e2d4), 0, 1.0, 0, MAR); mesh(new THREE.BoxGeometry(2.2, 1.6, 2.4), M(0xe8e2d4), 0, 1.9, -1.2, MAR); mesh(new THREE.BoxGeometry(2.3, 0.15, 2.5), M(0x8a2a2a), 0, 2.75, -1.2, MAR);
  for (const x of [-0.6, 0.6]) mesh(new THREE.BoxGeometry(0.5, 0.4, 0.05), B(0xffd890), x, 2.1, 0.01, MAR, false);
  mesh(new THREE.CylinderGeometry(0.08, 0.1, 5, 6), M(0x3a3a3a), 0, 4, 1.5, MAR); mesh(new THREE.BoxGeometry(2.6, 0.08, 0.08), M(0x3a3a3a), 0, 5.2, 1.5, MAR);
  mesh(new THREE.SphereGeometry(0.14, 6, 5), B(0xff3030), -1.3, 5.2, 1.5, MAR, false); mesh(new THREE.SphereGeometry(0.14, 6, 5), B(0x30ff60), 1.3, 5.2, 1.5, MAR, false);
  glow(MAR, -1.3, 5.2, 1.5, 1.6, 0.8, 0xff5050); glow(MAR, 1.3, 5.2, 1.5, 1.6, 0.8, 0x60ff80); glow(MAR, 0, 2.1, 0.3, 3, 0.6);
  const nameT = ctex(256, 48, (g) => { g.fillStyle = "#2f5a3a"; g.fillRect(0, 0, 256, 48); g.fillStyle = "#f0ead8"; g.font = "bold 34px Georgia"; g.textAlign = "center"; g.fillText("MARGARET", 128, 36); });
  const nm = mesh(new THREE.PlaneGeometry(2.0, 0.38), new THREE.MeshBasicMaterial({ map: nameT }), 1.62, 0.4, 2.0, MAR, false); nm.rotation.y = Math.PI / 2;
  for (let k = 0; k < 3; k++) { const c = makeGuy({ shirt: [0xe8b52a, 0xd84a3a, 0xe8b52a][k], oil: true, coat: true, pants: 0x2f3a4a, hair: 0x3a2416, skin: 0xf0c8a8 }); MAR.add(c); c.position.set(-0.8 + k * 0.8, 1.1, 2.0 + k * 0.6); c.rotation.y = -1.6 + k * 0.4; c.scale.setScalar(1.1); c.userData.ph = k; pose(c, k === 1 ? { lS: [-2.6, 0.3], rS: [-2.6, -0.3], lE: -0.2, rE: -0.2, head: [-0.3, 0] } : P.stand); MAR.userData["c" + k] = c; }
}
const LIGHTP = new THREE.PointLight(0x9fb6ff, 0, 400, 0); scene.add(LIGHTP);

// rain (lines), on everything outdoors
const RN = 2600, rainP = new Float32Array(RN * 6), rainS = []; for (let i = 0; i < RN; i++) rainS.push([rnd(), rnd(), rnd(), rnd()]);
const rainG = new THREE.BufferGeometry(); rainG.setAttribute("position", new THREE.BufferAttribute(rainP, 3));
const RAIN = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: 0x9fb2e0, transparent: true, opacity: 0.5, fog: false })); RAIN.frustumCulled = false; scene.add(RAIN);
function updRain(t, on, S = 26) { RAIN.visible = on; if (!on) return; const f = new THREE.Vector3(); cam.getWorldDirection(f); const c = cam.position.clone().addScaledVector(f, S * 0.45);
  for (let i = 0; i < RN; i++) { const [a, b, d, ph] = rainS[i]; const y = ((ph * S - t * 22) % S + S) % S - S / 2; const x = c.x + (a - 0.5) * S - y * 0.15, z = c.z + (d - 0.5) * S, yy = c.y + y; rainP.set([x, yy, z, x - 0.12, yy - 0.75, z + 0.03], i * 6); } rainG.attributes.position.needsUpdate = true; }

// ---------------- shots ----------------
let TM = null; const seg = (n) => TM.segs.find((s) => s.shot === n); const T = (n) => seg(n).start;
const wt = (n, w, k = 0) => seg(n).words.filter((x) => x[0].toLowerCase().includes(w))[k][1];
let SHOTS = [];
const I = (x, y, z) => [x, y, z], Lp = (x, y, z) => [200 + x, y, z], E = (x, y, z) => [-200 + x, y, z];
function buildShots() {
  const ev = TM.ev, s2up = wt("s2", "reaches");
  SHOTS = [
    { id: "door", a: 0, b: T("h2"), set: "int", c0: { p: I(-0.7, 1.55, 0.3), l: I(0.0, 1.4, -3.5), fov: 44 }, c1: { p: I(-0.55, 1.5, -0.3), l: I(0.0, 1.45, -3.5), fov: 42 } },
    { id: "shaft", a: T("h2"), b: ev.flash, set: "int", c0: { p: I(0.0, 1.2, 0.6), l: I(3.0, 3.5, -1.0), fov: 50 }, c1: { p: I(-0.2, 1.0, 0.5), l: I(2.0, 16, -0.7), fov: 58 }, ease: eio },
    { id: "climb", a: ev.flash, b: T("s1"), set: "ext", c0: { p: E(9, 6, 30), l: E(0, 15, 0), fov: 46 }, c1: { p: E(8, 6.5, 27), l: E(0, 16, 0), fov: 45 } },
    { id: "radio", a: T("s1"), b: wt("s1", "dead"), set: "int", c0: { p: I(0.95, 1.5, 2.0), l: I(1.35, 1.15, 0.5), fov: 36 }, c1: { p: I(1.05, 1.4, 1.65), l: I(1.35, 1.15, 0.5), fov: 32 } },
    { id: "boat", a: wt("s1", "dead"), b: T("s2"), set: "ext", c0: { p: E(80, 5, -22), l: E(70, 1.5, -40), fov: 40 }, c1: { p: E(78, 4.5, -25), l: E(70, 2, -40), fov: 38 } },
    { id: "up", a: T("s2"), b: T("d1"), set: "int", c0: { p: I(1.05, 0.5, -2.45), l: I(0.3, 1.5, -0.3), fov: 50 }, c1: { p: I(1.1, 0.55, -2.5), l: I(0.1, 20, 0.6), fov: 54 }, ease: (u) => sm(cl((u - 0.3) / 0.7)) },
    { id: "floor", a: T("d1"), b: T("d2"), set: "int", c0: { p: I(-1.1, 1.15, -1.4), l: I(0.15, 0.3, -2.7), fov: 44 }, c1: { p: I(-1.0, 1.1, -1.6), l: I(0.15, 0.45, -2.7), fov: 42 } },
    { id: "drawing", a: T("d2"), b: T("m1"), set: "int", c0: { p: I(0.2, 1.72, -2.1), l: I(0.2, 1.2, -2.75), fov: 44 }, c1: { p: I(0.2, 1.66, -2.2), l: I(0.24, 1.18, -2.75), fov: 38 } },
    { id: "mac", a: T("m1"), b: T("m2"), set: "int", c0: { p: I(0.36, 1.72, -1.45), l: I(-1.0, 1.72, -0.6), fov: 40 }, c1: { p: I(0.25, 1.72, -1.38), l: I(-1.0, 1.74, -0.6), fov: 36 } },
    { id: "sit", a: T("m2"), b: wt("m2", "now"), set: "int", c0: { p: I(0.4, 1.0, 0.2), l: I(-2.2, 1.05, 1.1), fov: 46 }, c1: { p: I(0.15, 1.0, 0.35), l: I(-2.2, 1.05, 1.1), fov: 43 } },
    { id: "cry", a: wt("m2", "now"), b: T("r1"), set: "int", c0: { p: I(-0.3, 1.35, 0.35), l: I(-2.2, 1.12, 1.12), fov: 40 }, c1: { p: I(-0.45, 1.32, 0.45), l: I(-2.2, 1.12, 1.12), fov: 36 } },
    { id: "top", a: T("r1"), b: T("r2"), set: "int", c0: { p: I(0.05, 27, 0.05), l: I(0, 0, -0.6), fov: 40, up: [0, 0, -1] }, c1: { p: I(0.05, 24, 0.05), l: I(0, 0, -0.6), fov: 40, up: [0, 0, -1] } },
    { id: "glass", a: T("r2"), b: TM.total + 1, set: "lan", c0: { p: Lp(0.1, 1.55, -1.75), l: Lp(2.3, 1.8, 0.15), fov: 54 }, c1: { p: Lp(0.35, 1.6, -1.6), l: Lp(2.3, 1.85, 0.12), fov: 50 } },
  ];
}
const shotAt = (t) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
const talkAt = (t, shot) => { const s = seg(shot); if (!s) return 0; for (const w of s.words) if (t >= w[1] && t < w[2]) { const k = (t - w[1]) / Math.max(0.08, w[2] - w[1]); return 0.25 + 0.75 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round(w[0].length / 3)))); } return 0; };
const hit = (t, list, dur = 0.35) => { let k = 0; for (const x of list) { const e = t - x; if (e >= 0 && e < dur) k = Math.max(k, Math.exp(-e * 12) * Math.cos(e * 38)); } return k; };
const flashAt = (t) => { const e = t - TM.ev.flash; if (e < 0 || e > 0.9) return 0; return (e < 0.07 ? 1 : Math.exp(-(e - 0.07) * 5)) * (e > 0.13 && e < 0.2 ? 0.25 : 1); };

function frame(t) {
  const s = shotAt(t), u = (t - s.a) / (s.b - s.a), k = (s.ease || sm)(u), ev = TM.ev;
  const c = { p: L3(s.c0.p, s.c1.p, k), l: L3(s.c0.l, s.c1.l, k), fov: lerp(s.c0.fov, s.c1.fov, k) };
  cam.position.set(...c.p); cam.up.set(...(s.c0.up || [0, 1, 0])); cam.lookAt(...c.l); cam.fov = c.fov; cam.updateProjectionMatrix();
  INT.visible = s.set === "int"; LAN.visible = s.set === "lan"; EXT.visible = s.set === "ext";
  const fl = flashAt(t);
  // ---- light rig per set ----
  if (s.set === "int") {
    scene.background = new THREE.Color(0x07060a); scene.fog = new THREE.FogExp2(0x0b0910, 0.028);
    hemi.color.set(0x5a6a9a); hemi.groundColor.set(0x2a1c18); hemi.intensity = 0.95; moon.intensity = 0; rim.intensity = 0;
    const gut = 1 - 0.3 * hit(t, [...ev.kn0], 0.4);
    lampL.intensity = (24 + 1.2 * Math.sin(t * 13) + 0.8 * Math.sin(t * 29)) * gut; lampSpr.material.opacity = 0.7 * gut;
    WINS.forEach((w) => w.material.color.setRGB(0.15 + fl * 1.5, 0.2 + fl * 1.6, 0.37 + fl * 2));
  } else if (s.set === "ext") {
    scene.background = new THREE.Color(0x0a1024).lerp(new THREE.Color(0x8aa0d8), fl * 0.8); scene.fog = new THREE.FogExp2(0x101830, 0.012 - fl * 0.006);
    hemi.color.set(0x6a7fb8); hemi.groundColor.set(0x101420); hemi.intensity = 0.7 + fl * 4; moon.intensity = 1.0 + fl * 6;
    moon.position.copy(cam.position).add(V(-40, 60, -30)); moon.target.position.set(...c.l); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); moon.shadow.camera.updateProjectionMatrix();
    updSea(t); BEAM.rotation.y = t * 0.8;
    const cp = 0.5 + 0.5 * cl((t - ev.flash) / 1.0); CLIMB.position.set(0, 9 + cp * 1.5, 3.1 - 9 * 0.034); CLIMB.rotation.set(-0.08, 0, Math.sin(t * 2) * 0.05);
    CLIMB.visible = s.id === "climb";
    const mh = seaH(70, -40, t); MAR.position.y = mh - 0.4; MAR.rotation.set(Math.sin(t * 0.9) * 0.12, 0.6, Math.sin(t * 1.2 + 1) * 0.16);
    for (let i = 0; i < 3; i++) { const cg = MAR.userData["c" + i]; if (i === 1) { const wv = Math.sin(t * 6); pose(cg, { lS: [-2.6 + wv * 0.25, 0.3], rS: [-2.6 - wv * 0.25, -0.3], lE: -0.2, rE: -0.2, head: [-0.3, 0] }, t); } else pose(cg, i ? P.lookUp : { lS: [-1.2, 0.2], rS: [-0.4, -0.2], lE: -0.6, rE: -0.3, head: [-0.1, 0] }, t); face(cg, "fear", t, 0, [0, 0.5], i + 40); }
  } else {
    scene.background = new THREE.Color(0x141c38); scene.fog = null;
    hemi.color.set(0x6a7aaa); hemi.groundColor.set(0x2a1c18); hemi.intensity = 0.9; moon.intensity = 0;
    const kk = hit(t, ev.glass, 0.5), fade = cl((t - ev.glass[2] - 0.2) / 0.6);
    lanL.intensity = (18 + 1.5 * Math.sin(t * 9)) * (1 - 0.6 * kk) * (1 - 0.35 * fade * (0.5 + 0.5 * Math.sin(t * 23)));
    coreGlow.material.opacity = 0.6 * (1 - 0.5 * kk);
    LENS.rotation.y = t * 0.6;
    const pane = PANES[0]; const ck = pane.children[1];
    let crack = 0; ev.glass.forEach((g, i) => { if (t > g) crack = (i + 1) / 3; }); redrawCrack(crack);
    pane.position.x = Math.cos(0) * GLR + kk * 0.03;
    // the dark mass presses against pane 0 (it sits just outside the glass)
    const near = eo((t - ev.glass[0] + 0.3) / 0.6);
    THING.position.set(GLR + 1.9 - near * 1.05 + kk * 0.06, 1.0 + Math.sin(t * 0.7) * 0.05, 0.1); THING.rotation.set(0, 0, Math.sin(t * 0.5) * 0.04); THING.visible = t > ev.glass[0] - 0.4;
    void ck;
  }
  updRain(t, s.set !== "int", s.id === "climb" ? 40 : 26);
  // ---- interior acting ----
  if (s.set === "int") {
    // door: knocks on frame one (3), stillness after
    const kd = hit(t, ev.kn0); DOOR.position.z = kd * 0.04; DOOR.rotation.y = -kd * 0.01;
    // climbing knocks burst dust off the wall, rising
    for (let i = 0; i < DUST.length; i++) { const d = DUST[i]; d.material.opacity = 0; d.position.y = -50; }
    ev.climb.forEach((kt, n) => { const e = t - kt; if (e < 0 || e > 1.6) return; const y = 2.2 + n * 1.8, a = KNOCK_A;
      for (let q = 0; q < 10; q++) { const d = DUST[(n * 10 + q) % DUST.length]; const r = RAD - 0.1 - e * (0.4 + hash(q) * 0.8); const aa = a + (hash(q + n) - 0.5) * 0.3; d.position.set(Math.cos(aa) * r, y + (hash(q * 3) - 0.5) * 0.4 - e * e * 1.2, Math.sin(aa) * r); d.material.opacity = 0.85 * (1 - e / 1.6); d.scale.setScalar(0.6 + e * 1.5); } });
    // puddle grows (it slid in with the drawing)
    puddle.scale.set(0.9, 0.5, 1);
    // ---- Walt ----
    const wTalk = 0;
    let wp = V(1.3, 0, 1.6), wr = -2.5, wpose = P.stand, wface = "worry", wlook = [0, 0];
    if (t < T("h2")) { wp = V(0.75, 0, -1.3); wr = Math.PI; wpose = lerpPose(P.stand, P.flinch, hit(t, ev.kn0, 0.6)); wface = "fear"; }
    else if (t < T("s1")) { wp = V(0.75, 0, -1.3); wr = Math.PI - 0.3; wpose = lerpPose(P.stand, P.lookUp, eo((t - T("h2")) / 0.6)); wface = "fear"; wlook = [0, 1]; }
    else if (t < T("s2")) { wp = V(0.72, 0, 0.3); wr = Math.PI / 2 + 0.2; wpose = P.lean; wface = "worry"; wlook = [0.3, -0.3]; }
    else if (t < T("d1")) { wp = V(0.3, 0, -0.3); wr = Math.PI - 0.2; wpose = lerpPose(P.stand, P.lookUp, eo((t - T("s2") - 0.6) / 0.8)); wface = "fear"; wlook = [0, 1]; }
    else if (t < T("m1")) {   // walk to the door, crouch, pick up the drawing, stand holding it
      const t0 = T("d1"), wk = eio((t - t0) / 1.1); wp = V(0.3, 0, -0.3).lerp(V(0.2, 0, -2.25), wk); wr = Math.PI;
      if (wk < 1) wpose = walkPose((t - t0) * 1.8, 1); else { const cr = cl((t - t0 - 1.1) / 0.35), up = cl((t - T("d2") + 0.25) / 0.5); wpose = lerpPose(lerpPose(P.stand, P.crouch, sm(cr)), P.hold, sm(up)); }
       wface = t > ev.mira - 0.1 ? "shock" : "worry"; wlook = [0, -0.8];
    } else if (t < T("m2")) { wp = V(0.2, 0, -2.25); wr = -0.75; wpose = lerpPose(P.hold, P.stand, eo((t - T("m1")) / 0.3)); wface = "shock"; wlook = [-0.8, 0]; }
    else if (t < T("r1")) { wp = V(0.3, 0, -1.9); wr = -0.9; wpose = P.stand; wface = "worry"; wlook = [-0.7, -0.3]; }
    else { wp = V(0.15, 0, -1.6); wr = -0.5; wpose = P.lookUp; wface = "fear"; wlook = [0, 1]; }
    WALT.visible = s.id !== "drawing";
    WALT.position.copy(wp); WALT.rotation.y = wr; pose(WALT, wpose, t); face(WALT, wface, t, wTalk, wlook, 3);
    // ---- Mac: on the stairs; stands for the drawing, then sits and cries ----
    const st = stepAt(1, 2.5); let mp = V(st.x, st.y - 0.5, st.z), mr = Math.atan2(-st.x, -st.z), mpose = P.sit, mface = "grim", mlook = [0, -0.5], mtalk = 0;
    if (t >= T("m1") - 0.6 && t < T("m2") + 0.4) { const up = eo((t - T("m1") + 0.6) / 0.5); mp = V(-1.0, 0, -0.6); mr = 2.51; mpose = lerpPose(P.stand, P.hold, up); mface = "sad"; mlook = [0, -0.7]; mtalk = talkAt(t, "m1"); }
    else if (t >= T("m2") + 0.4) { mpose = t > wt("m2", "now") ? P.sitBow : P.sit; mface = "weep"; mlook = [0, -1]; }
    if (t >= T("r1")) { mpose = P.sit; mface = "sad"; mlook = [0, 1]; mpose = lerpPose(P.sit, { ...P.sit, head: [-0.5, 0] }, eo((t - T("r1") - 0.3) / 0.8)); }
    MAC.position.copy(mp); MAC.rotation.y = mr; pose(MAC, mpose, t); face(MAC, mface, t, mtalk, mlook, 9);
    const j = MAC.userData.j; j.tears.forEach((tr, i) => { const on = mface === "weep"; tr.visible = on; if (on) { const ph = ((t * 0.7 + i * 0.5) % 1); tr.position.set((i ? 1 : -1) * 0.085, 0.2 - ph * 0.12, 0.205); tr.scale.setScalar(1 - ph * 0.4); } });
    // the drawing: on the floor, in Walt's hands, then Mac's hands
    PAPER.visible = true;
    if (t < T("d2") - 0.25) { PAPER.position.set(0.15, 0.02, -RAD + 0.75); PAPER.rotation.set(-Math.PI / 2, 0, 0.4); }
    else {
      const holder = t >= T("m1") - 0.25 && t < T("m2") + 0.4 ? MAC : t >= T("m2") + 0.4 ? MAC : WALT;
      const hj = holder.userData.j; holder.updateMatrixWorld(true);
      const a = new THREE.Vector3(), b = new THREE.Vector3(); hj.lHand.getWorldPosition(a); hj.rHand.getWorldPosition(b);
      const mid = a.add(b).multiplyScalar(0.5); const fwd = V(Math.sin(holder.rotation.y), 0, Math.cos(holder.rotation.y));
      PAPER.position.copy(mid).addScaledVector(fwd, 0.05).add(V(0, holder === MAC ? -0.18 : 0.1, 0)); PAPER.rotation.set(0, holder.rotation.y + Math.PI, 0); PAPER.rotateX(holder === WALT ? 0.45 : 0.3);
      if (t >= T("m2") + 0.4) { PAPER.position.copy(mid).addScaledVector(fwd, 0.08).add(V(0, 0.05, 0)); PAPER.rotation.set(0, holder.rotation.y + Math.PI, 0); PAPER.rotateX(0.9); }
    }
    if (s.id === "drawing") { PAPER.position.set(0.2 + Math.sin(t * 7) * 0.004, 1.2 + Math.sin(t * 5.3) * 0.004, -2.72); PAPER.rotation.set(-0.5, 0, 0.04 * Math.sin(t * 1.3)); }
    const rk = cl((t - T("s1")) / 0.2) * (t < T("s2") ? 1 : 0); dial.material.color.setRGB(0.6 + 0.4 * rk, 1, 0.7 + 0.3 * rk); dialGlow.material.opacity = 0.2 + 0.7 * rk * (0.8 + 0.2 * Math.sin(t * 40));
    hatchGlow.material.opacity = 0.8 * (t >= T("r1") ? 1 : 1);
  } else PAPER.visible = false;
  composer.render();
  return s.id;
}
let crackK = -1; function redrawCrack(k) { if (k === crackK) return; crackK = k; redraw(crackT, k); }
window.setTiming = (t) => { TM = t; buildShots(); };
window.frame = (t) => frame(t);
window.FONTOK = () => redraw(drawT, 1);
window.READY = 1;
