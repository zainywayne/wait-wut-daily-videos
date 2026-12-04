// THE DEEP part 2 (v2): bright, readable low-poly 3D. One scene: the sub interior + the ocean outside it.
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
const KELP = []; for (let i = 0; i < 34; i++) { const a = rnd() * 7, r = 4 + rnd() * 14, x = Math.cos(a) * r, z = Math.sin(a) * r, n = 5 + Math.floor(rnd() * 6), col = rnd() < 0.5 ? 0x2f9a5e : 0x45b06a; const segs = []; let p = grp(x, FLOOR_Y, z); for (let k = 0; k < n; k++) { const sg = grp(0, k ? 0.38 : 0, 0, p); mesh(new THREE.BoxGeometry(0.08, 0.4, 0.05), M(col), 0, 0.19, 0, sg); mesh(new THREE.BoxGeometry(0.24, 0.12, 0.02), M(col), 0.08, 0.26, 0, sg).rotation.z = -0.6; segs.push(sg); p = sg; } KELP.push([segs, rnd() * 6]); }
const FISH = []; for (let i = 0; i < 18; i++) { const f = grp(); const c = i % 2 ? 0xffd23f : 0x7fd4ff; const b = mesh(new THREE.ConeGeometry(0.09, 0.32, 5), M(c), 0, 0, 0, f); b.rotation.z = -Math.PI / 2; mesh(new THREE.ConeGeometry(0.07, 0.12, 4), M(c), -0.2, 0, 0, f).rotation.z = Math.PI / 2; FISH.push([f, rnd() * 7, 5 + rnd() * 6, 1 + rnd() * 3]); }
const SNOWN = 2400; const snowG = new THREE.BufferGeometry(); const snowP = new Float32Array(SNOWN * 3), snow0 = new Float32Array(SNOWN * 3); for (let i = 0; i < SNOWN; i++) { snow0[i * 3] = (rnd() - 0.5) * 34; snow0[i * 3 + 1] = rnd() * 24 - 4; snow0[i * 3 + 2] = (rnd() - 0.5) * 34; } snowG.setAttribute('position', new THREE.BufferAttribute(snowP, 3));
const snowPts = new THREE.Points(snowG, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.75, depthWrite: false })); scene.add(snowPts);
function updSnow(t) { for (let i = 0; i < SNOWN; i++) { snowP[i * 3] = snow0[i * 3] + Math.sin(t * 0.3 + i) * 0.15; snowP[i * 3 + 1] = ((snow0[i * 3 + 1] - t * 0.12) % 24 + 24) % 24 - 4; snowP[i * 3 + 2] = snow0[i * 3 + 2]; } snowG.attributes.position.needsUpdate = true; }
function beamMat(col) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(col) }, k: { value: 0 } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'uniform vec3 col; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float along=pow(vUv.y,1.8); float edge=pow(abs(dot(vN,vV)),1.4); gl_FragColor=vec4(col, k*along*(0.35+0.65*edge)*1.4); }' }); }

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
const BAY = new THREE.Vector3(0.0, -0.62, -0.28);
const UI = { cap: document.getElementById('cap'), hk: document.getElementById('hk'), lbl: document.getElementById('lbl'), big: document.getElementById('big'), ask: document.getElementById('ask') };
let NAMEDONE = false;
function battPct(t) { const a = wt('warm', 'body'), b = seg('wire').start; return t < a ? 3 : t < b ? lerp(3, 41, sm((t - a) / (b - a))) : 41; }
const chestPt = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(GUY.userData.j.chest.matrixWorld);

window.renderAt = (t) => {
  if (!NAMEDONE) { NAMEDONE = true; for (const tx of [nameT, gaugeT, swT, stripeT]) redraw(tx, 4); }
  const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++; const sh = S[i], n = sh.shot === 'end' ? 'ask' : sh.shot, u = cl((t - sh.start) / sh.dur), ts = sh.start, te = sh.start + sh.dur;
  updSnow(t); KELP.forEach(([segs, ph]) => segs.forEach((s, k) => { s.rotation.z = Math.sin(t * 0.9 + ph + k * 0.6) * 0.13; s.rotation.x = Math.cos(t * 0.7 + ph + k) * 0.08; }));
  FISH.forEach(([f, ph, r, h]) => { const a = t * 0.25 + ph; f.position.set(Math.cos(a) * r + 2, FLOOR_Y + h, Math.sin(a) * r - 3); f.rotation.y = -a; });
  SUB.position.y = Math.sin(t * 0.8) * 0.04; blades.rotation.z = t * 1.5;
  const tb = wt('wire', 'flood'), built = t < tb ? 0 : back((t - tb) / 0.45); RACK.visible = built > 0.001; RACK.scale.setScalar(Math.max(0.001, built));
  const on = t >= ev('on'), L = on ? cl((t - ev('on')) / 0.2) * (1 + 0.6 * Math.exp(-(t - ev('on')) * 5)) : 0; const aimU = t < seg('aim').start ? 0 : sm((t - seg('aim').start) / 1.5);
  FLOODS.forEach((f, k) => { f.piv.rotation.x = lerp(-0.1, 0.6, aimU); f.piv.rotation.y = lerp(0, (k ? -1 : 1) * 0.08, aimU); f.beam.material.uniforms.k.value = L * (0.93 + 0.07 * Math.sin(t * 11 + k)); f.sp.intensity = 160 * L; f.lens.material.color.set(on ? 0xfff8e6 : 0x55697a); });
  strobe.material.color.set(Math.sin(t * 6) > 0.7 ? 0xff3030 : 0x5a1010);
  redraw(scrT, battPct(t), t); redraw(sonT, t); redraw(battT, battPct(t));
  setCable(t, ['cable', 'wall', 'blink', 'ask'].includes(n));
  WALLG.visible = ['wall', 'blink', 'ask'].includes(n); WALLG.position.x = Math.sin(t * 0.3) * 0.2; eyeOpen(n === 'blink' ? sm((t - wt('blink', 'blinks') - 0.25) / 0.45) : n === 'ask' ? 1 : 0);
  let inside = true, gp = [0.0, IFLOOR, 0.6], gr = Math.PI, ps = POSE.stand, fc = 'worry', battPos = BAY.clone(), battOn = false, C = [0, 0, 0], TG = [0, 0, 0], fov = 42; const shakes = []; const addShake = (k, a, d = 0.4) => { const e = t - k; if (e > 0 && e < d) shakes.push(a * (1 - e / d)); };
  strap.visible = false; battGlow.intensity = 0; SPARK.visible = false; setWire(null, 0); swLever.rotation.x = 0.6; HEAT.forEach(h => h.visible = false);
  if (n === 'h') { const t1 = wt('h', 'one'), t2 = wt('h', 'dead');
    if (t < t1) { C = kf(t, [[ts, [-0.5, 0.75, -0.22]], [t1, [-0.52, 0.6, -0.3]]]); TG = [-0.55, -0.02, -0.6]; ps = POSE.panel; fov = 40; }
    else { ps = t < t2 ? POSE.panel : lerpPose(POSE.panel, POSE.headgrab, back((t - t2) / 0.35)); fc = t < t2 ? 'worry' : 'shock'; C = kf(t, [[t1, [0.55, 1.0, -1.6]], [te, [0.45, 1.05, -1.4]]]); TG = [0.0, 1.1, 0.6]; } }
  if (n === 'cold') { const t1 = wt('cold', 'four'); inside = false;
    if (t < t1) { const a = lerp(-1.0, -0.6, (t - ts) / (t1 - ts)); C = [Math.sin(a) * 10, 2.4, -Math.cos(a) * 10 + 1.2]; TG = [0, -0.1, 1.2]; }
    else { C = kf(t, [[t1, [-3.6, 0.45, -0.35]], [te, [-3.0, 0.35, -0.15]]]); TG = [-1.84, 0.3, -0.1]; } }
  if (n === 'warm') { const tr = wt('warm', 'rip'), tsT = wt('warm', 'strap'), th = wt('warm', 'body');
    if (t < tsT) { gp = [0.0, IFLOOR, 0.3]; gr = Math.PI; ps = t < tr + 0.25 ? POSE.pull : lerpPose(POSE.pull, POSE.yank, back((t - tr - 0.25) / 0.3)); fc = 'grit'; C = kf(t, [[ts, [0.7, 0.75, -2.35]], [tsT, [0.55, 0.7, -2.2]]]); TG = [0.0, -0.05, 0.25]; fov = 52; }
    else { gp = [-0.1, IFLOOR, 0.25]; gr = 0; ps = t < th ? POSE.hug : lerpPose(POSE.hug, POSE.flex, back((t - th - 0.6) / 0.4)); fc = t > th ? 'happy' : 'grit'; C = kf(t, [[tsT, [0.4, 0.6, 2.6]], [te, [0.2, 0.45, 2.2]]]); TG = [-0.1, 0.35, 0.25]; } }
  if (n === 'wire') { if (t < tb) { gp = [0.1, IFLOOR, 0.6]; gr = 0; ps = POSE.reach; fc = 'angry'; C = kf(t, [[ts, [0.9, 0.3, 2.4]], [tb, [0.7, 0.55, 2.3]]]); TG = [0.25, 0.85, 0.45]; SPARK.visible = true; }
    else { inside = false; C = kf(t, [[tb, [-2.8, 3.6, -3.2]], [te, [-2.2, 3.2, -3.6]]]); TG = [0, 1.7, -0.2]; } }
  if (n === 'aim') { inside = false; C = kf(u, [[0, [2.6, 2.4, -4.2]], [1, [1.8, 1.6, -5.2]]]); TG = [0, 2.0, -0.5]; }
  if (n === 'count') { gp = [0.55, IFLOOR, 0.15]; gr = Math.PI * 0.95; ps = lerpPose(POSE.stand, POSE.flip, sm(u / 0.25)); fc = 'grit'; C = kf(u, [[0, [1.45, 0.6, 0.8]], [1, [1.3, 0.42, 0.5]]]); TG = [0.85, -0.2, -0.5]; swLever.rotation.x = lerp(0.6, -0.6, back((t - wt('count', 'one') - 0.15) / 0.2)); }
  if (n === 'on') { inside = false; addShake(ev('on'), 0.14, 0.7); C = kf(u, [[0, [12.0, 0.4, 2.5]], [1, [14.5, 1.2, 4.0]]]); TG = [0, 2.2, -1.8]; }
  if (n === 'cable') { inside = false; const t1 = wt('cable', 'pulled'); C = kf(t, [[ts, [4.6, -0.6, 5.0]], [te, [3.6, -0.2, 4.2]]]); TG = kf(t, [[ts, [0, 2.5, 0.6]], [te, [0, 5.0, -0.5]]]); }
  if (n === 'wall') { gp = [-0.3, IFLOOR, lerp(0.15, 0.85, sm((u - 0.45) / 0.45))]; gr = Math.PI; ps = lerpPose(POSE.stand, POSE.back, sm((u - 0.45) / 0.35)); fc = 'wide'; C = kf(u, [[0, [0.45, 0.85, 2.6]], [1, [0.35, 0.75, 2.3]]]); TG = [0.2, 0.25, -5]; }
  if (n === 'blink' || n === 'ask') { gp = [-0.3, IFLOOR, 0.9]; gr = Math.PI; ps = POSE.shock; fc = 'shock'; const zz = n === 'ask' ? 1 : u; C = kf(zz, [[0, [0.35, 0.65, 2.3]], [1, [0.55, 0.5, 0.2]]]); TG = [1.5, 0.75, -6]; addShake(wt('blink', 'blinks') + 0.3, 0.04, 0.6); }
  GUY.position.set(...gp); GUY.rotation.y = gr; pose(GUY, ps, t); face(GUY, fc, t); GUY.updateMatrixWorld(true);
  if (n === 'warm') { const tr = wt('warm', 'rip'), tsT = wt('warm', 'strap'); if (t < tsT) { const hand = new THREE.Vector3(0, -0.33, 0.05).applyMatrix4(GUY.userData.j.rE.matrixWorld); battPos = t < tr + 0.25 ? BAY.clone() : BAY.clone().lerp(hand, ease((t - tr - 0.25) / 0.35)); } else { battPos = chestPt(0, 0.3, 0.26); battOn = true; } }
  if (['wire', 'count', 'aim', 'on', 'cold'].includes(n)) { battPos = chestPt(0, 0.3, 0.26); battOn = true; }
  if (battOn) { strap.visible = true; strap.position.copy(chestPt(0, 0.3, 0)); strap.rotation.y = gr; battGlow.intensity = 1.6; }
  if (n === 'warm' && t > wt('warm', 'body')) { battGlow.intensity = 3.5; HEAT.forEach((h, k) => { const ph = ((t - wt('warm', 'body')) * 0.9 + k / 3) % 1; h.visible = true; h.position.copy(battPos).add(new THREE.Vector3(0, 0, 0.12)); h.scale.setScalar(1 + ph * 1.6); h.material.opacity = 0.8 * (1 - ph); h.rotation.y = gr; }); }
  BATT.visible = !['wall', 'blink', 'ask'].includes(n); BATT.position.copy(battPos); BATT.rotation.set(0, battOn ? gr : 0.5, 0);
  if (n === 'wire' && t < tb) { setWire(chestPt(0.1, 0.42, 0.3), ease((t - ts) / 0.9)); sparks.forEach((s, k) => { const ph = (t * 3 + k / sparks.length) % 1; s.position.set(Math.cos(k * 2.3) * ph * 0.5, -ph * 0.7 + Math.sin(k) * 0.1, Math.sin(k * 1.7) * ph * 0.5); s.visible = t - ts > 0.75 && ph < 0.6; }); }
  else if (n === 'count') setWire(chestPt(0.1, 0.42, 0.3), 1);
  IN.visible = inside; EXT.visible = !inside || WALLG.visible; hullO.visible = !inside;
  if (inside) { scene.background = bgT; scene.fog.color.set(0x125e8c); scene.fog.density = 0.008; hemi.intensity = WALLG.visible ? 0.5 : 1.2; amb.intensity = 0.35; inFill.intensity = WALLG.visible ? 4 : 10; keyL.intensity = WALLG.visible ? 0.3 : 0.8; GLASS.opacity = 0.06; FLOODS.forEach(f => f.beam.material.uniforms.k.value = 0); }
  else { const deep = ['on', 'cable'].includes(n); scene.background = deep ? DEEPBG : bgT; scene.fog.color.set(deep ? 0x0a3556 : 0x125e8c); scene.fog.density = deep ? 0.035 : 0.03; hemi.intensity = deep ? 0.9 : 1.7; amb.intensity = 0; keyL.intensity = deep ? 1.0 : 2.4; GLASS.opacity = 0.35; }
  wallL.intensity = WALLG.visible ? 9 : 0;
  const shk = shakes.reduce((a, b) => a + b, 0); cam.fov = fov; cam.updateProjectionMatrix();
  cam.position.set(C[0] + Math.sin(t * 1.7) * 0.01 + Math.sin(t * 61) * shk, C[1] + Math.cos(t * 1.3) * 0.01 + Math.cos(t * 53) * shk, C[2]); cam.lookAt(TG[0], TG[1], TG[2]);
  R.render(scene, cam);
  UI.hk.style.display = t < 3.0 ? 'block' : 'none'; UI.lbl.style.display = 'none';
  UI.big.style.display = 'none'; if (n === 'count') { const ks = ['three', 'two', 'one'].map(w => wt('count', w)); const k = ks.filter(x => t >= x).length; if (k) { UI.big.style.display = 'block'; UI.big.textContent = 4 - k; const e = t - ks[k - 1]; UI.big.style.transform = `scale(${1 + 0.7 * Math.exp(-e * 10)})`; } }
  const askOn = n === 'ask' && (sh.shot === 'end' || u > 0.1); UI.ask.style.display = askOn ? 'flex' : 'none'; UI.ask.style.opacity = sh.shot === 'end' ? 1 : cl((u - 0.1) / 0.1);
  return n;
};
function chunks(words) { const out = []; let cur = []; for (const w of words) { cur.push(w); const len = cur.reduce((a, c) => a + c[0].length + 1, 0); if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; }
let CH = null;
window.frame = (t) => { const n = renderAt(t); if (!CH) CH = TIMING.segs.map(s => chunks(s.words || [])); const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++;
  const cap = UI.cap; if ((n === 'ask' && UI.ask.style.display === 'flex') || n === 'count') { cap.innerHTML = ''; return n; }
  const list = CH[i]; let cur = null; for (const c of list) if (t >= c[0][1]) cur = c; if (!cur) { cap.innerHTML = ''; return n; }
  const k = cur.reduce((a, c, j) => t >= c[1] ? j : a, 0), pop = 1 + 0.16 * Math.exp(-Math.max(0, t - cur[0][1]) * 14);
  cap.style.transform = `scale(${pop})`; cap.innerHTML = cur.map((c, j) => `<span class="${j === k ? 'y' : ''}">${c[0].replace(/[.,?!]/g, '')}</span>`).join(' '); return n; };
