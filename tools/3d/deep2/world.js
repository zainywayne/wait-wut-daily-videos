// THE DEEP part 2: low-poly 3D. One scene: the sub interior + the ocean outside it.
const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.setPixelRatio(1); R.setSize(1080, 1920, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
const scene = new THREE.Scene(); const WATER = new THREE.Color(0x041a2b); scene.background = WATER; scene.fog = new THREE.FogExp2(0x062a42, 0.055);
const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 300);
const hemi = new THREE.HemisphereLight(0x8fc2e0, 0x10202c, 1.4); scene.add(hemi); const keyL = new THREE.DirectionalLight(0x9fd0ff, 1.6); keyL.position.set(-4, 12, 6); scene.add(keyL); const amb = new THREE.AmbientLight(0xffffff, 0);  scene.add(amb);
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, flatShading: true }, o));
const B = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
function mesh(g, m, x = 0, y = 0, z = 0, p = scene) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function grp(x = 0, y = 0, z = 0, p = scene) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, u) => a + (b - a) * u;
const back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, g: c.getContext('2d'), draw }; return t; }
function redraw(t, ...a) { const { c, g, draw } = t.userData; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, ...a); t.needsUpdate = true; }

// ================= low-poly character (blocky, flat shaded) =================
function makeGuy(o = {}) { const SK = M(o.skin || 0xe8b48a), SH = M(o.shirt || 0x2f6fc0), PA = M(o.pants || 0x26304a), HA = M(o.hair || 0x3a2416), SO = M(0xf2f2f2), INK = B(0x111114);
  const root = grp(); const j = {}; root.userData.j = j;
  j.hips = grp(0, 0.95, 0, root); mesh(new THREE.BoxGeometry(0.44, 0.16, 0.26), PA, 0, 0, 0, j.hips);
  j.chest = grp(0, 0.06, 0, j.hips); mesh(new THREE.BoxGeometry(0.5, 0.6, 0.28), SH, 0, 0.3, 0, j.chest); mesh(new THREE.BoxGeometry(0.16, 0.1, 0.16), SK, 0, 0.64, 0, j.chest);
  j.head = grp(0, 0.66, 0, j.chest); const hd = mesh(new THREE.IcosahedronGeometry(0.21, 1), SK, 0, 0.2, 0, j.head); hd.scale.set(0.95, 1.12, 0.95);
  const hair = mesh(new THREE.SphereGeometry(0.222, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), HA, 0, 0.24, -0.015, j.head); hair.scale.set(0.97, 1.1, 1);
  j.eyes = []; for (const sd of [-1, 1]) { const e = mesh(new THREE.BoxGeometry(0.045, 0.06, 0.02), INK, sd * 0.075, 0.23, 0.19, j.head); e.castShadow = false; j.eyes.push(e); mesh(new THREE.BoxGeometry(0.05, 0.1, 0.06), SK, sd * 0.205, 0.2, 0, j.head); }
  j.brows = []; for (const sd of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.075, 0.02, 0.02), M(0x2a1a10), sd * 0.075, 0.3, 0.19, j.head); j.brows.push(b); }
  mesh(new THREE.BoxGeometry(0.05, 0.06, 0.06), SK, 0, 0.17, 0.2, j.head);
  j.mouth = mesh(new THREE.BoxGeometry(0.08, 0.018, 0.02), B(0x3a1416), 0, 0.09, 0.185, j.head);
  for (const sd of [-1, 1]) { const s = sd < 0 ? 'l' : 'r'; const S = j[s + 'S'] = grp(sd * 0.32, 0.54, 0, j.chest); mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), SH, 0, -0.15, 0, S); const E = j[s + 'E'] = grp(0, -0.32, 0, S); mesh(new THREE.BoxGeometry(0.12, 0.3, 0.12), SK, 0, -0.14, 0, E); mesh(new THREE.BoxGeometry(0.12, 0.11, 0.12), SK, 0, -0.33, 0.01, E);
    const H = j[s + 'H'] = grp(sd * 0.12, -0.06, 0, j.hips); mesh(new THREE.BoxGeometry(0.19, 0.46, 0.21), PA, 0, -0.22, 0, H); const K = j[s + 'K'] = grp(0, -0.44, 0, H); mesh(new THREE.BoxGeometry(0.17, 0.44, 0.19), PA, 0, -0.2, 0, K); mesh(new THREE.BoxGeometry(0.19, 0.1, 0.32), SO, 0, -0.43, 0.06, K); }
  return root; }
// pose: angles in radians. p = {lS:[x,z], lE:x, rS:[x,z], rE:x, lH, lK, rH, rK, head:[x,y], chest:x, hips:y}
function pose(g, p, t = 0) { const j = g.userData.j; const s = (o, v) => { if (v == null) return; if (Array.isArray(v)) { o.rotation.x = v[0]; o.rotation.z = v[1] || 0; o.rotation.y = v[2] || 0; } else o.rotation.x = v; };
  for (const k of ['lS', 'rS', 'head']) s(j[k], p[k]); for (const k of ['lE', 'rE', 'lK', 'rK', 'lH', 'rH']) j[k].rotation.x = p[k] || 0; j.chest.rotation.x = p.chest || 0; j.hips.rotation.y = p.turn || 0;
  j.hips.position.y = 0.95 + (p.dip || 0) + Math.sin(t * 2.2) * 0.008; j.chest.scale.y = 1 + Math.sin(t * 2.2) * 0.012; }
function face(g, f, t = 0) { const j = g.userData.j; const blink = (t % 3.1) < 0.1 ? 0.15 : 1; const wide = f === 'wide' || f === 'shock';
  j.eyes.forEach(e => e.scale.set(wide ? 1.25 : 1, (wide ? 1.35 : f === 'squint' ? 0.4 : 1) * blink, 1)); j.brows.forEach((b, i) => { b.position.y = wide ? 0.33 : f === 'worry' ? 0.31 : 0.3; b.rotation.z = (f === 'worry' ? 0.35 : f === 'angry' ? -0.35 : 0) * (i ? -1 : 1); });
  j.mouth.scale.set(f === 'shock' ? 0.9 : f === 'smile' ? 1.3 : 1, f === 'shock' ? 5.5 : f === 'o' ? 3 : 1, 1); }
const lerpPose = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] == null ? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0) : a[k], y = b[k] == null ? (Array.isArray(a[k]) ? a[k].map(() => 0) : 0) : b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] || 0, u)) : lerp(x, y, u); } return o; };

// ================= the seafloor + ocean =================
const FLOOR_Y = -2.6;
const floorG = new THREE.PlaneGeometry(90, 90, 70, 70); floorG.rotateX(-Math.PI / 2); { const p = floorG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sin(x * 0.3) * 0.25 + Math.cos(z * 0.23) * 0.3 + (rnd() - 0.5) * 0.18 + (Math.hypot(x, z) > 14 ? (Math.hypot(x, z) - 14) * 0.12 : 0)); } floorG.computeVertexNormals(); }
const floor = mesh(floorG, M(0x4a6070, { roughness: 1 }), 0, FLOOR_Y, 0);
for (let i = 0; i < 46; i++) { const a = rnd() * 7, r = 4 + rnd() * 20, s = 0.3 + rnd() * 1.4; const rk = mesh(new THREE.DodecahedronGeometry(s, 0), M(rnd() < 0.5 ? 0x3c4a54 : 0x4a5864), Math.cos(a) * r, FLOOR_Y + s * 0.3, Math.sin(a) * r); rk.scale.y = 0.55 + rnd() * 0.4; rk.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }
const KELP = []; for (let i = 0; i < 26; i++) { const a = rnd() * 7, r = 3.5 + rnd() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r, n = 4 + Math.floor(rnd() * 5), col = rnd() < 0.5 ? 0x2f7a55 : 0x3d8a5a; const segs = []; let p = grp(x, FLOOR_Y, z); for (let k = 0; k < n; k++) { const sg = grp(0, k ? 0.35 : 0, 0, p); mesh(new THREE.BoxGeometry(0.08, 0.38, 0.05), M(col), 0, 0.18, 0, sg); mesh(new THREE.BoxGeometry(0.2, 0.12, 0.02), M(col), 0.06, 0.25, 0, sg).rotation.z = -0.6; segs.push(sg); p = sg; } KELP.push([segs, rnd() * 6]); }
// glowing anemones
for (let i = 0; i < 10; i++) { const a = rnd() * 7, r = 3 + rnd() * 9; const gA = grp(Math.cos(a) * r, FLOOR_Y + 0.05, Math.sin(a) * r); for (let k = 0; k < 7; k++) { const tnt = mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.3, 5), B(0xff7ad0), Math.cos(k) * 0.06, 0.15, Math.sin(k) * 0.06, gA); tnt.rotation.z = Math.cos(k) * 0.4; tnt.rotation.x = Math.sin(k) * 0.4; tnt.castShadow = false; } }
// marine snow
const SNOWN = 2600; const snowG = new THREE.BufferGeometry(); const snowP = new Float32Array(SNOWN * 3), snow0 = new Float32Array(SNOWN * 3); for (let i = 0; i < SNOWN; i++) { snow0[i * 3] = (rnd() - 0.5) * 30; snow0[i * 3 + 1] = rnd() * 22 - 4; snow0[i * 3 + 2] = (rnd() - 0.5) * 30; } snowG.setAttribute('position', new THREE.BufferAttribute(snowP, 3));
const snowM = new THREE.PointsMaterial({ color: 0xcfe4f0, size: 0.045, transparent: true, opacity: 0.7, depthWrite: false }); const snowPts = new THREE.Points(snowG, snowM); scene.add(snowPts);
function updSnow(t) { for (let i = 0; i < SNOWN; i++) { snowP[i * 3] = snow0[i * 3] + Math.sin(t * 0.3 + i) * 0.15; snowP[i * 3 + 1] = ((snow0[i * 3 + 1] - t * 0.12) % 22 + 22) % 22 - 4; snowP[i * 3 + 2] = snow0[i * 3 + 2]; } snowG.attributes.position.needsUpdate = true; }

// ================= the sub (exterior) =================
const SUB = grp(0, 0, 0); const ORANGE = M(0xff8f1f, { roughness: 0.5, emissive: 0x3a1600 }), DARK = M(0x2a3038, { roughness: 0.6, metalness: 0.4 }), GLASS = new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const hullO = mesh(new THREE.CylinderGeometry(1.75, 1.75, 4.2, 18, 1, true), ORANGE, 0, 0, 1.1, SUB); hullO.rotation.x = Math.PI / 2; const hullCap = mesh(new THREE.SphereGeometry(1.75, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), ORANGE, 0, 0, 3.2, SUB); hullCap.rotation.x = Math.PI / 2;
mesh(new THREE.TorusGeometry(1.78, 0.1, 6, 20), M(0x1d2a3a), 0, 0, 1.2, SUB); mesh(new THREE.TorusGeometry(1.78, 0.1, 6, 20), M(0x1d2a3a), 0, 0, -0.2, SUB);
// stripe band with hazard
const tower = mesh(new THREE.BoxGeometry(1.2, 0.7, 1.4), ORANGE, 0, 1.85, 0.9, SUB); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 12), DARK, 0, 2.26, 0.9, SUB);
for (const sd of [-1, 1]) { mesh(new THREE.BoxGeometry(0.16, 0.16, 4.2), DARK, sd * 1.2, -2.05, 0.6, SUB); for (const z of [-0.6, 1.8]) mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), DARK, sd * 1.15, -1.75, z, SUB); }
const prop = grp(0, 0, 4.5, SUB); mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.6, 8), DARK, 0, 0, -0.2, prop).rotation.x = Math.PI / 2; for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(0.12, 0.9, 0.04), DARK, 0, 0, 0.12, prop); b.rotation.z = k * 2.09; b.position.set(Math.sin(k * 2.09) * 0.0, 0, 0.12); }
const nameT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1d2a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(k * 48, 0); g.lineTo(k * 48 + 24, 0); g.lineTo(k * 48, h); g.lineTo(k * 48 - 24, h); g.fill(); } g.fillStyle = '#1d2a3a'; g.fillRect(100, 22, 312, 84); g.fillStyle = '#fff'; g.font = 'bold 64px L, sans-serif'; g.textAlign = 'center'; g.fillText('ABYSS-1', 256, 88); }); redraw(nameT);
for (const sd of [-1, 1]) { const pl = mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshStandardMaterial({ map: nameT, roughness: 0.6 }), sd * 1.77, -0.45, 1.6, SUB); pl.rotation.y = sd * Math.PI / 2; }
// glass dome at the front (you look out of it from inside)
const dome = mesh(new THREE.SphereGeometry(1.62, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), GLASS, 0, 0, -1.0, SUB); dome.rotation.x = -Math.PI / 2; dome.castShadow = false; dome.receiveShadow = false;
mesh(new THREE.TorusGeometry(1.64, 0.12, 6, 24), M(0xd9e4ea, { roughness: 0.4 }), 0, 0, -1.0, SUB);
// floodlights on top front, can aim
const FLOODS = []; for (const sd of [-1, 1]) { const piv = grp(sd * 0.55, 1.98, -0.3, SUB); const hous = mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 10), DARK, 0, 0, 0, piv); hous.rotation.x = Math.PI / 2; const lens = mesh(new THREE.CircleGeometry(0.19, 12), B(0x445566), 0, 0, -0.21, piv); lens.rotation.y = Math.PI;
  const cone = mesh(new THREE.ConeGeometry(2.6, 12, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0, -6.2, piv); cone.rotation.x = -Math.PI / 2; cone.castShadow = cone.receiveShadow = false;
  const sp = new THREE.SpotLight(0xfff0d0, 0, 40, 0.42, 0.5, 1.2); sp.position.set(0, 0, -0.2); piv.add(sp); const tg = new THREE.Object3D(); tg.position.set(0, 0, -10); piv.add(tg); sp.target = tg; if (sd > 0) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); }
  FLOODS.push({ piv, lens, cone, sp }); }
// strobe
const strobe = mesh(new THREE.SphereGeometry(0.1, 8, 6), B(0xff3030), 0.4, 2.3, 1.3, SUB); const strobeL = new THREE.PointLight(0xff2a2a, 0, 6); strobeL.position.set(0.4, 2.5, 1.3); SUB.add(strobeL);
// the cable from the tower, going up into the dark (taut)
const cableCurve = (t, taut) => new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, k) => new THREE.Vector3(Math.sin(k * 0.5) * (taut ? 0.02 : 0.6) + Math.sin(t * 40 + k) * (taut ? 0.03 : 0), 2.3 + k * 3.5, 0.9 - k * 0.6)));
let cableM = mesh(new THREE.TubeGeometry(cableCurve(0, true), 40, 0.06, 6), M(0x15181c), 0, 0, 0, SUB);
function setCable(t, taut) { cableM.geometry.dispose(); cableM.geometry = new THREE.TubeGeometry(cableCurve(t, taut), 40, 0.06, 6); }

// ================= interior =================
const IN = grp(0, 0, 0, SUB);
const hullI = mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.2, 18, 1, true), M(0x5b6b74, { side: THREE.BackSide, roughness: 0.7, metalness: 0.2 }), 0, 0, 1.1, IN); hullI.rotation.x = Math.PI / 2;
const backWall = mesh(new THREE.CircleGeometry(1.6, 18), M(0x4c5a62), 0, 0, 3.2, IN); backWall.rotation.y = Math.PI;
for (let k = 0; k < 6; k++) mesh(new THREE.TorusGeometry(1.56, 0.07, 5, 18), M(0x3c4850, { metalness: 0.5, roughness: 0.5 }), 0, 0, -0.6 + k * 0.7, IN);
const IFLOOR = -0.95; const flo = mesh(new THREE.BoxGeometry(2.4, 0.1, 4.2), M(0x2b3138), 0, IFLOOR - 0.05, 1.1, IN); for (let k = 0; k < 10; k++) mesh(new THREE.BoxGeometry(2.4, 0.02, 0.04), M(0x1a1e22), 0, IFLOOR + 0.01, -0.8 + k * 0.42, IN);
// pipes
for (const [x, y] of [[-1.25, 0.9], [1.25, 0.9], [-1.4, 0.4]]) { const pp = mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 6), M(0x8a6a3a, { metalness: 0.6, roughness: 0.4 }), x, y, 1.1, IN); pp.rotation.x = Math.PI / 2; }
// control panel under the dome
const PANEL = grp(0, -0.35, -0.55, IN); const pnl = mesh(new THREE.BoxGeometry(2.3, 0.18, 0.75), M(0x30383f, { metalness: 0.3 }), 0, 0, 0, PANEL); pnl.rotation.x = 0.35; mesh(new THREE.BoxGeometry(2.3, 0.6, 0.5), M(0x262c32), 0, -0.4, 0.1, PANEL);
const scrT = canvasTex(512, 256, (g, w, h, mode, pct, t) => { g.fillStyle = '#031208'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.35)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.font = 'bold 54px L, sans-serif'; g.textAlign = 'center';
  const low = pct < 20, c = low ? (Math.sin(t * 9) > 0 ? '#ff4a3a' : '#7a1a14') : '#7dffb0'; g.fillStyle = c; g.fillText('BATTERY', w / 2, 70); g.font = 'bold 120px L, sans-serif'; g.fillText(Math.round(pct) + '%', w / 2, 200); g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(60, 214, w - 120, 26); g.fillRect(64, 218, (w - 128) * pct / 100, 18); });
const scr = mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: scrT }), -0.55, 0.12, -0.02, PANEL); scr.rotation.x = -1.22; scr.castShadow = false;
const sonT = canvasTex(256, 256, (g, w, h, t) => { g.fillStyle = '#031208'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.5)'; g.lineWidth = 2; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(128, 128, k * 38, 0, 7); g.stroke(); } g.save(); g.translate(128, 128); g.rotate(t * 2); const gr = g.createLinearGradient(0, 0, 114, 0); gr.addColorStop(0, 'rgba(80,255,150,0)'); gr.addColorStop(1, 'rgba(80,255,150,.6)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 114, -0.6, 0); g.fill(); g.restore(); });
const son = mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: sonT }), 0.45, 0.12, -0.02, PANEL); son.rotation.x = -1.22; son.castShadow = false;
// big master switch
const SW = grp(0.9, 0.12, 0.05, PANEL); mesh(new THREE.BoxGeometry(0.22, 0.06, 0.3), M(0xd42d2d), 0, 0, 0, SW); const swLever = grp(0, 0.03, 0, SW); mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), M(0xdddddd, { metalness: 0.6, roughness: 0.3 }), 0, 0.11, 0, swLever); mesh(new THREE.SphereGeometry(0.05, 8, 6), M(0x111111), 0, 0.23, 0, swLever);
// battery (moves from its bay to your chest)
const battT = canvasTex(256, 256, (g, w, h, pct) => { g.fillStyle = '#f08a24'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, 40); g.font = 'bold 44px L, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#1a1a1a'; g.fillText('BACKUP', w / 2, 110); g.fillStyle = pct < 20 ? '#c81e1e' : '#167a3a'; g.fillRect(40, 150, (w - 80) * pct / 100, 50); g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.strokeRect(40, 150, w - 80, 50); });
const BATT = grp(); scene.add(BATT); mesh(new THREE.BoxGeometry(0.4, 0.3, 0.2), [M(0xf08a24), M(0xf08a24), M(0x1a1a1a), M(0xf08a24), new THREE.MeshStandardMaterial({ map: battT, roughness: 0.6 }), M(0xf08a24)], 0, 0, 0, BATT); for (const sd of [-1, 1]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), M(sd < 0 ? 0xc81e1e : 0x222222), sd * 0.12, 0.18, 0, BATT);
const battGlow = new THREE.PointLight(0xff8a3a, 0, 2.2); BATT.add(battGlow);
const strap = mesh(new THREE.BoxGeometry(0.56, 0.08, 0.34), M(0x2a2a2a), 0, 0, 0); strap.visible = false;
// red emergency lamp
const redLamp = mesh(new THREE.SphereGeometry(0.09, 8, 6), B(0xff2020), 0, 1.5, 1.6, IN); const redL = new THREE.PointLight(0xff2a2a, 3, 7, 1.5); redL.position.set(0, 1.3, 1.4); IN.add(redL);
const inFill = new THREE.PointLight(0xffd9b0, 7, 6, 1.2); inFill.position.set(0.2, 1.1, 1.6); IN.add(inFill); const wallL = new THREE.PointLight(0xffe2b8, 0, 9, 1.2); wallL.position.set(0.6, 0.8, -3.2); scene.add(wallL);
const panelL = new THREE.PointLight(0x9dffd0, 0.25, 3, 1.5); panelL.position.set(0, 0.2, -0.7); IN.add(panelL);
// wires from the battery to the ceiling port (grow during 'wire')
const port = mesh(new THREE.BoxGeometry(0.3, 0.15, 0.3), M(0x222831), 0.3, 1.45, 0.2, IN);
let wireM = null; function setWire(from, prog) { if (wireM) { scene.remove(wireM); wireM.geometry.dispose(); } if (prog <= 0) return; const to = new THREE.Vector3(0.3, 1.4, 0.2).applyMatrix4(IN.matrixWorld); const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0.35, 0.25, 0)); const pts = new THREE.QuadraticBezierCurve3(from, mid, to).getPoints(30).slice(0, Math.max(2, Math.floor(31 * prog))); wireM = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.022, 5), M(0xc81e1e, { roughness: 0.5 })); }
// sparks
const SPARK = new THREE.Group(); scene.add(SPARK); const sparks = Array.from({ length: 14 }, () => { const s = mesh(new THREE.BoxGeometry(0.02, 0.02, 0.06), B(0xffe08a), 0, 0, 0, SPARK); s.castShadow = false; return s; });

// ================= the "wall" outside the window (it's a whale; never shown whole) =================
const WALLG = grp(0, 0.4, -6.2); const wallMat = M(0x141b22, { roughness: 0.95 });
const wg = new THREE.SphereGeometry(5, 26, 18); { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) * 2.2 + (rnd() - 0.5) * 0.15, p.getY(i) * 0.9 + (rnd() - 0.5) * 0.15, p.getZ(i) + (rnd() - 0.5) * 0.15); } wg.computeVertexNormals(); }
const wall = mesh(wg, wallMat, 0, 0, -4.2, WALLG);
// pale underside grooves + barnacles
for (let k = 0; k < 9; k++) { const gv = mesh(new THREE.BoxGeometry(14, 0.06, 0.4), M(0x55646e), 0, -1.6 - k * 0.32, 0.6 - k * 0.04, WALLG); gv.rotation.x = 0.2; }
for (let k = 0; k < 70; k++) { const x = (rnd() - 0.5) * 9, y = (rnd() - 0.2) * 4; const b = mesh(new THREE.ConeGeometry(0.08 + rnd() * 0.14, 0.12, 6), M(rnd() < 0.5 ? 0x4a4842 : 0x3c3a36), x, y, 0.75 - Math.abs(x) * 0.05 - Math.abs(y) * 0.05, WALLG); b.rotation.x = Math.PI / 2; }
// the eye
const EYE = grp(1.0, 0.25, 0.9, WALLG); EYE.scale.setScalar(1.5); mesh(new THREE.SphereGeometry(0.5, 16, 12), M(0x1c2630), 0, 0, -0.4, EYE); mesh(new THREE.TorusGeometry(0.4, 0.06, 6, 20), M(0x1e262e), 0, 0, 0.12, EYE); const eyeball = mesh(new THREE.SphereGeometry(0.34, 18, 14), M(0xffa040, { roughness: 0.2, emissive: 0xc06010 }), 0, 0, 0, EYE); const pupil = mesh(new THREE.SphereGeometry(0.17, 14, 10), B(0x030303), 0, 0, 0.27, EYE); pupil.scale.set(0.75, 1.15, 0.45); const shine = mesh(new THREE.SphereGeometry(0.07, 8, 6), B(0xffffff), -0.1, 0.12, 0.33, EYE);
const lidT = mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), wallMat, 0, 0, 0, EYE), lidB = mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), wallMat, 0, 0, 0, EYE); lidB.rotation.x = Math.PI;
function eyeOpen(a) { lidT.rotation.x = lerp(0, -1.62, a); lidB.rotation.x = Math.PI + lerp(0, 1.62, a); }
WALLG.visible = false;

// ================= people =================
const GUY = makeGuy({ shirt: 0x2f6fc0, pants: 0x26304a }); IN.add(GUY);

// ================= timing helpers =================
let TIMING = null; window.setTiming = (t) => { TIMING = t; };
const seg = n => TIMING.segs.find(q => q.shot === n), ev = k => TIMING.ev[k];
const kf = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; const u = sm((t - t0) / (t1 - t0)); return Array.isArray(a) ? a.map((v, k) => lerp(v, b[k], u)) : lerp(a, b, u); } return keys[keys.length - 1][1]; };
function look(p, tg, shake = 0, t = 0) { cam.position.set(p[0] + Math.sin(t * 61) * shake, p[1] + Math.cos(t * 53) * shake, p[2]); cam.lookAt(tg[0], tg[1], tg[2]); }
// world-space helpers for the inside (SUB is at origin, IN too)
const POSE = {
  stand: { lS: [0.05, 0.12], rS: [0.05, -0.12], lE: -0.1, rE: -0.1 },
  panel: { chest: 0.25, lS: [-0.9, 0.15], rS: [-0.9, -0.15], lE: -0.6, rE: -0.6, head: [0.35, 0] },
  pull: { chest: 0.15, lS: [-1.2, 0.1], rS: [-1.2, -0.1], lE: -0.9, rE: -0.9, head: [0.25, 0], lK: 0.4, rK: 0.4, lH: -0.3, rH: -0.3, dip: -0.08 },
  hug: { lS: [-0.9, 0.5], rS: [-0.9, -0.5], lE: -1.6, rE: -1.6, head: [0.3, 0] },
  aim: { chest: 0.05, lS: [-2.6, 0.2], rS: [0.05, -0.12], lE: -0.2, head: [-0.5, 0] },
  flip: { chest: 0.2, lS: [0.05, 0.12], rS: [-1.1, -0.15], rE: -0.7, head: [0.3, 0] },
  back: { chest: -0.25, lS: [-1.4, 0.5], rS: [-1.4, -0.5], lE: -1.2, rE: -1.2, head: [-0.2, 0], lH: 0.3, rH: -0.2, lK: 0.2 },
  shock: { chest: -0.35, lS: [-2.4, 0.6], rS: [-2.4, -0.6], lE: -0.6, rE: -0.6, head: [-0.25, 0], lH: 0.35, lK: 0.3, dip: -0.05 },
};
const BAY = new THREE.Vector3(-1.05, -0.55, -0.35);

// ================= shots =================
const UI = { cap: document.getElementById('cap'), hk: document.getElementById('hk'), lbl: document.getElementById('lbl'), big: document.getElementById('big'), ask: document.getElementById('ask') };
function battPct(t) { const a = ev('strap'), b = seg('wire').start; return t < a ? 3 : t < b ? lerp(3, 41, sm((t - a) / (b - a))) : 41; }
window.renderAt = (t) => {
  const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++; const sh = S[i], n = sh.shot === 'end' ? 'ask' : sh.shot, u = cl((t - sh.start) / sh.dur);
  updSnow(t); KELP.forEach(([segs, ph]) => segs.forEach((s, k) => { s.rotation.z = Math.sin(t * 0.9 + ph + k * 0.6) * 0.12; s.rotation.x = Math.cos(t * 0.7 + ph + k) * 0.08; }));
  SUB.position.y = Math.sin(t * 0.8) * 0.03; prop.rotation.z = 0; IN.visible = true; hullO.visible = true;
  const on = t >= ev('on'), lightA = on ? cl((t - ev('on')) / 0.25) : 0; const aimU = t < seg('aim').start ? 0 : sm((t - seg('aim').start) / 1.6);
  FLOODS.forEach(f => { f.piv.rotation.x = lerp(-0.3, 0.55, aimU); f.cone.material.opacity = 0.16 * lightA * (0.92 + 0.08 * Math.sin(t * 9)); f.sp.intensity = 140 * lightA; f.lens.material.color.set(on ? 0xfff6dc : 0x445566); });
  const strobeOn = Math.sin(t * 6) > 0.8; strobe.material.color.set(strobeOn ? 0xff3030 : 0x4a1010); strobeL.intensity = strobeOn ? 6 : 0;
  redL.intensity = (on ? 1.2 : 3) * (0.6 + 0.4 * Math.sin(t * 3)); redraw(scrT, 'batt', battPct(t), t); redraw(sonT, t); redraw(battT, battPct(t));
  setCable(t, n === 'cable' || n === 'wall' || n === 'blink' || n === 'ask');
  WALLG.visible = ['wall', 'blink', 'ask'].includes(n); WALLG.position.x = Math.sin(t * 0.3) * 0.2; eyeOpen(n === 'blink' ? sm((t - ev('blinkw') - 0.25) / 0.5) : n === 'ask' ? 1 : 0); EYE.rotation.y = Math.sin(t * 0.7) * 0.05;
  // guy placement + battery
  let gp = [0.1, IFLOOR, 0.35], gr = Math.PI, ps = POSE.stand, fc = 'worry'; let battPos = BAY.clone(), battOn = false; strap.visible = false; battGlow.intensity = 0; SPARK.visible = false; setWire(null, 0); swLever.rotation.x = 0.6;
  const shake = []; const addShake = (k, a, d = 0.4) => { const e = t - k; if (e > 0 && e < d) shake.push(a * (1 - e / d)); };
  let C = [0, 0, 0], TG = [0, 0, 0];
  if (n === 'h') { gp = [0.0, IFLOOR, 0.6]; ps = lerpPose(POSE.panel, POSE.stand, sm((u - 0.6) / 0.3)); fc = t > ev('dead') ? 'shock' : 'worry'; C = kf(u, [[0, [0.6, 0.95, -1.7]], [1, [0.5, 1.0, -1.45]]]); TG = kf(u, [[0, [-0.05, 1.05, 0.6]], [1, [0.0, 1.1, 0.6]]]); }
  if (n === 'cold') { IN.visible = false; const a = lerp(-0.9, -0.3, u); C = [Math.sin(a) * 9, 2.0 + u * 0.5, -Math.cos(a) * 9 + 0.6]; TG = [0, -0.2, 0.4]; }
  if (n === 'warm') { const tr = ev('rip'), ts = ev('strap'); const pk = sm((t - tr) / 0.6), st = sm((t - ts) / 0.5); gp = [lerp(-0.45, -0.1, st), IFLOOR, lerp(0.2, 0.9, st)]; gr = lerp(Math.PI * 1.25, Math.PI * 2, st); ps = t < tr ? POSE.pull : t < ts ? lerpPose(POSE.pull, POSE.hug, pk) : POSE.hug; fc = t > ev('heat') ? 'smile' : 'angry';
    GUY.position.set(...gp); GUY.rotation.y = gr; GUY.updateMatrixWorld(true); const chestW = new THREE.Vector3(0, 0.3, 0.25).applyMatrix4(GUY.userData.j.chest.matrixWorld);
    battPos = t < tr ? BAY.clone() : BAY.clone().lerp(chestW, sm((t - tr) / 0.8)); battOn = t > ts; if (battOn) { strap.visible = true; strap.position.copy(new THREE.Vector3(0, 0.3, 0).applyMatrix4(GUY.userData.j.chest.matrixWorld)); strap.rotation.y = gr; } battGlow.intensity = t > ev('heat') ? 2.5 * sm((t - ev('heat')) / 0.6) : 0;
    C = kf(u, [[0, [0.9, 0.45, 1.6]], [0.45, [0.6, 0.4, 2.3]], [1, [0.3, 0.45, 2.45]]]); TG = kf(u, [[0, [-0.7, -0.3, -0.2]], [0.45, [-0.2, 0.1, 0.6]], [1, [-0.1, 0.3, 0.9]]]); }
  if (n === 'wire' || n === 'count') { gp = [0.1, IFLOOR, 0.7]; gr = Math.PI * 2; ps = n === 'wire' ? POSE.aim : lerpPose(POSE.stand, POSE.flip, sm(u / 0.3)); fc = n === 'wire' ? 'angry' : 'worry'; }
  if (n === 'wire') { C = kf(u, [[0, [0.7, 0.35, 2.6]], [1, [0.5, 0.5, 2.5]]]); TG = [0.15, 0.75, 0.5]; SPARK.visible = true; }
  if (n === 'count') { gp = [0.55, IFLOOR, 0.15]; gr = Math.PI * 0.95; C = kf(u, [[0, [1.45, 0.55, 0.75]], [1, [1.35, 0.45, 0.55]]]); TG = [0.85, -0.2, -0.5]; swLever.rotation.x = lerp(0.6, -0.6, sm((t - ev('c1') - 0.1) / 0.25)); }
  if (n === 'aim') { IN.visible = false; C = kf(u, [[0, [-3.6, 3.4, -4.6]], [1, [-2.6, 2.9, -5.0]]]); TG = [0, 1.5, -0.4]; }
  if (n === 'on') { IN.visible = false; addShake(ev('on'), 0.12, 0.6); C = kf(u, [[0, [10.5, 0.2, 3.0]], [1, [12.5, 1.0, 4.0]]]); TG = [0, 1.6, -1.5]; }
  if (n === 'cable') { IN.visible = false; C = kf(u, [[0, [3.2, 1.0, 3.6]], [1, [2.4, 4.0, 3.0]]]); TG = kf(u, [[0, [0, 2.4, 0.8]], [1, [0, 10, -3]]]); }
  if (n === 'wall' || n === 'blink' || n === 'ask') { gp = [-0.25, IFLOOR, lerp(0.1, 0.9, n === 'wall' ? sm((u - 0.4) / 0.5) : 1)]; gr = Math.PI; ps = n === 'wall' ? lerpPose(POSE.stand, POSE.back, sm((u - 0.4) / 0.4)) : POSE.shock; fc = n === 'wall' ? 'wide' : 'shock';
    if (n === 'wall') { C = kf(u, [[0, [0.45, 0.85, 2.7]], [1, [0.35, 0.75, 2.4]]]); TG = [0.2, 0.3, -5]; } else { const zz = n === 'ask' ? 1 : u; C = kf(zz, [[0, [0.35, 0.65, 2.3]], [1, [0.55, 0.5, 0.2]]]); TG = [1.5, 0.75, -6]; addShake(ev('blinkw') + 0.3, 0.035, 0.6); } }
  GUY.position.set(...gp); GUY.rotation.y = gr; pose(GUY, ps, t); face(GUY, fc, t); GUY.updateMatrixWorld(true);
  if (n === 'wire' || n === 'count') { const chestW = new THREE.Vector3(0, 0.3, 0.25).applyMatrix4(GUY.userData.j.chest.matrixWorld); battPos = chestW; battOn = true; strap.visible = true; strap.position.copy(new THREE.Vector3(0, 0.3, 0).applyMatrix4(GUY.userData.j.chest.matrixWorld)); strap.rotation.y = gr; battGlow.intensity = 2.0;
    if (n === 'wire') { setWire(chestW.clone().add(new THREE.Vector3(0.1, 0.12, 0.05)), sm(u / 0.7)); const tp = new THREE.Vector3(0.3, 1.38, 0.2); SPARK.position.copy(tp); sparks.forEach((s, k) => { const ph = (t * 3 + k / sparks.length) % 1; s.position.set(Math.cos(k * 2.3) * ph * 0.5, -ph * 0.6 + Math.sin(k) * 0.1, Math.sin(k * 1.7) * ph * 0.5); s.visible = u > 0.65 && ph < 0.6; }); } else setWire(chestW.clone().add(new THREE.Vector3(0.1, 0.12, 0.05)), 1); }
  if (n === 'wall' || n === 'blink' || n === 'ask' || n === 'h') { BATT.visible = n === 'h'; } else BATT.visible = true;
  BATT.position.copy(battPos); BATT.rotation.y = battOn ? gr : 0.4;
  const shk = shake.reduce((a, b) => a + b, 0); look(C, TG, shk, t);
  hullO.visible = IN.visible ? false : true;
  GLASS.opacity = IN.visible ? 0.08 : 0.38; FLOODS.forEach(f => { if (IN.visible) f.cone.material.opacity = 0; }); scene.fog.density = IN.visible ? 0.012 : (on ? 0.04 : 0.05); hemi.intensity = WALLG.visible ? 0.2 : IN.visible ? 1.0 : 1.4; amb.intensity = WALLG.visible ? 0.05 : IN.visible ? 0.35 : 0; keyL.intensity = WALLG.visible ? 0.15 : 1.6; inFill.intensity = IN.visible ? 6 : 0; wallL.intensity = WALLG.visible ? 14 : 0;
  R.render(scene, cam);
  // ---------- overlays ----------
  UI.hk.style.display = t < 3.2 ? 'block' : 'none';
  UI.lbl.style.display = 'none'; if (n === 'cold') { UI.lbl.style.display = 'block'; UI.lbl.textContent = 'WATER TEMP: 4°C'; } if (n === 'warm' && t > ev('heat')) { UI.lbl.style.display = 'block'; UI.lbl.textContent = 'BATTERY: ' + Math.round(battPct(t)) + '%'; }
  UI.big.style.display = 'none'; if (n === 'count') { const k = ['c3', 'c2', 'c1'].filter(x => t >= ev(x)).length; if (k) { UI.big.style.display = 'block'; UI.big.textContent = 4 - k; const e = t - ev(['c3', 'c2', 'c1'][k - 1]); UI.big.style.transform = `scale(${1 + 0.6 * Math.exp(-e * 10)})`; } }
  const askOn = n === 'ask' && (sh.shot === 'end' || u > 0.12); UI.ask.style.display = askOn ? 'flex' : 'none'; UI.ask.style.opacity = sh.shot === 'end' ? 1 : cl((u - 0.12) / 0.12);
  return n;
};
// captions: 2-3 word chunks, current word yellow, uppercase, chunky outline
function chunks(words) { const out = []; let cur = []; for (const w of words) { cur.push(w); const len = cur.reduce((a, c) => a + c[0].length + 1, 0); if (cur.length >= 3 || len > 14 || /[.,?!]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; }
let CH = null;
window.frame = (t) => { const n = renderAt(t); if (!CH) CH = TIMING.segs.map(s => chunks(s.words || [])); const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++;
  const cap = UI.cap; if (n === 'on' || (n === 'ask' && UI.ask.style.display === 'flex') || n === 'count') { cap.innerHTML = ''; return n; }
  const list = CH[i]; let cur = null; for (const c of list) if (t >= c[0][1]) cur = c; if (!cur) { cap.innerHTML = ''; return n; }
  const k = cur.reduce((a, c, j) => t >= c[1] ? j : a, 0), pop = 1 + 0.14 * Math.exp(-Math.max(0, t - cur[0][1]) * 14);
  cap.style.transform = `scale(${pop})`; cap.innerHTML = cur.map((c, j) => `<span class="${j === k ? 'y' : ''}">${c[0].replace(/[.,?!]/g, '')}</span>`).join(' '); return n; };
