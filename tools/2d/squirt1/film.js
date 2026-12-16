'use strict';
// Frame of Mind · "The Sea Squirt". One continuous world: an aquarium (the sea squirt's whole life) on a cabinet in a
// dark room, with a person on the couch beside it. The camera lives in room space; the sea is drawn inside the tank.
// render(t) depends only on t (Bang Motion law #2). Safe zones: subject upper-middle, captions mid-screen.
const W = 1080, H = 1920, TAU = Math.PI * 2, cv = document.getElementById('c'), ctx = cv.getContext('2d');
let T = null; window.setTiming = x => { T = x; };
const ev = k => T.ev[k], segT = n => T.segs.find(s => s.shot === n).start;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = u => u * u * (3 - 2 * u), eo = u => 1 - Math.pow(1 - u, 3), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function track(K) { K.sort((a, b) => a[0] - b[0]); return t => { if (t <= K[0][0]) return K[0][1].slice(); for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = eio((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[i - 1][1].map((v, j) => lerp(v, K[i][1][j], u)); } return K[K.length - 1][1].slice(); }; }
const mix = (a, b, u) => { const A = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), B = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(u)))).join(',')})`; };

// ---------------------------------------------------------------- palette (sea teal, squirt coral, room navy, lamp amber, phone cyan)
const C = { wTop: '#2f9aa6', wMid: '#156173', wDeep: '#0a2c3d', sand: '#c9b48a', sandD: '#8f7a58', rock: '#6f6a8a', rockL: '#9a93b6', rockD: '#45405e', kelp: '#2f7a5a', kelpL: '#4fa47a',
  coral: '#ff8a65', peach: '#ffb48c', cream: '#f6efe2', wall: '#19203a', wallD: '#0c1120', couch: '#34445a', couchD: '#232f40', wood: '#4a3a33', woodD: '#2e231f', ink: '#0e1220', cyan: '#8fe3ff', amber: '#ffc27a' };

// ---------------------------------------------------------------- the tank: sea coordinates U (2220 × 1320) map into it at 1/3
const TX0 = 170, TY0 = 280, TW = 740, TH = 560, US = 1 / 3;
const UC = (ux, uy, uz) => [TX0 + ux * US, TY0 + uy * US, uz / US];
const ROCK = { x: 1500, y: 1137, rx: 155, ry: 86 }, GLUE = [1500, 1053];
let PX = 1;   // sea units per screen pixel (set each frame)

function rockPath(x, y, rx, ry, seed) { const R = mulberry(seed), p = new Path2D(), n = 22, rr = []; for (let k = 0; k < n; k++) rr.push(1 + (R() - .5) * .16);
  for (let k = 0; k <= n; k++) { const a = k / n * TAU, r = rr[k % n], X = x + Math.cos(a) * rx * r, Y = y + Math.sin(a) * ry * r * (Math.sin(a) > 0 ? .55 : 1); k ? p.lineTo(X, Y) : p.moveTo(X, Y); } p.closePath(); return p; }
function drawRock(g, x, y, rx, ry, seed, glint = 0) { const p = rockPath(x, y, rx, ry, seed); g.fillStyle = 'rgba(4,20,30,.35)'; g.beginPath(); g.ellipse(x, y + ry * .45, rx * 1.05, ry * .25, 0, 0, TAU); g.fill();
  const gr = g.createLinearGradient(0, y - ry, 0, y + ry * .5); gr.addColorStop(0, C.rockL); gr.addColorStop(.5, C.rock); gr.addColorStop(1, C.rockD); g.fillStyle = gr; g.fill(p);
  const R = mulberry(seed + 9); g.fillStyle = 'rgba(230,226,240,.35)'; for (let k = 0; k < 14; k++) { const a = R() * TAU, r = R() * .8; g.beginPath(); g.arc(x + Math.cos(a) * rx * r, y - Math.abs(Math.sin(a)) * ry * r * .8, 3 + R() * 5, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(20,16,40,.5)'; g.lineWidth = 2.5 * PX; g.stroke(p);
  if (glint > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(x, y - ry * .6, 0, x, y - ry * .6, rx * 1.6); rg.addColorStop(0, `rgba(255,230,180,${.35 * glint})`); rg.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = rg; g.fillRect(x - rx * 2, y - ry * 3, rx * 4, ry * 5); g.restore(); } }
function kelp(g, x, by, h, t, seed) { const R = mulberry(seed), n = 12, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x + Math.sin(t * .8 + u * 3 + seed) * 26 * u + (R() - .5) * 6, by - u * h]); }
  g.strokeStyle = C.kelp; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  for (let i = 2; i < n; i += 1) { const [px, py] = pts[i], sd = i % 2 ? 1 : -1, l = 40 + 20 * Math.sin(i); g.fillStyle = i % 3 ? C.kelp : C.kelpL; g.beginPath(); g.ellipse(px + sd * l * .5, py - 6, l * .55, 11, sd * (.5 + .2 * Math.sin(t + i)), 0, TAU); g.fill(); } }
function fish(g, x, y, s, dir) { g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = 'rgba(6,40,55,.45)'; g.beginPath(); g.ellipse(0, 0, 30, 11, 0, 0, TAU); g.moveTo(-26, 0); g.lineTo(-46, -12); g.lineTo(-46, 12); g.closePath(); g.fill(); g.restore(); }
function squirtBrain(g, x, y, r, glow) { if (r <= .5 || glow <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  const h = g.createRadialGradient(x, y, 0, x, y, r * 4); h.addColorStop(0, `rgba(255,200,110,${.45 * glow})`); h.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 4, 0, TAU); g.fill(); g.restore();
  for (const [dx, dy, k] of [[-.55, .1, .8], [.05, -.35, 1], [.55, .05, .85]]) { const rg = g.createRadialGradient(x + dx * r, y + dy * r, 0, x + dx * r, y + dy * r, r * k); rg.addColorStop(0, `rgba(255,246,190,${Math.min(1, glow)})`); rg.addColorStop(.6, `rgba(255,170,70,${.9 * Math.min(1, glow)})`); rg.addColorStop(1, `rgba(255,120,50,${.4 * Math.min(1, glow)})`); g.fillStyle = rg; g.beginPath(); g.arc(x + dx * r, y + dy * r, r * k, 0, TAU); g.fill(); } }
function larva(g, x, y, a, s, t, o) {   // o: {tail, eye, brain, br, alpha}
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.globalAlpha *= o.alpha ?? 1;
  if (o.tail > .01) { const top = [], bot = []; for (let i = 0; i <= 18; i++) { const u = i / 18, px = -44 - u * 175 * o.tail, py = Math.sin(u * 6.5 - t * 13) * 20 * u * o.tail, w = (1 - u) * 19 * o.tail + 2; top.push([px, py - w]); bot.push([px, py + w]); }
    const p = new Path2D(); top.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); bot.reverse().forEach(q => p.lineTo(q[0], q[1])); p.closePath(); g.fillStyle = 'rgba(255,196,160,.55)'; g.fill(p); g.strokeStyle = 'rgba(255,236,220,.85)'; g.lineWidth = 2.4 * PX / s; g.stroke(p);
    g.strokeStyle = 'rgba(255,220,190,.5)'; g.lineWidth = 3 * PX / s; g.beginPath(); top.forEach((q, i) => { const y2 = (q[1] + bot[18 - i][1]) / 2; i ? g.lineTo(q[0], y2) : g.moveTo(q[0], y2); }); g.stroke(); }
  const hp = new Path2D(); hp.ellipse(0, 0, 64, 47, 0, 0, TAU); const hg = g.createRadialGradient(-10, -14, 6, 0, 0, 70); hg.addColorStop(0, 'rgba(255,214,186,.75)'); hg.addColorStop(1, 'rgba(255,150,110,.55)'); g.fillStyle = hg; g.fill(hp); g.strokeStyle = 'rgba(255,240,228,.95)'; g.lineWidth = 2.8 * PX / s; g.stroke(hp);
  g.fillStyle = 'rgba(200,110,90,.35)'; g.beginPath(); g.ellipse(-22, 12, 22, 14, .3, 0, TAU); g.fill();
  for (const dy of [-20, 0, 20]) { g.fillStyle = 'rgba(255,230,210,.9)'; g.beginPath(); g.arc(64, dy, 6, 0, TAU); g.fill(); }
  if (o.eye > .01) { g.globalAlpha *= 1; g.fillStyle = `rgba(20,14,30,${o.eye})`; g.beginPath(); g.arc(26, -18, 8, 0, TAU); g.fill(); g.fillStyle = `rgba(255,255,255,${o.eye})`; g.beginPath(); g.arc(28, -20, 2.6, 0, TAU); g.fill(); }
  g.restore(); }
function adult(g, bx, by, m, t) { if (m <= 0) return; const br = 1 + .03 * Math.sin(t * 1.6); g.save(); g.translate(bx, by); g.scale(m * br, m);
  const p = new Path2D(); p.moveTo(-36, 0); p.bezierCurveTo(-70, -40, -66, -120, -46, -150); p.lineTo(-58, -186); p.lineTo(-30, -192); p.lineTo(-20, -160); p.quadraticCurveTo(0, -150, 18, -162); p.lineTo(30, -206); p.lineTo(58, -198); p.lineTo(46, -150); p.bezierCurveTo(66, -120, 70, -40, 36, 0); p.closePath();
  const gr = g.createLinearGradient(0, -200, 0, 0); gr.addColorStop(0, 'rgba(255,170,120,.8)'); gr.addColorStop(1, 'rgba(230,110,90,.82)'); g.fillStyle = gr; g.fill(p);
  g.save(); g.clip(p); g.strokeStyle = 'rgba(255,230,210,.35)'; g.lineWidth = 2 * PX; for (let k = -60; k <= 60; k += 14) { g.beginPath(); g.moveTo(k, -150); g.lineTo(k * .8, -10); g.stroke(); } for (let k = -140; k <= -20; k += 16) { g.beginPath(); g.moveTo(-60, k); g.lineTo(60, k); g.stroke(); } g.restore();
  g.strokeStyle = 'rgba(255,236,222,.95)'; g.lineWidth = 3 * PX; g.stroke(p);
  g.fillStyle = 'rgba(70,24,30,.85)'; g.beginPath(); g.ellipse(-44, -189, 14, 5, -.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(44, -202, 14, 5, .25, 0, TAU); g.fill(); g.restore(); }

// the larva's life: one path (s1–s5), and a new larva at the end that becomes frame 0 again (loop)
let LK, L2K, CAM;
function lifeOf(t) { const tl = 1 - eo(seg(t, ev('never') - .1, ev('never') + 1.6)), eye = 1 - ss(seg(t, ev('never') + 1.6, ev('new') + .2)), m = eo(seg(t, ev('new') - 1.2, segT('s5') + .3));
  const dig = seg(t, ev('digests') - .1, ev('digests') + 1.3); let glow = .95; glow += .5 * Math.exp(-Math.pow((t - ev('expensive') - .2) / .35, 2));
  const idle = seg(t, ev('expensive') + 1.4, ev('digests') - .3); glow *= 1 - .45 * idle * (.6 + .4 * Math.abs(Math.sin(t * 9))); glow *= 1 - dig; return { tail: tl, eye, m, glow, dig }; }

function sea(g, t) {   // in U coordinates; g already transformed and clipped to the tank
  const day = segT('s10') < t ? .5 + .5 * Math.cos((t - ev('day')) * TAU * 1.2) : 1, lap = t > ev('day') - .2 && t < segT('s11') ? 1 : 0, L = lap ? lerp(.35, 1.05, day) : 1;
  const wg = g.createLinearGradient(0, 0, 0, 1320); wg.addColorStop(0, C.wTop); wg.addColorStop(.45, C.wMid); wg.addColorStop(1, C.wDeep); g.fillStyle = wg; g.fillRect(-100, -100, 2420, 1900);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const x = 150 + k * 320 + Math.sin(t * .3 + k) * 60, w = 70 + 40 * Math.sin(k * 2.1); const gr = g.createLinearGradient(0, 0, 0, 1100); gr.addColorStop(0, `rgba(200,250,255,${.10 * L})`); gr.addColorStop(1, 'rgba(200,250,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w * .4, -20); g.lineTo(x + w * .4, -20); g.lineTo(x + w * 1.4 + 200, 1150); g.lineTo(x - w * .2 + 200, 1150); g.closePath(); g.fill(); } g.restore();
  for (let k = 0; k < 5; k++) { const sp = 20 + k * 7, x = ((k * 517 + t * sp) % 2700) - 240, y = 260 + k * 130 + Math.sin(t * .7 + k) * 20; fish(g, x, y, .9 + .2 * (k % 2), 1); }
  for (const [x, h, sd] of [[140, 700, 1], [300, 520, 2], [1980, 760, 3], [2120, 560, 4], [880, 380, 5]]) kelp(g, x, 1190, h, t, sd);
  const sg = g.createLinearGradient(0, 1140, 0, 1720); sg.addColorStop(0, C.sand); sg.addColorStop(1, C.sandD); g.fillStyle = sg; g.beginPath(); g.moveTo(-100, 1180); for (let x = -100; x <= 2320; x += 40) g.lineTo(x, 1165 + Math.sin(x / 210) * 14 + Math.sin(x / 77) * 5); g.lineTo(2320, 1800); g.lineTo(-100, 1800); g.closePath(); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(220,255,250,${.16 * L})`; g.lineWidth = 3; for (let k = 0; k < 40; k++) { const y = 1190 + k * 12, ph = t * 1.4 + k; g.beginPath(); for (let x = -100; x <= 2320; x += 30) { const yy = y + Math.sin(x / 50 + ph) * 4 + Math.sin(x / 23 - ph * 1.3) * 2; x === -100 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); } g.restore();
  { const R2 = mulberry(31); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${90 + 60 * R2() | 0},${80 + 50 * R2() | 0},${60 + 30 * R2() | 0},.55)`; g.beginPath(); g.arc(R2() * 2220, 1230 + R2() * 460, 4 + R2() * 7, 0, TAU); g.fill(); } }
  drawRock(g, 420, 1205, 120, 60, 3); drawRock(g, 1980, 1215, 90, 46, 5); drawRock(g, 760, 1225, 60, 30, 8);
  drawRock(g, ROCK.x, ROCK.y, ROCK.rx, ROCK.ry, 11, Math.exp(-Math.pow((t - ev('rock') - .3) / .6, 2)) + .6 * (t > ev('rock') && t < ev('glues') ? .5 + .5 * Math.sin(t * 5) : 0));
  // the first larva → the adult on the rock
  const f = lifeOf(t), [lx, ly, la] = LK(t), tg = ev('glues');
  if (t > tg - .05) { const e = t - tg; if (e < 1.3) { g.strokeStyle = `rgba(255,255,255,${.6 * (1 - e / 1.3)})`; g.lineWidth = 4 * PX; g.beginPath(); g.ellipse(GLUE[0], GLUE[1] + 6, 40 + e * 160, 10 + e * 40, 0, 0, TAU); g.stroke(); }
    const R = mulberry(3); for (let k = 0; k < 16 && e < 1.6; k++) { const a = -Math.PI * R(), sp = 60 + R() * 120; g.fillStyle = `rgba(230,215,180,${.7 * (1 - e / 1.6)})`; g.beginPath(); g.arc(GLUE[0] + Math.cos(a) * sp * e, GLUE[1] + Math.sin(a) * sp * e * .6, 5, 0, TAU); g.fill(); } }
  adult(g, GLUE[0], GLUE[1] + 4, f.m, t);
  if (f.m < 1) larva(g, lx, ly, la, 1, t, { tail: f.tail, eye: f.eye, alpha: 1 - f.m });
  // the brain: in the larva's head, then between the adult's siphons; digested at "digests"
  const hb = [lx + Math.cos(la) * 2 - Math.sin(la) * -6, ly + Math.sin(la) * 2 + Math.cos(la) * -6], ab = [GLUE[0], GLUE[1] - 150], bp = [lerp(hb[0], ab[0], f.m), lerp(hb[1], ab[1], f.m)];
  squirtBrain(g, bp[0], bp[1], 16 * (1 - .7 * f.dig) * lerp(1, 1.15, f.m), f.glow);
  if (f.dig > 0 && f.dig < 1) { const R = mulberry(21); for (let k = 0; k < 30; k++) { const a = R() * TAU, d = (20 + R() * 70) * eo(f.dig), dy = 60 * f.dig * R(); g.fillStyle = `rgba(255,${170 + 60 * R() | 0},90,${.9 * (1 - f.dig)})`; g.beginPath(); g.arc(bp[0] + Math.cos(a) * d, bp[1] + Math.sin(a) * d * .7 + dy, 4 + 3 * R(), 0, TAU); g.fill(); } }
  if (t > segT('s6')) { g.fillStyle = 'rgba(120,50,40,.5)'; g.beginPath(); g.arc(ab[0], ab[1], 5, 0, TAU); g.fill(); }
  // the new larva (end → loops into frame 0)
  if (t > segT('s11') - 1.2) { const [x2, y2, a2] = L2K(t); larva(g, x2, y2, a2, 1, t, { tail: 1, eye: 1 }); squirtBrain(g, x2 + 2 * Math.cos(a2) + 6 * Math.sin(a2), y2 + 2 * Math.sin(a2) - 6 * Math.cos(a2), 16, .95); }
  // marine snow
  const R = mulberry(7); for (let k = 0; k < 70; k++) { const x = R() * 2220 + Math.sin(t * .5 + k) * 20, y = ((R() * 1700 + t * (10 + R() * 14)) % 1700) - 40, r = 1.5 + R() * 2.5; g.fillStyle = `rgba(230,250,255,${(.25 + .35 * R()) * L})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  if (lap) { g.fillStyle = `rgba(4,12,26,${.55 * (1 - day)})`; g.fillRect(-100, -100, 2420, 1900); }
  return { brain: bp, lx, ly, la }; }

// ---------------------------------------------------------------- the room and the person
function human(t) { const sink = 16 * ss(seg(t, ev('comfortable') - .2, ev('comfortable') + .8)); return { hx: 540, hy: 952 + sink, sink }; }
function brainLobes(t) { const on = [1, 1, 1, 1, 1, 1], tk = ev('keeps'); for (let k = 0; k < 6; k++) { const lit = .55 + .45 * Math.exp(-Math.pow((t - tk - .12 * k) / .25, 2)); on[k] = lit; }
  for (let k = 0; k < 5; k++) { const tp = ev('piece') + .45 * k; on[k] *= 1 - .92 * ss(seg(t, tp, tp + .35)); } return on; }
const LOBE = [[-34, -6, 24], [-10, -28, 25], [22, -22, 24], [38, 4, 21], [12, 14, 22], [-22, 16, 21]];
function humanBrain(g, x, y, on, xr, t) { if (xr <= 0) return; g.save(); g.globalAlpha = xr;
  g.fillStyle = 'rgba(150,120,150,.75)'; for (const [dx, dy, r] of LOBE) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(80,55,85,.75)'; g.lineWidth = 2.4; g.lineCap = 'round'; LOBE.forEach(([dx, dy, r], k) => { for (let q = 0; q < 2; q++) { const a = k * 1.3 + q * 1.7, ca = Math.cos(a), sa = Math.sin(a), off = (q - .5) * r * .7; g.beginPath(); for (let u = -1; u <= 1.001; u += .1) { const px = u * r * .75, py = off + Math.sin(u * 7 + k) * r * .12; const X = x + dx + px * ca - py * sa, Y = y + dy + px * sa + py * ca; u === -1 ? g.moveTo(X, Y) : g.lineTo(X, Y); } g.stroke(); } });
  g.globalCompositeOperation = 'lighter'; LOBE.forEach(([dx, dy, r], k) => { const v = on[k]; if (v < .02) return; const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r * 1.9); rg.addColorStop(0, `rgba(255,236,170,${.85 * v})`); rg.addColorStop(.45, `rgba(255,160,70,${.55 * v})`); rg.addColorStop(1, 'rgba(255,120,50,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x + dx, y + dy, r * 1.6, 0, TAU); g.fill(); });
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(255,230,200,.35)'; g.lineWidth = 1.6; for (const [dx, dy, r] of LOBE) { g.beginPath(); g.arc(x + dx, y + dy, r * .6, .3, 2.4); g.stroke(); } g.restore();
  for (let k = 0; k < 5; k++) { const tp = ev('piece') + .45 * k, e = seg(t, tp, tp + 1.6); if (e <= 0 || e >= 1) continue; const [dx, dy] = LOBE[k], R = mulberry(k + 40); for (let q = 0; q < 8; q++) { g.fillStyle = `rgba(255,190,110,${.8 * (1 - e)})`; g.beginPath(); g.arc(x + dx + (R() - .5) * 50 * e, y + dy - 70 * e * (.5 + R()), 2.5, 0, TAU); g.fill(); } } }
function icon(g, kind, x, y, r) { g.save(); g.translate(x, y); g.fillStyle = C.cream; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = r * .14; g.lineJoin = 'round';
  if (kind === 0) { g.beginPath(); g.moveTo(-r * .5, -r * .02); g.lineTo(0, -r * .48); g.lineTo(r * .5, -r * .02); g.lineTo(r * .36, -r * .02); g.lineTo(r * .36, r * .45); g.lineTo(-r * .36, r * .45); g.lineTo(-r * .36, -r * .02); g.closePath(); g.fill(); }
  else if (kind === 1) { g.beginPath(); g.roundRect(-r * .28, -r * .5, r * .56, r, r * .12); g.fill(); g.fillStyle = C.cyan; g.fillRect(-r * .2, -r * .38, r * .4, r * .7); }
  else { g.beginPath(); g.roundRect(-r * .52, -r * .22, r * 1.04, r * .66, r * .1); g.fill(); g.strokeRect(-r * .2, -r * .42, r * .4, r * .22); }
  g.restore(); }
function room(g, t, P) {
  const tankL = .85 + .15 * Math.sin(t * .9);
  const wg = g.createLinearGradient(0, -400, 0, 2200); wg.addColorStop(0, C.wall); wg.addColorStop(1, C.wallD); g.fillStyle = wg; g.fillRect(-1200, -1200, 3480, 4400);
  g.save(); g.globalCompositeOperation = 'lighter'; let rg = g.createRadialGradient(540, 500, 50, 540, 500, 760); rg.addColorStop(0, `rgba(60,200,210,${.22 * tankL})`); rg.addColorStop(1, 'rgba(60,200,210,0)'); g.fillStyle = rg; g.fillRect(-300, -300, 1700, 1700);
  rg = g.createRadialGradient(960, 760, 20, 960, 760, 620); rg.addColorStop(0, `rgba(255,190,110,${.22 + .02 * Math.sin(t * 7)})`); rg.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = rg; g.fillRect(300, 100, 1400, 1400); g.restore();
  // dust in the lamp light
  const R = mulberry(5); for (let k = 0; k < 26; k++) { const x = 700 + R() * 420 + Math.sin(t * .4 + k) * 20, y = 500 + ((R() * 700 + t * 8) % 700); g.fillStyle = `rgba(255,220,170,${.25 * R()})`; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
  // floor, lamp, cabinet, tank frame
  g.fillStyle = '#121624'; g.fillRect(-1200, 1480, 3480, 1200); g.fillStyle = 'rgba(255,190,110,.06)'; g.beginPath(); g.ellipse(940, 1500, 260, 40, 0, 0, TAU); g.fill();
  g.strokeStyle = '#2a2a33'; g.lineWidth = 10; g.beginPath(); g.moveTo(960, 1500); g.lineTo(960, 790); g.stroke(); g.fillStyle = C.amber; g.beginPath(); g.moveTo(900, 790); g.lineTo(1020, 790); g.lineTo(995, 705); g.lineTo(925, 705); g.closePath(); g.fill();
  g.fillStyle = C.wood; g.fillRect(140, 854, 800, 150); g.fillStyle = C.woodD; g.fillRect(140, 854, 800, 14); for (const x of [340, 740]) { g.fillStyle = '#7a6a5a'; g.fillRect(x - 24, 920, 48, 8); }
  g.fillStyle = '#0b0f18'; g.beginPath(); g.roundRect(TX0 - 16, TY0 - 30, TW + 32, TH + 46, 10); g.fill(); }
function tankGlass(g, t) { g.save(); g.beginPath(); g.rect(TX0, TY0, TW, TH); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(TX0 + 60, TY0); g.lineTo(TX0 + 160, TY0); g.lineTo(TX0 + 20, TY0 + TH); g.lineTo(TX0 - 80, TY0 + TH); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.035)'; g.beginPath(); g.moveTo(TX0 + 220, TY0); g.lineTo(TX0 + 250, TY0); g.lineTo(TX0 + 110, TY0 + TH); g.lineTo(TX0 + 80, TY0 + TH); g.closePath(); g.fill(); g.restore();
  g.strokeStyle = '#0b0f18'; g.lineWidth = 6; g.strokeRect(TX0, TY0, TW, TH); g.fillStyle = '#1b2130'; g.fillRect(TX0 - 16, TY0 - 30, TW + 32, 26); }
function person(g, t) { const { hx, hy, sink } = human(t), rockU = ss(seg(t, ev('rock2') - .15, ev('rock2') + .35));
  // couch (turns into the rock)
  const cc = mix(C.couch, C.rock, rockU), cd = mix(C.couchD, C.rockD, rockU);
  g.fillStyle = cd; g.beginPath(); g.roundRect(150, 1000, 780, 270, 40); g.fill(); g.fillStyle = cc; g.beginPath(); g.roundRect(170, 1016, 740, 240, 34); g.fill();
  g.fillStyle = cd; g.beginPath(); g.roundRect(110, 1150, 120, 250, 30); g.fill(); g.beginPath(); g.roundRect(850, 1150, 120, 250, 30); g.fill();
  g.fillStyle = cc; g.beginPath(); g.roundRect(130, 1250 + sink * .5, 820, 140, 30); g.fill();
  if (rockU > 0) { const R = mulberry(9); g.fillStyle = `rgba(230,226,240,${.35 * rockU})`; for (let k = 0; k < 26; k++) { g.beginPath(); g.arc(150 + R() * 780, 1010 + R() * 370, 3 + R() * 6, 0, TAU); g.fill(); } }
  // body (front view, seated, head down to the phone)
  const sil = new Path2D(); sil.moveTo(hx - 130, 1260 + sink); sil.quadraticCurveTo(hx - 140, 1080 + sink, hx - 100, 1056 + sink); sil.quadraticCurveTo(hx, 1030 + sink, hx + 100, 1056 + sink); sil.quadraticCurveTo(hx + 140, 1080 + sink, hx + 130, 1260 + sink); sil.closePath();
  g.fillStyle = '#27324c'; g.fill(sil); g.strokeStyle = 'rgba(143,227,255,.18)'; g.lineWidth = 4; g.stroke(sil); g.strokeStyle = '#1a2236'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - 16, 1060 + sink); g.lineTo(hx - 20, 1120 + sink); g.moveTo(hx + 16, 1060 + sink); g.lineTo(hx + 20, 1120 + sink); g.stroke(); g.beginPath(); g.moveTo(hx - 70, 1225 + sink); g.quadraticCurveTo(hx, 1195 + sink, hx + 70, 1225 + sink); g.stroke();
  g.fillStyle = '#161d2c'; for (const sd of [-1, 1]) { g.beginPath(); g.roundRect(hx + sd * 62 - 55, 1250 + sink, 110, 90, 40); g.fill(); g.beginPath(); g.roundRect(hx + sd * 62 - 42, 1300 + sink, 84, 200 - sink, 26); g.fill(); g.fillStyle = '#0b0e16'; g.beginPath(); g.ellipse(hx + sd * 62, 1500, 56, 22, 0, 0, TAU); g.fill(); g.fillStyle = '#161d2c'; }
  g.strokeStyle = '#27324c'; g.lineWidth = 50; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(hx + sd * 108, 1080 + sink); g.quadraticCurveTo(hx + sd * 120, 1190 + sink, hx + sd * 40, 1180 + sink); g.stroke(); }
  // phone + its glow
  const look = ss(seg(t, ev('honest') - .2, ev('honest') + .5)); g.fillStyle = '#0a0d14'; g.save(); g.translate(hx, 1165 + sink); g.rotate(-.08); g.beginPath(); g.roundRect(-36, -60, 72, 116, 12); g.fill();
  g.fillStyle = `rgba(143,227,255,${.85 - .3 * look})`; g.beginPath(); g.roundRect(-30, -52, 60, 100, 8); g.fill();
  const ta = ev('apps'); for (let k = 0; k < 5; k++) { const on = t > ta + .08 * k && t < segT('s8') ? 1 : .25, x = -18 + (k % 3) * 18, y = -38 + Math.floor(k / 3) * 20; g.fillStyle = `rgba(14,30,60,${.5 + .5 * on})`; g.beginPath(); g.roundRect(x - 7, y - 7, 14, 14, 4); g.fill(); } g.restore();
  // head + neck
  g.fillStyle = '#27324c'; g.beginPath(); g.ellipse(hx, hy - 4, 100, 104, 0, Math.PI * .9, Math.PI * 2.1); g.lineTo(hx + 92, hy + 70); g.lineTo(hx - 92, hy + 70); g.closePath(); g.fill(); g.fillStyle = '#323e5a'; g.fillRect(hx - 26, hy + 40, 52, 50); for (const sd of [-1, 1]) { g.fillStyle = '#3a4766'; g.beginPath(); g.ellipse(hx + sd * 72, hy + 4, 12, 20, 0, 0, TAU); g.fill(); }
  const head = new Path2D(); head.ellipse(hx, hy - 8 * look, 72, 82, 0, 0, TAU); g.fillStyle = '#454f6b'; g.fill(head);
  g.fillStyle = '#161c2c'; g.beginPath(); g.ellipse(hx, hy - 40 - 8 * look, 76, 52, 0, Math.PI, TAU); g.fill(); g.beginPath(); g.ellipse(hx - 30, hy - 44 - 8 * look, 50, 22, -.3, 0, TAU); g.fill();
  g.save(); g.clip(head); g.globalCompositeOperation = 'lighter'; const fg = g.createRadialGradient(hx, hy + 130, 10, hx, hy + 130, 120); fg.addColorStop(0, `rgba(143,227,255,${.3 - .15 * look})`); fg.addColorStop(1, 'rgba(143,227,255,0)'); g.fillStyle = fg; g.fillRect(hx - 100, hy - 100, 200, 200); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; const pg = g.createRadialGradient(hx, 1160 + sink, 10, hx, 1160 + sink, 260); pg.addColorStop(0, 'rgba(143,227,255,.22)'); pg.addColorStop(1, 'rgba(143,227,255,0)'); g.fillStyle = pg; g.fillRect(hx - 300, 900, 600, 520); g.restore();
  // the brain inside the head (x-ray), the 20% gauge, the routine ring
  const xr = ss(seg(t, ev('too') - .3, ev('too') + .4)); g.save(); g.clip(head); humanBrain(g, hx, hy - 14 - 8 * look, brainLobes(t), xr, t); g.restore();
  return { hx, hy, xr }; }
function gauge(g, t) { const tf = ev('fifth'), a = ss(seg(t, tf - .4, tf)) * (1 - ss(seg(t, segT('s7') - .3, segT('s7') + .2))); if (a <= 0) return; const x = 250, y = 930, u = eo(seg(t, tf, tf + .8)) * .2;
  g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.strokeStyle = 'rgba(246,239,226,.22)'; g.lineWidth = 20; g.beginPath(); g.arc(x, y, 74, 0, TAU); g.stroke(); g.strokeStyle = C.coral; g.beginPath(); g.arc(x, y, 74, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke();
  g.fillStyle = C.cream; g.font = '56px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${Math.round(u * 100)}%`, x, y + 2); g.restore(); }
function ring(g, t, hx, hy, front) { const items = [[ev('route'), 0], [ev('apps'), 1], [ev('job'), 2]], fade = 1 - ss(seg(t, segT('s8') + .6, segT('s8') + 1.4)); if (t < items[0][0] - .4 || fade <= 0) return;
  const rx = 250, ry = 66, cy = hy - 120, sp = .9; if (!front) { g.save(); g.globalAlpha = .5 * fade * ss(seg(t, items[0][0] - .4, items[0][0])); g.strokeStyle = C.cream; g.setLineDash([10, 14]); g.lineDashOffset = -t * 40; g.lineWidth = 4; g.beginPath(); g.ellipse(hx, cy, rx, ry, -.06, 0, TAU); g.stroke(); g.restore(); }
  items.forEach(([te, k]) => { const a = ss(seg(t, te - .2, te + .25)) * fade; if (a <= 0) return; const th = t * sp + k * TAU / 3, s = Math.sin(th); if ((s > 0) !== front) return; const x = hx + Math.cos(th) * rx, y = cy + s * ry; g.save(); g.globalAlpha = a; icon(g, k, x, y, 34 + 6 * s); g.restore(); }); }

// ---------------------------------------------------------------- camera, paths
function build() {
  const s = segT, E = ev;
  LK = track([[0, [640, 600, 0]], [s('s1'), [760, 600, -.05]], [8, [960, 580, -.12]], [s('s2') - .2, [1120, 620, .12]], [E('rock'), [1300, 840, .7]], [E('glues') - .9, [1470, 950, 1.1]], [E('glues'), [GLUE[0], GLUE[1] - 46, Math.PI / 2]], [T.total, [GLUE[0], GLUE[1] - 46, Math.PI / 2]]]);
  L2K = track([[s('s11') - 1.2, [180, 760, -.25]], [T.total - 1.25, [560, 630, -.08]], [T.total, [640, 600, 0]]]);
  CAM = track([[0, UC(660, 660, 2.1)], [E('eats'), UC(660, 650, 2.3)], [s('s1') - .2, UC(700, 640, 2.0)], [s('s1') + 1.4, UC(820, 640, 1.7)], [s('s2') - .3, UC(1080, 650, 1.7)], [s('s2') + .8, UC(1240, 820, 1.6)],
    [E('glues') - 1.4, UC(1400, 900, 1.8)], [E('glues') - .1, UC(1500, 1020, 2.0)], [s('s4') - .2, UC(1500, 1020, 2.0)], [s('s5') - .3, UC(1500, 990, 2.1)], [E('expensive') - .4, UC(1500, 990, 2.1)], [E('expensive') + .8, UC(1500, 958, 2.9)], [E('digests') + 1.1, UC(1500, 958, 3.0)],
    [s('s6') - .5, UC(1500, 958, 2.8)], [E('too') + .3, [540, 1000, 1.07]], [E('fifth') - .6, [540, 1000, 1.07]], [E('fifth') + .2, [470, 1040, 1.42]], [E('keeps') + .9, [540, 1040, 1.5]],
    [s('s7') - .1, [540, 1000, 1.28]], [s('s8') - .3, [540, 1000, 1.3]], [s('s8') + .7, [540, 1060, 1.1]], [s('s9') - .2, [540, 1060, 1.12]], [E('piece') + .3, [540, 1030, 1.75]], [s('s10') - .4, [540, 1030, 1.8]],
    [s('s10') + 1.0, [650, 605, 4.2]], [s('s11') - .3, [655, 600, 4.4]], [T.total - 1.25, UC(600, 660, 1.9)], [T.total, UC(660, 660, 2.1)]]); }

// ---------------------------------------------------------------- captions: Fraunces, mid-screen, words rise in with a vertical motion blur
let CH = null; const CY = 1120, CX = 520;
function buildChunks() { CH = []; T.segs.forEach(s => { if (!s.words || !s.words.length) return; let cur = []; s.words.forEach((w, i) => { cur.push(w); const last = i === s.words.length - 1; if (cur.length >= 4 || /[.,?!]$/.test(w[0]) && cur.length >= 2 || last) { CH.push({ words: cur, t0: cur[0][1], seg: s }); cur = []; } }); });
  CH.forEach((c, i) => { const n = CH[i + 1]; c.t1 = n && n.seg === c.seg ? n.t0 : c.seg.start + c.seg.dur; }); }
function captions(t) { const c = CH.find(c => t >= c.t0 - .05 && t < c.t1); if (!c) return; const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0);
  let fs = 72; g.font = `${fs}px Fraunces`; const str = c.words.map(w => w[0]).join(' '); while (g.measureText(str).width > 860 && fs > 48) { fs -= 2; g.font = `${fs}px Fraunces`; }
  let x = CX - g.measureText(str).width / 2; g.textBaseline = 'middle'; g.textAlign = 'left';
  c.words.forEach((w, i) => { const ww = g.measureText(w[0] + ' ').width, e = clamp((t - w[1]) / .16), curr = t >= w[1] && (i === c.words.length - 1 || t < c.words[i + 1][1]), dy = (1 - eo(e)) * 26;
    const col = curr ? C.coral : C.cream, a = t >= w[1] ? 1 : .3;
    g.fillStyle = 'rgba(5,8,18,.55)'; g.fillText(w[0], x + 3, CY + dy + 5);
    if (e > 0 && e < 1) for (let q = 1; q <= 3; q++) { g.globalAlpha = .18 * (1 - e) * (4 - q) / 3; g.fillStyle = col; g.fillText(w[0], x, CY + dy + q * 9); }
    g.globalAlpha = a; g.fillStyle = col; g.fillText(w[0], x, CY + dy); g.globalAlpha = 1; x += ww; }); }

// ---------------------------------------------------------------- frame
function render(t) {
  if (!CAM) { build(); buildChunks(); }
  const [cx, cy, z] = CAM(t), M = new DOMMatrix().translate(W / 2, H / 2).scale(z).translate(-cx, -cy);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.setTransform(M);
  const vis = z < 6.5;   // is the room visible around the tank?
  room(ctx, t);
  ctx.save(); ctx.beginPath(); ctx.rect(TX0, TY0, TW, TH); ctx.clip(); ctx.translate(TX0, TY0); ctx.scale(US, US); PX = 1 / (z * US); const S = sea(ctx, t); ctx.restore();
  tankGlass(ctx, t);
  const hp = human(t); ring(ctx, t, hp.hx, hp.hy, false); person(ctx, t); ring(ctx, t, hp.hx, hp.hy, true); gauge(ctx, t);
  // the brain's dull ache of light in the tank glass while the camera sits in the room: none; labels in screen space
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lab = (te, wx, wy, dx, dy, s) => { const a = ss(seg(t, te - .1, te + .3)) * (1 - ss(seg(t, segT('s2') - .2, segT('s2') + .2))); if (a <= 0) return; const p = M.transformPoint(new DOMPoint(TX0 + wx * US, TY0 + wy * US)), qx = p.x + dx, qy = p.y + dy;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.cream; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(qx, qy + (dy < 0 ? 26 : -26)); ctx.stroke(); ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, TAU); ctx.fill();
    ctx.font = '64px Caveat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(5,8,18,.5)'; ctx.fillText(s, qx + 3, qy + 4); ctx.fillStyle = C.cream; ctx.fillText(s, qx, qy); ctx.restore(); };
  const [lx, ly, la] = LK(t), rot = (x, y) => [lx + x * Math.cos(la) - y * Math.sin(la), ly + x * Math.sin(la) + y * Math.cos(la)];
  { const e = rot(26, -18); lab(ev('eye'), e[0], e[1], 40, -190, 'eye'); const tl = rot(-150, 10); lab(ev('tail'), tl[0], tl[1], -60, -200, 'tail'); const b = rot(2, -6); lab(ev('brain1'), b[0], b[1], 150, 180, 'brain'); }
  // vignette + grain
  const v = ctx.createRadialGradient(W / 2, H * .42, H * .3, W / 2, H / 2, H * .82); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,4,12,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const R = mulberry(Math.floor(t * 30) + 1); ctx.fillStyle = 'rgba(255,255,255,.025)'; for (let k = 0; k < 900; k++) ctx.fillRect(R() * W, R() * H, 2, 2);
  captions(t);
}
window.frame = t => render(t);
(async () => { await Promise.all(['72px Fraunces', '64px Caveat'].map(f => document.fonts.load(f, 'a'))); window.READY = true; })();
