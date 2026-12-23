const ORDER = ['p_hook', 'p_count', 'p_plea', 'p_lock', 'p_mac', 'p_wait', 'p_gone', 'p_big', 'p_barrels', 'p_mine', 'p_open', 'p_sorry', 'p_step', 'p_stars', 'p_sink', 'p_ask', 'end'];
const st = n => T.segs.find(s => s.shot === n).start;
const E = k => T.ev[k];
const P = (x, floor, s, o, t) => person(x, floor - 66 * s, s, o, t);
const MARG = [1750, SEA - 6];
const handSink = t => t < E('under') - 0.25 ? 0 : (t - E('under') + 0.25);
function handPos(t) { const r = eo((t - E('hand') + 0.45) / 0.9), k = handSink(t); const breathe = Math.sin(t * 1.3) * 5; return [30 - Math.min(270, k * 190), 2555 + (1 - r) * 420 + breathe + (k < 1.2 ? k * k * 130 : 187 + (k - 1.2) * 260), r]; }
function camFor(name, u, t) {
  switch (name) {
    case 'p_hook': return { x: lerp(420, 405, u), y: 2420, s: lerp(2.05, 2.3, u) };
    case 'p_count': return { x: lerp(1850, 1830, u), y: 2620, s: lerp(1.4, 1.6, u) };
    case 'p_plea': return { x: lerp(165, 185, u), y: 2450, s: lerp(2.1, 2.45, u) };
    case 'p_lock': return { x: lerp(440, 450, u), y: 2440, s: lerp(2.5, 2.8, u) };
    case 'p_mac': return { x: 560, y: 2425, s: lerp(3.0, 3.3, u) };
    case 'p_wait': return { x: lerp(545, 520, u), y: 2430, s: lerp(2.5, 2.75, u) };
    case 'p_gone': { if (t < E('over') - 0.1) return { x: 170, y: 2470, s: lerp(2.0, 1.75, u * 2) }; const k = eio((t - E('over') + 0.1) / 0.6); return { x: lerp(170, 500, k), y: lerp(2470, 2430, k), s: lerp(1.75, 2.3, k) }; }
    case 'p_big': { const k = eio((t - E('tower') + 0.5) / 0.8); return { x: lerp(480, 420, k), y: lerp(2430, 2150, k), s: lerp(2.3, 0.68, k) }; }
    case 'p_barrels': return { x: lerp(490, 510, u), y: 2430, s: lerp(2.1, 2.3, u) };
    case 'p_mine': return { x: 520, y: 2425, s: lerp(2.5, 2.8, u) };
    case 'p_open': { const k = eio((t - E('hand') + 0.55) / 0.9), z = eio((t - E('bigger')) / 1.4); return { x: lerp(400, lerp(120, -30, z), k), y: lerp(2440, 2470, k), s: lerp(2.4, lerp(1.4, 0.98, z), k) }; }
    case 'p_sorry': return { x: 175, y: 2450, s: lerp(2.0, 2.4, u) };
    case 'p_step': { const [hx, hy] = handPos(t), k = sm(cl(handSink(t) / 1.2)); return { x: lerp(lerp(140, 100, u), hx + 90, k * 0.6), y: lerp(2470, Math.min(hy - 60, 3150), k), s: lerp(1.45, 1.2, k) }; }
    case 'p_stars': { const k = eio((t - E('down') + 0.2) / 3.4); return { x: lerp(60, 330, k), y: lerp(3000, 3900, k), s: lerp(1.2, 0.72, k) }; }
    case 'p_sink': return { x: lerp(560, 575, u), y: lerp(4060, 4080, u), s: lerp(1.9, 2.7, sm(u)) };
    default: return { x: 520, y: 3150, s: 0.42 };
  }
}
const CUT = ['p_hook', 'p_count', 'p_plea', 'p_barrels', 'p_mine'];
function camAt(t, sh) { const c = camFor(sh.name, sh.u, t), BL = 0.5, e = t - sh.t0; if (sh.i > 0 && e < BL && !CUT.includes(sh.name)) { const p = T.segs[sh.i - 1], pc = camFor(p.shot, 1, sh.t0 - 0.001), k = eio(e / BL); return { x: lerp(pc.x, c.x, k), y: lerp(pc.y, c.y, k), s: lerp(pc.s, c.s, k) }; } return c; }
const flashAt = t => { let f = 0; for (const x of [0.02, E('grabs') - 0.02, E('big')[0] - 0.02, E('big')[2] - 0.02]) { const e = t - x; if (e >= 0 && e < 0.9) f = Math.max(f, (e < 0.07 ? 1 : Math.exp(-(e - 0.07) * 5)) * (e > 0.12 && e < 0.19 ? 0.25 : 1)); } return f; };
const knockAt = (t, list, d = 0.6) => { let k = 0; for (const x of list) { const e = t - x; if (e >= 0 && e < d) k = Math.max(k, Math.exp(-e * 9)); } return k; };
