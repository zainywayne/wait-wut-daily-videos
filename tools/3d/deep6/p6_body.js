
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
