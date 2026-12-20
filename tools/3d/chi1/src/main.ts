// "The Hotel That Went Up With the Guests Inside" — cartoon-3d-short painted look (ink, lens, bloom, NEUTRAL, grade)
// on a plain three.js page, frame(t) driven. 2D toon.ts cards for people, flat-shaded painted world.
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BlendFunction } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES } from "./grade";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { cardShade, CARD_K } from "./cardshade";
import { LIGHTS } from "./lights";
import { Pen, bodyFront, Outfit, FrontOpts } from "./toon";
import { ctex, rep, planksHD, cloudHD, CLOUD_DAY, CLOUD_GOLD } from "./paint";

const W = 1080, H = 1920;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const back = (x: number) => { x = cl(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------------- renderer + post ----------------
const canvas = document.getElementById("c") as HTMLCanvasElement;
const R = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, W / H, 0.15, 2000); cam.layers.enable(NOINK);
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
composer.addPass(new RenderPass(scene, cam));
composer.addPass(new InkPass(scene, cam));
const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
composer.addPass(new EffectPass(cam, lens.pre)); composer.addPass(new EffectPass(cam, lens.main));
const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, radius: 0.6 } as any);
const grade = new GradeEffect(GRADES.day, 1);
composer.addPass(new EffectPass(cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade));
composer.setSize(W, H, false);

// ---------------- light ----------------
const sun = new THREE.DirectionalLight(0xffffff, 2.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xdcecff, 0xb49a78, 0.55); scene.add(hemi);
type LP = typeof LIGHTS.day;
const DAY: LP = { ...LIGHTS.day };
const GLOOM: LP = { ...LIGHTS.day, lit: [0.95, 0.92, 0.88], shade: [0.26, 0.26, 0.32], charTint: [0.86, 0.84, 0.86] };
const ROOM: LP = { ...LIGHTS.day, lit: [1.45, 1.25, 0.95], shade: [0.34, 0.27, 0.3], lift: [0.06, 0.05, 0.06], charTint: [1.04, 0.95, 0.86] };
const GOLD: LP = { ...LIGHTS.golden };

// ---------------- materials / helpers ----------------
const MC = new Map<string, THREE.Material>();
const lam = (key: string, p: THREE.MeshLambertMaterialParameters) => { let m = MC.get(key); if (!m) { m = twoTone(new THREE.MeshLambertMaterial(p)); MC.set(key, m); } return m; };
const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rb: number, h: number, n = 12) => new THREE.CylinderGeometry(rt, rb, h, n);
const tx = ctex;

// mud street with ruts and puddles
const mudT = tx("mud", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a5a3c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,40,25" : "150,115,80"},${0.12 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 70, 8 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 4; k++) { const y = 200 + k * 200 + r() * 40; g.strokeStyle = "rgba(55,36,22,0.5)"; g.lineWidth = 12; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + k) * 10); g.stroke(); }
});
const puddleT = tx("puddles", 1024, 1024, (g, r) => { g.clearRect(0, 0, 1024, 1024); for (let i = 0; i < 18; i++) { const x = r() * 1024, y = r() * 1024, w = 40 + r() * 120; g.fillStyle = "rgba(60,48,30,0.92)"; g.beginPath(); g.ellipse(x, y, w, w * 0.4, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(170,190,200,0.35)"; g.beginPath(); g.ellipse(x - w * 0.2, y - 4, w * 0.4, w * 0.1, 0, 0, 7); g.fill(); } });
const brickCols = ["#b5583a", "#a84f36", "#bd6444", "#9c4a33", "#c16b4a"];
type FacOpt = { wall: string; storeys: number; cols: number; sign?: string; signCol?: string; guests?: boolean; trim?: string; shop?: boolean; seed: number };
const facadeTex = (key: string, wm: number, hm: number, o: FacOpt) => tx("fac" + key, Math.round(wm * 40), Math.round(hm * 40), (g, r) => {
  const Wp = wm * 40, Hp = hm * 40, sh = Hp / o.storeys;
  g.fillStyle = o.wall; g.fillRect(0, 0, Wp, Hp);
  for (let y = 0, row = 0; y < Hp; y += 4, row++) for (let x = -(row % 2) * 5; x < Wp; x += 10) { g.fillStyle = brickCols[Math.floor(r() * 5)]; g.globalAlpha = 0.28; g.fillRect(x, y, 9, 3); }
  g.globalAlpha = 1;
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "40,20,15" : "255,230,200"},${0.04 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * Wp, r() * Hp, 30 + r() * 60, 20 + r() * 40, 0, 0, 7); g.fill(); }
  const cw = Wp / o.cols;
  for (let s = 0; s < o.storeys; s++) {
    const y0 = Hp - (s + 1) * sh;
    g.fillStyle = o.trim || "#e8dcc4"; g.fillRect(0, y0 + sh - 6, Wp, 6);
    for (let c = 0; c < o.cols; c++) {
      const x = c * cw + cw * 0.28, w = cw * 0.44, y = y0 + sh * 0.18, h = sh * 0.62;
      if (s === 0 && o.shop) { // shop front: big glass + door
        g.fillStyle = "#3a2a20"; g.fillRect(c * cw + 6, y0 + sh * 0.12, cw - 12, sh * 0.88);
        g.fillStyle = "#6f8fa8"; g.fillRect(c * cw + 12, y0 + sh * 0.18, cw - 24, sh * 0.5); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(c * cw + 16, y0 + sh * 0.2, 10, sh * 0.45);
        continue;
      }
      g.fillStyle = o.trim || "#e8dcc4"; g.fillRect(x - 5, y - 6, w + 10, h + 12);
      const lit = r() < 0.25; g.fillStyle = lit ? "#f2d79a" : "#3e5466"; g.fillRect(x, y, w, h);
      g.strokeStyle = "#e8dcc4"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke();
      if (o.guests && !lit && r() < 0.35) { // a guest silhouette at the window
        g.fillStyle = "rgba(30,25,30,0.8)"; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.42, w * 0.16, 0, 7); g.fill(); g.fillRect(x + w * 0.28, y + h * 0.55, w * 0.44, h * 0.45);
        if (r() < 0.5) { g.fillRect(x + w * 0.34, y + h * 0.12, w * 0.32, h * 0.18); }
      }
    }
  }
  g.fillStyle = o.trim || "#e8dcc4"; g.fillRect(0, 0, Wp, 14); g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, 14, Wp, 4);
  if (o.sign) { const sy = Hp - sh + 4; g.fillStyle = o.signCol || "#2b3a2a"; g.fillRect(Wp * 0.1, sy, Wp * 0.8, sh * 0.13); g.fillStyle = "#f1dfb0"; g.font = `bold ${Math.round(sh * 0.1)}px Georgia`; g.textAlign = "center"; g.fillText(o.sign, Wp / 2, sy + sh * 0.105); }
});
const M = {
  mud: lam("mud", { map: rep(mudT, 6, 2) }),
  plank: lam("plank", { map: rep(planksHD(), 8, 1) }),
  wood: lam("wood", { color: "#8a6440" }), woodD: lam("woodD", { color: "#5e4229" }), iron: lam("iron", { color: "#3a3d46" }),
  dirt: lam("dirt", { map: rep(mudT, 4, 1), color: "#c9a27a" }), pipe: lam("pipe", { color: "#9a6a48" }),
  roof: lam("roof", { color: "#4b4552" }), frame: lam("frame", { color: "#d9cbb0" }), white: lam("white", { color: "#efe8da" }),
  lake: lam("lake", { color: "#4f86b8" }), reed: lam("reed", { color: "#7f8f4a" }), grass: lam("grass", { color: "#93a356" }),
  rail: lam("railM", { color: "#6a5a4e" }), green: lam("pgreen", { color: "#2f4a3a" }), gold: lam("gold", { color: "#c9a24e" }),
};

// ---------------- sky ----------------
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { cTop: { value: untone("#4f8cdb") }, cHor: { value: untone("#cfe0f2") } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform vec3 cTop; uniform vec3 cHor; varying vec3 vP; void main(){ float e = clamp(vP.y,0.0,1.0); gl_FragColor = vec4(mix(cHor, cTop, smoothstep(0.0,0.4,e)),1.0); }" });
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat); sky.layers.set(NOINK); scene.add(sky);
const clouds: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), new THREE.MeshBasicMaterial({ map: cloudHD(i + 2, CLOUD_DAY), transparent: true, depthWrite: false, fog: false })); const a = (i / 10) * Math.PI * 2; m.position.set(Math.sin(a) * 700, 120 + (i % 3) * 50, Math.cos(a) * 700); m.layers.set(NOINK); scene.add(m); clouds.push(m); }

// ---------------- the street ----------------
const CITY = new THREE.Group(); scene.add(CITY);
add(CITY, new THREE.PlaneGeometry(600, 400).rotateX(-Math.PI / 2), M.mud, 0, 0, 0, 0, false);
const puddles = new THREE.Mesh(new THREE.PlaneGeometry(140, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(puddleT, 6, 1), transparent: true, depthWrite: false, color: untone("#cfc4b4") }));
puddles.position.y = 0.025; puddles.layers.set(NOINK); CITY.add(puddles);
for (const z of [-5.7, 5.7]) add(CITY, box(150, 0.25, 1.4), M.plank, 0, 0.12, z, 0);
// lake to the east + reeds (the swamp)
add(CITY, new THREE.PlaneGeometry(600, 900).rotateX(-Math.PI / 2), M.lake, 380, 0.05, 0, 0, false);
const REEDS = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 1.4, 4), M.reed, 500); REEDS.castShadow = true;
{ const m4 = new THREE.Matrix4(); for (let i = 0; i < 500; i++) { const x = 80 + hash(i) * 90, z = (hash(i + 7) - 0.5) * 220; m4.makeTranslation(x, 0.6, z); REEDS.setMatrixAt(i, m4); } CITY.add(REEDS); }
// buildings
type Bld = { g: THREE.Group; lift: THREE.Group; w: number; d: number; h: number; jacks: THREE.InstancedMesh; rods: THREE.InstancedMesh; cribs: THREE.Group; x: number; z: number };
const BLD: Record<string, Bld> = {};
const building = (name: string, x: number, z: number, w: number, d: number, o: FacOpt, face = 1) => {
  const sh = 3.3, h = o.storeys * sh; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face > 0 ? 0 : Math.PI; CITY.add(g);
  const lift = new THREE.Group(); g.add(lift);
  const fm = lam("facM" + name, { map: facadeTex(name, w, h, o) });
  const sideM = lam("side" + name, { color: o.wall });
  const b = add(lift, box(w, h, d), [sideM, sideM, M.roof, sideM, fm, sideM] as any, 0, h / 2, -d / 2);
  add(lift, box(w + 0.6, 0.5, 0.6), M.frame, 0, h + 0.1, 0.1);              // cornice
  add(lift, box(w, 0.35, d), M.woodD, 0, -0.17, -d / 2);                    // the sill the jacks push on
  void b;
  const n = Math.round(w / 1.2);
  const jacks = new THREE.InstancedMesh(cyl(0.16, 0.22, 0.5, 8), M.iron, n), rods = new THREE.InstancedMesh(cyl(0.05, 0.05, 1, 6), M.iron, n);
  jacks.castShadow = rods.castShadow = true;
  const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { m4.makeTranslation(-w / 2 + 0.6 + i * 1.2, 0.25, 0.25); jacks.setMatrixAt(i, m4); }
  g.add(jacks); g.add(rods);
  const cribs = new THREE.Group(); g.add(cribs);
  for (let i = 0; i < Math.round(w / 4); i++) { const cx = -w / 2 + 2 + i * 4; for (let k = 0; k < 6; k++) { const bm = add(cribs, box(k % 2 ? 0.25 : 1.2, 0.25, k % 2 ? 1.2 : 0.25), M.wood, cx, 0.125 + k * 0.25, -0.8); bm.userData.k = k; } }
  BLD[name] = { g, lift, w, d, h, jacks, rods, cribs, x, z };
  return BLD[name];
};
const setLift = (b: Bld, y: number, spin = 0) => {
  b.rods.visible = y > 0.02;
  b.lift.position.y = y; const n = b.jacks.count, m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const hgt = Math.max(0.02, y + 0.05); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), spin + i); m4.compose(V(-b.w / 2 + 0.6 + i * 1.2, 0.5 + hgt / 2 - 0.02, 0.25), q, V(1, hgt, 1)); b.rods.setMatrixAt(i, m4); }
  b.rods.instanceMatrix.needsUpdate = true;
  b.cribs.children.forEach((c) => { c.visible = (c.userData.k + 1) * 0.25 <= y + 0.1; });
};
// Lake Street row (west), the Tremont House (centre), more of town east; south side faces north
const SHOPS = ["DRY GOODS", "HATS & CAPS", "HARDWARE", "DRUGGIST", "BOOKS"];
SHOPS.forEach((s, i) => building("shop" + i, -62 + i * 9.2, -6.4, 9, 12, { wall: ["#b5583a", "#c9b08a", "#a84f36", "#d8c8a8", "#9c4a33"][i], storeys: 4 + (i % 2), cols: 3, sign: s, signCol: ["#2b3a2a", "#3a2430", "#24304a", "#4a3a20", "#2b3a2a"][i], shop: true, seed: i }));
const TREMONT = building("tremont", 6, -6.4, 26, 16, { wall: "#c9a986", storeys: 6, cols: 9, sign: "TREMONT HOUSE", signCol: "#3a2a20", guests: true, trim: "#efe3c8", seed: 9 });
for (let i = 0; i < 4; i++) building("east" + i, 26 + i * 9.5, -6.4, 9, 12, { wall: ["#a84f36", "#d0b894", "#9c4a33", "#b5583a"][i], storeys: 3 + (i % 3), cols: 3, shop: true, seed: 20 + i });
for (let i = 0; i < 12; i++) if (i < 6 || i > 8) building("south" + i, -66 + i * 10.5, 6.4, 10, 10, { wall: ["#b5583a", "#d8c8a8", "#a84f36", "#c9b08a"][i % 4], storeys: 2 + (i % 3), cols: 3, shop: true, seed: 40 + i }, -1);
for (const b of Object.values(BLD)) setLift(b, 0);
// wooden frame houses on the swamp edge (aerial)
for (let i = 0; i < 40; i++) { const x = -120 + hash(i) * 190, z = 24 + hash(i + 3) * 110 * (hash(i + 9) < 0.5 ? 1 : -1.3); if (Math.abs(z) < 16) continue; const hs = add(CITY, box(6, 4, 7), lam("house" + (i % 3), { color: ["#d8cbb0", "#b8a888", "#c9b99a"][i % 3] }), x, 2, z, hash(i) * 0.3); hs.castShadow = true; add(CITY, new THREE.ConeGeometry(5, 2.5, 4).rotateY(Math.PI / 4), M.roof, x, 5.2, z, hash(i) * 0.3); }
// the sewer pipe + the new raised street
const PIPE = new THREE.Group(); CITY.add(PIPE);
for (let i = 0; i < 20; i++) { const p = add(PIPE, new THREE.CylinderGeometry(0.55, 0.55, 3.8, 14).rotateZ(Math.PI / 2), M.pipe, -38 + i * 4, 0.55, 0); p.userData.i = i; add(p, new THREE.CylinderGeometry(0.62, 0.62, 0.3, 14).rotateZ(Math.PI / 2), M.woodD, 1.9, 0, 0); }
const DIRT = add(CITY, box(80, 1, 10.2), M.dirt, 0, 0.5, 0, 0); DIRT.scale.y = 0.001;
const NEWWALK = add(CITY, box(80, 0.25, 1.4), M.plank, 0, 0, -5.7, 0); NEWWALK.visible = false;

// ---------------- cards ----------------
const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const blank = new THREE.CanvasTexture(document.createElement("canvas"));
const TC = new Map<string, { tex: THREE.CanvasTexture; used: number }>(); let frameNo = 0;
const cardTex = (key: string, k: number, draw: (p: Pen) => void) => {
  const e = TC.get(key); if (e) { e.used = frameNo; return e.tex; }
  const cv = document.createElement("canvas"); cv.width = Math.round(600 * k); cv.height = Math.round(1000 * k);
  const g = cv.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); draw(new Pen(g));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TC.set(key, { tex: t, used: frameNo });
  if (TC.size > 40) for (const [kk, v] of TC) if (v.used < frameNo) { v.tex.dispose(); TC.delete(kk); }
  return t;
};
const _q = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _wp = new THREE.Vector3();
const faceCam = (m: THREE.Object3D) => { m.parent!.updateMatrixWorld(); m.getWorldPosition(_wp); _q.setFromAxisAngle(V(0, 1, 0), Math.atan2(cam.position.x - _wp.x, cam.position.z - _wp.z)); m.parent!.getWorldQuaternion(_qp); m.quaternion.copy(_qp.invert().multiply(_q)); };
const blobMat = new THREE.MeshBasicMaterial({ map: tx("blob", 128, 128, (g) => { const r2 = g.createRadialGradient(64, 64, 6, 64, 64, 62); r2.addColorStop(0, "rgba(90,70,80,1)"); r2.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = r2; g.fillRect(0, 0, 128, 128); }),
  depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const pxu = (r: THREE.WebGLRenderer) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : H) / 1920; };
class Card {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; o: Outfit; seed: number; blob: THREE.Mesh;
  constructor(parent: THREE.Object3D, o: Outfit, seed: number) {
    this.o = o; this.seed = seed;
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat); this.mesh.customDepthMaterial = this.dmat; this.mesh.onBeforeRender = pxu;
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK); parent.add(this.mesh);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobMat); this.blob.layers.set(NOINK); parent.add(this.blob);
  }
  pose(x: number, y: number, z: number, opts: FrontOpts, k = 1, scale = 1, extra?: (g: CanvasRenderingContext2D) => void, ek = "") {
    const key = this.seed + "|" + k + "|" + JSON.stringify(opts) + ek;
    const t = cardTex(key, k, (p) => { bodyFront(p, this.o, { seed: this.seed, light: -2.3, ...opts }); if (extra) extra(p.g); });
    this.mat.map = t; this.dmat.map = t; this.mesh.visible = true; this.mesh.position.set(x, y, z); this.mesh.scale.setScalar(scale); faceCam(this.mesh);
    this.blob.visible = true; this.blob.position.set(x, y + 0.03, z); this.blob.scale.set(0.95 * scale, 1, 0.5 * scale);
  }
  hide() { this.mesh.visible = false; this.blob.visible = false; }
}
class Fx {
  mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, map: THREE.Texture, w: number, h: number) { const m = cardShade(new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide })); this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), m); this.mesh.layers.set(NOINK); this.mesh.onBeforeRender = pxu; this.mesh.castShadow = true; parent.add(this.mesh); }
  at(x: number, y: number, z: number) { this.mesh.visible = true; this.mesh.position.set(x, y, z); faceCam(this.mesh); }
}
const FOLK: Outfit[] = [
  { jacket: "#3a3a48", pants: "#2a2a30", boots: "#1e1a1a", hat: "tophat", cap: "#1e1e24", chops: "#5a3a28", skin: "#f1cdb0" },
  { jacket: "#6a4a3a", pants: "#3a3030", boots: "#1e1a1a", hat: "bowler", cap: "#2a2420", moustache: "#3a2a20", skin: "#eec4a2" },
  { jacket: "#7a3a4a", pants: "#3a3030", boots: "#1e1a1a", hat: "bonnet", cap: "#e8dcc4", dress: "#7a3a4a", skin: "#f6d6bd" },
  { jacket: "#4a5a7a", pants: "#2a2a30", boots: "#1e1a1a", hat: "cap", cap: "#3a3a48", skin: "#e9c09c", beard: "#6a4a30" },
] as Outfit[];
const WORKER: Outfit = { jacket: "#8a6a48", pants: "#4a4a58", boots: "#2a2220", hat: "cap", cap: "#5a4a3a", skin: "#eec4a2", moustache: "#4a3020" } as Outfit;
const ENGINEER: Outfit = { jacket: "#2e3a4e", pants: "#2a2a30", boots: "#1e1a1a", hat: "tophat", cap: "#1e1e24", chops: "#c9c0b0", skin: "#f1cdb0", glasses: true } as Outfit;
const PATRON: Outfit = { jacket: "#5a2e3a", pants: "#2a2a30", boots: "#1e1a1a", hat: "tophat", cap: "#1e1e24", chops: "#7a5a3a", skin: "#f3cba8", monocle: true, build: "stout" } as Outfit;
const PULLMAN: Outfit = { jacket: "#24304a", pants: "#2a2a30", boots: "#1e1a1a", hat: "bowler", cap: "#1e1e24", moustache: "#3a2a20", beard: "#3a2a20", skin: "#f3cba8", tie: "#8a2a2a" } as Outfit;
const workers: Card[] = []; for (let i = 0; i < 16; i++) workers.push(new Card(CITY, WORKER, 100 + i));
const folk: Card[] = []; for (let i = 0; i < 8; i++) folk.push(new Card(CITY, FOLK[i % 4], 200 + i));
const engineer = new Card(CITY, ENGINEER, 300), patron = new Card(CITY, PATRON, 301), pullman = new Card(CITY, PULLMAN, 302);
// drawn props
const pigT = tx("pig", 256, 200, (g) => { g.lineWidth = 7; g.strokeStyle = "#241726"; g.fillStyle = "#e9a2a0"; g.beginPath(); g.ellipse(120, 110, 80, 50, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(205, 100, 30, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#d98a88"; g.beginPath(); g.ellipse(230, 104, 12, 10, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#241726"; g.beginPath(); g.arc(205, 88, 5, 0, 7); g.fill(); for (const x of [70, 100, 150, 175]) { g.fillStyle = "#e9a2a0"; g.fillRect(x, 145, 14, 35); g.strokeRect(x, 145, 14, 35); } g.fillStyle = "#6a4a30"; g.fillRect(0, 165, 256, 35); });
const PIG = new Fx(CITY, pigT, 1.4, 1.1);
const cartT = tx("cart", 512, 300, (g) => { g.lineWidth = 8; g.strokeStyle = "#241726"; g.fillStyle = "#8a5a36"; g.fillRect(60, 80, 360, 110); g.strokeRect(60, 80, 360, 110); g.fillStyle = "#c9a26a"; for (let i = 0; i < 5; i++) { g.fillRect(70 + i * 70, 50, 50, 40); g.strokeRect(70 + i * 70, 50, 50, 40); } g.fillStyle = "#6a4a30"; g.beginPath(); g.arc(130, 220, 70, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(370, 220, 70, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#5e4229"; g.fillRect(0, 230, 512, 70); });
const CART = new Fx(CITY, cartT, 3.4, 2.0);
const planT = tx("plan", 400, 300, (g) => { g.fillStyle = "#e9dcbc"; g.fillRect(0, 0, 400, 300); g.strokeStyle = "#2a4a7a"; g.lineWidth = 4; g.strokeRect(10, 10, 380, 280); g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(30, 60 + i * 45); g.lineTo(370, 60 + i * 45); g.stroke(); } g.setLineDash([10, 8]); g.strokeStyle = "#7a2a2a"; g.beginPath(); g.moveTo(30, 150); g.lineTo(370, 150); g.stroke(); g.setLineDash([]); g.fillStyle = "#2a4a7a"; g.font = "bold 26px Georgia"; g.fillText("SEWERAGE", 130, 40); });
const wreathT = tx("wreath", 200, 200, (g) => { g.lineWidth = 22; g.strokeStyle = "#1c1c22"; g.beginPath(); g.arc(100, 100, 60, 0, 7); g.stroke(); g.fillStyle = "#1c1c22"; g.beginPath(); g.moveTo(90, 150); g.lineTo(70, 195); g.lineTo(100, 175); g.lineTo(130, 195); g.lineTo(110, 150); g.fill(); });
const WREATH = new Fx(CITY, wreathT, 0.8, 0.8);
// flies over the sewage
const FLIES = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 4, 3), new THREE.MeshBasicMaterial({ color: 0x111111 }), 40); FLIES.layers.set(NOINK); CITY.add(FLIES);

// ---------------- the hotel dining room ----------------
const ROOMG = new THREE.Group(); ROOMG.position.set(500, 0, 0); scene.add(ROOMG);
const wallT = tx("wallpaper", 512, 512, (g, r) => { g.fillStyle = "#6a8a6a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#7f9f7c"; for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 * 32; x < 512; x += 64) { g.beginPath(); g.ellipse(x, y, 10, 18, 0, 0, 7); g.fill(); } g.fillStyle = "rgba(0,0,0,.05)"; for (let i = 0; i < 40; i++) g.fillRect(r() * 512, 0, 2, 512); });
const wallM = lam("wallM", { map: rep(wallT, 3, 1.5) });
add(ROOMG, box(10, 4, 0.2), wallM, 0, 2, -3); add(ROOMG, box(0.2, 4, 8), wallM, -5, 2, 1); add(ROOMG, box(0.2, 4, 8), wallM, 5, 2, 1);
add(ROOMG, box(10, 0.1, 8), lam("rug", { color: "#7a2e30" }), 0, 0, 1, 0, false); add(ROOMG, box(10, 0.1, 8), M.frame, 0, 4, 1, 0, false);
// window in the back wall with the street outside sinking
const WINV = new THREE.Group(); WINV.position.set(1.6, 0, -3.3); ROOMG.add(WINV);
const outsideT = tx("outside", 512, 1024, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#8fb8e6"); gr.addColorStop(0.5, "#cfe0f2"); gr.addColorStop(0.5, "#b5583a"); gr.addColorStop(1, "#9c4a33"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024); for (let y = 560; y < 1024; y += 120) for (let x = 30; x < 512; x += 140) { g.fillStyle = "#e8dcc4"; g.fillRect(x - 6, y - 6, 72, 92); g.fillStyle = "#3e5466"; g.fillRect(x, y, 60, 80); } });
const OUT = add(WINV, new THREE.PlaneGeometry(2.2, 4.4), new THREE.MeshBasicMaterial({ map: outsideT }), 0, 2, -0.2, 0, false); OUT.layers.set(NOINK);
add(ROOMG, box(2.6, 0.18, 0.3), M.frame, 1.6, 0.8, -2.85); add(ROOMG, box(2.6, 0.18, 0.3), M.frame, 1.6, 3.2, -2.85); for (const x of [0.3, 2.9]) add(ROOMG, box(0.18, 2.6, 0.3), M.frame, x, 2, -2.85); add(ROOMG, box(0.08, 2.4, 0.1), M.frame, 1.6, 2, -2.85); add(ROOMG, box(2.4, 0.08, 0.1), M.frame, 1.6, 2, -2.85);
// table, cups, teapot, chandelier
add(ROOMG, box(2.6, 0.08, 1.4), lam("cloth", { color: "#f2ece0" }), -0.4, 0.86, 0.2); for (const [dx, dz] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) add(ROOMG, box(0.08, 0.84, 0.08), M.woodD, -0.4 + dx, 0.42, 0.2 + dz);
const TEA = add(ROOMG, cyl(0.12, 0.15, 0.22, 10), lam("teapot", { color: "#efe8da" }), -0.6, 1.0, 0.1); add(TEA, new THREE.ConeGeometry(0.04, 0.16, 6).rotateZ(-1.0), lam("teapot", { color: "#efe8da" }), 0.16, 0.04, 0);
for (const x of [-1.2, 0.4]) { add(ROOMG, cyl(0.05, 0.04, 0.07, 8), M.white, x, 0.93, 0.35); add(ROOMG, cyl(0.09, 0.09, 0.015, 10), M.white, x, 0.9, 0.35); }
const CHAND = new THREE.Group(); CHAND.position.set(-0.4, 4, 0.2); ROOMG.add(CHAND); add(CHAND, cyl(0.02, 0.02, 0.8, 4), M.gold, 0, -0.4, 0); add(CHAND, new THREE.TorusGeometry(0.4, 0.04, 5, 14).rotateX(Math.PI / 2), M.gold, 0, -0.8, 0); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(CHAND, new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.0) }), Math.cos(a) * 0.4, -0.72, Math.sin(a) * 0.4, 0, false); }
const guestA = new Card(ROOMG, FOLK[2], 401), guestB = new Card(ROOMG, FOLK[0], 402);

// ---------------- the Pullman sleeping car on the prairie ----------------
const PRAIRIE = new THREE.Group(); PRAIRIE.position.set(-600, 0, 0); scene.add(PRAIRIE);
add(PRAIRIE, new THREE.PlaneGeometry(800, 400).rotateX(-Math.PI / 2), M.grass, 0, 0, 0, 0, false);
add(PRAIRIE, box(800, 0.3, 3.2), lam("ballast", { color: "#8a7a68" }), 0, 0.15, 0, 0, false);
for (let i = 0; i < 200; i++) add(PRAIRIE, box(0.25, 0.12, 2.8), M.woodD, -400 + i * 4, 0.33, 0, 0, false);
for (const z of [-0.72, 0.72]) add(PRAIRIE, box(800, 0.14, 0.12), M.rail, 0, 0.45, z, 0, false);
const carT = tx("pcar", 1600, 300, (g) => { g.fillStyle = "#3a5a40"; g.fillRect(0, 0, 1600, 300); g.fillStyle = "#c9a24e"; g.fillRect(0, 20, 1600, 8); g.fillRect(0, 250, 1600, 8); g.font = "bold 56px Georgia"; g.textAlign = "center"; g.fillText("P U L L M A N", 800, 82);
  for (let i = 0; i < 12; i++) { const x = 90 + i * 120; g.fillStyle = "#e8d8a8"; g.fillRect(x, 110, 80, 100); g.fillStyle = "#f2d79a"; g.fillRect(x + 6, 116, 68, 88); g.fillStyle = "#8a2a2a"; g.fillRect(x + 6, 116, 68, 30); } });
const CARG = new THREE.Group(); PRAIRIE.add(CARG);
const carMat = lam("carM", { map: carT }), carSide = lam("carS", { color: "#3a5a40" });
for (let c = 0; c < 2; c++) { const cg = new THREE.Group(); cg.position.x = c * -21; CARG.add(cg);
  add(cg, box(20, 3.6, 3.0), [carSide, carSide, lam("carRoof", { color: "#3a3d46" }), carSide, carMat, carMat] as any, 0, 2.95, 0);
  add(cg, box(20.4, 0.3, 3.3), lam("carRoof", { color: "#3a3d46" }), 0, 4.9, 0); add(cg, box(16, 0.6, 2.2), lam("carRoof", { color: "#3a3d46" }), 0, 5.2, 0);
  for (const bx of [-7, 7]) for (const wz of [-0.72, 0.72]) for (const wx of [-1, 1]) { const wh = add(cg, new THREE.CylinderGeometry(0.5, 0.5, 0.14, 14).rotateX(Math.PI / 2), M.iron, bx + wx * 1.1, 1.0, wz); wh.userData.wheel = 1; } }

// ---------------- shots ----------------
let TM: any = null;
const seg = (n: string) => TM.segs.find((s: any) => s.shot === n);
const T = (n: string) => seg(n).start;
const wt = (n: string, w: string, k = 0) => { const ws = seg(n).words; const ex = ws.filter((x: any) => x[0].toLowerCase().replace(/[.,?!]/g, "") === w); return (ex.length > k ? ex : ws.filter((x: any) => x[0].toLowerCase().includes(w)))[k][1]; };
type Cam = { p: number[]; l: number[]; fov: number };
type Shot = { id: string; a: number; b: number; set: "city" | "room" | "prairie"; c0: Cam; c1: Cam; cInf: number; light: LP; az: number; el: number; ease?: (x: number) => number };
let SHOTS: Shot[] = [];
const Rm = (x: number, y: number, z: number) => [500 + x, y, z], Pr = (x: number, y: number, z: number) => [-600 + x, y, z];
function buildShots() {
  const end = TM.total + 1;
  SHOTS = [
    { id: "hook", a: 0, b: 2.7, set: "city", c0: { p: [-2, 2.2, 20], l: [6, 9.5, -6.4], fov: 52 }, c1: { p: [-1, 2.0, 17], l: [6, 9.0, -6.4], fov: 50 }, cInf: 0, light: DAY, az: 150, el: 40 },
    { id: "jacks", a: 2.7, b: wt("h1", "with"), set: "city", c0: { p: [2.2, 1.1, 1.0], l: [6, 1.1, -6.4], fov: 42 }, c1: { p: [2.6, 1.05, 0.6], l: [6.2, 1.15, -6.4], fov: 40 }, cInf: 12, light: DAY, az: 130, el: 40 },
    { id: "tea", a: wt("h1", "with"), b: T("s1"), set: "room", c0: { p: Rm(-0.3, 1.5, 4.7), l: Rm(0.1, 1.1, 0), fov: 50 }, c1: { p: Rm(-0.2, 1.48, 4.4), l: Rm(0.15, 1.1, 0), fov: 48 }, cInf: 10, light: ROOM, az: 140, el: 35 },
    { id: "swamp", a: T("s1"), b: T("s2"), set: "city", c0: { p: [-110, 34, 40], l: [60, 0, -10], fov: 40 }, c1: { p: [-100, 30, 36], l: [70, 0, -10], fov: 40 }, cInf: 0, light: DAY, az: 120, el: 45 },
    { id: "sewage", a: T("s2"), b: wt("s2", "in"), set: "city", c0: { p: [-30, 1.4, 3.5], l: [-26, 0.7, -2], fov: 42 }, c1: { p: [-29.5, 1.3, 3.0], l: [-26, 0.7, -2], fov: 40 }, cInf: 11, light: DAY, az: 120, el: 40 },
    { id: "cholera", a: wt("s2", "in"), b: T("s3"), set: "city", c0: { p: [-48, 2.0, 4.0], l: [-36, 2.4, -6.4], fov: 40 }, c1: { p: [-46, 2.0, 3.6], l: [-36, 2.6, -6.4], fov: 38 }, cInf: 6, light: GLOOM, az: 100, el: 30 },
    { id: "engineer", a: T("s3"), b: wt("s3", "pipes") - 0.2, set: "city", c0: { p: [-14, 1.5, 4.6], l: [-14, 1.4, 0.4], fov: 38 }, c1: { p: [-14, 1.5, 4.1], l: [-14, 1.45, 0.4], fov: 36 }, cInf: 12, light: DAY, az: 140, el: 40 },
    { id: "pipes", a: wt("s3", "pipes") - 0.2, b: wt("s3", "raise"), set: "city", c0: { p: [-30, 9, 5.5], l: [-14, 0.5, 0], fov: 44 }, c1: { p: [-28, 8, 5.2], l: [-12, 0.6, 0], fov: 44 }, cInf: 0, light: DAY, az: 130, el: 45 },
    { id: "raise", a: wt("s3", "raise"), b: T("s4"), set: "city", c0: { p: [-22, 3.8, 3.8], l: [-40, 1.0, -6.2], fov: 46 }, c1: { p: [-23, 3.9, 3.6], l: [-41, 1.2, -6.2], fov: 44 }, cInf: 0, light: DAY, az: 130, el: 45 },
    { id: "pit", a: T("s4"), b: T("s5"), set: "city", c0: { p: [-38.2, 4.0, -1.5], l: [-42.5, 0.6, -6.4], fov: 46 }, c1: { p: [-38.4, 3.9, -1.8], l: [-42.5, 0.5, -6.4], fov: 44 }, cInf: 10, light: DAY, az: 140, el: 45 },
    { id: "lake", a: T("s5"), b: wt("s5", "never") - 0.3, set: "city", c0: { p: [-36, 3.4, 5.4], l: [-46, 6, -8], fov: 50 }, c1: { p: [-37.5, 3.3, 5.2], l: [-46, 6.2, -8], fov: 48 }, cInf: 0, light: DAY, az: 150, el: 40 },
    { id: "shopper", a: wt("s5", "never") - 0.3, b: T("s6"), set: "city", c0: { p: [-48.5, 3.1, -0.4], l: [-53, 2.5, -6.4], fov: 42 }, c1: { p: [-48.8, 3.05, -0.7], l: [-53, 2.5, -6.4], fov: 40 }, cInf: 10, light: DAY, az: 140, el: 40 },
    { id: "tilt", a: T("s6"), b: wt("s6", "five"), set: "city", c0: { p: [6, 1.8, 6], l: [6, 3, -6.4], fov: 54 }, c1: { p: [6, 1.6, 5.5], l: [6, 17, -6.4], fov: 56 }, cInf: 0, light: DAY, az: 160, el: 45 },
    { id: "crew", a: wt("s6", "five"), b: wt("s6", "turn") - 0.9, set: "city", c0: { p: [-4, 1.3, 1.2], l: [8, 0.9, -6], fov: 42 }, c1: { p: [-3, 1.25, 0.8], l: [9, 1.0, -6], fov: 40 }, cInf: 6, light: DAY, az: 140, el: 40 },
    { id: "signal", a: wt("s6", "turn") - 0.9, b: T("s7"), set: "city", c0: { p: [10.5, 1.55, -1.8], l: [8.6, 1.45, -4.5], fov: 38 }, c1: { p: [10.4, 1.55, -2.0], l: [8.6, 1.5, -4.5], fov: 36 }, cInf: 12, light: DAY, az: 120, el: 40 },
    { id: "lucky", a: T("s7"), b: T("s8"), set: "room", c0: { p: Rm(-2.6, 1.55, 4.6), l: Rm(-0.4, 1.1, 0.2), fov: 48 }, c1: { p: Rm(-2.3, 1.5, 4.3), l: Rm(-0.4, 1.1, 0.2), fov: 46 }, cInf: 10, light: ROOM, az: 140, el: 35 },
    { id: "patron", a: T("s8"), b: wt("s8", "steps"), set: "city", c0: { p: [-0.5, 2.6, 1.5], l: [2.2, 2.6, -5.2], fov: 40 }, c1: { p: [-0.3, 2.6, 1.2], l: [2.2, 2.6, -5.2], fov: 38 }, cInf: 10, light: DAY, az: 150, el: 40 },
    { id: "steps", a: wt("s8", "steps"), b: wt("s8", "checkout"), set: "city", c0: { p: [-3.0, 2.0, 2.4], l: [1.8, 1.4, -5.4], fov: 46 }, c1: { p: [-2.8, 2.1, 2.1], l: [1.8, 1.7, -5.4], fov: 44 }, cInf: 6, light: DAY, az: 150, el: 40 },
    { id: "window", a: wt("s8", "checkout"), b: T("s9"), set: "city", c0: { p: [14, 1.2, -1.2], l: [12, 2.6, -6.4], fov: 46 }, c1: { p: [14, 1.15, -1.4], l: [12, 2.8, -6.4], fov: 44 }, cInf: 6, light: DAY, az: 140, el: 40 },
    { id: "pullman", a: T("s9"), b: wt("s9", "took"), set: "city", c0: { p: [10.5, 1.55, -1.6], l: [8.6, 1.5, -4.5], fov: 36 }, c1: { p: [10.4, 1.55, -1.9], l: [8.6, 1.55, -4.5], fov: 33 }, cInf: 13, light: DAY, az: 120, el: 40 },
    { id: "train", a: wt("s9", "took"), b: end, set: "prairie", c0: { p: Pr(-6, 2.2, 14), l: Pr(4, 3, 0), fov: 44 }, c1: { p: Pr(-2, 2.6, 13), l: Pr(6, 3.2, 0), fov: 42 }, cInf: 0, light: GOLD, az: -30, el: 12 },
  ];
}
const shotAt = (t: number) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
const blinkAt = (t: number, seed: number) => ((t + hash(seed) * 3) % (2.6 + hash(seed + 1) * 1.6)) < 0.12;
const talkAt = (t: number) => { for (const s of TM.segs) for (const w of s.words) if (t >= w[1] && t < w[2]) return 1; return 0; };
const sunVec = new THREE.Vector3();

function frame(t: number) {
  frameNo++;
  const s = shotAt(t), u = (t - s.a) / (s.b - s.a), k = (s.ease ?? sm)(u), ev = TM.ev;
  const c = { p: L3(s.c0.p, s.c1.p, k), l: L3(s.c0.l, s.c1.l, k), fov: lerp(s.c0.fov, s.c1.fov, k) };
  cam.position.set(c.p[0], c.p[1], c.p[2]); cam.lookAt(c.l[0], c.l[1], c.l[2]); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  CITY.visible = s.set === "city"; ROOMG.visible = s.set === "room"; PRAIRIE.visible = s.set === "prairie";
  const inside = s.set === "room";
  sky.visible = clouds[0].visible = !inside; clouds.forEach((m) => { m.visible = !inside; m.lookAt(cam.position.x, m.position.y, cam.position.z); });
  sky.position.copy(cam.position);
  // light rig (camera-relative sun, frozen per shot)
  const Lp = s.light, look = V(c.l[0], c.l[1], c.l[2]);
  const fx = look.x - cam.position.x, fz = look.z - cam.position.z, n = Math.hypot(fx, fz) || 1;
  const az = THREE.MathUtils.degToRad(s.az), el = THREE.MathUtils.degToRad(s.el);
  sunVec.set((fx / n) * Math.cos(az) - (fz / n) * Math.sin(az), 0, (fz / n) * Math.cos(az) + (fx / n) * Math.sin(az)).multiplyScalar(Math.cos(el)); sunVec.y = Math.sin(el); sunVec.normalize();
  const Rr = s.id === "swamp" ? 110 : inside ? 8 : cl(cam.position.distanceTo(look) * 1.3 + 8, 12, 60);
  sun.position.copy(look).addScaledVector(sunVec, 200); sun.target.position.copy(look); sun.target.updateMatrixWorld();
  const sc = sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
  sun.shadow.bias = Lp.bias; sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
  TONE.uLitCol.value.set(...(Lp.lit as [number, number, number])); TONE.uShadeCol.value.set(...(Lp.shade as [number, number, number])); TONE.uShadeLift.value.set(...(Lp.lift as [number, number, number]));
  TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1; TONE.uPool.value.set(0, 0, 0, 0);
  CHAR.uCharTint.value.set(...(Lp.charTint as [number, number, number])); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad; CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...(Lp.sideTint as [number, number, number]));
  sun.color.set(Lp.sunCol); sun.intensity = Lp.sunI;
  const gold = s.set === "prairie";
  grade.set(gold ? GRADES.golden : GRADES.day);
  skyMat.uniforms.cTop.value.copy(untone(gold ? "#8a6f8a" : s.id === "cholera" ? "#8a96a8" : "#4f8cdb")); skyMat.uniforms.cHor.value.copy(untone(gold ? "#ffc47c" : s.id === "cholera" ? "#c8ccd2" : "#cfe0f2"));
  scene.fog = inside ? null : new THREE.Fog(untone(gold ? "#efb489" : "#cfe0f2"), 60, 600);

  // ---- city state ----
  if (s.set === "city") {
    // street raising: pipes appear, dirt covers, slab rises (permanent from s3 on, except in the hook which is the Tremont flash-forward)
    const afterRaise = t >= wt("s3", "raise");
    const pipeK = t < wt("s3", "pipes") - 0.2 ? 0 : eo((t - wt("s3", "pipes") + 0.2) / 1.2);
    PIPE.visible = !(t < T("s1")) && pipeK > 0;
    PIPE.children.forEach((p: any) => { const d = cl(pipeK * 1.6 - p.userData.i * 0.03); p.position.y = 0.55 + (1 - eo(d)) * 6; p.visible = d > 0; });
    const dirtK = t < T("s1") ? 1 : cl((t - wt("s3", "dirt")) / 0.9), riseK = t < T("s1") ? 1 : cl((t - wt("s3", "raise")) / 1.6);
    const dh = lerp(lerp(0.001, 1.15, eo(dirtK)), 1.8, eo(riseK));
    DIRT.scale.y = dh; DIRT.position.y = dh / 2; DIRT.visible = t >= T("s1") && (dirtK > 0 || afterRaise);
    NEWWALK.visible = false;
    // building lifts
    const shopsK = t < T("s5") ? (t < T("s1") ? 0 : 0) : cl((t - T("s5") - 0.4) / 5.5);
    for (let i = 0; i < 5; i++) setLift(BLD["shop" + i], (t >= T("s5") ? 1.42 * sm(shopsK) : 0) + (t >= T("s6") ? 0.38 : 0), t * 0.5);
    let trem = 0;
    if (t < T("s1")) trem = 0.4 + 1.4 * sm(t / 6.5);                                     // hook flash-forward
    else if (t >= wt("s6", "turn") - 0.9) { const k3 = (t - (wt("s6", "turn") - 0.9)) / 0.75; trem = 0.3 * (Math.floor(Math.min(k3, 3)) + eo(k3 - Math.floor(k3)) * (k3 < 3 ? 1 : 0)); trem = Math.min(trem, 0.9) + (t >= T("s7") ? 0.9 : 0); }
    if (t >= T("s8")) trem = 1.8;
    if (s.id === "steps") { const day = t < wt("s8", "every") ? 0 : t < wt("s8", "day") ? 1 : 2; trem = [0.57, 1.14, 1.9][day]; DIRT.visible = false; }
    setLift(TREMONT, trem, t * 0.8); if (s.id === "steps" || s.id === "patron" || s.id === "window") TREMONT.rods.visible = false;
    // townsfolk / workers placement per shot
    workers.forEach((w) => w.hide()); folk.forEach((f) => f.hide()); engineer.hide(); patron.hide(); pullman.hide();
    PIG.mesh.visible = false; CART.mesh.visible = false; WREATH.mesh.visible = false; FLIES.visible = false;
    const pushPh = (i: number) => (Math.floor(t * 1.4 + i * 0.13) % 2 === 0);
    if (s.id === "hook" || s.id === "jacks" || s.id === "crew") {
      for (let i = 0; i < 8; i++) { const x = -5 + i * 2.6 + (s.id === "jacks" ? 0 : 0); workers[i].pose(x, 0, -5.4, { mode: "push", expr: i % 3 ? "determined" : "pained", blink: blinkAt(t, i), phase: pushPh(i) ? 0.3 : 0.7 } as FrontOpts, 0.9, 0.92); }
      for (let i = 0; i < 3; i++) folk[i].pose(-8 + i * 7.5, 0, 2.5 + i, { mode: "stand", expr: i === 1 ? "awe" : "shock", blink: blinkAt(t, 20 + i), arm: i === 0 ? "point" : undefined } as FrontOpts, 0.8);
    }
    if (s.id === "swamp") { CART.at(-22, 0, 1.0); PIG.at(-28, 0, 0.5); }
    if (s.id === "sewage") {
      PIG.at(-25.6, 0, -1.6);
      folk[1].pose(-27.4, 0, -0.3, { mode: "stand", expr: "disgust", arm: "chest", blink: blinkAt(t, 3) } as FrontOpts, 1.2);
      folk[2].pose(-24.4, 0, -2.8, { mode: "stroll", phase: (t * 1.3) % 1, expr: "disgust", blink: blinkAt(t, 4) } as FrontOpts, 1.0);
      FLIES.visible = true; const m4 = new THREE.Matrix4(); for (let i = 0; i < 40; i++) { const a = t * (2 + hash(i) * 3) + i; m4.makeTranslation(-25.8 + Math.cos(a) * (0.3 + hash(i + 1) * 0.5), 0.4 + Math.sin(a * 1.7) * 0.25 + hash(i) * 0.4, -1.4 + Math.sin(a) * 0.4); FLIES.setMatrixAt(i, m4); } FLIES.instanceMatrix.needsUpdate = true;
    }
    if (s.id === "cholera") { WREATH.at(-35.9, 2.1, -6.0); folk[0].pose(-39, 0, -4.4, { mode: "stand", expr: "sad", blink: blinkAt(t, 1), headTilt: -6 } as FrontOpts, 1.0); }
    if (s.id === "engineer") engineer.pose(-14, 0, 0.6, { mode: "stand", expr: t > wt("s3", "wild") ? "plotting" : "thinking", talk: 0, blink: blinkAt(t, 30), handR: [470, 520], handL: [140, 520] } as FrontOpts, 1.4, 1,
      (g) => { g.save(); g.translate(300, 470); g.rotate(-0.04); g.fillStyle = "#241726"; g.fillRect(-176, -126, 352, 232); g.drawImage(planT.image as any, -170, -120, 340, 220); g.restore(); }, "plan");
    if (s.id === "pipes" || s.id === "raise") { for (let i = 0; i < 4; i++) folk[i].pose(-24 + i * 5.5, s.id === "raise" ? DIRT.scale.y : 0, i % 2 ? 3.6 : -3.6, { mode: "stand", expr: s.id === "raise" ? "awe" : "puzzled", blink: blinkAt(t, 40 + i) } as FrontOpts, 0.8); }
    if (s.id === "pit") { folk[3].pose(-41, 1.8, -4.8, { mode: "stand", expr: "confused", arm: "shrug", armK: eo((t - T("s4") - 0.5) / 0.4), blink: blinkAt(t, 9), look: 0.6 } as FrontOpts, 1.2); }
    if (s.id === "lake") { for (let i = 0; i < 10; i++) workers[i].pose(-60 + i * 4.4, 0, -5.4, { mode: "push", expr: "determined", phase: pushPh(i) ? 0.3 : 0.7, blink: blinkAt(t, i) } as FrontOpts, 0.7, 0.92); folk[2].pose(-47, 1.8, -3.5, { mode: "stroll", phase: (t * 1.3) % 1, expr: "unbothered" } as FrontOpts, 0.8); }
    if (s.id === "shopper") { const wk = eo((t - s.a) / 1.4); folk[2].pose(lerp(-50.5, -53.3, wk), 1.8 + 0.0, lerp(-3.2, -4.6, wk), { mode: wk < 1 ? "stroll" : "stand", phase: (t * 1.4) % 1, expr: "unbothered", blink: blinkAt(t, 5) } as FrontOpts, 1.2);
      folk[0].pose(-54.6, 1.9, -5.7, { mode: "stand", expr: "smile", arm: "up", blink: blinkAt(t, 6) } as FrontOpts, 1.2); for (let i = 0; i < 3; i++) workers[i].pose(-56 + i * 2.5, 0, -5.4, { mode: "push", expr: "determined", phase: pushPh(i) ? 0.3 : 0.7 } as FrontOpts, 0.9, 0.92); }
    if (s.id === "tilt") for (let i = 0; i < 8; i++) workers[i].pose(-5 + i * 2.6, 0, -5.4, { mode: "push", expr: "determined", phase: pushPh(i) ? 0.3 : 0.7 } as FrontOpts, 0.7, 0.92);
    if (s.id === "crew") { for (let i = 8; i < 16; i++) workers[i].pose(-12 + (i - 8) * 2.0, 0, -5.2, { mode: "push", expr: "determined", phase: pushPh(0) ? 0.3 : 0.7 } as FrontOpts, 0.8, 0.92); }
    if (s.id === "signal" || s.id === "pullman") {
      const blow = s.id === "signal" ? [0, 1, 2].some((q) => { const e = t - (wt("s6", "turn") - 0.9 + q * 0.75); return e > 0 && e < 0.32; }) : false;
      pullman.pose(8.6, 0, -4.3, { mode: "stand", expr: blow ? "whistle" : s.id === "pullman" ? "smug" : "determined", blink: blinkAt(t, 50), handR: blow ? [330, 300] : undefined, arm: s.id === "pullman" ? "hips" : undefined } as FrontOpts, 1.6);
      workers[0].pose(6.4, 0, -5.2, { mode: "push", expr: "determined", phase: blow ? 0.3 : 0.7 } as FrontOpts, 1.0, 0.92);
    }
    if (s.id === "patron") patron.pose(lerp(2.6, 2.0, eo(u)), trem + 0.0, -5.0, { mode: "stand", expr: t > wt("s8", "one") + 0.3 ? "suspicious" : "smug_content", blink: blinkAt(t, 60), look: -0.5 } as FrontOpts, 1.4);
    if (s.id === "steps") { // front steps grow day by day; the patron puffs up them
      const day = t < wt("s8", "every") ? 0 : t < wt("s8", "day") ? 1 : 2; const steps = [3, 6, 10][day]; STEPS.forEach((st, i) => { st.visible = i < steps; });
      const climb = cl(((t - [wt("s8", "steps"), wt("s8", "every"), wt("s8", "day")][day]) / 1.1)); const sy = climb * steps * 0.19, sz = -6.4 + steps * 0.3 - climb * steps * 0.3;
      patron.pose(1.8, Math.min(sy, 1.9), Math.max(sz, -6.2), { mode: "stroll", phase: (t * 1.5) % 1, expr: day === 2 ? "tired" : day === 1 ? "pained" : "neutral", blink: blinkAt(t, 61) } as FrontOpts, 1.2);
    } else STEPS.forEach((st, i) => { st.visible = false; });
    { const nn = STEPS.filter((x) => x.visible).length; STEPS.forEach((st, i) => { st.position.set(1.8, 0.095 + i * 0.19, -6.4 + (nn - i) * 0.3 - 0.15); }); }
    if (s.id === "window") patron.pose(12, 0, -4.4, { mode: "stand", expr: "shock", look: 1, headTilt: -10, blink: false, handL: [130, 560] } as FrontOpts, 1.2, 1, (g) => { g.fillStyle = "#6a3a2a"; g.strokeStyle = "#241726"; g.lineWidth = 7; g.fillRect(60, 560, 110, 80); g.strokeRect(60, 560, 110, 80); g.fillRect(95, 540, 40, 20); }, "case");
    TREMONT.g.updateMatrixWorld();
  }
  // ---- room ----
  if (s.set === "room") {
    const sink = s.id === "tea" ? 0.2 + 0.9 * u : 1.1 + 0.6 * u; OUT.position.y = 2 - sink * 1.3;     // the street sinks past the window
    CHAND.rotation.z = 0.02 * Math.sin(t * 1.1);
    guestA.pose(-1.0, 0, 0.9, { mode: "sit", expr: "content", blink: blinkAt(t, 11), handR: [430, 560] } as FrontOpts, 1.3);
    guestB.pose(0.4, 0, 0.9, { mode: "sit", expr: s.id === "lucky" ? "unbothered" : "smug_content", blink: blinkAt(t, 12), arm: "fold" } as FrontOpts, 1.3);
  }
  // ---- prairie ----
  if (s.set === "prairie") { CARG.position.x = 2 + (t - s.a) * 5; CARG.traverse((o: any) => { if (o.userData.wheel) o.rotation.z = -(t - s.a) * 14; }); }
  noInkFallback(scene);
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); lens.focus = Math.max(0.3, look.clone().sub(cam.position).dot(fwd)); lens.cInf = s.cInf;
  composer.render(); return s.id;
}
// Tremont front steps (grow with the lift)
const STEPS: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const st = add(CITY, box(3, 0.19, 0.3), lam("stepM", { color: "#c9b99a" }), 1.8, 0.095, 0); STEPS.push(st); }
(window as any).setTiming = (t: any) => { TM = t; buildShots(); };
(window as any).frame = (t: number) => frame(t);
(window as any).READY = 1;
void back; void CLOUD_GOLD; void talkAt;
