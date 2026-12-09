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
// --- 2D overlays: sponsor screen + memory flashes ---
const SPC = document.getElementById('sp'), SPX = SPC.getContext('2d'), MEC = document.getElementById('mem'), MEX = MEC.getContext('2d');
const AF = { p: [], v: [] }; const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
window.PRELOAD = Promise.all([...Array.from({ length: 36 }, (_, k) => loadImg(`arcf/p_${String(k).padStart(3, '0')}.jpg`).then(i => AF.p[k] = i)), ...Array.from({ length: 204 }, (_, k) => loadImg(`arcf/v_${String(k).padStart(3, '0')}.jpg`).then(i => AF.v[k] = i))]);
function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function drawSponsor(t, t0, t1) { const g = SPX; g.clearRect(0, 0, 720, 1280); if (t < t0 || t > t1) { SPC.style.display = 'none'; return; } SPC.style.display = 'block';
  const a = cl((t - t0) / 0.25) * cl((t1 - t) / 0.2); g.globalAlpha = a; g.fillStyle = 'rgba(4,8,16,.9)'; g.fillRect(0, 0, 720, 1280);
  const pop = back((t - t0) / 0.4), u = (t - t0) / (t1 - t0), pEnd = 0.2;
  g.save(); g.translate(360, 560); g.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); g.translate(-360, -560);
  // window chrome
  const W0 = 640, X0 = 40, Y0 = 170, Hh = 760; rrect(g, X0 - 8, Y0 - 52, W0 + 16, Hh + 60, 28); g.fillStyle = '#1b2233'; g.fill(); g.fillStyle = '#e9edf5'; rrect(g, X0, Y0 - 44, W0, 40, 14); g.fill();
  for (const [k, c] of [[0, '#ff5f57'], [1, '#febc2e'], [2, '#28c840']]) { g.fillStyle = c; g.beginPath(); g.arc(X0 + 24 + k * 24, Y0 - 24, 7, 0, 7); g.fill(); }
  g.fillStyle = '#2563eb'; rrect(g, X0 + 270, Y0 - 38, 28, 28, 7); g.fill(); g.fillStyle = '#fff'; g.font = '20px L'; g.textAlign = 'center'; g.fillText('a', X0 + 284, Y0 - 17); g.fillStyle = '#1b2233'; g.font = '26px L'; g.textAlign = 'left'; g.fillText('arctype', X0 + 306, Y0 - 14);
  g.save(); rrect(g, X0, Y0, W0, Hh, 10); g.clip(); g.fillStyle = '#20232b'; g.fillRect(X0, Y0, W0, Hh);
  if (u < pEnd) { const im = AF.p[Math.min(35, Math.floor(u / pEnd * 36))]; if (im) { const s = Hh / im.height * 1.0, w = im.width * s; const sc = 1.25, ox = X0 + (W0 - w * sc) / 2; g.drawImage(im, ox, Y0 - 40 * (u / pEnd), w * sc, Hh * sc); } }
  else { const k = Math.min(203, Math.floor((u - pEnd) / (1 - pEnd) * 204)); const im = AF.v[k]; if (im) { const s = Math.max(W0 / im.width, Hh / im.height); const w = im.width * s, h = im.height * s; g.drawImage(im, X0 + (W0 - w) / 2, Y0 + (Hh - h) / 2, w, h); } }
  g.restore();
  // chips
  const chip = (s, x, y, bg, fg) => { g.font = '30px L'; const w = g.measureText(s).width + 36; g.fillStyle = bg; rrect(g, x - w / 2, y - 26, w, 48, 24); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.fillText(s, x, y + 9); };
  chip(u < pEnd ? 'MY PROMPT' : 'ARC BUILDING IT IN BLENDER', 360, Y0 + 40, u < pEnd ? '#2563eb' : '#ffd23f', u < pEnd ? '#fff' : '#10141c');
  if (u >= pEnd) chip('▶▶ SPED UP', 600, Y0 + Hh - 36, 'rgba(0,0,0,.7)', '#fff');
  g.restore(); g.globalAlpha = 1; }
function drawMem(t, kinds) { const g = MEX; g.clearRect(0, 0, 720, 1280); let on = null; for (const [t0, kind] of kinds) if (t >= t0 && t < t0 + 0.75) on = [t0, kind]; if (!on) { MEC.style.display = 'none'; return; } MEC.style.display = 'block';
  const e = t - on[0], a = e < 0.08 ? e / 0.08 : e > 0.6 ? (0.75 - e) / 0.15 : 1; g.globalAlpha = cl(a); g.save(); g.translate(Math.sin(t * 90) * 6, Math.cos(t * 70) * 5); const z = 1 + e * 0.12; g.translate(360, 560); g.scale(z, z); g.translate(-360, -560);
  if (on[1] === 'woman') { const gr = g.createLinearGradient(0, 0, 0, 1280); gr.addColorStop(0, '#1b2a40'); gr.addColorStop(1, '#0b121e'); g.fillStyle = gr; g.fillRect(-40, -40, 800, 1360);
    g.fillStyle = 'rgba(255,240,180,.25)'; g.beginPath(); g.moveTo(560, 250); g.lineTo(800, 120); g.lineTo(800, 380); g.fill(); g.fillStyle = '#d9dde3'; g.fillRect(520, 250, 70, 420); g.fillStyle = '#c23a3a'; g.fillRect(520, 340, 70, 40); g.fillRect(520, 470, 70, 40); g.fillStyle = '#ffe08a'; g.fillRect(526, 210, 58, 40); g.fillStyle = '#2a323c'; g.beginPath(); g.moveTo(510, 210); g.lineTo(555, 170); g.lineTo(600, 210); g.fill();
    g.fillStyle = '#1e2a36'; g.beginPath(); g.moveTo(-40, 900); g.lineTo(300, 760); g.lineTo(760, 820); g.lineTo(760, 1320); g.lineTo(-40, 1320); g.fill();
    g.fillStyle = '#ffd21a'; g.beginPath(); g.moveTo(230, 520); g.lineTo(330, 520); g.lineTo(370, 800); g.lineTo(190, 800); g.fill(); g.beginPath(); g.arc(280, 500, 52, Math.PI, 0); g.fill(); g.fillStyle = '#f2c29a'; g.beginPath(); g.arc(280, 510, 36, 0, 7); g.fill(); g.fillStyle = '#2a1414'; g.beginPath(); g.ellipse(280, 528, 10, 16, 0, 0, 7); g.fill(); g.fillStyle = '#ffa040'; g.beginPath(); g.arc(268, 500, 4.5, 0, 7); g.arc(292, 500, 4.5, 0, 7); g.fill();
    g.fillStyle = '#ffd21a'; g.save(); g.translate(330, 560); g.rotate(-0.9); g.fillRect(0, -14, 120, 28); g.restore();
    g.strokeStyle = 'rgba(200,220,255,.45)'; g.lineWidth = 2; for (let k = 0; k < 120; k++) { const x = (k * 97 + t * 900) % 760, y = (k * 151 + t * 1400) % 1300; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 34); g.stroke(); } }
  if (on[1] === 'town') { g.fillStyle = '#062c35'; g.fillRect(-40, -40, 800, 1360); for (let k = 0; k < 8; k++) { const x = -20 + k * 100, hh = 220 + (k * 73) % 200; g.fillStyle = '#0d1b20'; g.fillRect(x, 900 - hh, 86, hh); g.beginPath(); g.moveTo(x - 8, 900 - hh); g.lineTo(x + 43, 850 - hh); g.lineTo(x + 94, 900 - hh); g.fill(); g.fillStyle = '#ffb040'; g.fillRect(x + 28, 930 - hh, 26, 26); }
    const gr = g.createLinearGradient(0, 560, 0, 1280); gr.addColorStop(0, 'rgba(40,140,170,.55)'); gr.addColorStop(1, 'rgba(10,50,70,.9)'); g.fillStyle = gr; g.fillRect(-40, 560 + Math.sin(t * 3) * 8, 800, 800); g.strokeStyle = 'rgba(200,240,255,.6)'; g.lineWidth = 4; g.beginPath(); for (let x = -40; x < 800; x += 20) g.lineTo(x, 560 + Math.sin(x * 0.03 + t * 4) * 10); g.stroke();
    g.fillStyle = 'rgba(200,240,255,.5)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc((k * 53) % 720, 1200 - ((k * 71 + t * 300) % 640), 3 + k % 4, 0, 7); g.fill(); } }
  const vg = g.createRadialGradient(360, 600, 200, 360, 640, 760); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = vg; g.fillRect(-40, -40, 800, 1360);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${((k * 7919 + Math.floor(t * 24) * 31) % 100) / 900})`; g.fillRect((k * 131 + Math.floor(t * 24) * 17) % 720, (k * 257) % 1280, 2, 2); }
  g.restore(); g.globalAlpha = 1; }
UI.lbl = document.getElementById('lbl');

// ================= shots =================
window.renderAt = (t) => {
  if (!window._ND) { window._ND = 1; for (const tx of [nameT, gaugeT, swT, stripeT, drawT, oldT]) redraw(tx, 4); }
  const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++; const sh = S[i], n = sh.shot === 'end' || sh.shot.startsWith('ask') ? 'ask' : sh.shot, u = cl((t - sh.start) / sh.dur), ts = sh.start;
  updSnow(t); blades.rotation.z = ev('ign') && t > ev('ign') ? t * 14 : 0; strobe.material.color.set(Math.sin(t * 6) > 0.7 ? 0xff3030 : 0x5a1010);
  // travel: the lighthouse comes closer once the booster fires
  const tI = ev('ign'), tA = seg('win').start; const trav = cl((t - tI) / (tA - tI)); const run = t > tI && t < tA;
  LH.position.set(lerp(-2, 1.5, trav), lerp(-9, -9.5, trav), lerp(-70, -16, ease(trav)));
  LBEAM.rotation.y = t * 0.9; LBEAM.rotation.x = -0.12;
  SUB.position.set(Math.sin(t * 0.6) * 0.08 + (run ? Math.sin(t * 37) * 0.03 : 0), Math.sin(t * 0.4) * 0.15, 0); SUB.rotation.x = run ? -0.05 : Math.sin(t * 0.3) * 0.04; SUB.rotation.z = Math.sin(t * 1.1) * 0.04;
  // booster arrives in spons2, flame from ignition on
  const tB = seg('spons2').start; const drop = n === 'spons2' ? ease((t - tB) / 0.9) : t > tB ? 1 : 0; BOOST.visible = t >= tB; BOOST.position.y = 3.25 + (1 - drop) * 4; BOOST.rotation.z = (1 - drop) * 0.8;
  PYL.forEach((p, k) => { const s = n === 'spons2' ? back((t - tB - 0.7 - k * 0.12) / 0.3) : t > tB ? 1 : 0; p.visible = s > 0.01; p.scale.set(1, Math.max(0.01, s), 1); }); CLAMP.forEach((c, k) => { const s = n === 'spons2' ? back((t - tB - 1.0 - k * 0.15) / 0.3) : t > tB ? 1 : 0; c.visible = s > 0.01; c.scale.setScalar(Math.max(0.01, s)); });
  const fOn = t > tI ? Math.min(1, (t - tI) / 0.25) : 0; FLAME.visible = fOn > 0; flO.material.opacity = fOn * (0.75 + 0.15 * Math.sin(t * 47)); flI.material.opacity = fOn * (0.9 + 0.1 * Math.sin(t * 61)); FLAME.scale.set(1, 0.85 + 0.2 * Math.sin(t * 33) + 0.3 * fOn, 1); flL.intensity = fOn * 60;
  BUB.forEach(([d, a, b, c]) => { const e = ((t * (run ? 2.2 : 0.4) + a) % 1); d.visible = fOn > 0; d.position.set((b - 0.5) * 1.2 + SUB.position.x, 3.25 + (c - 0.5) * 1.0 + SUB.position.y, 4.4 + e * 9); d.scale.setScalar(0.5 + e * 1.5); d.material.opacity = 0.6 * (1 - e); });
  STREAK.visible = run && !['mem', 'mem2', 'barry', 'snap'].includes(n); updStreak(t, run ? 60 : 0, SUB.position);
  // creature: behind the sub in the last shots
  const cre = n === 'eyes' && t > wt('eyes', 'thing') || n === 'knock' || n === 'ask'; WALLG.visible = cre; if (cre) { WALLG.position.set(1.2, 0.6, 15.5); WALLG.rotation.y = Math.PI; eyeOpen(n === 'knock' ? sm((t - ts) / 0.8) : 1); WRAPS.visible = false; wallMat.color.copy(seaCol.pale); wallMat.emissive = new THREE.Color(0x1c2530); }
  cableM.visible = false; RACK.visible = true; FLOODS.forEach((f, k) => { f.piv.rotation.x = 0.1; f.piv.rotation.y = (k ? -1 : 1) * 0.08; f.beam.material.uniforms.k.value = (n === 'win' || n === 'eyes') ? 0.15 : 0.5; f.sp.intensity = (n === 'win' || n === 'eyes' || n === 'h1') ? 3 : 120; f.lens.material.color.set(0xfff8e6); });
  XARM.visible = true; armPose(0.15, 1, 0, 0); KIT.visible = false; TUBE.visible = false; EPOXY.visible = true; DRIP.forEach(d => d.visible = false); JET.forEach(d => d.visible = false); HB[2][0].visible = false; ARMREST.visible = false;
  // screens
  const airS = 40 * 60 - Math.max(0, t - seg('air').start) * 9; redraw(airT, airS, t); redraw(battT, 38); redraw(presT, 0); redraw(depth2T, 0, 'err', t);
  const bmsg = n === 'barry' ? 'CO2 4%. YOU ARE SEEING THINGS.' : n === 'air' ? 'ENGINE: NONE.' : n === 'launch' || n === 'build' ? 'THIS IS A BAD IDEA.' : 'ERROR. ERROR.'; redraw(barT, bmsg, t);
  redraw(watchT, '3:12:00');
  // drawing: there until the snap
  const gone = t >= seg('snap').start; DRAW.visible = !gone; OLDDRAW.visible = n === 'win' || n === 'eyes';
  WOMAN.visible = true; WEYE.color.set(n === 'eyes' ? 0xffa040 : 0x111114); 
  let inside = true, gp = [0.45, IFLOOR, 1.15], gr = Math.PI, ps = SIT, fc = 'worry', C = [0, 0, 0], TG = [0, 0, 0], fov = 42; const shakes = []; const addShake = (k, a, d = 0.4) => { const e = t - k; if (e > 0 && e < d) shakes.push(a * (1 - e / d)); };
  const rel = (x, y, z) => [x + SUB.position.x, y + SUB.position.y, z + SUB.position.z]; const lhp = (x, y, z) => [x + LH.position.x, y + LH.position.y, z + LH.position.z];
  let wp = { head: [0.05, 0], lS: [-1.2, 0.3], rS: [-1.2, -0.3], lE: -0.9, rE: -0.9 }, wf = 'o';
  if (n === 'h1') { inside = false; const t1 = wt('h1', 'someone'); if (t < t1 - 0.25) { const k = sm((t - 0) / (t1 - 0.25)); C = lhp(lerp(0.9, 1.6, k), lerp(12.0, 11.9, k), lerp(3.9, 5.6, k)); TG = lhp(0, 11.75, 0.3); fov = 44; wp = { head: [-0.1, 0], lS: [-2.9, 0.25], rS: [-2.9, -0.25], lE: -0.2, rE: -0.2 }; wf = 'shock'; addShake(0.02, 0.025, 0.6); }
    else { const k = sm((t - t1 + 0.25) / 2.2); C = rel(lerp(2.8, 3.4, k), lerp(1.2, 2.2, k), lerp(9.5, 11.5, k)); TG = [LH.position.x * 0.3, lerp(2, 0, k), -30]; fov = 50; } }
  if (n === 'h2') { C = kf(u, [[0, [0.22, 0.42, -0.12]], [1, [0.18, 0.36, -0.2]]]); TG = [0.06, -0.24, -0.5]; fov = 40; }
  if (n === 'air') { const tE = wt('air', 'and'); if (t < tE) { C = [-0.3, 0.85, -0.05]; TG = [-0.55, -0.25, -0.57]; fov = 44; } else { inside = false; C = rel(2.6, 0.6, 8.5); TG = rel(0, 0, 4.7); fov = 40; } }
  if (n === 'build') { gp = [0.0, IFLOOR, 0.25]; ps = { head: [-0.05, 0], lS: [-0.3, 1.2], rS: [-0.3, -1.2], lE: -1.8, rE: -1.8, chest: -0.05 }; fc = 'grit'; C = kf(u, [[0, [0.35, 0.8, -1.35]], [1, [0.28, 0.8, -1.15]]]); TG = [0.0, 0.8, 0.25]; fov = 42; }
  if (n === 'spons') { inside = false; C = rel(7, 2.5, 7); TG = rel(0, 1, 0); fov = 46; }
  if (n === 'spons2') { inside = false; const a = 0.9 + u * 0.9; C = rel(Math.cos(a) * 9, 3.6, Math.sin(a) * 9 + 1.5); TG = rel(0, 2.2, 1.6); fov = 44; addShake(tB + 0.9, 0.05, 0.4); }
  if (n === 'launch') { inside = false; const k = sm(u); C = rel(lerp(8.5, 7.5, k), lerp(3.0, 3.4, k), lerp(4.5, 6.5, k)); TG = rel(0, 2.2, -1.5); fov = lerp(48, 58, sm((t - tI) / 0.6)); addShake(tI, 0.09, 1.2); }
  if (n === 'mem') { gp = [0.0, IFLOOR, 0.25]; ps = { chest: 0.15, lS: [-1.0, 0.15], rS: [-1.0, -0.15], lE: -0.5, rE: -0.5, head: [0.0, 0] }; fc = 'worry'; C = [0.25, 0.85, -1.0]; TG = [0.0, 0.85, 0.25]; fov = 40; addShake(ts, 0.004, sh.dur); }
  if (n === 'mem2') { gp = [0.0, IFLOOR, 0.25]; ps = { head: [0.15, 0.1], lS: [0.05, 0.12], rS: [0.05, -0.12] }; fc = 'worry'; C = kf(u, [[0, [0.12, 0.88, -0.55]], [1, [0.08, 0.88, -0.42]]]); TG = [0.0, 0.88, 0.25]; fov = 38; }
  if (n === 'barry') { C = [0.45, 0.99, -0.13]; TG = [0.45, -0.23, -0.57]; fov = 40; }
  if (n === 'snap') { const k = sm(u * 2.5); C = [lerp(0.22, 0.12, k), lerp(0.42, 0.24, k), lerp(-0.12, -0.3, k)]; TG = [0.06, -0.24, -0.5]; fov = 40; addShake(ts + 0.05, 0.012, 0.5); }
  if (n === 'win') { inside = false; const t1 = wt('win', 'up'); WOMAN.rotation.y = 0; wp = { head: [0.1, 0], lS: [-1.25, 0.25], rS: [-1.25, -0.25], lE: -1.1, rE: -1.1 }; wf = 'worry';
    if (t < t1) { const k = sm((t - ts) / (t1 - ts)); C = lhp(lerp(0.4, 0.25, k), lerp(11.75, 11.7, k), lerp(3.6, 3.0, k)); TG = lhp(0, 11.55, 0.5); fov = 40; } else { const k = sm((t - t1) / 2.2); C = lhp(lerp(4, 6.5, k), lerp(7, 4.5, k), lerp(9, 13, k)); TG = lhp(0, lerp(10.5, 9.5, k), 0); fov = 46; } }
  if (n === 'eyes') { inside = false; const t1 = wt('eyes', 'thing'); wp = { head: [0.05, 0], lS: [-1.25, 0.25], rS: [-1.25, -0.25], lE: -1.1, rE: -1.1 }; wf = 'wide';
    if (t < t1) { const k = sm((t - ts) / (t1 - ts)); C = lhp(lerp(0.15, 0.06, k), lerp(11.98, 11.95, k), lerp(2.3, 1.85, k)); TG = lhp(0, 11.9, 0.35); fov = 34; } else { const ep = new THREE.Vector3(); EYE.getWorldPosition(ep); C = [ep.x + 0.4, ep.y + 0.3, ep.z - 3.2]; TG = ep.toArray(); fov = 40; } }
  if (n === 'knock') { inside = false; for (let q = 0; q < 3; q++) addShake(ev('kn') + q * 0.42, 0.06, 0.3); C = rel(-5.5, 3.5, -3.5); TG = rel(0, 0.8, 9); fov = 52; }
  if (n === 'ask') { inside = false; C = rel(-5.5, 3.5, -3.5); TG = rel(0, 0.8, 9); fov = 52; }
  pose(WOMAN, wp, t); face(WOMAN, wf, t); if (n === 'eyes') WOMAN.userData.j.eyes.forEach(e => e.scale.set(1.7, 1.9, 1)); const camD = Math.hypot(C[0] - LH.position.x, C[2] - LH.position.z); LHALO.visible = inside || camD > 8; lan.visible = camD > 8 || inside;
  GUY.position.set(...gp); GUY.rotation.y = gr; pose(GUY, ps, t); face(GUY, fc, t); SUB.updateMatrixWorld(true); GUY.updateMatrixWorld(true);
  if (inside) { C = new THREE.Vector3(...C).applyMatrix4(SUB.matrixWorld).toArray(); TG = new THREE.Vector3(...TG).applyMatrix4(SUB.matrixWorld).toArray(); }
  WATCH.visible = true; STR.forEach(s => { s.visible = true; s.scale.setScalar(1); }); BATT.visible = false; strap.visible = false; battGlow.intensity = 0; DUST.forEach(([d]) => d.visible = false);
  IN.visible = inside; hullO.visible = !inside; EXT.visible = !inside; CHAIR.visible = inside; PRES.visible = inside;
  SEAOBJ.forEach(o => o.visible = false); STREAK.visible = STREAK.visible && !inside; UNDER.visible = true; PORTALS.gate.forEach(p => p.visible = false); for (const k of ['light', 'sub']) PORTALS[k].forEach(p => p.visible = false);
  scene.background = new THREE.Color(0x03050c); scene.fog.density = 0;
  if (inside) { hemi.intensity = 0.7; hemi.color.set(0xb8c8ff); amb.intensity = 0.35; inFill.intensity = 7; inFill.color.set(0xc8d8ff); keyL.intensity = 0.7; GLASS.opacity = 0.06; FLOODS.forEach(f => f.beam.material.uniforms.k.value = 0); FLAME.visible = false; }
  else { hemi.intensity = 1.0; hemi.color.set(0xb8c8ff); amb.intensity = 0.25; keyL.intensity = 1.3; keyL.color.set(0xd8e4ff); GLASS.opacity = 0.35; }
  wallL.position.set(0.8, 1.2 + SUB.position.y, -3.6); wallL.intensity = 6;
  const shk = shakes.reduce((a, b) => a + b, 0); cam.fov = fov; cam.updateProjectionMatrix();
  cam.position.set(C[0] + Math.sin(t * 1.7) * 0.008 + Math.sin(t * 61) * shk, C[1] + Math.cos(t * 1.3) * 0.008 + Math.cos(t * 53) * shk, C[2]); cam.lookAt(TG[0], TG[1], TG[2]);
  R.render(scene, cam);
  UI.hk.style.display = t < 2.9 ? 'block' : 'none'; UI.big.style.display = 'none';
  const lbl = n === 'spons2' && t > tB + 1.2 ? 'BUILT WITH ARCTYPE · arctype.org' : n === 'air' ? '40 MIN OF AIR' : n === 'snap' ? 'IT WAS RIGHT HERE' : ''; UI.lbl.style.display = lbl ? 'block' : 'none'; UI.lbl.textContent = lbl; UI.lbl.style.textTransform = 'none';
  const fls = [[seg('spons2').start, 0.5], [tI, 0.7], [wt('mem', 'woman'), 0.18], [wt('mem', 'town'), 0.18], [seg('snap').start, 0.4]]; let fl = 0; for (const [k, d] of fls) { const e = t - k; if (e > -0.05 && e < d) fl = Math.max(fl, e < 0 ? 1 + e / 0.05 : 1 - e / d); } UI.fl.style.opacity = cl(fl * 0.85);
  drawSponsor(t, seg('spons').start, seg('spons').start + seg('spons').dur); drawMem(t, [[wt('mem', 'woman'), 'woman'], [wt('mem', 'town'), 'town']]);
  const askOn = n === 'ask'; UI.ask.style.display = askOn ? 'flex' : 'none'; UI.ask.style.opacity = sh.shot === 'end' ? 1 : cl(u / 0.06);
  if (askOn) optEls.forEach((o, k) => { const tk = ev(['o1', 'o2', 'o3'][k]) - 0.1; const p = t < tk ? 0 : back((t - tk) / 0.35); o.style.opacity = cl(p * 3); o.style.transform = `scale(${0.6 + 0.4 * p})`; o.style.boxShadow = t > tk && t < tk + 0.6 ? '0 0 30px rgba(255,255,255,.35)' : 'none'; });
  return n;
};
function chunks(words) { const out = []; let cur = []; for (const w of words) { cur.push(w); const len = cur.reduce((a, c) => a + c[0].length + 1, 0); if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; }
let CH = null;
window.frame = (t) => { const n = renderAt(t); if (!CH) CH = TIMING.segs.map(s => chunks(s.words || [])); const S = TIMING.segs; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++;
  const cap = UI.cap; if (n === 'ask' && UI.ask.style.display === 'flex') { cap.innerHTML = ''; return n; }
  const list = CH[i]; let cur = null; for (const c of list) if (t >= c[0][1]) cur = c; if (!cur && i === 0 && list.length) cur = list[0]; if (!cur) { cap.innerHTML = ''; return n; }
  const k = cur.reduce((a, c, j) => t >= c[1] ? j : a, 0), pop = 1 + 0.16 * Math.exp(-Math.max(0, t - cur[0][1]) * 14);
  cap.style.transform = `scale(${pop})`; cap.innerHTML = cur.map((c, j) => `<span class="${j === k ? 'y' : ''}">${c[0].replace(/[.,?!]/g, '')}</span>`).join(' '); return n; };
