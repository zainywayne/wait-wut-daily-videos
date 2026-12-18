// THE DEEP part 5: the lighthouse. Booster (Arctype-built GLB) + the woman in the yellow raincoat.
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
// ================= PART 5 additions =================
// --- the booster: Arctype's exact GLB geometry (converted to booster.js, same vertices, transforms, materials) ---
const BOOST = grp(0, 3.25, 3.7, EXT); BOOST.rotation.x = -Math.PI / 2; const BSC = 0.55; BOOST.scale.setScalar(BSC);
const BMATS = BOOSTER_DATA.mats.map(m => new THREE.MeshStandardMaterial({ color: new THREE.Color(m.c[0], m.c[1], m.c[2]), metalness: Math.min(0.5, m.m), roughness: Math.max(0.35, m.r), flatShading: true }));
const BPARTS = BOOSTER_DATA.parts.map(pt => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pt.p), 3)); g.setIndex(pt.i); g.computeVertexNormals();
  const o = mesh(g, BMATS[pt.mat], pt.t[0], pt.t[1], pt.t[2], BOOST); o.quaternion.set(pt.r[0], pt.r[1], pt.r[2], pt.r[3]); o.scale.set(pt.s[0], pt.s[1], pt.s[2]); return o; });
const PYL = []; for (const z of [0.0, 2.7]) PYL.push(mesh(new THREE.BoxGeometry(0.22, 1.5, 0.34), DARK, 0, 2.5, z, EXT));
const CLAMP = []; for (const z of [0.0, 2.7]) { const c = mesh(new THREE.TorusGeometry(0.62, 0.09, 6, 16), M(0xffc21a, { roughness: 0.45 }), 0, 3.25, z, EXT); CLAMP.push(c); }
const FLAME = grp(0, -0.1, 0, BOOST); const FM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); const flO = mesh(new THREE.ConeGeometry(1.1, 7, 18, 1, true), FM(0xff6a10), 0, -3.4, 0, FLAME); flO.rotation.x = Math.PI; const flI = mesh(new THREE.ConeGeometry(0.6, 4.2, 14, 1, true), FM(0xfff1b0), 0, -2.0, 0, FLAME); flI.rotation.x = Math.PI; [flO, flI].forEach(f => f.castShadow = f.receiveShadow = false);
const flL = new THREE.PointLight(0xff8a30, 0, 14, 1.2); flL.position.set(0, -1.5, 0); FLAME.add(flL);
const BUB = []; for (let k = 0; k < 60; k++) { const d = mesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, 0); d.castShadow = false; BUB.push([d, rnd(), rnd(), rnd()]); }
// speed streaks for the run across the Under
const STRN = 260, strG = new THREE.BufferGeometry(), strP = new Float32Array(STRN * 6), str0 = []; for (let i = 0; i < STRN; i++) str0.push([(rnd() - 0.5) * 40, (rnd() - 0.5) * 26, rnd() * 80 - 60]);
strG.setAttribute('position', new THREE.BufferAttribute(strP, 3)); const STREAK = new THREE.LineSegments(strG, new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.7, fog: false })); scene.add(STREAK);
function updStreak(t, spd, base) { for (let i = 0; i < STRN; i++) { const [x, y, z0] = str0[i]; const z = ((z0 + t * spd) % 80 + 80) % 80 - 60; const L = Math.min(6, spd * 0.06); strP.set([x + base.x, y + base.y, z + base.z, x + base.x, y + base.y, z + base.z + L], i * 6); } strG.attributes.position.needsUpdate = true; }
// --- the lighthouse, standing in the Under ---
const LH = grp(0, -9, -70); UNDER.add(LH); const LW = M(0xf1f3f6, { roughness: 0.5 }), LR = M(0xd43a3a, { roughness: 0.5 }), LD = M(0x2a3038, { roughness: 0.6, metalness: 0.3 });
for (let i = 0; i < 26; i++) { const a = rnd() * 7, r = 1.5 + rnd() * 4.5, s = 0.8 + rnd() * 1.8; const rk = mesh(new THREE.DodecahedronGeometry(s, 0), M(ROCKC[i % 3], { emissive: 0x0c1420 }), Math.cos(a) * r, -0.5 + rnd() * 1.2 - r * 0.25, Math.sin(a) * r, LH); rk.rotation.set(rnd() * 3, rnd() * 3, 0); }
mesh(new THREE.CylinderGeometry(1.25, 1.7, 10, 14), LW, 0, 5, 0, LH); for (const y of [2.2, 5.4, 8.4]) mesh(new THREE.CylinderGeometry(1.33 - y * 0.035, 1.42 - y * 0.035, 1.05, 14), LR, 0, y, 0, LH);
for (let k = 0; k < 5; k++) { const w = mesh(new THREE.BoxGeometry(0.34, 0.5, 0.2), B(0xffd98a), Math.sin(k * 1.3) * 0.2, 1.8 + k * 1.7, 1.45 - k * 0.04, LH); w.castShadow = false; }
mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.22, 16), LD, 0, 10.1, 0, LH); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.05, 0.7, 0.05), LD, Math.cos(a) * 1.8, 10.55, Math.sin(a) * 1.8, LH); } mesh(new THREE.TorusGeometry(1.8, 0.04, 4, 24), LD, 0, 10.9, 0, LH).rotation.x = Math.PI / 2;
const LGLASS = new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffc860, emissiveIntensity: 0.2, transparent: true, opacity: 0.18, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
const lan = mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.3, 12, 1, true), LGLASS, 0, 11.35, 0, LH); lan.castShadow = lan.receiveShadow = false;
for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.06, 2.3, 0.06), LD, Math.cos(a) * 1.2, 11.35, Math.sin(a) * 1.2, LH); }
mesh(new THREE.ConeGeometry(1.5, 1.3, 12), LR, 0, 13.15, 0, LH); mesh(new THREE.SphereGeometry(0.22, 8, 6), LD, 0, 13.9, 0, LH);
const LAMP = mesh(new THREE.SphereGeometry(0.32, 12, 8), B(0xfff6d8), 0, 12.25, -0.6, LH); const lampL = new THREE.PointLight(0xffe2a0, 1.2, 6, 2); lampL.position.set(0, 12.3, -0.6); LH.add(lampL);
const LBEAM = grp(0, 12.25, -0.6, LH); const lb = mesh(new THREE.ConeGeometry(4.5, 60, 24, 1, true), beamMat(0xfff1c0), 0, 0, -30, LBEAM); lb.rotation.x = -Math.PI / 2; lb.castShadow = lb.receiveShadow = false;
const LHALO = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9, fog: false })); LHALO.scale.setScalar(7); LHALO.position.set(0, 12.25, 0); LH.add(LHALO);
// the woman in the yellow raincoat (Mira, 27). Faces +z, out through the glass.
const WOMAN = makeGuy({ shirt: 0xffd21a, pants: 0x34425a, hair: 0x5a3a1a, skin: 0xf2c29a }); LH.add(WOMAN); WOMAN.position.set(0, 10.22, 0.35); WOMAN.scale.setScalar(0.92);
{ const j = WOMAN.userData.j; const hood = mesh(new THREE.SphereGeometry(0.27, 10, 7, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.62), M(0xffd21a, { roughness: 0.5 }), 0, 0.23, -0.04, j.head); hood.scale.set(1, 1.05, 1.05);
  const coat = mesh(new THREE.CylinderGeometry(0.27, 0.38, 0.55, 8), M(0xffd21a, { roughness: 0.5 }), 0, -0.22, 0, j.hips); for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), M(0x2a2a2a), 0, 0.12 + k * 0.16, 0.15, j.chest); }
const WEYE = WOMAN.userData.j.eyes[0].material;
const oldT = canvasTex(256, 300, (g, w, h) => { drawT.userData.draw(g, w, h); g.fillStyle = 'rgba(170,120,40,.38)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,20,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 150); g.lineTo(w, 140); g.moveTo(128, 0); g.lineTo(122, h); g.stroke(); const gr = g.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 190); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(80,50,10,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const OLDDRAW = mesh(new THREE.PlaneGeometry(0.42, 0.5), new THREE.MeshStandardMaterial({ map: oldT, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.38, 0.32, WOMAN.userData.j.chest); OLDDRAW.castShadow = false;
const TAPE = DRAW.parent.children[DRAW.parent.children.indexOf(DRAW) + 1];

// ================= PART 6 (FINALE) additions =================
// Bang Motion rules for this part: one world per beat with match cuts / push-throughs between them, every shot moves
// its subject, no camera shake (objects jolt instead), captions mid-frame, the hook text holds for 3 s.
const BG0 = scene.background, FOGC0 = scene.fog.color.clone(), FOGD0 = scene.fog.density;
const hideAll = [];
const place = (o) => { hideAll.push(o); o.visible = false; return o; };

// ---------- THE BUNKER (2027, the storm): a hatch in a hill, a kid with a red beach shovel, his grandpa ----------
const BUNK = place(grp(-400, 0, 0));
{ const gnd = mesh(new THREE.CylinderGeometry(30, 30, 0.4, 40), M(0x3c4a34, { roughness: 1 }), 0, -0.2, 0, BUNK);
  const mound = mesh(new THREE.SphereGeometry(3.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a5a3c, { roughness: 1 }), 0, -0.6, 0, BUNK); mound.scale.y = 0.38;
  for (let k = 0; k < 40; k++) { const a = rnd() * 7, r = 3 + rnd() * 14; const tuft = mesh(new THREE.ConeGeometry(0.08, 0.35 + rnd() * 0.3, 4), M(0x5a6e44), Math.cos(a) * r, 0.1, Math.sin(a) * r, BUNK); tuft.rotation.z = (rnd() - 0.5) * 0.4; }
  for (let k = 0; k < 9; k++) { const rk = mesh(new THREE.DodecahedronGeometry(0.3 + rnd() * 0.5, 0), M(0x6d7570), (rnd() - 0.5) * 14, 0, -3 - rnd() * 10, BUNK); rk.rotation.set(rnd(), rnd(), 0); } }
const BH = grp(0, 0.6, 0.4, BUNK);
mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.22, 20), M(0x3a4048, { metalness: 0.5, roughness: 0.5 }), 0, 0, 0, BH);
const BLID = grp(0, 0.12, -0.72, BH); { const l = mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 20), M(0x6a737c, { metalness: 0.6, roughness: 0.35 }), 0, 0, 0.72, BLID); const wh = mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 18), M(0xb83a2a, { roughness: 0.5 }), 0, 0.12, 0.72, BLID); wh.rotation.x = Math.PI / 2; for (let k = 0; k < 4; k++) { const sp = mesh(new THREE.BoxGeometry(0.62, 0.04, 0.04), M(0xb83a2a), 0, 0.12, 0.72, BLID); sp.rotation.y = k * Math.PI / 4; } }
const BGLOW = new THREE.PointLight(0xffc070, 0, 6, 1.5); BGLOW.position.set(0, 0.5, 0); BH.add(BGLOW);
const KID = makeGuy({ shirt: 0x2f78d6, pants: 0x34425a, hair: 0x2a1a10 }); BUNK.add(KID); KID.scale.setScalar(0.62); KID.position.set(1.2, 0.05, 1.3);
const SHOV = grp(0, -0.32, 0.05, KID.userData.j.rE); mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6), M(0xe23a2a, { roughness: 0.45 }), 0, -0.3, 0, SHOV); mesh(new THREE.BoxGeometry(0.26, 0.32, 0.05), M(0xe23a2a, { roughness: 0.45 }), 0, -0.8, 0.02, SHOV);
const GRAMP = makeGuy({ shirt: 0x6b5a4a, pants: 0x3a3a3a, hair: 0xdedede, skin: 0xe8b28c }); BH.add(GRAMP); GRAMP.scale.setScalar(0.92);
// the lighthouse far out at sea (the same lighthouse)
const FARLH = grp(-6, 0, -48, BUNK); mesh(new THREE.CylinderGeometry(0.5, 0.75, 4.5, 10), M(0xe8eaee), 0, 2.2, 0, FARLH); mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 10), M(0xc23a3a), 0, 2.8, 0, FARLH);
const FARB = grp(0, 4.7, 0, FARLH); const fb = mesh(new THREE.ConeGeometry(2.6, 34, 16, 1, true), beamMat(0xfff1c0), 0, 0, -17, FARB); fb.rotation.x = -Math.PI / 2; fb.castShadow = false;
const FARH = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9, fog: false })); FARH.scale.setScalar(4); FARH.position.set(0, 4.7, 0); FARLH.add(FARH);
const sea2 = mesh(new THREE.PlaneGeometry(300, 140), M(0x1c2c3a, { roughness: 0.3, metalness: 0.2 }), 0, -0.8, -80, BUNK); sea2.rotation.x = -Math.PI / 2;
const RAINN = 1600, rainG = new THREE.BufferGeometry(), rainP = new Float32Array(RAINN * 6), rain0 = []; for (let i = 0; i < RAINN; i++) rain0.push([(rnd() - 0.5) * 30, rnd() * 14, (rnd() - 0.5) * 30 - 4]);
rainG.setAttribute('position', new THREE.BufferAttribute(rainP, 3)); const RAIN = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: 0xaab8cc, transparent: true, opacity: 0.55 })); BUNK.add(RAIN);
function updRain(t) { for (let i = 0; i < RAINN; i++) { const [x, y0, z] = rain0[i], y = ((y0 - t * 16) % 14 + 14) % 14 - 0.3; rainP.set([x + y * 0.08, y, z, x + y * 0.08 + 0.06, y + 0.55, z], i * 6); } rainG.attributes.position.needsUpdate = true; }
const BOLT = new THREE.PointLight(0xdfe8ff, 0, 80, 0.5); BOLT.position.set(-8, 20, 6); BUNK.add(BOLT);

// ---------- the ladder on the lighthouse, and Max in a dive suit ----------
const LADR = grp(0, 0, 0, LH); const rOf = y => 1.7 - 0.45 * (y / 10);
for (let k = 0; k < 20; k++) { const y = 0.5 + k * 0.48, z = rOf(y) + 0.24; mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 6), LD, 0, y, z, LADR).rotation.z = Math.PI / 2; }
for (const sx of [-0.31, 0.31]) { const rail = mesh(new THREE.CylinderGeometry(0.04, 0.04, 9.8, 6), LD, sx, 5.2, (rOf(0) + rOf(10)) / 2 + 0.24, LADR); rail.rotation.x = Math.atan(0.45 / 10); }
const DIVER = makeGuy({ shirt: 0xffc21a, pants: 0x2a3038, hair: 0x3a2416 }); LH.add(DIVER);
{ const j = DIVER.userData.j; const helm = mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), 0, 0.2, 0, j.head); helm.castShadow = false;
  mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 16), M(0x2a3038), 0, -0.04, 0, j.head).rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(0.34, 0.46, 0.16), M(0x8a96a2, { metalness: 0.5 }), 0, 0.32, -0.22, j.chest); }

// ---------- SATURDAY: the dock in daylight, and the bedroom that night ----------
const DOCK = place(grp(400, 0, 0)); const WOOD = M(0x8a6a4a, { roughness: 0.9 }), WOODD = M(0x5a4430, { roughness: 0.9 });
{ const w = mesh(new THREE.PlaneGeometry(300, 300), M(0x2f86b4, { roughness: 0.25, metalness: 0.1 }), 0, -0.6, 0, DOCK); w.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 26; k++) mesh(new THREE.BoxGeometry(2.4, 0.12, 0.42), k % 2 ? WOOD : M(0x7e6044, { roughness: 0.9 }), 0, 0, 6 - k * 0.46, DOCK);
  for (let k = 0; k < 7; k++) for (const sx of [-1.25, 1.25]) mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), WOODD, sx, -0.4, 6 - k * 1.9, DOCK);
  const wall = mesh(new THREE.BoxGeometry(80, 2.2, 2), M(0x8a8f94, { roughness: 1 }), 0, 0.4, 10, DOCK);
  for (let k = 0; k < 8; k++) { const h = mesh(new THREE.BoxGeometry(2 + rnd() * 1.5, 1.6 + rnd() * 1.6, 2), M([0xd8c8a8, 0xb8c8d8, 0xe0b8a8, 0xc8d0b0][k % 4]), -12 + k * 3.4, 2.2, 13.5, DOCK); const rf = mesh(new THREE.ConeGeometry(1.6, 1, 4), M(0x5a4a4a), -12 + k * 3.4, 3.4 + (h.geometry.parameters.height - 1.6) / 2, 13.5, DOCK); rf.rotation.y = Math.PI / 4; }
  const lh = grp(14, 0, -36, DOCK); mesh(new THREE.CylinderGeometry(0.7, 1.0, 6, 10), M(0xf1f3f6), 0, 3, 0, lh); for (const y of [1.6, 3.6]) mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.6, 10), M(0xd43a3a), 0, y, 0, lh); mesh(new THREE.ConeGeometry(0.9, 0.9, 10), M(0xd43a3a), 0, 6.6, 0, lh);
  for (let k = 0; k < 5; k++) { const gull = grp((rnd() - 0.5) * 20, 7 + rnd() * 4, -10 - rnd() * 20, DOCK); for (const sd of [-1, 1]) { const wng = mesh(new THREE.BoxGeometry(0.6, 0.04, 0.16), M(0xf4f4f4), sd * 0.3, 0, 0, gull); wng.rotation.z = sd * 0.3; } gull.userData.ph = rnd() * 6; DOCK.userData.gulls = (DOCK.userData.gulls || []).concat([gull]); } }
const MIRA = makeGuy({ shirt: 0xffd21a, pants: 0x34425a, hair: 0x5a3a1a, skin: 0xf2c29a }); MIRA.scale.setScalar(0.55);
{ const j = MIRA.userData.j; const hood = mesh(new THREE.SphereGeometry(0.27, 10, 7, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.62), M(0xffd21a, { roughness: 0.5 }), 0, 0.23, -0.04, j.head); hood.scale.set(1, 1.05, 1.05); mesh(new THREE.CylinderGeometry(0.27, 0.38, 0.55, 8), M(0xffd21a, { roughness: 0.5 }), 0, -0.22, 0, j.hips); }
const MAX2 = makeGuy({ shirt: 0x3a5a7a, pants: 0x2a3040, hair: 0x3a2416 });
const BED = place(grp(400, 0, 80)); const BEDL = new THREE.PointLight(0xffc27a, 0, 9, 1.3); BEDL.position.set(-1.4, 1.8, 0.6); BED.add(BEDL);
{ mesh(new THREE.BoxGeometry(8, 0.1, 6), M(0x6a5040), 0, -0.05, 0, BED); mesh(new THREE.BoxGeometry(8, 4, 0.2), M(0x3a4a6a), 0, 2, -1.6, BED); mesh(new THREE.BoxGeometry(0.2, 4, 6), M(0x34445f), -3, 2, 1.3, BED);
  const frame = grp(1.3, 2.2, -1.48, BED); mesh(new THREE.BoxGeometry(1.5, 1.3, 0.06), M(0xe8e0d0), 0, 0, 0, frame); const pane = mesh(new THREE.PlaneGeometry(1.3, 1.1), B(0x0b1a30), 0, 0, 0.04, frame); pane.castShadow = false; mesh(new THREE.BoxGeometry(0.05, 1.1, 0.04), M(0xe8e0d0), 0, 0, 0.06, frame); mesh(new THREE.BoxGeometry(1.3, 0.05, 0.04), M(0xe8e0d0), 0, 0, 0.06, frame);
  BED.userData.beam = mesh(new THREE.PlaneGeometry(1.0, 0.06), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }), 0.3, -0.2, 0.05, frame); BED.userData.dot = mesh(new THREE.SphereGeometry(0.04, 8, 6), B(0xfff6d8), 0.3, -0.2, 0.06, frame);
  mesh(new THREE.BoxGeometry(2.6, 0.5, 1.4), M(0xe8e4dc), -0.6, 0.35, -0.6, BED); mesh(new THREE.BoxGeometry(2.7, 0.18, 1.5), M(0x2f8a8a), -0.4, 0.66, -0.6, BED); mesh(new THREE.BoxGeometry(0.6, 0.18, 1.0), M(0xffffff), -1.65, 0.7, -0.6, BED); mesh(new THREE.BoxGeometry(0.12, 1.1, 1.5), WOODD, -1.95, 0.55, -0.6, BED);
  mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.5, 10), M(0xd8c09a), -2.4, 0.9, 0.5, BED); mesh(new THREE.ConeGeometry(0.32, 0.36, 10, 1, true), M(0xffe0b0, { emissive: 0xffa040, emissiveIntensity: 0.6, side: THREE.DoubleSide }), -2.4, 1.35, 0.5, BED); mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), WOOD, -2.4, 0.3, 0.5, BED); }

// ---------- the end card (2D): THE LIGHTHOUSE · 1985 ----------
const ECC = document.getElementById('ec'), ECX = ECC.getContext('2d');
function drawCard(t, t0) { const g = ECX; if (t < t0) { ECC.style.display = 'none'; return; } ECC.style.display = 'block'; const e = t - t0; g.clearRect(0, 0, 720, 1280); g.globalAlpha = cl(e / 0.35);
  const gr = g.createLinearGradient(0, 0, 0, 1280); gr.addColorStop(0, '#0c1422'); gr.addColorStop(0.62, '#1c2a3e'); gr.addColorStop(1, '#0a1018'); g.fillStyle = gr; g.fillRect(0, 0, 720, 1280);
  const a = e * 1.1; g.save(); g.translate(360, 520); g.globalCompositeOperation = 'lighter'; for (const s of [1, -1]) { const ang = a + (s < 0 ? Math.PI : 0); const bg = g.createLinearGradient(0, 0, Math.cos(ang) * 600, Math.sin(ang) * 120); bg.addColorStop(0, 'rgba(255,236,180,.55)'); bg.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = bg; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ang) * 700, Math.sin(ang) * 150 - 60); g.lineTo(Math.cos(ang) * 700, Math.sin(ang) * 150 + 60); g.closePath(); g.fill(); } g.restore();
  g.fillStyle = '#0a0e16'; g.beginPath(); g.moveTo(330, 540); g.lineTo(390, 540); g.lineTo(410, 800); g.lineTo(310, 800); g.closePath(); g.fill(); g.fillRect(318, 500, 84, 40); g.beginPath(); g.moveTo(312, 500); g.lineTo(360, 462); g.lineTo(408, 500); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(332, 508, 56, 26);
  g.fillStyle = '#060a10'; g.beginPath(); g.moveTo(0, 860); g.quadraticCurveTo(200, 790, 360, 800); g.quadraticCurveTo(520, 790, 720, 860); g.lineTo(720, 1280); g.lineTo(0, 1280); g.fill();
  for (const [x, s] of [[300, 1], [348, 0.72]]) { g.fillStyle = '#060a10'; g.beginPath(); g.arc(x, 770 - 34 * s, 9 * s, 0, 7); g.fill(); g.fillRect(x - 8 * s, 770 - 26 * s, 16 * s, 26 * s); }
  g.strokeStyle = 'rgba(180,200,230,.35)'; g.lineWidth = 2; for (let k = 0; k < 140; k++) { const x = (k * 97 + e * 500) % 760 - 20, y = (k * 151 + e * 1300) % 1300; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 30); g.stroke(); }
  const ti = (s, y, size, col, d) => { const u = cl((e - d) / 0.45), bl = (1 - u) * 18; g.save(); g.globalAlpha = cl(e / 0.35) * u; g.font = `${size}px L`; g.textAlign = 'center'; for (let q = 3; q >= 0; q--) { g.globalAlpha = (q ? 0.12 : 1) * u; g.lineWidth = 12; g.strokeStyle = '#0b0b10'; g.strokeText(s, 360, y + bl * q * 0.6 + (1 - u) * 30); g.fillStyle = col; g.fillText(s, 360, y + bl * q * 0.6 + (1 - u) * 30); } g.restore(); };
  ti('1985', 250, 72, '#ffd23f', 0.3); ti('THE LIGHTHOUSE', 340, 92, '#ffffff', 0.6); g.globalAlpha = 1; }

const KRING = mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }), 1.62, 0.3, 0, SUB); KRING.rotation.y = Math.PI / 2; KRING.visible = false;
const SKYH = mesh(new THREE.CircleGeometry(0.4, 20), new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true }), 0, 1.53, 2.25, IN); SKYH.rotation.x = Math.PI / 2; SKYH.castShadow = false; SKYH.visible = false;
// ================= shots =================
const SHOTS = ['h1', 'h2', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'c1', 'c2', 'c3', 'w1', 'c4', 'c5', 'sat', 'sat2', 'bed', 'flood', 'next'];
window.renderAt = (t) => {
  if (!window._ND) { window._ND = 1; for (const tx of [nameT, gaugeT, swT, stripeT, drawT, oldT]) redraw(tx, 4); }
  const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++; const sh = S[i]; let n = sh.shot === 'end' ? 'next' : sh.shot; if (t < S[0].start) n = 'h1';
  const ts = n === 'h1' ? 0 : seg(n).start, dur = n === 'h1' ? seg('h1').start + seg('h1').dur : seg(n).dur, u = cl((t - ts) / Math.max(0.1, dur));
  // ---- location for this shot ----
  let loc = { h1: 'bunk', h2: 'bunk', r1: 'bunk', r2: 'bunk', r3: 'sea', r4: 'sea', r5: 'under', r6: 'lh', c1: 'lh', c2: 'lh', c3: 'lh', w1: 'lh', c3b: 'lh', w2: 'lh', w3: 'lh', w4: 'lh', c4: 'under', c5: 'inside', sat: 'dock', sat2: 'dock', bed: 'bed', flood: 'bed', next: 'bed' }[n];
  let r3p = ''; if (n === 'r3') { const a = wt('r3', 'stuck') - 0.1, b = wt('r3', 'knocked') - 0.4, c = wt('r3', 'every') - 0.1; r3p = t < a ? 'A' : t < b ? 'B' : t < c ? 'C' : 'D'; if (r3p === 'A' || r3p === 'D') loc = 'inside'; }
  const c4a = n === 'c4' && t < ev('pushes'); const LOC = c4a ? 'lh' : loc;
  hideAll.forEach(o => o.visible = false); SEAOBJ.forEach(o => o.visible = loc === 'sea'); UNDER.visible = LOC === 'under' || LOC === 'lh'; LH.visible = LOC === 'lh'; SUB.visible = loc === 'sea' || (LOC === 'under') || loc === 'inside';
  PORTALS.gate.forEach(p => p.visible = false); for (const k of ['light', 'sub']) PORTALS[k].forEach(p => p.visible = false); STREAK.visible = false; WALLG.visible = false; cableM.visible = false; BUB.forEach(([d]) => d.visible = false);
  BUNK.visible = loc === 'bunk'; DOCK.visible = loc === 'dock'; BED.visible = loc === 'bed';
  // sub state: all of Max's builds stay on it (scrubber, floods, arm, booster)
  RACK.visible = true; XARM.visible = true; armPose(0.15, 1, 0, 0); KIT.visible = false; TUBE.visible = false; EPOXY.visible = true; DRIP.forEach(d => d.visible = false); JET.forEach(d => d.visible = false); HB[2][0].visible = false; ARMREST.visible = false;
  BOOST.visible = true; BOOST.position.y = 3.25; BOOST.rotation.z = 0; PYL.forEach(p => { p.visible = true; p.scale.set(1, 1, 1); }); CLAMP.forEach(c => { c.visible = true; c.scale.setScalar(1); }); FLAME.visible = false;
  WATCH.visible = true; STR.forEach(s => { s.visible = true; s.scale.setScalar(1); }); BATT.visible = false; strap.visible = false; battGlow.intensity = 0; DUST.forEach(([d]) => d.visible = false); TAPE && (TAPE.visible = true);
  redraw(airT, 12 * 60 - Math.max(0, t - seg('c1').start) * 9, t); redraw(battT, 38); redraw(presT, 0); redraw(depth2T, 0, 'err', t); redraw(barT, n === 'c5' ? 'KNOCK KNOCK KNOCK.' : 'ERROR. ERROR.', t); redraw(watchT, '3:12:00');
  DRAW.visible = n === 'r3' || n === 'r4'; OLDDRAW.visible = true; const wAmb = n === 'w3' && t > wt('w3', 'too'); WEYE.color.set(wAmb ? 0xffa040 : 0x111114);
  let inside = false, C = [0, 0, 0], TG = [0, 0, 0], fov = 42; const lhp = (x, y, z) => [x + LH.position.x, y + LH.position.y, z + LH.position.z], rel = (x, y, z) => [x + SUB.position.x, y + SUB.position.y, z + SUB.position.z], bk = (x, y, z) => [x + BUNK.position.x, y, z + BUNK.position.z], dk = (x, y, z) => [x + DOCK.position.x, y, z + DOCK.position.z], bd = (x, y, z) => [x + BED.position.x, y, z + BED.position.z + 0];
  let gp = [0.45, IFLOOR, 1.15], ps = SIT, fc = 'worry';
  SUB.position.set(Math.sin(t * 0.6) * 0.08, Math.sin(t * 0.4) * 0.15, 0); SUB.rotation.set(Math.sin(t * 0.3) * 0.04, 0, Math.sin(t * 1.1) * 0.04);
  LH.position.set(0, -9, -16); LBEAM.rotation.y = t * 0.9; LBEAM.rotation.x = -0.12;
  // ---- THE BUNKER ----
  if (loc === 'bunk') { updRain(t); FARB.rotation.y = t * 0.9; const knocks = [0.05, 0.47, 0.89, ev('kn1') + 0.15, ev('kn1') + 0.55, ev('kn1') + 0.95]; let jolt = 0; for (const k of knocks) { const e = t - k; if (e > 0 && e < 0.25) jolt = Math.max(jolt, 1 - e / 0.25); }
    const open = n === 'r2' ? ease((t - ev('dig') + 0.2) / 1.0) : 0; BLID.rotation.x = -open * 1.9 - jolt * 0.06; BLID.position.y = 0.12 + jolt * 0.05; BGLOW.intensity = open * 8;
    const fl = [[ev('flash1'), 0.5], [seg('r1').start + 0.1, 0.35], [ev('dig') - 0.3, 0.3]]; let bo = 0; for (const [k, d] of fl) { const e = t - k; if (e > 0 && e < d) bo = Math.max(bo, (1 - e / d) * (e < 0.06 ? e / 0.06 : 1)); } BOLT.intensity = bo * 900;
    KID.visible = n === 'r1' || n === 'r2'; GRAMP.visible = KID.visible; const dig = Math.sin((t - seg('r1').start) * 5.5);
    const late = n === 'r2' && t > ev('me') - 0.4, kk = Math.max(0, 1 - ((t - ev('kn1') - 0.15) % 0.4) / 0.2);
    pose(KID, n === 'r1' ? { chest: 0.3, lS: [-0.4, 0.2], rS: [-1.6 + (t > ev('kn1') && t < ev('kn1') + 1.2 ? 0.6 * kk : 0), -0.2], rE: -0.9, lK: 1.2, rK: 1.2, lH: -1.0, rH: -1.0, dip: -0.4, head: [0.35, 0] } : late ? { lS: [-0.3, 0.2], rS: [-0.6, -0.2], rE: -0.8, head: [-0.25, 0], lE: -0.3 } : { chest: 0.45 + 0.15 * dig, lS: [-1.1 - 0.3 * dig, 0.2], rS: [-1.2 - 0.3 * dig, -0.1], lE: -0.5, rE: -0.4, head: [0.3, 0], lK: 0.3, rK: 0.3, lH: -0.25, rH: -0.25, dip: -0.08 }, t); face(KID, late ? 'smile' : n === 'r1' ? 'worry' : 'grit', t); SHOV.visible = n === 'r2';
    KID.rotation.y = -0.9; if (n === 'r1') KID.position.set(0.9, 0.05, 1.0); else KID.position.set(1.2, 0.05, 1.3); const gy = n === 'r2' ? lerp(-1.9, -0.75, ease((t - ev('dig') - 0.4) / 1.6)) : -1.9; GRAMP.position.set(0, gy, 0.05); GRAMP.rotation.y = 0.3; pose(GRAMP, { lS: [-2.4, 0.3], rS: [-0.9, -0.4], lE: -0.3, rE: -0.4, head: [-0.2, 0.1] }, t); face(GRAMP, 'o', t);
    if (n === 'h1') { const k = sm(t / 3.6); C = bk(lerp(0.4, 0.2, k), lerp(2.2, 1.7, k), lerp(3.4, 2.6, k)); TG = bk(0, 0.55, 0.4); fov = 44; }
    if (n === 'h2') { const k = sm(u); C = bk(lerp(0.3, 2.5, k), lerp(1.8, 4.6, k), lerp(2.8, 9.5, k)); TG = bk(lerp(0, -2, k), lerp(0.6, 1.8, k), lerp(0.4, -20, k)); fov = lerp(44, 50, k); }
    if (n === 'r1') { const a = 0.4 + u * 0.6; C = bk(Math.cos(a) * lerp(6, 4.2, u), lerp(3.0, 2.0, u), Math.sin(a) * lerp(6, 4.2, u) + 1); TG = bk(0.4, 0.5, 0.6); fov = 42; }
    if (n === 'r2' && !late) { const a = 1.0 + u * 0.5; C = bk(Math.cos(a) * 4.6, 2.2, Math.sin(a) * 4.6 + 1); TG = bk(0.6, 0.6, 0.8); fov = 42; }
    if (n === 'r2' && late) { const k = sm((t - ev('me') + 0.4) / 1.2); C = bk(lerp(3.4, 2.5, k), lerp(1.4, 1.1, k), lerp(3.1, 2.3, k)); const hp = new THREE.Vector3(); KID.updateMatrixWorld(true); KID.userData.j.head.getWorldPosition(hp); TG = [hp.x, hp.y + 0.12, hp.z]; fov = lerp(40, 36, k); }
    scene.background = new THREE.Color(0x141b28); scene.fog.color.set(0x141b28); scene.fog.density = 0.022; hemi.intensity = 0.55 + bo * 2; hemi.color.set(0x9aa8c8); keyL.intensity = 0.5 + bo * 3; keyL.color.set(0xc8d4ff); amb.intensity = 0.1; }
  // ---- 312 m down: the sub, three knocks, the lights, the eye ----
  if (loc === 'sea') { scene.background = BG0; scene.fog.color.copy(FOGC0); scene.fog.density = FOGD0; hemi.intensity = 1.5; hemi.color.set(0xcdeeff); keyL.intensity = 2.0; keyL.color.set(0xfff4e0); amb.intensity = 0;
    updSnow(t); SUB.position.y = -1.2 + Math.sin(t * 0.4) * 0.05; let jl = 0; for (let q = 0; q < 3; q++) { const e = t - (wt('r3', 'knocked') + 0.1 + q * 0.38); if (e > 0 && e < 0.22) jl = Math.max(jl, 1 - e / 0.22); } SUB.rotation.z = jl * 0.035;
    const lon = n === 'r4' && t > ev('lights'); FLOODS.forEach((f, k) => { f.piv.rotation.x = 0.1; f.piv.rotation.y = (k ? -1 : 1) * 0.08; f.beam.material.uniforms.k.value = lon ? 0.6 : 0; f.sp.intensity = lon ? 120 : 0; f.lens.material.color.set(lon ? 0xfff8e6 : 0x445566); });
    if (n === 'r4') { WALLG.visible = true; WALLG.position.set(0.8, -0.6, -7.2); WALLG.rotation.y = 0; eyeOpen(sm((t - ev('eye') + 0.1) / 0.6)); WRAPS.visible = false; }
    KRING.visible = false;
    if (r3p === 'B') { const tb = wt('r3', 'stuck') - 0.1, k = ease((t - tb) / 2.2); SUB.position.y = lerp(4, -1.2, k) + Math.sin(t * 0.4) * 0.05; const a = -0.3 + (t - tb) * 0.08; C = [Math.cos(a) * 9 + 1, lerp(3.5, 1.2, k), Math.sin(a) * 9]; TG = [0, SUB.position.y, 0]; fov = 48; }
    if (r3p === 'C') { for (let q = 0; q < 3; q++) { const e = t - (wt('r3', 'knocked') + 0.1 + q * 0.38); if (e > 0 && e < 0.6) { KRING.visible = true; KRING.scale.setScalar(0.4 + e * 4); KRING.material.opacity = 1 - e / 0.6; } } const k = sm((t - wt('r3', 'knocked') + 0.4) / 2); C = rel(lerp(5.2, 4.0, k), lerp(1.2, 0.8, k), lerp(2.2, 1.4, k)); TG = rel(1.4, 0.3, 0); fov = 44; }
    if (n === 'r4') { WALLG.updateMatrixWorld(true); const ep = new THREE.Vector3(); EYE.getWorldPosition(ep); const tc = wt('r4', 'creature') - 0.2;
      if (t < tc) { C = rel(3.6, 1.6, 3.4); TG = rel(0, 0, -3); fov = 50; } else if (t < ev('eye') - 0.15) { const k = sm((t - tc) / 1.0); C = [ep.x + lerp(6, 4.5, k), ep.y + lerp(2.5, 1.5, k), ep.z + lerp(9, 7, k)]; TG = [ep.x - 0.5, ep.y, ep.z - 1]; fov = 50; }
      else { const k = sm((t - ev('eye') + 0.15) / 1.4); C = [ep.x + lerp(1.8, 1.1, k), ep.y + 0.25, ep.z + lerp(3.6, 2.4, k)]; TG = [ep.x, ep.y, ep.z]; fov = lerp(40, 34, k); } } }
  // ---- the Under ----
  if (loc === 'under' || loc === 'lh') { scene.background = new THREE.Color(0x03050c); scene.fog.density = 0; hemi.intensity = 1.0; hemi.color.set(0xb8c8ff); amb.intensity = 0.25; keyL.intensity = 1.3; keyL.color.set(0xd8e4ff); GLASS.opacity = 0.35; FLOODS.forEach(f => { f.beam.material.uniforms.k.value = 0.35; f.sp.intensity = 60; f.lens.material.color.set(0xfff8e6); }); }
  if (n === 'r5') { const k = sm(u); SUB.position.y = lerp(6, -1, k); WALLG.visible = true; WALLG.position.set(0.6, SUB.position.y + 0.8, -9); WALLG.rotation.y = 0; eyeOpen(1); STREAK.visible = true; updStreak(t, 40, SUB.position); C = rel(6.5, -2.5 + k * 1.5, 7.5); TG = rel(0, 1.5, -1); fov = 50; }
  if (n === 'c4' && !c4a) { const k = ease((t - ev('pushes')) / (seg('c4').start + seg('c4').dur - ev('pushes'))); SUB.position.y = lerp(-1, 9, k); WALLG.visible = true; WALLG.position.set(0, SUB.position.y - 3.4, 1.5); WALLG.rotation.set(-0.35, Math.PI / 2, 0); eyeOpen(1); const up = new THREE.Vector3(0, SUB.position.y, 0);
    C = [lerp(9, 7, k), SUB.position.y - lerp(2, 4, k), lerp(7, 9, k)]; TG = [0, SUB.position.y + 1.5, 0]; fov = 50; hemi.intensity = 1 + k * 1.4; keyL.intensity = 1.3 + k * 3; scene.background = new THREE.Color().setRGB(lerp(0.01, 0.55, k * k), lerp(0.02, 0.75, k * k), lerp(0.05, 0.9, k * k)); }
  // ---- the lighthouse: climbing, the lunge, the push, the glass ----
  if (LOC === 'lh') { const tc1 = seg('c1').start, tl = ev('lunge'), tp = seg('c2').start, tt = seg('c3').start; const climbY = n === 'c1' ? lerp(0.5, 1.6, sm((t - tc1) / (tl - tc1))) : n === 'c2' ? lerp(1.6, 9.2, ease((t - tp) / seg('c2').dur)) : 9.2;
    const WS = ['w1', 'c3b', 'w2', 'w3', 'w4'].includes(n); const onTop = n === 'c3' || WS || c4a; const lift = c4a ? ease((t - ev('wrap') - 0.2) / 1.2) : 0; const dz = rOf(climbY + 1) + 0.62;
    DIVER.visible = n !== 'r6'; DIVER.position.set(lift * 1.4, (onTop ? 10.2 : climbY) + lift * 1.6, (onTop ? 1.55 : dz) + lift * 2.2); DIVER.rotation.y = Math.PI; const cyc = Math.sin(t * (n === 'c2' ? 0 : 3.2));
    pose(DIVER, onTop ? { lS: [-1.5, 0.15], rS: [-0.2, -0.15], lE: -0.3, head: [-0.05, 0] } : { lS: [-2.7 - 0.25 * cyc, 0.15], rS: [-2.7 + 0.25 * cyc, -0.15], lE: -0.4, rE: -0.4, lH: -0.4 - 0.3 * cyc, rH: -0.4 + 0.3 * cyc, lK: 0.6, rK: 0.6, head: [-0.5, 0] }, t); face(DIVER, n === 'c1' && t > tl - 0.2 ? 'shock' : 'worry', t);
    WOMAN.visible = true; WOMAN.rotation.y = 0; pose(WOMAN, WS ? { head: [0.12, 0], lS: [-1.25, 0.25], rS: [-1.25, -0.25], lE: -1.1, rE: -1.1 } : { head: [0.1, 0], lS: [-1.25, 0.25], rS: [-1.25, -0.25], lE: -1.1, rE: -1.1 }, t); face(WOMAN, n === 'w4' ? 'smile' : WS ? 'worry' : 'o', t);
    if (c4a) { WALLG.visible = true; const r = ease((t - seg('c4').start) / 0.9); WALLG.position.set(LH.position.x + 0.6, LH.position.y + lerp(4, 9.6, r), LH.position.z + 5.6); WALLG.rotation.set(0, Math.PI, 0); eyeOpen(1); C = lhp(-4, 16.5, 7); TG = lhp(0.4, 11, 3.6); fov = 50; }
    if (n === 'c1' || n === 'c2') { WALLG.visible = true; const lz = n === 'c1' ? lerp(16, 3.6, ease((t - tl + 0.15) / 0.5)) : 3.6; WALLG.position.set(LH.position.x + 1.0, LH.position.y + climbY - 1.6 + (n === 'c2' ? 0.3 : 0), LH.position.z + lz); WALLG.rotation.set(0, Math.PI, 0); eyeOpen(1); }
    if (n === 'r6') { const k = sm(u); C = lhp(lerp(-14, -7, k), lerp(4, 9, k), lerp(26, 15, k)); TG = lhp(0, lerp(8, 11, k), 0); fov = 50; }
    if (n === 'c1') { const k = sm((t - tc1) / (tl - tc1)); if (t < tl - 0.1) { C = lhp(lerp(2.6, 1.9, k), climbY + 1.2, lerp(7.5, 6.0, k)); TG = lhp(0, climbY + 0.9, 1.6); fov = 44; } else { const k2 = sm((t - tl) / 0.8); C = lhp(1.6, climbY + 1.6, lerp(6.0, 5.0, k2)); TG = lhp(0.4, climbY + 0.3, 3.4); fov = 50; } }
    if (n === 'c2') { C = lhp(4.2, climbY + 0.4, 6.6); TG = lhp(0, climbY + 0.8, 1.8); fov = 50; }
    if (n === 'c3') { const k = sm(u); C = lhp(lerp(1.4, 0.55, k), lerp(11.9, 11.35, k), lerp(4.4, 2.75, k)); TG = lhp(0, 11.0, 0.35); fov = 40; }
    if (n === 'w1') { const k = sm(u); C = lhp(lerp(0.32, 0.18, k), lerp(11.85, 11.92, k), lerp(2.0, 1.6, k)); TG = lhp(0, 11.88, 0.35); fov = 32; }
    if (n === 'c3b') { const k = sm(u); C = lhp(lerp(0.35, 0.2, k), 11.95, lerp(0.75, 0.62, k)); TG = lhp(0, 11.9, 1.55); fov = 38; }
    if (n === 'w2') { const half = t < wt('w2', 'never') - 0.2, k = sm(half ? (t - seg('w2').start) / 3 : (t - wt('w2', 'never') + 0.2) / 3); if (half) { C = lhp(lerp(0.3, 0.2, k), 11.88, lerp(2.1, 1.75, k)); TG = lhp(0, 11.88, 0.35); fov = 32; } else { C = lhp(lerp(-0.45, -0.35, k), lerp(11.95, 11.9, k), lerp(1.9, 1.65, k)); TG = lhp(0, 11.85, 0.35); fov = 34; } }
    if (n === 'w3') { const tk = wt('w3', 'knocking'); if (t < tk + 0.2) { const k = sm((t - seg('w3').start) / 1.5); C = lhp(0.3, 11.9, lerp(2.2, 1.7, k)); TG = lhp(0, 11.88, 0.35); fov = 34; }
      else { WALLG.visible = true; const r = ease((t - tk) / 1.2); WALLG.position.set(LH.position.x + 0.6, LH.position.y + lerp(5, 9.6, r), LH.position.z + 5.6); WALLG.rotation.set(0, Math.PI, 0); eyeOpen(1); const k = sm((t - tk) / 3); C = lhp(lerp(-4, -4.6, k), lerp(16.5, 17.2, k), lerp(7, 7.6, k)); TG = lhp(0.4, 11, 3.6); fov = 50; }
      if (wAmb) { C = lhp(0.22, 11.9, 1.75); TG = lhp(0, 11.88, 0.35); fov = 30; } }
    if (n === 'w4') { const k = sm(u); C = lhp(lerp(0.9, 0.5, k), lerp(11.6, 11.7, k), lerp(2.6, 2.0, k)); TG = lhp(0, 11.4, 0.4); fov = 38; }
    const camD = Math.hypot(C[0] - LH.position.x, C[2] - LH.position.z); LHALO.visible = camD > 8; lan.visible = camD > 3.2; }
  // ---- back inside: three knocks on the hatch, he opens it ----
  if (loc === 'inside' && n === 'r3') { inside = true; scene.background = BG0; scene.fog.color.copy(FOGC0); scene.fog.density = FOGD0; hemi.intensity = 0.6; amb.intensity = 0.3; inFill.intensity = 7; inFill.color.set(0xc8d8ff); keyL.intensity = 0.6; GLASS.opacity = 0.1;
    gp = [0.45, IFLOOR, 1.15]; ps = r3p === 'D' ? { ...SIT, head: [-0.55, 0.2] } : SIT; fc = r3p === 'D' ? 'shock' : 'worry'; const k = sm(u * 3);
    C = r3p === 'D' ? [1.05, IFLOOR + 1.45, 0.25] : [lerp(0.9, 0.65, k), IFLOOR + 1.25, lerp(0.1, 0.3, k)]; TG = [0.45, IFLOOR + (r3p === 'D' ? 1.25 : 1.05), 1.15]; fov = 46; }
  else if (loc === 'inside') { inside = true; scene.background = new THREE.Color(0x9fd0ea); scene.fog.density = 0; hemi.intensity = 0.7; hemi.color.set(0xb8c8ff); amb.intensity = 0.35; inFill.intensity = 7; inFill.color.set(0xc8d8ff); keyL.intensity = 0.7; GLASS.opacity = 0.06; FLOODS.forEach(f => f.beam.material.uniforms.k.value = 0);
    gp = [0.35, IFLOOR, 0.9]; const op = ease((t - ev('open')) / 0.7); let jl = 0; for (let q = 0; q < 3; q++) { const e = t - (ev('kh') + q * 0.38); if (e > 0 && e < 0.2) jl = Math.max(jl, 1 - e / 0.2); }
    HATCH.rotation.set(0, 0, op * 1.6); HATCH.position.set(op * 0.55, 1.5 + jl * 0.03 + op * 0.25, 2.25); SKYH.visible = op > 0.02; SKYH.material.opacity = op; ps = t > ev('open') - 0.6 ? POSE.reach : { lS: [0.05, 0.12], rS: [0.05, -0.12], head: [-0.55, 0] }; fc = t > ev('open') ? 'wide' : 'worry'; inFill.intensity = 7 + op * 6; inFill.color.set(op > 0.2 ? 0xfff6e0 : 0xc8d8ff);
    C = kf(u, [[0, [-0.9, 0.25, 0.3]], [1, [-0.8, 0.15, 0.5]]]); TG = [0, 1.4, 2.2]; fov = 54; }
  // ---- Saturday, the dock ----
  if (loc === 'dock') { scene.background = new THREE.Color(0x9fd3f0); scene.fog.color.set(0xbfe0f0); scene.fog.density = 0.012; hemi.intensity = 1.6; hemi.color.set(0xe8f4ff); keyL.intensity = 2.6; keyL.color.set(0xfff0d8); amb.intensity = 0.2;
    DOCK.add(MIRA); DOCK.add(MAX2); MIRA.visible = MAX2.visible = true; (DOCK.userData.gulls || []).forEach(gl => { gl.position.x += 0; gl.children.forEach((w, k) => w.rotation.z = (k ? 1 : -1) * (0.3 + 0.4 * Math.sin(t * 6 + gl.userData.ph))); gl.position.y = 8 + Math.sin(t + gl.userData.ph); });
    const run = n === 'sat' ? sm(u) : 1; const mz = lerp(-6, 1.6, n === 'sat' ? run : 1) + (n === 'sat2' ? 0 : 0); MIRA.position.set(0.1, 0.06, n === 'sat' ? lerp(-6, -1.2, run) : 1.0); MIRA.rotation.y = 0; const rs = Math.sin(t * 12);
    pose(MIRA, n === 'sat' ? { lS: [0.8 * rs, 0.15], rS: [-0.8 * rs, -0.15], lE: -0.6, rE: -0.6, lH: -0.6 * rs, rH: 0.6 * rs, lK: 0.5, rK: 0.5, head: [-0.1, 0] } : { lS: [-0.6, 0.5], rS: [-0.6, -0.5], lE: -0.4, rE: -0.4, head: [-0.45, 0] }, t); face(MIRA, n === 'sat' ? 'happy' : 'o', t);
    if (n === 'sat') { MIRA.position.y = 0.06 + Math.abs(Math.sin(t * 12)) * 0.08; }
    MAX2.position.set(0, 0.06, 2.0); MAX2.rotation.y = Math.PI; pose(MAX2, n === 'sat' ? { lS: [-0.9, 0.6], rS: [-0.9, -0.6], lE: -0.3, rE: -0.3, head: [0.05, 0] } : { lH: -1.4, rH: -0.2, lK: 1.6, rK: 1.9, dip: -0.42, lS: [-0.5, 0.2], rS: [-1.1, -0.1], rE: -0.8, head: [0.25, 0] }, t); face(MAX2, n === 'sat2' && t > wt('sat2', 'promise') ? 'smile' : 'happy', t);
    if (n === 'sat') { const k = sm(u); C = dk(lerp(1.6, 1.2, k), 1.2, lerp(3.6, 3.2, k)); TG = dk(0, 0.7, lerp(-4, -1, k)); fov = 46; }
    if (n === 'sat2') { const k = sm(u); C = dk(lerp(2.4, 1.6, k), lerp(1.0, 0.9, k), lerp(-0.6, 0.0, k)); TG = dk(0, 0.7, 1.4); fov = 40; } }
  // ---- that night, the bedroom ----
  if (loc === 'bed') { scene.background = new THREE.Color(0x0b1220); scene.fog.density = 0; hemi.intensity = 0.25; hemi.color.set(0x8090c0); keyL.intensity = 0.15; amb.intensity = 0.12; BEDL.intensity = 10;
    BED.add(MIRA); BED.add(MAX2); MIRA.visible = MAX2.visible = true; MIRA.position.set(-1.25, 0.2, -0.6); MIRA.rotation.set(0, Math.PI / 2, 0); pose(MIRA, { lH: -1.5, rH: -1.5, lS: [-0.2, 0.2], rS: [-0.2, -0.2], head: [0.05, 0] }, t); face(MIRA, n === 'flood' && t > ev('2069') ? 'wide' : 'smile', t);
    const amber = n === 'flood' && t > ev('2069') ? 1 : 0; MIRA.userData.j.eyes.forEach(e => { e.material = amber ? (MIRA.userData.amb || (MIRA.userData.amb = B(0xffa040))) : e.userData.m0 || (e.userData.m0 = e.material); });
    MAX2.position.set(0.55, 0.05, 0.2); MAX2.rotation.set(0, -2.2, 0); pose(MAX2, { lH: -1.5, rH: -1.5, lK: 1.5, rK: 1.5, dip: -0.48, lS: [-0.3, 0.2], rS: [-0.6, -0.2], rE: -0.6, head: [0.3, 0.1] }, t); face(MAX2, n === 'flood' ? 'worry' : 'smile', t);
    const bm = BED.userData.beam; bm.rotation.z = t * 1.4; bm.material.opacity = 0.4 + 0.4 * Math.max(0, Math.cos(t * 1.4));
    if (n === 'bed' || n === 'next') { const k = n === 'next' ? 1 : sm(u); C = bd(lerp(2.2, 1.7, k), lerp(1.8, 1.55, k), lerp(2.1, 1.7, k)); TG = bd(-0.7, 0.95, -0.6); fov = 46; }
    if (false) { const t2 = 0, k = sm((t - seg('flood').start) / 1.8); if (t < t2 - 0.3) { C = bd(lerp(0.3, 0.1, k), 1.55, lerp(1.2, 0.9, k)); const hp = new THREE.Vector3(); MAX2.updateMatrixWorld(true); MAX2.userData.j.head.getWorldPosition(hp); TG = [hp.x, hp.y + 0.15, hp.z]; fov = 36; }
      else { const k2 = sm((t - t2 + 0.3) / 2.4); const hp = new THREE.Vector3(); MIRA.updateMatrixWorld(true); MIRA.userData.j.head.getWorldPosition(hp); C = [hp.x + lerp(1.3, 0.7, k2), hp.y + 0.12, hp.z + lerp(0.35, 0.12, k2)]; TG = [hp.x, hp.y + 0.1, hp.z]; fov = lerp(40, 30, k2); } } }
  // ---- Max inside the sub (only seen in c5) ----
  GUY.position.set(...gp); GUY.rotation.y = Math.PI; pose(GUY, ps, t); face(GUY, fc, t); SUB.updateMatrixWorld(true); GUY.updateMatrixWorld(true);
  if (inside) { C = new THREE.Vector3(...C).applyMatrix4(SUB.matrixWorld).toArray(); TG = new THREE.Vector3(...TG).applyMatrix4(SUB.matrixWorld).toArray(); }
  IN.visible = inside; hullO.visible = !inside; EXT.visible = !inside; CHAIR.visible = inside; PRES.visible = inside;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(C[0] + Math.sin(t * 1.7) * 0.006, C[1] + Math.cos(t * 1.3) * 0.006, C[2]); cam.lookAt(TG[0], TG[1], TG[2]);
  R.render(scene, cam);
  UI.hk.style.display = t < 3.5 ? 'block' : 'none'; UI.big.style.display = 'none'; UI.lbl.style.display = 'none';
  const fls = [[seg('r3').start, 0.45], [seg('r5').start, 0.35], [seg('c5').start, 0.3], [ev('open') + 0.1, 0.45], [seg('sat').start, 0.5], [seg('bed').start, 0.3]]; let fl = 0; for (const [k, d] of fls) { const e = t - k; if (e > -0.05 && e < d) fl = Math.max(fl, e < 0 ? 1 + e / 0.05 : 1 - e / d); } UI.fl.style.opacity = cl(fl * 0.85);
  drawCard(t, seg('next').start);
  return n;
};
UI.lbl = document.getElementById('lbl');
function chunks(words) { const out = []; let cur = []; for (const w of words) { cur.push(w); const len = cur.reduce((a, c) => a + c[0].length + 1, 0); if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; }
let CH = null;
window.frame = (t) => { const n = renderAt(t); if (!CH) CH = TIMING.segs.map(s => chunks(s.words || [])); const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++;
  const cap = UI.cap; const list = CH[i]; let cur = null; for (const c of list) if (t >= c[0][1]) cur = c; if (!cur) { cap.innerHTML = ''; return n; }
  const k = cur.reduce((a, c, j) => t >= c[1] ? j : a, 0), pop = 1 + 0.16 * Math.exp(-Math.max(0, t - cur[0][1]) * 14);
  cap.style.transform = `scale(${pop})`; cap.innerHTML = cur.map((c, j) => `<span class="${j === k ? 'y' : ''}">${c[0].replace(/[.,?!]/g, '')}</span>`).join(' '); return n; };
