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
