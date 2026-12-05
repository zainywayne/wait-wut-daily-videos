// THE DEEP part 4: into the Under. (assets from part 2/3): bright, readable low-poly 3D. One scene: the sub interior + the ocean outside it.
const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.setPixelRatio(1); R.setSize(1620, 2880, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
const scene = new THREE.Scene();
const bgT = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3fa9d6'); gr.addColorStop(0.45, '#13679b'); gr.addColorStop(1, '#073a5e'); g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
scene.background = bgT; scene.fog = new THREE.FogExp2(0x125e8c, 0.03);
const DEEPBG = new THREE.Color(0x082c48);
const cam = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.05, 300);
const hemi = new THREE.HemisphereLight(0xcdeeff, 0x2d5466, 1.7); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xfff4e0, 2.4); keyL.position.set(-6, 14, -8); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); keyL.shadow.bias = -0.0006; scene.add(keyL);
const rimL = new THREE.DirectionalLight(0x7fe0ff, 1.2); rimL.position.set(8, 4, 10); scene.add(rimL);
const amb = new THREE.AmbientLight(0xffffff, 0); scene.add(amb);
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, flatShading: true }, o));
const B = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
function mesh(g, m, x = 0, y = 0, z = 0, p = scene) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function grp(x = 0, y = 0, z = 0, p = scene) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, u) => a + (b - a) * u;
const back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const ease = x => { x = cl(x); return 1 - Math.pow(1 - x, 3); };
function canvasTex(w, h, draw, S = 3) { const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.userData = { c, g: c.getContext('2d'), draw, S, w, h }; return t; }
function redraw(t, ...a) { const { c, g, draw, S, w, h } = t.userData; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(S, 0, 0, S, 0, 0); draw(g, w, h, ...a); t.needsUpdate = true; }

// ================= low-poly character =================
function makeGuy(o = {}) { const SK = M(o.skin || 0xf0b98e, { roughness: 0.7 }), SH = M(o.shirt || 0x2f78d6), PA = M(o.pants || 0x283552), HA = M(o.hair || 0x3a2416), INK = B(0x111114);
  const root = grp(); const j = {}; root.userData.j = j;
  j.hips = grp(0, 0.95, 0, root); mesh(new THREE.BoxGeometry(0.44, 0.16, 0.26), PA, 0, 0, 0, j.hips);
  j.chest = grp(0, 0.06, 0, j.hips); mesh(new THREE.BoxGeometry(0.5, 0.6, 0.28), SH, 0, 0.3, 0, j.chest); mesh(new THREE.BoxGeometry(0.16, 0.1, 0.16), SK, 0, 0.64, 0, j.chest);
  mesh(new THREE.BoxGeometry(0.52, 0.06, 0.3), M(0xff9a2a), 0, 0.12, 0, j.chest);
  j.head = grp(0, 0.66, 0, j.chest); const hd = mesh(new THREE.IcosahedronGeometry(0.21, 1), SK, 0, 0.2, 0, j.head); hd.scale.set(0.95, 1.12, 0.95);
  const hair = mesh(new THREE.SphereGeometry(0.222, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), HA, 0, 0.24, -0.015, j.head); hair.scale.set(0.97, 1.1, 1);
  j.eyes = []; for (const sd of [-1, 1]) { const e = mesh(new THREE.BoxGeometry(0.045, 0.06, 0.02), INK, sd * 0.075, 0.23, 0.19, j.head); e.castShadow = false; j.eyes.push(e); mesh(new THREE.BoxGeometry(0.05, 0.1, 0.06), SK, sd * 0.205, 0.2, 0, j.head); }
  j.brows = []; for (const sd of [-1, 1]) j.brows.push(mesh(new THREE.BoxGeometry(0.075, 0.02, 0.02), M(0x2a1a10), sd * 0.075, 0.3, 0.19, j.head));
  mesh(new THREE.BoxGeometry(0.05, 0.06, 0.06), SK, 0, 0.17, 0.2, j.head);
  j.mouth = mesh(new THREE.BoxGeometry(0.08, 0.018, 0.02), B(0x3a1416), 0, 0.09, 0.185, j.head);
  for (const sd of [-1, 1]) { const s = sd < 0 ? 'l' : 'r'; const S = j[s + 'S'] = grp(sd * 0.32, 0.54, 0, j.chest); mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), SH, 0, -0.15, 0, S); const E = j[s + 'E'] = grp(0, -0.32, 0, S); mesh(new THREE.BoxGeometry(0.13, 0.3, 0.13), SH, 0, -0.14, 0, E); mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), SK, 0, -0.33, 0.01, E);
    const H = j[s + 'H'] = grp(sd * 0.12, -0.06, 0, j.hips); mesh(new THREE.BoxGeometry(0.19, 0.46, 0.21), PA, 0, -0.22, 0, H); const K = j[s + 'K'] = grp(0, -0.44, 0, H); mesh(new THREE.BoxGeometry(0.17, 0.44, 0.19), PA, 0, -0.2, 0, K); mesh(new THREE.BoxGeometry(0.2, 0.11, 0.33), M(0x2a2a2a), 0, -0.43, 0.06, K); }
  return root; }
function pose(g, p, t = 0) { const j = g.userData.j; const s = (o, v) => { if (v == null) { o.rotation.set(0, 0, 0); return; } if (Array.isArray(v)) { o.rotation.x = v[0]; o.rotation.z = v[1] || 0; o.rotation.y = v[2] || 0; } else { o.rotation.set(v, 0, 0); } };
  for (const k of ['lS', 'rS', 'head']) s(j[k], p[k]); for (const k of ['lE', 'rE', 'lK', 'rK', 'lH', 'rH']) j[k].rotation.x = p[k] || 0; j.chest.rotation.x = p.chest || 0; j.chest.rotation.z = p.lean || 0; j.hips.rotation.y = p.turn || 0;
  j.hips.position.y = 0.95 + (p.dip || 0) + Math.sin(t * 2.4) * 0.01; j.chest.scale.y = 1 + Math.sin(t * 2.4) * 0.015; }
function face(g, f, t = 0) { const j = g.userData.j; const blink = (t % 2.7) < 0.09 ? 0.15 : 1; const wide = f === 'wide' || f === 'shock';
  j.eyes.forEach(e => e.scale.set(wide ? 1.3 : 1, (wide ? 1.45 : f === 'happy' ? 0.35 : 1) * blink, 1)); j.brows.forEach((b, i) => { b.position.y = wide ? 0.345 : f === 'worry' ? 0.31 : 0.3; b.rotation.z = (f === 'worry' ? 0.4 : f === 'angry' || f === 'grit' ? -0.4 : 0) * (i ? -1 : 1); });
  j.mouth.scale.set(f === 'shock' ? 0.9 : f === 'smile' || f === 'happy' ? 1.4 : 1, f === 'shock' ? 6 : f === 'o' ? 3 : f === 'grit' ? 2 : 1, 1); j.mouth.material.color.set(f === 'grit' ? 0xf4f4f4 : 0x3a1416); }
const lerpPose = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] == null ? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0) : a[k], y = b[k] == null ? (Array.isArray(a[k]) ? a[k].map(() => 0) : 0) : b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] || 0, u)) : lerp(x, y, u); } return o; };

// ================= seafloor + ocean =================
const FLOOR_Y = -2.7;
const floorT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9b48a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 6000; k++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '120,100,70' : '235,220,180'},${0.15 + rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } }, 1); redraw(floorT); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(14, 14);
const floorG = new THREE.PlaneGeometry(120, 120, 80, 80); floorG.rotateX(-Math.PI / 2); { const p = floorG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, Math.sin(x * 0.3) * 0.2 + Math.cos(z * 0.23) * 0.25 + (rnd() - 0.5) * 0.15 + (d > 16 ? (d - 16) * 0.22 : 0)); } floorG.computeVertexNormals(); }
mesh(floorG, M(0xffffff, { map: floorT, roughness: 1 }), 0, FLOOR_Y, 0);
const ROCKC = [0x6d7f8a, 0x7d8e96, 0x5d6f7a];
for (let i = 0; i < 50; i++) { const a = rnd() * 7, r = 5 + rnd() * 24, s = 0.3 + rnd() * 1.6; const rk = mesh(new THREE.DodecahedronGeometry(s, 0), M(ROCKC[i % 3]), Math.cos(a) * r, FLOOR_Y + s * 0.25, Math.sin(a) * r); rk.scale.y = 0.55 + rnd() * 0.4; rk.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }
const CORAL = [0xff6f91, 0xffa94d, 0xb48cff, 0x5fe0c0];
for (let i = 0; i < 30; i++) { const a = rnd() * 7, r = 4 + rnd() * 14, c = CORAL[i % 4], g = grp(Math.cos(a) * r, FLOOR_Y, Math.sin(a) * r); for (let k = 0; k < 4; k++) { const br = mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.5 + rnd() * 0.4, 5), M(c, { emissive: c, emissiveIntensity: 0.15 }), (rnd() - 0.5) * 0.3, 0.3, (rnd() - 0.5) * 0.3, g); br.rotation.set((rnd() - 0.5) * 0.8, 0, (rnd() - 0.5) * 0.8); mesh(new THREE.IcosahedronGeometry(0.07, 0), M(c), br.position.x * 1.6, 0.6 + rnd() * 0.2, br.position.z * 1.6, g); } }
const KELP = []; for (let i = 0; i < 34; i++) { const a = rnd() * 7, r = 8 + rnd() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r, n = 5 + Math.floor(rnd() * 6), col = rnd() < 0.5 ? 0x2f9a5e : 0x45b06a; const segs = []; let p = grp(x, FLOOR_Y, z); for (let k = 0; k < n; k++) { const sg = grp(0, k ? 0.38 : 0, 0, p); mesh(new THREE.BoxGeometry(0.08, 0.4, 0.05), M(col), 0, 0.19, 0, sg); mesh(new THREE.BoxGeometry(0.24, 0.12, 0.02), M(col), 0.08, 0.26, 0, sg).rotation.z = -0.6; segs.push(sg); p = sg; } KELP.push([segs, rnd() * 6]); }
const FISH = []; for (let i = 0; i < 18; i++) { const f = grp(); const c = i % 2 ? 0xffd23f : 0x7fd4ff; const b = mesh(new THREE.ConeGeometry(0.09, 0.32, 5), M(c), 0, 0, 0, f); b.rotation.z = -Math.PI / 2; mesh(new THREE.ConeGeometry(0.07, 0.12, 4), M(c), -0.2, 0, 0, f).rotation.z = Math.PI / 2; FISH.push([f, rnd() * 7, 5 + rnd() * 6, 1 + rnd() * 3]); }
const SNOWN = 2400; const snowG = new THREE.BufferGeometry(); const snowP = new Float32Array(SNOWN * 3), snow0 = new Float32Array(SNOWN * 3); for (let i = 0; i < SNOWN; i++) { snow0[i * 3] = (rnd() - 0.5) * 34; snow0[i * 3 + 1] = rnd() * 24 - 4; snow0[i * 3 + 2] = (rnd() - 0.5) * 34; } snowG.setAttribute('position', new THREE.BufferAttribute(snowP, 3));
const snowPts = new THREE.Points(snowG, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.75, depthWrite: false })); scene.add(snowPts);
function updSnow(t) { for (let i = 0; i < SNOWN; i++) { snowP[i * 3] = snow0[i * 3] + Math.sin(t * 0.3 + i) * 0.15; snowP[i * 3 + 1] = ((snow0[i * 3 + 1] - t * 0.12) % 24 + 24) % 24 - 4; snowP[i * 3 + 2] = snow0[i * 3 + 2]; } snowG.attributes.position.needsUpdate = true; }
function beamMat(col) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'uniform vec3 col; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float along=pow(vUv.y,1.8); float edge=pow(abs(dot(vN,vV)),1.4); gl_FragColor=vec4(col, k*along*(0.35+0.65*edge)*1.4); }' }); }

const SEAOBJ = scene.children.filter(o => o.isMesh || o.isGroup || o.isPoints);
// ================= the sub (exterior) =================
const SUB = grp(0, 0, 0);
const YEL = M(0xffc21a, { roughness: 0.45, emissive: 0x3a2400 }), DARK = M(0x2a3038, { roughness: 0.5, metalness: 0.4 }), WHITE = M(0xf2f4f6, { roughness: 0.4 });
const GLASS = new THREE.MeshStandardMaterial({ color: 0xaee4ff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const EXT = grp(0, 0, 0, SUB);
const prof = [[1.62, 0], [1.75, 0.5], [1.8, 1.6], [1.78, 2.8], [1.6, 3.7], [1.25, 4.5], [0.8, 5.1], [0.4, 5.5], [0.25, 5.6]].map(([r, y]) => new THREE.Vector2(r, y));
const hullO = mesh(new THREE.LatheGeometry(prof, 20), YEL, 0, 0, -1, EXT); hullO.rotation.x = Math.PI / 2;
const stripeT = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#1d2a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc21a'; for (let k = 0; k < 40; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 16, 0); g.lineTo(k * 32, h); g.lineTo(k * 32 - 16, h); g.fill(); } }); redraw(stripeT);
const band = mesh(new THREE.CylinderGeometry(1.82, 1.82, 0.32, 20, 1, true), M(0xffffff, { map: stripeT }), 0, 0, 0.2, EXT); band.rotation.x = Math.PI / 2;
mesh(new THREE.TorusGeometry(1.66, 0.13, 8, 24), WHITE, 0, 0, -1, EXT);
const dome = mesh(new THREE.SphereGeometry(1.6, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), GLASS, 0, 0, -1.0, EXT); dome.rotation.x = -Math.PI / 2; dome.castShadow = dome.receiveShadow = false;
const tw = mesh(new THREE.CapsuleGeometry(0.62, 0.9, 4, 10), YEL, 0, 1.75, 1.3, EXT); tw.rotation.x = Math.PI / 2; tw.scale.set(1, 1, 0.8);
mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14), DARK, 0, 2.3, 1.3, EXT); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6), DARK, 0.3, 2.6, 1.7, EXT);
for (let k = 0; k < 4; k++) { const f = grp(0, 0, 4.3, EXT); f.rotation.z = k * Math.PI / 2 + Math.PI / 4; mesh(new THREE.BoxGeometry(0.08, 1.2, 0.9), YEL, 0, 1.05, 0, f); }
const prop = grp(0, 0, 4.75, EXT); mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.4, 8), DARK, 0, 0, 0, prop).rotation.x = Math.PI / 2; const blades = grp(0, 0, 0.25, prop); for (let k = 0; k < 4; k++) { const bg = grp(0, 0, 0, blades); bg.rotation.z = k * Math.PI / 2; const b = mesh(new THREE.BoxGeometry(0.16, 0.75, 0.04), DARK, 0, 0.38, 0, bg); b.rotation.y = 0.5; }
for (const sd of [-1, 1]) { const th = mesh(new THREE.CapsuleGeometry(0.28, 0.9, 4, 10), YEL, sd * 2.0, -0.5, 1.4, EXT); th.rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 12), DARK, sd * 2.0, -0.5, 2.15, EXT);
  for (let k = 0; k < 3; k++) { const z = 0.9 + k * 0.9; const ph = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), WHITE, sd * 1.79, 0.55, z, EXT); ph.rotation.z = Math.PI / 2; const gl = mesh(new THREE.CircleGeometry(0.14, 14), B(0x9fe6ff), sd * 1.84, 0.55, z, EXT); gl.rotation.y = sd * Math.PI / 2; }
  mesh(new THREE.BoxGeometry(0.16, 0.16, 4.6), DARK, sd * 1.15, -2.15, 1.3, EXT); for (const z of [0, 2.6]) mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), DARK, sd * 1.1, -1.8, z, EXT); }
const nameT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1d2a3a'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 24); g.fill(); g.fillStyle = '#fff'; g.font = '84px L, sans-serif'; g.textAlign = 'center'; g.fillText('ABYSS-1', 256, 96); });
const nameMats = []; for (const sd of [-1, 1]) { const mt = new THREE.MeshStandardMaterial({ map: nameT, roughness: 0.6, transparent: true }); nameMats.push(mt); const pl = mesh(new THREE.PlaneGeometry(1.7, 0.42), mt, sd * 1.84, -0.35, 1.8, EXT); pl.rotation.y = sd * Math.PI / 2; }
const gaugeT = canvasTex(256, 256, (g, w, h, val) => { g.fillStyle = '#f2f4f6'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#1d2a3a'; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.strokeStyle = '#5ec3ff'; g.lineWidth = 14; g.beginPath(); g.arc(128, 140, 80, Math.PI * 0.85, Math.PI * 2.15); g.stroke(); const a = Math.PI * 0.85 + (val / 30) * Math.PI * 1.3; g.strokeStyle = '#ff4a3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 140); g.lineTo(128 + Math.cos(a) * 70, 140 + Math.sin(a) * 70); g.stroke(); g.fillStyle = '#fff'; g.font = '64px L, sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(val) + '°C', 128, 205); g.font = '26px L, sans-serif'; g.fillStyle = '#9fe6ff'; g.fillText('WATER', 128, 78); });
const gauge = mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ map: gaugeT }), -1.85, 0.3, -0.1, EXT); gauge.rotation.y = -Math.PI / 2; mesh(new THREE.TorusGeometry(0.43, 0.05, 6, 20), DARK, -1.83, 0.3, -0.1, EXT).rotation.y = Math.PI / 2;
// NEW BUILD this episode: twin floodlights on a roof rack
const RACK = grp(0, 1.55, -0.2, EXT); mesh(new THREE.BoxGeometry(1.6, 0.12, 0.5), DARK, 0, 0.1, 0, RACK);
const FLOODS = []; for (const sd of [-1, 1]) { const piv = grp(sd * 0.6, 0.38, 0, RACK); const hous = mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.5, 12), WHITE, 0, 0, 0, piv); hous.rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.29, 0.05, 6, 14), DARK, 0, 0, -0.25, piv); const lens = mesh(new THREE.CircleGeometry(0.25, 16), B(0x55697a), 0, 0, -0.26, piv); lens.rotation.y = Math.PI;
  const beam = mesh(new THREE.ConeGeometry(3.2, 16, 28, 1, true), beamMat(0xfff3d2), 0, 0, -8.2, piv); beam.rotation.x = -Math.PI / 2; beam.castShadow = beam.receiveShadow = false;
  const sp = new THREE.SpotLight(0xfff0d0, 0, 45, 0.45, 0.55, 1.1); sp.position.set(0, 0, -0.3); piv.add(sp); const tg = new THREE.Object3D(); tg.position.set(0, 0, -10); piv.add(tg); sp.target = tg;
  FLOODS.push({ piv, lens, beam, sp }); }
const strobe = mesh(new THREE.SphereGeometry(0.1, 8, 6), B(0xff3030), 0, 2.45, 1.3, EXT);
const cableCurve = (t, taut) => new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, k) => new THREE.Vector3(Math.sin(k * 0.5) * (taut ? 0.0 : 0.6) + (taut ? Math.sin(t * 45 + k * 1.3) * 0.035 * Math.min(1, k / 3) : 0), 2.35 + k * 3.2, 1.3 - k * 0.55)));
let cableM = mesh(new THREE.TubeGeometry(cableCurve(0, true), 50, 0.07, 6), M(0x2a2e34, { roughness: 0.6 }), 0, 0, 0, EXT);
function setCable(t, taut) { cableM.geometry.dispose(); cableM.geometry = new THREE.TubeGeometry(cableCurve(t, taut), 50, 0.07, 6); }

// ================= interior =================
const IN = grp(0, 0, 0, SUB);
const hullI = mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.0, 20, 1, true), M(0x8fa3ad, { side: THREE.BackSide, roughness: 0.6, metalness: 0.15 }), 0, 0, 1.0, IN); hullI.rotation.x = Math.PI / 2;
const backWall = mesh(new THREE.CircleGeometry(1.6, 20), M(0x7a8e98), 0, 0, 3.0, IN); backWall.rotation.y = Math.PI;
for (let k = 0; k < 6; k++) mesh(new THREE.TorusGeometry(1.56, 0.07, 5, 20), M(0x5d6f7a, { metalness: 0.4, roughness: 0.5 }), 0, 0, -0.6 + k * 0.68, IN);
const IFLOOR = -0.95; mesh(new THREE.BoxGeometry(2.4, 0.1, 4.0), M(0x3a434c), 0, IFLOOR - 0.05, 1.0, IN); for (let k = 0; k < 10; k++) mesh(new THREE.BoxGeometry(2.4, 0.02, 0.04), M(0x262c32), 0, IFLOOR + 0.01, -0.8 + k * 0.4, IN);
for (const [x, y, c] of [[-1.25, 0.9, 0xc8902a], [1.25, 0.9, 0xc8902a], [-1.42, 0.35, 0x3d7bd9]]) { const pp = mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.0, 6), M(c, { metalness: 0.5, roughness: 0.4 }), x, y, 1.0, IN); pp.rotation.x = Math.PI / 2; }
mesh(new THREE.BoxGeometry(0.5, 1.1, 0.5), M(0x4f6b7a), 1.15, -0.4, 2.3, IN); mesh(new THREE.BoxGeometry(0.5, 1.1, 0.5), M(0x5a7888), 1.15, -0.4, 1.75, IN);
const extg = grp(-1.25, -0.6, 2.4, IN); mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 10), M(0xd42d2d), 0, 0, 0, extg); mesh(new THREE.BoxGeometry(0.06, 0.1, 0.06), DARK, 0, 0.27, 0, extg);
const PANEL = grp(0, -0.35, -0.55, IN); const pnl = mesh(new THREE.BoxGeometry(2.3, 0.18, 0.75), M(0x3a444d, { metalness: 0.3 }), 0, 0, 0, PANEL); pnl.rotation.x = 0.35; mesh(new THREE.BoxGeometry(2.3, 0.6, 0.5), M(0x2c343b), 0, -0.4, 0.1, PANEL);
for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 8), B([0xff4a3a, 0x7dffb0, 0xffd23f][k % 3]), -0.1 + k * 0.1, 0.06, 0.28, PANEL);
const scrT = canvasTex(512, 256, (g, w, h, pct, t) => { g.fillStyle = '#04150c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.textAlign = 'center';
  const low = pct < 20, c = low ? (Math.sin(t * 9) > 0 ? '#ff4a3a' : '#7a1a14') : '#7dffb0'; g.fillStyle = c; g.font = '52px L, sans-serif'; g.fillText('BATTERY', w / 2, 66); g.font = '124px L, sans-serif'; g.fillText(Math.round(pct) + '%', w / 2, 196); g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(60, 214, w - 120, 26); g.fillRect(64, 218, (w - 128) * pct / 100, 18); });
const scr = mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: scrT }), -0.55, 0.12, -0.02, PANEL); scr.rotation.x = -1.22; scr.castShadow = false;
const sonT = canvasTex(256, 256, (g, w, h, t) => { g.fillStyle = '#04150c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.5)'; g.lineWidth = 2; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(128, 128, k * 38, 0, 7); g.stroke(); } g.save(); g.translate(128, 128); g.rotate(t * 2); const gr = g.createLinearGradient(0, 0, 114, 0); gr.addColorStop(0, 'rgba(80,255,150,0)'); gr.addColorStop(1, 'rgba(80,255,150,.6)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 114, -0.6, 0); g.fill(); g.restore(); });
const son = mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: sonT }), 0.45, 0.12, -0.02, PANEL); son.rotation.x = -1.22; son.castShadow = false;
const SW = grp(0.9, 0.12, 0.05, PANEL); mesh(new THREE.BoxGeometry(0.26, 0.06, 0.34), M(0xd42d2d), 0, 0, 0, SW); const swLever = grp(0, 0.03, 0, SW); mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), M(0xdddddd, { metalness: 0.6, roughness: 0.3 }), 0, 0.12, 0, swLever); mesh(new THREE.SphereGeometry(0.055, 8, 6), M(0x111111), 0, 0.25, 0, swLever);
const swT = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#10141c'; g.font = '64px L, sans-serif'; g.textAlign = 'center'; g.fillText('LIGHTS', w / 2, 72); });
const swL = mesh(new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshBasicMaterial({ map: swT }), 0, 0.04, 0.24, SW); swL.rotation.x = -Math.PI / 2;
const battT = canvasTex(256, 256, (g, w, h, pct) => { g.fillStyle = '#f08a24'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, 34); g.font = '50px L, sans-serif'; g.textAlign = 'center'; g.fillText('BACKUP', w / 2, 104); g.fillStyle = pct < 20 ? '#c81e1e' : '#1f9a4a'; g.fillRect(34, 140, (w - 68) * pct / 100, 60); g.strokeStyle = '#1a1a1a'; g.lineWidth = 7; g.strokeRect(34, 140, w - 68, 60); g.fillStyle = '#1a1a1a'; g.font = '40px L, sans-serif'; g.fillText(Math.round(pct) + '%', w / 2, 240); });
const BATT = grp(); scene.add(BATT); mesh(new THREE.BoxGeometry(0.42, 0.32, 0.2), [M(0xf08a24), M(0xf08a24), M(0x1a1a1a), M(0xf08a24), new THREE.MeshStandardMaterial({ map: battT, roughness: 0.6 }), M(0xf08a24)], 0, 0, 0, BATT); for (const sd of [-1, 1]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), M(sd < 0 ? 0xc81e1e : 0x222222), sd * 0.12, 0.19, 0, BATT);
const battGlow = new THREE.PointLight(0xff9a40, 0, 2.6); BATT.add(battGlow); mesh(new THREE.BoxGeometry(0.55, 0.4, 0.12), M(0x1e242a), 0.0, -0.62, -0.38, IN);
const strap = mesh(new THREE.BoxGeometry(0.56, 0.08, 0.34), M(0x2a2a2a), 0, 0, 0); strap.visible = false;
const HEAT = []; for (let k = 0; k < 3; k++) { const r = mesh(new THREE.TorusGeometry(0.3, 0.012, 4, 24), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, depthWrite: false }), 0, 0, 0); r.castShadow = false; HEAT.push(r); }
const inFill = new THREE.PointLight(0xffe6c8, 10, 7, 1.1); inFill.position.set(0.2, 1.2, 1.4); IN.add(inFill);
mesh(new THREE.BoxGeometry(0.7, 0.06, 0.25), B(0xfff3dc), 0.2, 1.45, 1.4, IN);
mesh(new THREE.SphereGeometry(0.08, 8, 6), B(0xff2020), -0.8, 1.25, 0.6, IN); const redL = new THREE.PointLight(0xff3030, 1.5, 3, 1.5); redL.position.set(-0.8, 1.15, 0.6); IN.add(redL);
const wallL = new THREE.PointLight(0xffe2b8, 0, 10, 1.1); wallL.position.set(0.8, 1.2, -3.6); scene.add(wallL);
mesh(new THREE.BoxGeometry(0.3, 0.15, 0.3), M(0x2a3038), 0.35, 1.45, 0.2, IN);
let wireM = null; function setWire(from, prog) { if (wireM) { scene.remove(wireM); wireM.geometry.dispose(); wireM = null; } if (prog <= 0) return; const to = new THREE.Vector3(0.35, 1.4, 0.2); const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0.4, 0.2, 0.1)); const pts = new THREE.QuadraticBezierCurve3(from, mid, to).getPoints(30).slice(0, Math.max(2, Math.floor(31 * prog))); wireM = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.025, 6), M(0xe02424, { roughness: 0.45 })); }
const SPARK = grp(0.35, 1.38, 0.2); const sparks = Array.from({ length: 16 }, () => { const s = mesh(new THREE.BoxGeometry(0.025, 0.025, 0.07), B(0xffe08a), 0, 0, 0, SPARK); s.castShadow = false; return s; });

// ================= the wall outside the window =================
const WALLG = grp(0, 0.4, -6.4); const wallMat = M(0x2c3a46, { roughness: 0.9 });
const wg = new THREE.SphereGeometry(5, 28, 20); { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) * 2.2 + (rnd() - 0.5) * 0.15, p.getY(i) * 0.9 + (rnd() - 0.5) * 0.15, p.getZ(i) + (rnd() - 0.5) * 0.15); } wg.computeVertexNormals(); }
mesh(wg, wallMat, 0, 0, -4.2, WALLG);
{ const tl = mesh(new THREE.ConeGeometry(2.6, 7, 10), wallMat, 13.5, 0.2, -4.2, WALLG); tl.rotation.z = -Math.PI / 2; const fl1 = mesh(new THREE.BoxGeometry(5, 0.4, 3.4), wallMat, 17.5, 0.2, -4.2, WALLG); fl1.rotation.y = 0.3; for (const sd of [-1, 1]) { const fn = mesh(new THREE.BoxGeometry(2.2, 0.35, 6.5), wallMat, 1.5, -2.6, -4.2 + sd * 5.2, WALLG); fn.rotation.set(sd * 0.5, 0.4 * sd, 0.3); } }
for (let k = 0; k < 9; k++) { const gv = mesh(new THREE.BoxGeometry(14, 0.07, 0.4), M(0x8a98a2), 0, -1.6 - k * 0.32, 0.6 - k * 0.04, WALLG); gv.rotation.x = 0.2; }
for (let k = 0; k < 80; k++) { const x = (rnd() - 0.5) * 9, y = (rnd() - 0.2) * 4; const b = mesh(new THREE.ConeGeometry(0.08 + rnd() * 0.14, 0.14, 6), M(rnd() < 0.5 ? 0x9a9486 : 0x847e72), x, y, 0.75 - Math.abs(x) * 0.05 - Math.abs(y) * 0.05, WALLG); b.rotation.x = Math.PI / 2; }
const EYE = grp(1.0, 0.25, 0.9, WALLG); EYE.scale.setScalar(1.5); mesh(new THREE.SphereGeometry(0.5, 16, 12), M(0x26323c), 0, 0, -0.4, EYE); mesh(new THREE.TorusGeometry(0.4, 0.07, 6, 20), M(0x26323c), 0, 0, 0.12, EYE);
mesh(new THREE.SphereGeometry(0.34, 18, 14), M(0xffa040, { roughness: 0.2, emissive: 0xc06010 }), 0, 0, 0, EYE); const pupil = mesh(new THREE.SphereGeometry(0.17, 14, 10), B(0x030303), 0, 0, 0.27, EYE); pupil.scale.set(0.75, 1.15, 0.45); mesh(new THREE.SphereGeometry(0.07, 8, 6), B(0xffffff), -0.1, 0.12, 0.33, EYE);
const lidT = mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), wallMat, 0, 0, 0, EYE), lidB = mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), wallMat, 0, 0, 0, EYE); lidB.rotation.x = Math.PI;
function eyeOpen(a) { lidT.rotation.x = lerp(0, -1.62, a); lidB.rotation.x = Math.PI + lerp(0, 1.62, a); }
WALLG.visible = false;
const GUY = makeGuy(); IN.add(GUY);

// ================= timing =================
let TIMING = null; window.setTiming = (t) => { TIMING = t; };
const seg = n => TIMING.segs.find(q => q.shot === n), ev = k => TIMING.ev[k];
const wt = (shot, w) => { const s = seg(shot); const h = s.words.find(([x]) => x.toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return h ? h[1] : s.start; };
const kf = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; const u = sm((t - t0) / (t1 - t0)); return Array.isArray(a) ? a.map((v, k) => lerp(v, b[k], u)) : lerp(a, b, u); } return keys[keys.length - 1][1]; };
const POSE = {
  stand: { lS: [0.05, 0.12], rS: [0.05, -0.12], lE: -0.15, rE: -0.15 },
  panel: { chest: 0.25, lS: [-1.0, 0.15], rS: [-1.0, -0.15], lE: -0.5, rE: -0.5, head: [0.05, 0] },
  headgrab: { chest: -0.05, lS: [-2.7, 0.7], rS: [-2.7, -0.7], lE: -1.9, rE: -1.9, head: [-0.1, 0] },
  pull: { chest: 0.35, lS: [-1.3, 0.1], rS: [-1.3, -0.1], lE: -0.6, rE: -0.6, head: [0.35, 0], lK: 0.6, rK: 0.6, lH: -0.5, rH: -0.5, dip: -0.15 },
  yank: { chest: -0.25, lS: [-0.7, 0.2], rS: [-0.7, -0.2], lE: -1.4, rE: -1.4, head: [-0.1, 0], lK: 0.2, rK: 0.2, lH: -0.15, rH: -0.15, dip: -0.04 },
  hug: { lS: [-0.95, 0.45], rS: [-0.95, -0.45], lE: -1.55, rE: -1.55, head: [0.35, 0] },
  flex: { lS: [-0.2, 1.4], rS: [-0.2, -1.4], lE: -1.9, rE: -1.9, head: [-0.1, 0] },
  reach: { chest: -0.1, lS: [0.05, 0.12], rS: [-2.8, -0.25], rE: -0.3, head: [-0.55, 0] },
  flip: { chest: 0.25, lS: [0.05, 0.12], rS: [-1.15, -0.1], rE: -0.55, head: [0.35, 0] },
  back: { chest: -0.25, lS: [-1.4, 0.5], rS: [-1.4, -0.5], lE: -1.2, rE: -1.2, head: [-0.2, 0], lH: 0.35, rH: -0.25, lK: 0.25 },
  shock: { chest: -0.35, lS: [-2.5, 0.7], rS: [-2.5, -0.7], lE: -0.5, rE: -0.5, head: [-0.3, 0], lH: 0.4, lK: 0.35, dip: -0.06 },
};
// ================= PART 3 additions =================
const UI = { cap: document.getElementById('cap'), hk: document.getElementById('hk'), big: document.getElementById('big'), ask: document.getElementById('ask') };
const chestPt = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(GUY.userData.j.chest.matrixWorld);
const handPt = (s) => new THREE.Vector3(0, -0.34, 0.04).applyMatrix4(GUY.userData.j[s + 'E'].matrixWorld);
// air screen replaces the battery screen
const airT = canvasTex(512, 256, (g, w, h, secs, t) => { g.fillStyle = '#04150c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.textAlign = 'center';
  const c = Math.sin(t * 6) > 0 ? '#ffd23f' : '#ff8a3a'; g.fillStyle = c; g.font = '52px L, sans-serif'; g.fillText('AIR LEFT', w / 2, 66); const hh = Math.floor(secs / 3600), mm = Math.floor(secs % 3600 / 60), ss = Math.floor(secs % 60); g.font = '100px L, sans-serif'; g.fillText(`${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, w / 2, 200); });
scr.material.map = airT;
// pressure gauge on the right wall
const presT = canvasTex(256, 256, (g, w, h, val) => { g.fillStyle = '#f2f4f6'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#1d2a3a'; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#7dffb0'; g.beginPath(); g.arc(128, 140, 80, Math.PI * 0.85, Math.PI * 1.5); g.stroke(); g.strokeStyle = '#ff4a3a'; g.beginPath(); g.arc(128, 140, 80, Math.PI * 1.5, Math.PI * 2.15); g.stroke(); const a = Math.PI * 0.85 + (val / 35) * Math.PI * 1.3; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 140); g.lineTo(128 + Math.cos(a) * 72, 140 + Math.sin(a) * 72); g.stroke(); g.fillStyle = '#fff'; g.font = '58px L, sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(val) + 'x', 128, 205); g.font = '24px L, sans-serif'; g.fillStyle = '#9fe6ff'; g.fillText('PRESSURE', 128, 78); });
const PRES = grp(1.42, 0.25, -0.15, IN); PRES.rotation.y = -Math.PI / 2; mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), M(0x2a3038), 0, 0, -0.03, PRES).rotation.x = Math.PI / 2; mesh(new THREE.CircleGeometry(0.33, 24), new THREE.MeshBasicMaterial({ map: presT }), 0, 0, 0.02, PRES);
// the pilot chair (its armrest becomes the robot arm)
const CHAIR = grp(0.45, IFLOOR, 1.2, IN); const CH_M = M(0x3a3f47), CH_P = M(0xd94a3a);
mesh(new THREE.BoxGeometry(0.62, 0.12, 0.56), CH_P, 0, 0.48, 0, CHAIR); mesh(new THREE.BoxGeometry(0.62, 0.75, 0.12), CH_P, 0, 0.9, 0.26, CHAIR); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), CH_M, 0, 0.21, 0, CHAIR); mesh(new THREE.BoxGeometry(0.5, 0.05, 0.08), CH_M, 0, 0.02, 0, CHAIR);
const ARMREST = grp(0, 0, 0); scene.add(ARMREST); mesh(new THREE.BoxGeometry(0.08, 0.07, 0.5), CH_M, 0, 0, 0, ARMREST); mesh(new THREE.BoxGeometry(0.1, 0.05, 0.36), M(0x1a1d22), 0, 0.05, 0, ARMREST);
mesh(new THREE.BoxGeometry(0.08, 0.07, 0.5), CH_M, -0.34, 0.66, 0, CHAIR); // the other armrest stays
const ARM_HOME = new THREE.Vector3(0.79, IFLOOR + 0.66, 1.2);
// the arm being assembled on the panel (bolts pop in)
const KIT = grp(0.2, 0.0, -0.55, IN); KIT.rotation.y = 0.3; const BOLTS = [];
for (let k = 0; k < 4; k++) { const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8), M(0xd8dde2, { metalness: 0.7, roughness: 0.3 }), -0.2 + k * 0.13, 0.06, 0, KIT); b.rotation.z = Math.PI / 2; BOLTS.push(b); }
mesh(new THREE.BoxGeometry(0.62, 0.06, 0.08), M(0xffc21a), 0, 0, 0, KIT); const kitClaw = grp(0.36, 0, 0, KIT); for (const sd of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(0.14, 0.04, 0.03), M(0x9aa3ad, { metalness: 0.6 }), 0.06, 0, sd * 0.03, kitClaw); f.rotation.y = sd * 0.4; }
// port at the front, below the dome, with epoxy ring
const PORT = grp(-1.3, -0.45, 0.35, IN); PORT.rotation.y = Math.PI / 2; mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 18), M(0x9aa3ad, { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, PORT); mesh(new THREE.CircleGeometry(0.15, 18), M(0x11161c), 0, 0, -0.01, PORT);
const EPOXY = mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 20), M(0xe8e2c8, { roughness: 0.4 }), 0, 0, 0.02, PORT); EPOXY.castShadow = false;
const TUBE = grp(); scene.add(TUBE); mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.24, 8), M(0x3d7bd9), 0, 0, 0, TUBE); mesh(new THREE.ConeGeometry(0.02, 0.06, 6), M(0xffffff), 0, 0.15, 0, TUBE);
const DRIP = []; for (let k = 0; k < 10; k++) { const d = mesh(new THREE.SphereGeometry(0.012, 5, 4), B(0x9fe6ff), 0, 0, 0); d.castShadow = false; DRIP.push(d); }
// ===== the exterior robot arm (permanent build from now on) =====
const XARM = grp(0, -1.25, -2.0, EXT); const AY = M(0xffc21a, { roughness: 0.45, emissive: 0x2a1a00 }), AG = M(0x4a525c, { metalness: 0.5, roughness: 0.4 });
mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.3, 12), AG, 0, 0, 0, XARM);
const SH = grp(0, 0, 0, XARM); mesh(new THREE.SphereGeometry(0.2, 10, 8), AG, 0, 0, 0, SH); mesh(new THREE.BoxGeometry(0.2, 0.2, 1.4), AY, 0, 0, -0.7, SH);
const EL = grp(0, 0, -1.4, SH); mesh(new THREE.SphereGeometry(0.17, 10, 8), AG, 0, 0, 0, EL); mesh(new THREE.BoxGeometry(0.17, 0.17, 1.35), AY, 0, 0, -0.67, EL);
for (const g of [SH, EL]) for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), M(0xd8dde2, { metalness: 0.7 }), 0, 0, -0.3 - k * 0.4, g).rotation.z = Math.PI / 2;
const WR = grp(0, 0, -1.35, EL); mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 10), AG, 0, 0, 0, WR).rotation.x = Math.PI / 2;
const FING = []; for (const sd of [-1, 1]) { const f = grp(sd * 0.09, 0, -0.06, WR); mesh(new THREE.BoxGeometry(0.06, 0.08, 0.38), AG, 0, 0, -0.19, f); const tip = grp(0, 0, -0.38, f); mesh(new THREE.BoxGeometry(0.05, 0.07, 0.18), AG, -sd * 0.04, 0, -0.08, tip).rotation.y = sd * 0.6; FING.push([f, sd]); }
function armPose(ext, grip, aimY = 0, aimX = 0) { SH.rotation.x = lerp(-1.35, 0.08 + aimY, ext); SH.rotation.y = lerp(0, aimX, ext); EL.rotation.x = lerp(2.5, -0.05, ext); WR.rotation.x = lerp(-1.0, 0.0, ext); FING.forEach(([f, sd]) => f.rotation.y = sd * lerp(0.45, 0.05, grip)); }
// cable wraps around the "wall" (seen from the head fake on)
const WRAPS = grp(0, 0, 0, WALLG); for (let k = 0; k < 6; k++) { const pts = []; for (let i = 0; i <= 30; i++) { const x = -6 + i * 0.4, y = -2.2 + k * 0.75 + x * 0.12 * (k % 2 ? 1 : -1); const q = 1 - (x / 11) ** 2 - (y / 4.5) ** 2; if (q <= 0.05) continue; pts.push(new THREE.Vector3(x, y, -4.2 + 5 * Math.sqrt(q) + 0.07)); } if (pts.length > 2) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.1, 6), M(0x6a727c, { roughness: 0.5 }), 0, 0, 0, WRAPS); }
// cable from the hatch now runs forward to the wall
const cable3 = (t) => new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.35, 1.3), new THREE.Vector3(0.05, 3.3, 0.2), new THREE.Vector3(0.1 + Math.sin(t * 30) * 0.02, 3.8, -2.0), new THREE.Vector3(0.2, 3.9, -4.5), new THREE.Vector3(0.3, 3.7 - 0, -5.8)]);
// sand cloud for the lift-off
const DUST = []; for (let k = 0; k < 26; k++) { const d = mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8c8a0, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0); d.castShadow = false; DUST.push([d, rnd() * 7, 0.6 + rnd()]); }

// ===== part 3 v2 extras =====
// his daughter's drawing, taped to the panel
const drawT = canvasTex(256, 300, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0d8c0'; g.lineWidth = 2; for (let y = 40; y < h; y += 28) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); }
  g.fillStyle = '#ff6f91'; g.font = '34px L, sans-serif'; g.textAlign = 'center'; g.fillText('HAPPY B-DAY', w / 2, 44); g.fillStyle = '#3d7bd9'; g.fillText('SEE YOU SAT!', w / 2, 278);
  const fig = (x, y, s, c, hair) => { g.strokeStyle = '#333'; g.lineWidth = 4; g.fillStyle = '#f5c9a0'; g.beginPath(); g.arc(x, y, 18 * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = hair; g.beginPath(); g.arc(x, y - 6 * s, 19 * s, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - 16 * s, y + 18 * s, 32 * s, 46 * s); g.beginPath(); g.moveTo(x - 10 * s, y + 64 * s); g.lineTo(x - 14 * s, y + 96 * s); g.moveTo(x + 10 * s, y + 64 * s); g.lineTo(x + 14 * s, y + 96 * s); g.stroke(); g.fillStyle = '#333'; g.beginPath(); g.arc(x - 6 * s, y - 2 * s, 2.5, 0, 7); g.arc(x + 6 * s, y - 2 * s, 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + 5 * s, 7 * s, 0.2, Math.PI - 0.2); g.stroke(); };
  fig(90, 100, 1.1, '#2f78d6', '#5a3a1a'); fig(170, 120, 0.85, '#ff8ab0', '#c8902a'); g.strokeStyle = '#333'; g.lineWidth = 4; g.beginPath(); g.moveTo(106, 150); g.lineTo(156, 160); g.stroke();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(210, 70, 18, 0, 7); g.fill(); g.fillStyle = '#ff4a6a'; g.beginPath(); g.moveTo(40, 200); g.lineTo(60, 170); g.lineTo(80, 200); g.fill(); });
const DRAW = mesh(new THREE.PlaneGeometry(0.3, 0.35), new THREE.MeshStandardMaterial({ map: drawT, roughness: 0.9 }), 0.06, 0.13, 0.05, PANEL); DRAW.rotation.x = -1.22; DRAW.rotation.z = 0.15; DRAW.castShadow = false;
mesh(new THREE.PlaneGeometry(0.08, 0.025), B(0xe8dca8), 0.06, 0.135, 0.05, PANEL).rotation.set(-1.22, 0, 0.6);
// spare motor on the arm kit
const MOTOR = grp(0.25, 0.08, 0, KIT); mesh(new THREE.BoxGeometry(0.16, 0.14, 0.14), M(0x3a7bd9), 0, 0, 0, MOTOR); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8), M(0xd8dde2, { metalness: 0.7 }), 0.11, 0, 0, MOTOR).rotation.z = Math.PI / 2;
// depth screen on the left wall
const depthT = canvasTex(512, 256, (g, w, h, m, t) => { g.fillStyle = '#04150c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.25)'; g.lineWidth = 2; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.textAlign = 'center'; g.fillStyle = '#7dffb0'; g.font = '50px L, sans-serif'; g.fillText('DEPTH', w / 2, 62); g.font = '126px L, sans-serif'; g.fillText(Math.round(m) + ' m', w / 2, 200); g.fillStyle = '#ffd23f'; g.font = '40px L, sans-serif'; if (m < 300) g.fillText('▲ RISING', w / 2, 246); });
const DEP = mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: depthT }), -1.38, 0.62, 0.4, IN); DEP.rotation.y = Math.PI / 2; DEP.castShadow = false; mesh(new THREE.BoxGeometry(0.06, 0.48, 0.88), M(0x1e242a), -1.43, 0.62, 0.4, IN);
// ceiling hatch with bolts (one pops)
const HATCH = grp(0, 1.5, 2.25, IN); mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), M(0x55606a, { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, HATCH); mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 18), M(0x2a3038), 0, -0.05, 0, HATCH).rotation.x = Math.PI / 2;
const HB = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 6), M(0xd8dde2, { metalness: 0.7 }), Math.cos(a) * 0.36, -0.06, Math.sin(a) * 0.36, HATCH); HB.push([b, a]); }
const JET = []; for (let k = 0; k < 24; k++) { const d = mesh(new THREE.SphereGeometry(0.02, 5, 4), B(0xbfefff), 0, 0, 0); d.castShadow = false; JET.push(d); }
const optEls = [...document.querySelectorAll('#ask .opt')];
// ================= PART 4 additions =================
UI.fl = document.getElementById('fl');
// depth screen that can go the wrong way
const depth2T = canvasTex(512, 256, (g, w, h, m, mode, t) => { g.fillStyle = '#04150c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.25)'; g.lineWidth = 2; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.textAlign = 'center';
  const err = mode === 'err'; g.fillStyle = err ? (Math.sin(t * 10) > 0 ? '#ff4a3a' : '#7a1a14') : '#7dffb0'; g.font = '50px L, sans-serif'; g.fillText('DEPTH', w / 2, 62); g.font = '126px L, sans-serif'; g.fillText(err ? '-12 m' : Math.round(m) + ' m', w / 2, 200);
  g.font = '40px L, sans-serif'; if (mode === 'dive') { g.fillStyle = '#ff4a3a'; g.fillText('▼ DIVING', w / 2, 246); } else if (mode === 'rise') { g.fillStyle = '#ffd23f'; g.fillText('▲ RISING', w / 2, 246); } else if (err) { g.fillText('ERROR', w / 2, 246); } });
DEP.material.map = depth2T;
// BARRY, the sub computer (replaces the sonar screen)
const barT = canvasTex(256, 256, (g, w, h, msg, t) => { g.fillStyle = '#04150c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,255,150,.18)'; g.lineWidth = 2; for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = '#7dffb0'; g.textAlign = 'left'; g.font = '44px L, sans-serif'; g.fillText('BARRY:', 16, 54); g.font = '34px L, sans-serif'; const words = msg.split(' '); let line = '', y = 104;
  for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (g.measureText(tst).width > 224) { g.fillText(line, 16, y); y += 40; line = wd; } else line = tst; } g.fillText(line + (Math.sin(t * 8) > 0 ? '_' : ''), 16, y); });
son.material.map = barT;
// the harness: cargo straps + buckles
const ORG = M(0xff7a1a, { roughness: 0.6 }), MET = M(0xc8ced4, { metalness: 0.7, roughness: 0.3 }); const STR = []; const jch = GUY.userData.j.chest, jhp = GUY.userData.j.hips;
for (const sd of [-1, 1]) { const s = mesh(new THREE.BoxGeometry(0.075, 0.8, 0.03), ORG, 0, 0.32, 0.155, jch); s.rotation.z = sd * 0.55; STR.push(s); }
STR.push(mesh(new THREE.BoxGeometry(0.13, 0.11, 0.05), MET, 0, 0.3, 0.18, jch)); STR.push(mesh(new THREE.BoxGeometry(0.52, 0.085, 0.03), ORG, 0, 0.0, 0.145, jhp)); STR.push(mesh(new THREE.BoxGeometry(0.12, 0.1, 0.05), MET, 0, 0.0, 0.17, jhp));
for (const sd of [-1, 1]) { const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 8), MET, sd * 0.32, 0.5, -0.29, CHAIR); b.rotation.x = Math.PI / 2; STR.push(b); }
// his watch (from Mira): stops at 3:12
const watchT = canvasTex(200, 120, (g, w, h, str) => { g.fillStyle = '#0b100d'; g.fillRect(0, 0, w, h); g.fillStyle = '#9dffc4'; g.font = '68px L, sans-serif'; g.textAlign = 'center'; g.fillText(str, w / 2, 86); });
const WATCH = grp(0, -0.25, 0, GUY.userData.j.lE); mesh(new THREE.BoxGeometry(0.155, 0.07, 0.155), M(0x1a1d22), 0, 0, 0, WATCH); const wface = mesh(new THREE.PlaneGeometry(0.13, 0.078), new THREE.MeshBasicMaterial({ map: watchT }), 0, 0, 0.079, WATCH); wface.rotation.z = Math.PI; wface.castShadow = false;
// ================= the Under =================
const UNDER = grp(); UNDER.visible = false;
function starLayer(n, size, rmin, rmax) { const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3); const pal = [[1, 1, 1], [0.72, 0.86, 1], [1, 0.82, 0.55], [0.85, 0.78, 1]];
  for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.283, r = rmin + rnd() * (rmax - rmin), s = Math.sqrt(1 - u * u); P[i * 3] = Math.cos(a) * s * r; P[i * 3 + 1] = u * r; P[i * 3 + 2] = Math.sin(a) * s * r; const c = pal[Math.floor(rnd() * 4)], k = 0.55 + rnd() * 0.45; C[i * 3] = c[0] * k; C[i * 3 + 1] = c[1] * k; C[i * 3 + 2] = c[2] * k; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size, vertexColors: true, sizeAttenuation: true, transparent: true, depthWrite: false, fog: false })); UNDER.add(p); return p; }
const ST1 = starLayer(7000, 0.32, 45, 100), ST2 = starLayer(700, 0.8, 45, 100);
const haloT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.35, 'rgba(255,240,210,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const portalT = (kind) => canvasTex(256, 256, (g, w, h) => { g.save(); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.clip();
  if (kind === 'light') { g.fillStyle = '#0b1a33'; g.fillRect(0, 0, w, h); g.fillStyle = '#16304f'; g.fillRect(0, 170, w, 90); g.fillStyle = 'rgba(255,240,170,.55)'; g.beginPath(); g.moveTo(128, 92); g.lineTo(250, 40); g.lineTo(250, 120); g.fill(); g.fillStyle = '#e8edf2'; g.fillRect(112, 96, 32, 90); g.fillStyle = '#d43a3a'; g.fillRect(112, 120, 32, 14); g.fillRect(112, 150, 32, 14); g.fillStyle = '#ffd25a'; g.fillRect(114, 80, 28, 18); g.fillStyle = '#2a3440'; g.beginPath(); g.moveTo(108, 80); g.lineTo(128, 62); g.lineTo(148, 80); g.fill(); g.fillStyle = '#3a4652'; g.fillRect(70, 184, 116, 20); }
  if (kind === 'town') { g.fillStyle = '#05323a'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(128, 190, 10, 128, 190, 140); gr.addColorStop(0, 'rgba(255,140,40,.8)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { const x = 20 + k * 32, hh = 50 + (k * 37) % 50; g.fillStyle = '#0d1a1e'; g.fillRect(x, 230 - hh, 28, hh); g.beginPath(); g.moveTo(x - 3, 230 - hh); g.lineTo(x + 14, 214 - hh); g.lineTo(x + 31, 230 - hh); g.fill(); g.fillStyle = '#ffb040'; g.fillRect(x + 8, 240 - hh, 8, 8); } g.fillStyle = 'rgba(200,240,255,.5)'; for (let k = 0; k < 18; k++) { g.beginPath(); g.arc((k * 53) % 240 + 8, (k * 71) % 160 + 20, 3 + k % 3, 0, 7); g.fill(); } }
  if (kind === 'sub') { g.fillStyle = '#020408'; g.fillRect(0, 0, w, h); g.fillStyle = '#c99812'; g.beginPath(); g.ellipse(128, 136, 46, 22, 0, 0, 7); g.fill(); g.fillRect(118, 104, 22, 16); g.fillStyle = '#6a7a88'; g.beginPath(); g.arc(90, 136, 14, 0, 7); g.fill(); }
  if (kind === 'gate') { g.fillStyle = '#26303a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(180,200,220,.25)'; for (let k = 0; k < 30; k++) g.fillRect((k * 37) % w, (k * 23) % h, 2, 20); g.fillStyle = '#4a545e'; g.fillRect(0, 150, w, 110); g.strokeStyle = '#9aa4ae'; g.lineWidth = 8; g.beginPath(); g.arc(150, 120, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(120, 120); g.lineTo(180, 120); g.moveTo(150, 90); g.lineTo(150, 150); g.stroke(); g.fillStyle = '#12161a'; g.fillRect(84, 100, 34, 60); g.beginPath(); g.arc(101, 88, 16, 0, 7); g.fill(); g.fillRect(84, 160, 14, 50); g.fillRect(104, 160, 14, 50); g.fillStyle = '#ffd23f'; g.fillRect(116, 128, 10, 8); }
  g.restore(); g.strokeStyle = 'rgba(255,245,220,.95)'; g.lineWidth = 6; g.shadowColor = '#fff2c8'; g.shadowBlur = 18; g.beginPath(); g.arc(128, 128, 113, 0, 7); g.stroke(); }, 2);
const PORTALS = {}; for (const [k, x, y, z, s] of [['light', -11, 10, -34, 11], ['town', 12, 16, -40, 15], ['sub', 5, -10, -30, 6], ['gate', 7, 3, -32, 7]]) { const tx = portalT(k); redraw(tx); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: false })); sp.position.set(x, y, z); sp.scale.setScalar(s); UNDER.add(sp); const hl = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false })); hl.position.set(x, y, z - 0.5); hl.scale.setScalar(s * 2.1); UNDER.add(hl); PORTALS[k] = [sp, hl]; }
// small lighthouse beam that sweeps inside its portal (an extra moving touch)
const cable4 = (t, ty) => new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.35, 1.3), new THREE.Vector3(0.05, 2.9, 0.2), new THREE.Vector3(0.1 + Math.sin(t * 30) * 0.02, lerp(3.4, ty * 0.6 + 1.0, 0.5), -2.0), new THREE.Vector3(0.2, ty * 0.8 + 0.6, -4.2), new THREE.Vector3(0.3, ty + 0.3, -5.6)]);
const SIT = { lH: -1.45, rH: -1.45, lK: 1.45, rK: 1.45, dip: -0.45, lS: [-0.25, 0.15], rS: [-0.25, -0.15], lE: -0.6, rE: -0.6 };
const seaCol = { wall: new THREE.Color(0x2c3a46), pale: new THREE.Color(0xd7dde3) };
// ================= shots =================
window.renderAt = (t) => {
  if (!window._ND) { window._ND = 1; for (const tx of [nameT, gaugeT, swT, stripeT, drawT]) redraw(tx, 4); }
  const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++; const sh = S[i], n = sh.shot === 'end' ? 'ask' : sh.shot, u = cl((t - sh.start) / sh.dur), ts = sh.start, te = sh.start + sh.dur;
  const UNDERSHOTS = ['h', 'surf', 'below', 'under', 'her', 'eye', 'watch', 'knock', 'ask']; const und = UNDERSHOTS.includes(n);
  updSnow(t); KELP.forEach(([segs, ph]) => segs.forEach((s, k) => { s.rotation.z = Math.sin(t * 0.9 + ph + k * 0.6) * 0.13; s.rotation.x = Math.cos(t * 0.7 + ph + k) * 0.08; }));
  FISH.forEach(([f, ph, r, h]) => { const a = t * 0.25 + ph; f.position.set(Math.cos(a) * r + 2, FLOOR_Y + h, Math.sin(a) * r - 3); f.rotation.y = -a; });
  blades.rotation.z = t * 1.5; strobe.material.color.set(Math.sin(t * 6) > 0.7 ? 0xff3030 : 0x5a1010);
  // where the sub is: dragged up, then yanked down past the seafloor, then floating in the Under
  const tD = seg('dive').start, tF = ev('flash'); let sy = 0, sz = 0, pitch = 0, wy = 3.0;
  if (!und) { if (t < tD) { sy = 2 + (t - seg('rec').start) * 0.12; pitch = 0.18; wy = 3.0; } else { const k = (t - tD) / (tF - tD); sy = lerp(2 + (tD - seg('rec').start) * 0.12, -1.0, sm(k)); pitch = lerp(0.18, -0.55, sm(k * 2)); wy = lerp(3.0, -4.0, sm(k * 1.6)); } }
  else { sy = Math.sin(t * 0.4) * 0.15; pitch = Math.sin(t * 0.3) * 0.04; wy = 0.4; }
  SUB.position.set(Math.sin(t * 0.6) * 0.08, sy, sz); SUB.rotation.x = pitch; SUB.rotation.z = Math.sin(t * 1.1) * 0.04;
  const away = ['h', 'surf', 'below', 'under'].includes(n); WALLG.position.set(Math.sin(t * 0.3) * 0.2 + (away ? 16 : 0), sy + wy + (away ? -4 : 0), away ? -14 : -6.4); WALLG.visible = true; eyeOpen(1); WRAPS.visible = true; EYE.rotation.y = Math.sin(t * 0.7) * 0.05;
  wallMat.color.copy(und ? seaCol.pale : seaCol.wall); wallMat.emissive = new THREE.Color(und ? 0x1c2530 : 0x000000);
  cableM.geometry.dispose(); cableM.geometry = new THREE.TubeGeometry(cable4(t * 2, wy), 50, 0.07, 6);
  RACK.visible = true; FLOODS.forEach((f, k) => { f.piv.rotation.x = 0.6; f.piv.rotation.y = (k ? -1 : 1) * 0.08; f.beam.material.uniforms.k.value = (und ? 0.45 : 0.95) + 0.05 * Math.sin(t * 11 + k); f.sp.intensity = 160; f.lens.material.color.set(0xfff8e6); });
  XARM.visible = true; armPose(0.35, 1, 0.1, 0.1); KIT.visible = false; TUBE.visible = false; EPOXY.visible = true; EPOXY.scale.setScalar(1); DRIP.forEach(d => d.visible = false); JET.forEach(d => d.visible = false); HB[2][0].visible = false; ARMREST.visible = false;
  // screens
  const tFk = seg('fake').start; const dm = t < tFk - 0.3 ? 300 - (t - seg('rec').start) * 2.5 : 290 + Math.max(0, t - tFk + 0.3) * 22; const dmode = und ? 'err' : t < tFk - 0.3 ? 'rise' : 'dive';
  redraw(airT, 2 * 3600 + 41 * 60 - t * 31, t); redraw(battT, 38); redraw(presT, und ? 0 : 31); redraw(depth2T, dm, dmode, t);
  const bmsg = n === 'barry' ? 'THAT IS NOT A HARNESS.' : n === 'under' ? "I DON'T KNOW WHAT YEAR IT IS." : und ? 'ERROR. ERROR.' : n === 'dive' || n === 'floor' ? 'BRACE.' : 'HOLDING DEPTH.'; redraw(barT, bmsg, t);
  const tStop = ev('stop'); const secs = t < tStop ? 57 + Math.floor(cl((t - seg('watch').start) / Math.max(0.1, tStop - seg('watch').start)) * 2.99) : 0; redraw(watchT, t < tStop ? `3:11:${secs}` : '3:12:00');
  let inside = true, gp = [0.45, IFLOOR, 1.15], gr = Math.PI, ps = SIT, fc = 'worry', C = [0, 0, 0], TG = [0, 0, 0], fov = 42; const shakes = []; const addShake = (k, a, d = 0.4) => { const e = t - k; if (e > 0 && e < d) shakes.push(a * (1 - e / d)); };
  let strapK = 1; const rel = (x, y, z) => [x + SUB.position.x, y + SUB.position.y, z + SUB.position.z];
  if (n === 'h') { strapK = 1; const t1 = wt('h', 'why'); gp = [-0.05, IFLOOR, 0.25]; ps = { head: [-0.45, 0], lS: [0.05, 0.12], rS: [-1.9, -0.25], rE: -0.35, chest: -0.1 }; fc = 'wide'; if (t < t1) { C = kf(t, [[ts, [0.85, 0.5, 1.8]], [t1, [0.75, 0.55, 1.55]]]); TG = [-0.3, 1.5, -3.0]; fov = 50; } else { C = kf(t, [[t1, [0.45, 0.8, -1.35]], [te, [0.4, 0.8, -1.25]]]); TG = [-0.05, 0.85, 0.25]; fov = 38; fc = 'o'; } }
  if (n === 'rec') { inside = false; C = rel(9, -2.5, 6.5); TG = rel(0, 2.6, -3.5); fov = 44; }
  if (n === 'b1') { strapK = (t - ev('s1') + 0.1) / 0.5; fc = 'grit'; C = kf(u, [[0, [0.5, 0.45, -0.55]], [1, [0.47, 0.42, -0.45]]]); TG = [0.45, 0.05, 1.15]; fov = 44; }
  if (n === 'b2') { strapK = 2 + (t - ev('k1') + 0.12) / 0.32; fc = 'grit'; ps = Object.assign({}, SIT, { head: [0.4, 0] }); C = kf(u, [[0, [1.05, 0.05, 0.45]], [1, [0.95, 0.0, 0.5]]]); TG = [0.45, -0.32, 1.15]; fov = 46; }
  if (n === 'barry') { const t1 = wt('barry', 'my', 1) || te; const t2 = S[i].words[6] ? S[i].words[6][1] : te; if (t < t2) { C = [0.45, 0.99, -0.13]; TG = [0.45, -0.23, -0.57]; fov = 40; } else { fc = 'angry'; C = kf(t, [[t2, [0.47, 0.5, 0.45]], [te, [0.46, 0.5, 0.52]]]); TG = [0.45, 0.47, 1.15]; fov = 40; } }
  if (n === 'ride') { fc = 'grit'; ps = Object.assign({}, SIT, { rS: [-0.9, -0.5], rE: -1.3 }); C = kf(u, [[0, [-0.55, 0.55, -0.25]], [1, [-0.45, 0.5, -0.1]]]); TG = [0.45, 0.15, 1.15]; fov = 46; }
  if (n === 'fake') { const t1 = wt('fake', 'why'); if (t < t1 + 0.2) { C = [-0.78, 0.62, 0.4]; TG = [-1.38, 0.62, 0.4]; fov = 40; } else { fc = 'shock'; ps = Object.assign({}, SIT, { head: [0.05, 0, 0.7] }); C = kf(t, [[t1, [-0.2, 0.62, 0.0]], [te, [-0.15, 0.6, 0.1]]]); TG = [0.45, 0.42, 1.15]; fov = 42; } addShake(t1, 0.01, 0.5); }
  if (n === 'dive') { inside = false; C = rel(6.5, 3.5, 5.5); TG = rel(0, -2, -3); fov = 48; addShake(ts, 0.06, 1.0); }
  if (n === 'floor') { inside = false; C = [3.2, FLOOR_Y + 0.7, 7.5]; TG = rel(0, 0, 0); fov = 50; addShake(ts, 0.03, sh.dur); }
  if (n === 'surf') { inside = false; C = rel(7, -0.6, 7); TG = rel(0, 2.2, -2); fov = 46; }
  if (n === 'below') { inside = false; const k = sm(u * 1.4); C = rel(lerp(7, 4.5, k), lerp(-0.6, 4.5, k), lerp(7, 5, k)); TG = rel(0, lerp(2.2, -9, k), lerp(-2, 1, k)); fov = 50; }
  if (n === 'under') { const t1 = wt('under', 'anymore') + 0.5; if (t < t1) { inside = false; C = rel(-4, -3.5, 12); TG = rel(2, 5, -22); fov = 52; } else { C = [0.45, 0.99, -0.13]; TG = [0.45, -0.23, -0.57]; fov = 40; } }
  if (n === 'her') { inside = false; C = kf(u, [[0, rel(19, 2.5, 4)], [1, rel(21, 3.5, 6)]]); TG = rel(0, 0.4, -6); fov = 46; }
  if (n === 'eye') { gp = [0.0, IFLOOR, 0.25]; ps = { head: [-0.05, 0], lS: [0.05, 0.12], rS: [-1.3, -0.2], rE: -0.4 }; fc = 'wide'; C = kf(u, [[0, [0.55, 0.85, 1.45]], [1, [0.4, 0.8, 0.9]]]); TG = [0.9, 0.62, -5.6]; fov = 40; }
  if (n === 'watch') { ps = Object.assign({}, SIT, { lS: [-1.25, 0.45], lE: -1.75, head: [0.35, 0] }); fc = 'worry'; }
  if (n === 'knock' || n === 'ask') { const tk = ev('kn'); if (n === 'knock' && t < tk + 1.3) { C = [-0.55, IFLOOR + 0.55, 0.0]; TG = [0.15, IFLOOR, 0.75]; fov = 55; for (let q = 0; q < 3; q++) addShake(tk + q * 0.42, 0.03, 0.3); } else { ps = Object.assign({}, SIT, { head: [0.6, 0], chest: 0.2 }); fc = 'shock'; C = [0.3, 0.6, 0.15]; TG = [0.45, 0.35, 1.15]; fov = 42; } }
  GUY.position.set(...gp); GUY.rotation.y = gr; pose(GUY, ps, t); face(GUY, fc, t); SUB.updateMatrixWorld(true); GUY.updateMatrixWorld(true);
  if (n === 'watch') { const wp = new THREE.Vector3(), wq = new THREE.Quaternion(); wface.getWorldPosition(wp); wface.getWorldQuaternion(wq); const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(wq); const d = lerp(0.42, 0.3, u); C = wp.clone().add(nrm.multiplyScalar(d)).toArray(); TG = wp.toArray(); fov = 40; inside = false; IN.visible = true; }
  else if (inside) { C = new THREE.Vector3(...C).applyMatrix4(SUB.matrixWorld).toArray(); TG = new THREE.Vector3(...TG).applyMatrix4(SUB.matrixWorld).toArray(); }
  WATCH.visible = !['b2', 'ride', 'fake'].includes(n);
  STR.forEach((s, k) => { const p = k < 3 ? back(strapK * 3 - k) : k < 5 ? back((strapK - 1) * 3 - (k - 3)) : back((strapK - 2) * 2 - (k - 5)); s.visible = p > 0.01; s.scale.setScalar(Math.max(0.01, p)); });
  BATT.position.copy(chestPt(0, 0.3, 0.3)); BATT.rotation.set(0, gr, 0); BATT.visible = false; strap.visible = false; battGlow.intensity = 0;
  const showIn = inside || n === 'watch';
  IN.visible = showIn; hullO.visible = !showIn; EXT.visible = !showIn; CHAIR.visible = showIn; PRES.visible = showIn;
  SEAOBJ.forEach(o => o.visible = !und); UNDER.visible = und; PORTALS.gate.forEach(p => p.visible = n === 'under' && t > ts + 0.7 && t < ts + 0.8);
  if (showIn) { scene.background = und ? new THREE.Color(0x03050c) : bgT; scene.fog.density = und ? 0 : 0.008; scene.fog.color.set(0x125e8c); hemi.intensity = und ? 0.7 : 1.1; hemi.color.set(und ? 0xb8c8ff : 0xcdeeff); amb.intensity = 0.35; inFill.intensity = und ? 7 : 9; inFill.color.set(und ? 0xc8d8ff : 0xffe6c8); keyL.intensity = 0.7; GLASS.opacity = 0.06; FLOODS.forEach(f => f.beam.material.uniforms.k.value = 0); }
  else if (und) { scene.background = new THREE.Color(0x03050c); scene.fog.density = 0; hemi.intensity = 1.0; hemi.color.set(0xb8c8ff); amb.intensity = 0.25; keyL.intensity = 1.3; keyL.color.set(0xd8e4ff); GLASS.opacity = 0.35; }
  else { const deep = t >= tD; scene.background = deep ? DEEPBG : bgT; scene.fog.color.set(deep ? 0x0a3556 : 0x1f7ab0); scene.fog.density = deep ? 0.035 : 0.022; hemi.intensity = deep ? 1.1 : 1.7; hemi.color.set(0xcdeeff); amb.intensity = 0.1; keyL.intensity = deep ? 1.3 : 2.2; keyL.color.set(0xfff4e0); GLASS.opacity = 0.35; }
  wallL.position.set(0.8, 1.2 + SUB.position.y, -3.6); wallL.intensity = und ? 6 : 12;
  DUST.forEach(([d]) => d.visible = false);
  if (n === 'knock') { const tk = ev('kn'); DRIP.forEach((d, k) => { let hop = 0; for (let q = 0; q < 3; q++) { const e = t - tk - q * 0.42; if (e > 0 && e < 0.35) hop = Math.max(hop, Math.sin(e / 0.35 * Math.PI) * (0.08 + (k % 3) * 0.03)); } d.visible = true; d.scale.setScalar(1.4); d.material.color.set(0xb0a890); d.position.set(-0.2 + (k % 5) * 0.12, IFLOOR + 0.03 + hop, 0.4 + Math.floor(k / 5) * 0.15).applyMatrix4(SUB.matrixWorld); }); }
  const shk = shakes.reduce((a, b) => a + b, 0); cam.fov = fov; cam.updateProjectionMatrix();
  cam.position.set(C[0] + Math.sin(t * 1.7) * 0.008 + Math.sin(t * 61) * shk, C[1] + Math.cos(t * 1.3) * 0.008 + Math.cos(t * 53) * shk, C[2]); cam.lookAt(TG[0], TG[1], TG[2]);
  R.render(scene, cam);
  UI.hk.style.display = t < 2.8 ? 'block' : 'none'; UI.big.style.display = 'none';
  const fl = t < tF ? sm((t - (tF - 0.3)) / 0.3) : 1 - sm((t - tF) / 0.7); UI.fl.style.opacity = cl(fl);
  const askOn = n === 'ask'; UI.ask.style.display = askOn ? 'flex' : 'none'; UI.ask.style.opacity = sh.shot === 'end' ? 1 : cl(u / 0.06);
  if (askOn) optEls.forEach((o, k) => { const tk = ev(['o1', 'o2', 'o3'][k]) - 0.1; const p = t < tk ? 0 : back((t - tk) / 0.35); o.style.opacity = cl(p * 3); o.style.transform = `scale(${0.6 + 0.4 * p})`; o.style.boxShadow = t > tk && t < tk + 0.6 ? '0 0 30px rgba(255,255,255,.35)' : 'none'; });
  return n;
};
function chunks(words) { const out = []; let cur = []; for (const w of words) { cur.push(w); const len = cur.reduce((a, c) => a + c[0].length + 1, 0); if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; }
let CH = null;
window.frame = (t) => { const n = renderAt(t); if (!CH) CH = TIMING.segs.map(s => chunks(s.words || [])); const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++;
  const cap = UI.cap; if (n === 'ask' && UI.ask.style.display === 'flex') { cap.innerHTML = ''; return n; }
  const list = CH[i]; let cur = null; for (const c of list) if (t >= c[0][1]) cur = c; if (!cur) { cap.innerHTML = ''; return n; }
  const k = cur.reduce((a, c, j) => t >= c[1] ? j : a, 0), pop = 1 + 0.16 * Math.exp(-Math.max(0, t - cur[0][1]) * 14);
  cap.style.transform = `scale(${pop})`; cap.innerHTML = cur.map((c, j) => `<span class="${j === k ? 'y' : ''}">${c[0].replace(/[.,?!]/g, '')}</span>`).join(' '); return n; };
