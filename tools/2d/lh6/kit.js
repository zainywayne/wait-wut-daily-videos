const ORDER = ['h1', 'h2', 'b1', 'b2', 'b3', 'g1', 'd1', 'd2', 'd3', 'e1', 'e2', 'm1', 'm2', 'j1', 'm3', 'j2', 'f1', 'f2', 'f3', 'f4', 'f5', 'end'];
const st = n => T.segs.find(s => s.shot === n).start, E = k => T.ev[k];
const P = (x, floor, s, o, t) => person(x, floor - 66 * s, s, o, t);
