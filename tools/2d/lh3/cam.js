const ORDER = ['p_hook', 'p_calm', 'p_hand', 'p_rule', 'p_tale', 'p_laugh', 'p_watch', 'p_radio', 'p_swing', 'p_eye', 'p_roll', 'p_hooks', 'p_ask', 'end'];
const st = n => T.segs.find(s => s.shot === n).start;
const E = k => T.ev[k];
const P = (x, floor, s, o, t) => person(x, floor - 66 * s, s, o, t);   // feet on the floor
const MARG = [1750, SEA - 6];
// Mac's climb: bunk room -> four flights -> lantern room
let PATH = null;
function buildPath() { const pts = [[CX + 150, FL[1]]]; for (let i = 1; i <= 4; i++) { const y0 = FL[i], y1 = FL[i + 1], left = i % 2 === 1; const l = CX - hw(y0) + WT + 20, r = CX + hw(y0) - WT - 20; const xa = left ? l + 40 : r - 40, xb = left ? r - 150 : l + 150; pts.push([xa, y0], [xb, y1]); } pts.push([CX + 85, FL[5]]);
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); PATH = { pts, L, tot: L[L.length - 1] }; }
function along(u) { if (!PATH) buildPath(); const d = cl(u) * PATH.tot; let i = 1; while (i < PATH.L.length - 1 && PATH.L[i] < d) i++; const k = (d - PATH.L[i - 1]) / (PATH.L[i] - PATH.L[i - 1] || 1), a = PATH.pts[i - 1], b = PATH.pts[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), d, b[0] >= a[0] ? 1 : -1]; }
const climbU = t => eio((t - E('climbed') + 0.15) / (st('p_hand') - E('climbed') + 0.05));
const slideK = t => cl((t - E('letgo')) / 1.6);
function creaturePos(t) { const k = sm(slideK(t)); if (k <= 0) return [CX + hw(1230) + 30, 1230, 1]; if (k < 0.7) { const y = lerp(1230, 2470, k / 0.7); return [CX + hw(y) + 30, y, 1]; } const u = (k - 0.7) / 0.3; return [lerp(CX + hw(2470) + 30, 1120, u), lerp(2470, SEA + 160, u) - Math.sin(u * Math.PI) * 120, 1 - cl((u - 0.6) / 0.4)]; }

function camFor(name, u, t) {
  switch (name) {
    case 'p_hook': { const k = eio((t - st('p_hook') + 0.1) / 0.5); return { x: lerp(650, 600, k), y: lerp(960, 2180, k), s: lerp(1.45, 2.25, k) }; }
    case 'p_calm': { const [x, y] = along(climbU(t)); const k = sm(cl((t - st('p_calm')) / 0.6)); return { x: lerp(600, lerp(CX, x, 0.35), k), y: lerp(2180, y - 120, k), s: lerp(2.25, 1.3, k) }; }
    case 'p_hand': { if (t < E('letgo')) { const k = sm(cl((t - E('same') + 0.3) / 0.5)); return { x: lerp(CX + 30, CX + 75, k), y: TOPY - 140, s: lerp(2.3, 2.75, k) }; } const [x, y] = creaturePos(t), k = sm(cl((t - E('letgo')) / 0.5)); return { x: lerp(CX + 100, lerp(CX + 160, x, 0.5), k), y: lerp(TOPY - 140, y - 100, k), s: lerp(2.8, 1.05, k) }; }
    case 'p_rule': return { x: CX + 30, y: TOPY - 140, s: lerp(2.5, 2.75, u) };
    case 'p_tale': return { x: CX, y: TOPY - 130, s: lerp(2.1, 2.2, u) };
    case 'p_laugh': return { x: CX - 10, y: TOPY - 140, s: lerp(2.6, 2.85, u) };
    case 'p_watch': return { x: CX, y: TOPY - 130, s: 2.2 };
    case 'p_radio': { const k = eio(cl((t - E('hollow') + 0.5) / 1.4)); return { x: lerp(CX + 110, 1720, k), y: lerp(FL[3] - 110, 2600, k), s: lerp(2.0, 1.55, k) }; }
    case 'p_swing': { const k = eio(cl((t - E('beam') + 0.1) / 1.2)); return { x: lerp(CX, 1350, k), y: lerp(TOPY - 130, 2250, k), s: lerp(2.3, 0.62, k) }; }
    case 'p_eye': { const k = eio(cl((t - E('bigger') + 0.2) / 1.3)); return { x: lerp(1520, 1150, k), y: lerp(2560, 2250, k), s: lerp(1.25, 0.42, k) }; }
    case 'p_roll': return { x: lerp(1640, 1700, u), y: 2600, s: lerp(1.1, 1.2, u) };
    case 'p_hooks': { const k = eio(cl((t - E('hooks') + 0.3) / 0.6)); return { x: lerp(1860, 2000, k), y: lerp(2600, 2580, k), s: lerp(1.05, 1.5, k) }; }
    default: return { x: 1150, y: 2300, s: 0.5 };
  }
}
function camAt(t, sh) {
  const c = camFor(sh.name, sh.u, t); const BL = 0.5, e = t - sh.t0;
  if (sh.i > 0 && e < BL && !['p_radio', 'p_calm', 'p_hook'].includes(sh.name)) { const p = T.segs[sh.i - 1]; const pc = camFor(p.shot, 1, sh.t0 - 0.001); const k = eio(e / BL); return { x: lerp(pc.x, c.x, k), y: lerp(pc.y, c.y, k), s: lerp(pc.s, c.s, k) }; }
  return c;
}
const flashAt = t => { let f = 0; for (const x of [0.02, E('huge') - 0.05, E('twelve2') - 0.02]) { const e = t - x; if (e >= 0 && e < 0.9) f = Math.max(f, (e < 0.07 ? 1 : Math.exp(-(e - 0.07) * 5)) * (e > 0.12 && e < 0.19 ? 0.25 : 1)); } return f; };
const knockAt = (t, list, d = 0.35) => { let k = 0; for (const x of list) { const e = t - x; if (e >= 0 && e < d) k = Math.max(k, Math.exp(-e * 14)); } return k; };
