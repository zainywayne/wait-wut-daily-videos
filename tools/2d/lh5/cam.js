const ORDER = ['p_hook', 'p_book', 'p_not', 'p_last', 'p_l1', 'p_l2', 'p_watch', 'p_l3', 'p_dark', 'p_all', 'p_tat', 'p_l4', 'p_no', 'p_l5', 'p_floor', 'p_fall', 'p_blank', 'p_ask', 'end'];
const st = n => T.segs.find(s => s.shot === n).start;
const E = k => T.ev[k];
const P = (x, floor, s, o, t) => person(x, floor - 66 * s, s, o, t);
const HERO = [-330, SEA + 70, 2.5];
function fallY(t) { const e = t - E('opens') - 0.35; if (e < 0) return BASE - 4; const y = 2556 + 900 * e * e; const te = 0.86, ye = 2556 + 900 * te * te, v = 1800 * te; return e < te ? y : ye + (v / 1.5) * (1 - Math.exp(-(e - te) * 1.5)) + (e - te) * 14; }
function camFor(name, u, t) {
  switch (name) {
    case 'p_hook': { const k = eio((t - E('knew') + 0.25) / 0.5); return { x: lerp(lerp(385, 400, u), 440, k), y: lerp(2430, 2470, k), s: lerp(lerp(2.0, 2.3, u), 2.7, k) }; }
    case 'p_book': case 'p_not': case 'p_last': case 'p_l1': case 'p_l2': case 'p_watch': return { x: 470, y: lerp(2470, 2490, u), s: 2.9 };
    case 'p_l3': return { x: lerp(500, 480, u), y: lerp(960, 975, u), s: lerp(1.15, 1.45, u) };
    case 'p_dark': { const k = eio((t - E('rise') + 0.9) / 2.0); return { x: lerp(430, 300, k), y: lerp(985, 2130, k), s: lerp(1.7, 0.56, k) }; }
    case 'p_all': { const k = eio((t - E('looking') + 0.5) / 0.9); return { x: lerp(lerp(-560, -680, u), HERO[0] - 60, k), y: lerp(2570, 2500, k), s: lerp(lerp(0.95, 1.08, u), 1.35, k) }; }
    case 'p_tat': { const k = eio((t - E('tattoo') + 0.65) / 0.6); return { x: HERO[0] + lerp(6, -118, k), y: HERO[1] + lerp(-300, -104, k), s: lerp(lerp(2.0, 2.4, u), 5.2, k) }; }
    case 'p_l4': { const k = eio((t - E('big')[0] + 0.7) / 0.6); return { x: 540, y: lerp(2380, 2290, k), s: lerp(1.25, 0.84, k) }; }
    case 'p_no': { const k = eio((t - E('nothing') + 0.3) / 0.7); return { x: lerp(440, 500, k), y: 2440, s: lerp(2.2, 1.95, k) }; }
    case 'p_l5': { const k = eio((t - E('never') + 0.2) / 0.9); return { x: lerp(510, 540, k), y: lerp(2430, 2540, k), s: lerp(2.0, 2.2, k) }; }
    case 'p_floor': case 'p_fall': { const k = eio((t - E('opens')) / 0.8), z = eio((t - E('girl') + 0.9) / 1.2), g = eio((t - E('grab') + 0.1) / 0.6); return { x: lerp(540, lerp(540, 500, z), k), y: Math.max(2540, fallY(t) - 60 + z * 10), s: lerp(lerp(2.0, 1.15, k), lerp(2.05, 2.8, g), z) }; }
    default: return { x: 500, y: fallY(t) - 50, s: 2.3 };
  }
}
const CUT = ['p_hook', 'p_watch', 'p_l3', 'p_all', 'p_l4', 'p_no', 'p_dark', 'p_floor', 'p_fall'];
function camAt(t, sh) { const c = camFor(sh.name, sh.u, t), BL = 0.5, e = t - sh.t0; if (sh.i > 0 && e < BL && !CUT.includes(sh.name)) { const p = T.segs[sh.i - 1], pc = camFor(p.shot, 1, sh.t0 - 0.001), k = eio(e / BL); return { x: lerp(pc.x, c.x, k), y: lerp(pc.y, c.y, k), s: lerp(pc.s, c.s, k) }; } return c; }
const flashAt = t => { let f = 0; for (const x of [E('big')[0] - 0.02, E('big')[2] - 0.02]) { const e = t - x; if (e >= 0 && e < 0.9) f = Math.max(f, (e < 0.07 ? 1 : Math.exp(-(e - 0.07) * 5)) * (e > 0.12 && e < 0.19 ? 0.25 : 1)); } return f; };
const knockAt = (t, list, d = 0.6) => { let k = 0; for (const x of list) { const e = t - x; if (e >= 0 && e < d) k = Math.max(k, Math.exp(-e * 9)); } return k; };
