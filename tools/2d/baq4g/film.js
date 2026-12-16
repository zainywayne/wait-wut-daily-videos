'use strict';
// Qalam Stories · Al-Baqarah Part 4 · "Out of Egypt". Lemo-Opuscar Gilded Illumination kit (lib.js, MIT); one tall panel travelled top to bottom.

let T = null; window.setTiming = x => { T = x; };
const ev = k => T.ev[k], segT = n => T.segs.find(s => s.shot === n).start;
const ST = k => k * 1920;                                   // station tops
let FR, FRg, MC, MCg, PAINTC = null;
function resetCtx(g) { if (g.reset) g.reset(); g.__gp = g.__sp = g.__paint = g.__gf = g.__gff = null; }
const SCR_LS = .6;

// ---------------------------------------------------------------- light (from the library's film.js, adapted)
function lightAt(lights, x, y) { let v = 0; for (const L of lights) {
  if (L.type === 'r') { const d = Math.hypot(x - L.x, y - L.y) / L.r; if (d < 1) v += L.a * Math.pow(1 - d, 1.4); }
  else if (L.type === 'b') { const d = ((x - L.x) * L.nx + (y - L.y) * L.ny) / L.w; v += L.a * Math.exp(-d * d); }
  else { const d = (Math.hypot(x - L.x, y - L.y) - L.rad) / L.w; v += L.a * Math.exp(-d * d); } } return v; }
let GW, GWg, GWD, GWI;
function glintPass(M, lights, amb) {
  if (!lights.length && amb <= 0) return;
  const md = MCg.getImageData(0, 0, W, H).data, img = ctx.getImageData(0, 0, W, H), fd = img.data;
  if (!GW) { GW = cnv(W / 4, H / 4); GWg = GW.getContext('2d'); GWD = new Float32Array(W / 4 * H / 4); GWI = GWg.createImageData(W / 4, H / 4); }
  GWD.fill(0); const QW = W / 4, inv = M.inverse(), ia = inv.a, ib = inv.b, ic = inv.c, id = inv.d, ie = inv.e, iff = inv.f;
  const Ls = lights.map(L => ({ ...L, r2: L.r ? L.r * L.r : 0 }));
  let ci = 1e9, cj = 1e9, nx = 1, ny = 0, th = 0, fam = 0, tone = 0, ox = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, A = md[p + 3]; if (A < 6) continue;
    const wx = ia * x + ic * y + ie, wy = ib * x + id * y + iff, j = Math.floor(wy / LS), ro = rowOff(j), i = Math.floor((wx + ro) / LS);
    if (i !== ci || j !== cj) { ci = i; cj = j; ox = ro; th = leafTilt(i, j); nx = Math.cos(th); ny = Math.sin(th); const fa = .5 + .5 * Math.cos(th - .9); fam = fa * fa * fa * fa; tone = leafTone(i, j); }
    const lu = (wx + ox) / LS - i - .5, lv = wy / LS - j - .5, cup = 1 + .55 * (lu * nx + lv * ny);
    let R = amb * (.55 + .55 * fam);
    for (let k = 0; k < Ls.length; k++) { const L = Ls[k];
      if (L.type === 'r') { const dx = wx - L.x, dy = wy - L.y, d2 = dx * dx + dy * dy; if (d2 >= L.r2) continue; const d = Math.sqrt(d2), v = L.a * Math.pow(1 - d / L.r, 1.4); let f = .5 + .5 * (dx * nx + dy * ny) / (d + 1e-3); f *= f; R += v * (.5 + .75 * f); }
      else if (L.type === 'b') { const dd = ((wx - L.x) * L.nx + (wy - L.y) * L.ny) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd); let f = .5 + .5 * Math.cos(dd * 1.9 + th); f *= f; R += v * (.45 + .8 * f); }
      else { const dx = wx - L.x, dy = wy - L.y, dd = (Math.sqrt(dx * dx + dy * dy) - L.rad) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd); let f = .5 + .5 * Math.cos(dd * 2.2 + th); f *= f; R += v * (.5 + .8 * f); } }
    if (R < .004) continue;
    const k = A / 255 * Math.min(R * cup, 2.2) * (.9 + .2 * tone); if (k > .6) GWD[(y >> 2) * QW + (x >> 2)] += (k - .6);
    const f = .82 * (1 - Math.exp(-1.15 * k)), r0 = fd[p], g0 = fd[p + 1], b0 = fd[p + 2];
    fd[p] = Math.min(255, r0 * (1 + .5 * k) + (250 - r0) * f); fd[p + 1] = Math.min(232, g0 * (1 + .45 * k) + (204 - g0) * f); fd[p + 2] = Math.min(150, b0 * (1 + .2 * k) + (96 - b0) * f);
  }
  ctx.putImageData(img, 0, 0);
}
function glowPass(gain) { if (!GWD) return; const n = GWD.length, d = GWI.data;
  for (let i = 0; i < n; i++) { const v = Math.min(1, GWD[i] / 16 * gain); d[i * 4] = 255; d[i * 4 + 1] = 196; d[i * 4 + 2] = 110; d[i * 4 + 3] = 255 * v * v; }
  GWg.putImageData(GWI, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(10px)'; ctx.globalAlpha = .5; ctx.drawImage(GW, 0, 0, W, H); ctx.filter = 'blur(34px)'; ctx.globalAlpha = .5; ctx.drawImage(GW, 0, 0, W, H); ctx.restore(); }
function flashes(M, lights) { ctx.setTransform(M); ctx.globalCompositeOperation = 'lighter'; const z = Math.hypot(M.a, M.b);
  for (const p of GP) { const v = lightAt(lights, p.x, p.y) * p.k; if (v < .6) continue; const a = clamp((v - .6) * 1.3), r = Math.min(p.r * (.4 + .45 * a), 150 / z);
    const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * .5); rg.addColorStop(0, `rgba(255,246,215,${.4 * a})`); rg.addColorStop(1, 'rgba(255,232,160,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y, r * .5, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,250,232,${.75 * a})`; for (const an of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const rr = an % (Math.PI / 2) ? r * .45 : r; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(an + .2); ctx.beginPath(); ctx.moveTo(-rr, 0); ctx.quadraticCurveTo(0, -rr * .06, rr, 0); ctx.quadraticCurveTo(0, rr * .06, -rr, 0); ctx.fill(); ctx.restore(); } }
  ctx.globalCompositeOperation = 'source-over'; }

// ---------------------------------------------------------------- painted world helpers
function makePaint() { const s = 512, c = cnv(s, s), g = c.getContext('2d'); g.drawImage(GRAINC, 0, 0); const im = g.getImageData(0, 0, s, s), d = im.data, A = [20, 30, 98], B = [58, 82, 176];
  for (let i = 0; i < d.length; i += 4) { const v = d[i] / 255, u = clamp(v * 1.15 - .1); d[i] = lerp(A[0], B[0], u); d[i + 1] = lerp(A[1], B[1], u); d[i + 2] = lerp(A[2], B[2], u); } g.putImageData(im, 0, 0); return c; }
function paint(g, path, fill, rim, rimW, lw = 2.4) { g.fillStyle = fill; g.fill(path); if (rim) rimShade(g, path, rim, rimW || 10); ink(g, path, lw); maskErase(g, path); }
const pop = (t, t0, d = .45) => t < t0 ? 0 : popS((t - t0) / d * .6);
const lit = (t, t0, d = .6) => ss((t - t0) / d);            // 0 dark → 1 lit
function star(g, x, y, r, dim, rot = 0, n = 8) { const p = P2(q => star8(q, x, y, r, n === 6 ? .5 : .42, rot, n)); g.save(); g.translate(3, 4); g.fillStyle = 'rgba(6,10,40,.55)'; g.fill(p); g.restore(); leaf(g, p, [x - r, y - r, r * 2, r * 2], { lw: 1.6, rimW: 3, dim }); gpush(x, y, r * 3, .9); }
function sky(g, y0, y1) { if (!g.__paint) { g.__paint = g.createPattern(PAINTC, 'repeat'); g.__paint.setTransform(new DOMMatrix().scale(1.1)); } g.fillStyle = g.__paint; g.fillRect(-300, y0, W + 600, y1 - y0);
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(8,10,48,.35)'); gr.addColorStop(1, 'rgba(30,44,120,.1)'); g.fillStyle = gr; g.fillRect(-300, y0, W + 600, y1 - y0);
  const R = mulberry(Math.round(y0) + 7); for (let k = 0; k < 26; k++) triad(g, -100 + R() * 1280, y0 + R() * (y1 - y0), 2.4, .4, R() * TAU); }
function sparseStars(g, y0, y1, dim, n = 7, seed = 3) { const R = mulberry(seed); for (let k = 0; k < n; k++) { const x = 60 + R() * 960, y = y0 + 40 + R() * (y1 - y0 - 80), r = 16 + R() * 16; star(g, x, y, r, dim, R()); } }
function spire(g, S) { const p = polyPath(S.pts, true); g.fillStyle = S.col; g.fill(p); g.save(); g.clip(p); g.fillStyle = rgba(S.colD, .45); g.beginPath(); const tip = S.pts.reduce((a, q) => q[1] < a[1] ? q : a, S.pts[0]); g.moveTo(tip[0], tip[1] - 5); g.lineTo(S.bx + S.w * .6, S.by + 5); g.lineTo(S.bx + S.w * .1, S.by + 5); g.closePath(); g.fill(); g.restore();
  ink(g, p, 2.4); g.strokeStyle = 'rgba(255,252,238,.85)'; g.lineWidth = 2.2 * LWH; g.lineCap = 'round';
  for (let k = 1; k < S.pts.length - 1; k++) { const a = S.pts[k], b = S.pts[k + 1]; if (Math.abs(a[1] - b[1]) < .5 && Math.abs(a[0] - b[0]) > 2) { g.beginPath(); g.moveTo(a[0] + 2, a[1] + 4); g.lineTo(b[0] - 2, b[1] + 4); g.stroke(); } }
  triad(g, S.bx - S.w * .12, S.by - S.h * .35, 2.6, .8, 1); maskErase(g, p); }
function clump(g, cx, by, h, w, n, cols, seed) { const R = mulberry(seed), items = [{ bx: cx, h, w, lean: (R() - .5) * .06, c: 0 }];
  for (let k = 1; k <= n; k++) { const sd = k % 2 ? -1 : 1, rank = Math.ceil(k / 2); items.push({ bx: cx + sd * w * (.42 + .3 * R()) * rank, h: h * (.3 + .3 * R()) / Math.pow(rank, .35), w: w * (.62 + .25 * R()), lean: sd * (.05 + .09 * R()), c: k, dy: 10 + R() * 30 * rank }); }
  items.sort((a, b) => b.h - a.h).forEach(it => { const col = cols[it.c % cols.length], y = by + (it.dy || 0); spire(g, { pts: spirePts(it.bx, y, it.w, it.h, it.lean, R), col: col[0], colD: col[1], bx: it.bx, by: y, w: it.w, h: it.h }); }); }
const ROCK = [['#c9a7a0', '#94706a'], ['#a596c4', '#6c5d92'], ['#d4877c', '#94503f']], ROCKD = [['#5a4f7a', '#3a3256'], ['#4a5a8a', '#2e3a62']];
function ground(g, y, col, colD, amp = 26, seed = 1, x0 = -300, x1 = 1380, y1 = 99999) { const R = mulberry(seed), pts = []; for (let x = x0; x <= x1; x += 60) pts.push([x, y - amp * Math.sin(x / 230 + seed) - amp * .4 * Math.sin(x / 97 + R())]);
  const p = P2(q => { q.moveTo(x0, Math.min(y + 1400, y1)); pts.forEach(pp => q.lineTo(pp[0], pp[1])); q.lineTo(x1, Math.min(y + 1400, y1)); q.closePath(); }); paint(g, p, col, colD, 14); g.save(); g.clip(p); for (let k = 0; k < 40; k++) triad(g, R() * 1080, y + 30 + R() * 300, 2.2, .55, R() * 6); g.restore(); return pts; }
function palm(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); const tr = P2(q => { q.moveTo(-9, 0); q.quadraticCurveTo(-4, -90, 8, -170); q.lineTo(16, -168); q.quadraticCurveTo(6, -90, 9, 0); q.closePath(); }); paint(g, tr, WOOD, WOOD_D, 5, 2);
  g.strokeStyle = WOOD_D; g.lineWidth = 2; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(-8 + k * .8, -k * 21); g.lineTo(9 + k * .9, -k * 21 - 3); g.stroke(); }
  const sw = Math.sin(t * 1.3 + x) * .04; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5 + sw, L = 95 - Math.abs(k - 3) * 6; const ex = 12 + Math.cos(a) * L * 1.2, ey = -170 + Math.sin(a) * L * .7 + Math.abs(k - 3) * 14;
    const f = P2(q => { q.moveTo(12, -170); q.quadraticCurveTo((12 + ex) / 2 + Math.sin(a) * 18, (-170 + ey) / 2 - 26, ex, ey); q.quadraticCurveTo((12 + ex) / 2 - Math.sin(a) * 6, (-170 + ey) / 2 - 4, 12, -166); q.closePath(); }); paint(g, f, k % 2 ? VERD : VERD_L, VERD_D, 6, 1.8); }
  g.restore(); }
function tree(g, x, y, s, t, fruitDim = 1, seed = 2) { g.save(); g.translate(x, y); g.scale(s, s); const tr = P2(q => { q.moveTo(-10, 0); q.lineTo(-7, -70); q.lineTo(7, -70); q.lineTo(10, 0); q.closePath(); }); paint(g, tr, WOOD, WOOD_D, 5, 2);
  const cr = P2(q => { for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, rx = Math.cos(a) * 38, ry = -110 + Math.sin(a) * 34; q.moveTo(rx + 34, ry); q.arc(rx, ry, 34, 0, TAU); } }); paint(g, cr, VERDI, VERDI_D, 10, 2);
  const R = mulberry(seed); for (let k = 0; k < 9; k++) triad(g, -50 + R() * 100, -150 + R() * 80, 2.4, .85, R() * 6); g.restore(); }
function vellum(g, x, y, w, h) { const p = P2(q => { q.moveTo(x - w / 2, y - h / 2); q.bezierCurveTo(x - w / 6, y - h / 2 - 10, x + w / 6, y - h / 2 + 8, x + w / 2, y - h / 2); q.lineTo(x + w / 2, y + h / 2); q.bezierCurveTo(x + w / 6, y + h / 2 + 8, x - w / 6, y + h / 2 - 10, x - w / 2, y + h / 2); q.closePath(); });
  for (const sd of [-1, 1]) { const ex = x + sd * w / 2, tail = P2(q => { q.moveTo(ex - sd * 6, y - h / 2 + 16); q.lineTo(ex + sd * 52, y - h / 2 + 26); q.lineTo(ex + sd * 30, y + 2); q.lineTo(ex + sd * 58, y + h / 2 + 18); q.lineTo(ex - sd * 6, y + h / 2 - 6); q.closePath(); }); g.fillStyle = '#d8c69c'; g.fill(tail); rimShade(g, tail, '#a8926a', 7); ink(g, tail, 2); maskErase(g, tail); }
  g.fillStyle = VELL; g.fill(p); g.save(); g.clip(p); g.globalAlpha = .45; g.fillStyle = g.__sp || (g.__sp = g.createPattern(SPKC, 'repeat')); g.fillRect(x - w, y - h, w * 2, h * 2); g.restore(); rimShade(g, p, '#c9b386', 8); ink(g, p, 2.4); maskErase(g, p); return p; }
function write(g, s, x, y, font, col, wipe = 1, align = 'center', rtl = false) { if (wipe <= 0) return; g.save(); g.font = font; g.textAlign = align; g.textBaseline = 'middle'; const w = g.measureText(s).width, l = align === 'center' ? x - w / 2 : align === 'left' ? x : x - w;
  g.beginPath(); if (rtl) g.rect(l + w * (1 - wipe) - 4, y - 200, w * wipe + 8, 400); else g.rect(l - 4, y - 200, w * wipe + 8, 400); g.clip(); g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
function goldText(g, s, x, y, font, dim, wipe = 1, rtl = true) { if (wipe <= 0) return; g.save(); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width;
  g.beginPath(); if (rtl) g.rect(x + w / 2 - w * wipe - 6, y - 200, w * wipe + 12, 400); else g.rect(x - w / 2 - 6, y - 200, w * wipe + 12, 400); g.clip();
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7 * LWK; g.strokeText(s, x, y); g.fillStyle = goldPat(g); g.fillText(s, x, y); g.fillStyle = `rgba(46,28,10,${.4 * dim})`; g.fillText(s, x, y);
  g.fillStyle = 'rgba(255,248,210,.35)'; g.fillText(s, x - 1.5, y - 2); if (MK) { MK.g.setTransform(MK.pre.multiply(g.getTransform())); MK.g.font = font; MK.g.textAlign = 'center'; MK.g.textBaseline = 'middle'; MK.g.save(); MK.g.beginPath(); if (rtl) MK.g.rect(x + w / 2 - w * wipe - 6, y - 200, w * wipe + 12, 400); else MK.g.rect(x - w / 2 - 6, y - 200, w * wipe + 12, 400); MK.g.clip(); MK.g.fillStyle = '#fff'; MK.g.fillText(s, x, y); MK.g.restore(); }
  g.restore(); gpush(x, y, w * .4, .7); }
function roundel(g, x, y, r, dim, name, sub, nameA = 1) { const ring = P2(q => q.arc(x, y, r + 14, 0, TAU)); g.fillStyle = VERM; g.fill(ring); rimShade(g, ring, VERM_D, 5); ink(g, ring, 2.4); maskErase(g, ring); pearls(g, x, y, r + 7, Math.round(r / 2.6), 2.4, .9);
  const d = P2(q => q.arc(x, y, r, 0, TAU)); leaf(g, d, [x - r, y - r, r * 2, r * 2], { lw: 2.4, rimW: 6, dim }); g.save(); g.clip(d); for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; g.fillStyle = 'rgba(92,48,4,.6)'; g.beginPath(); g.arc(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12), 2.2, 0, TAU); g.fill(); } g.restore();
  gpush(x, y, r * 1.4, .8); if (name) { g.save(); g.globalAlpha *= nameA; const fs = Math.max(30, Math.round(r * .34)); g.font = `${fs}px FellSC`; const bw = Math.max(g.measureText(name).width + 70, r * 1.5); vellum(g, x, y + (sub ? -4 : 0), bw, fs * 1.5); write(g, name, x, y + (sub ? -2 : 2), `${fs}px FellSC`, INK); g.restore(); if (sub) write(g, sub, x, y + r * .62, `${Math.max(28, Math.round(r * .3))}px Amiri`, '#4a2a10', nameA); } }
function lantern(g, x, y, s, flame, t, chainUp = 0) { g.save(); g.translate(x, y); g.scale(s, s); if (chainUp > 0) { goldPat(g); const ch = polyPath([[0, -46], [0, -46 - chainUp / s]]); leafCord(g, ch, 4, { ink: 1.6 }); }
  const glass = P2(q => { q.moveTo(-15, -22); q.lineTo(15, -22); q.lineTo(18, 16); q.lineTo(-18, 16); q.closePath(); }); g.fillStyle = flame > 0 ? '#f3d28c' : '#3a3550'; g.fill(glass); maskErase(g, glass);
  if (flame > 0) { const f = Math.floor(t * 10) % 3, wob = [0, 1.5, -1.2][f], hg = [0, 2, -1.5][f]; const fl = (w, h, c) => { const p = P2(q => { q.moveTo(0, 10); q.bezierCurveTo(-w, 7, -w * .7, -h * .5, wob, -h - hg); q.bezierCurveTo(w * .7, -h * .5, w, 7, 0, 10); }); g.fillStyle = c; g.fill(p); return p; };
    g.globalAlpha = flame; const p1 = fl(10, 22, VERM); g.strokeStyle = 'rgba(42,26,16,.7)'; g.lineWidth = 1.2; g.stroke(p1); fl(6.5, 14, OCHRE_L); fl(3, 8, WHITE); g.globalAlpha = 1; }
  ink(g, glass, 1.8); const cap = P2(q => { q.moveTo(-22, -22); q.quadraticCurveTo(-17, -42, 0, -46); q.quadraticCurveTo(17, -42, 22, -22); q.closePath(); }); leaf(g, cap, [-22, -46, 44, 24], { lw: 1.6, rimW: 2.5 });
  const base = P2(q => q.rect(-21, 15, 42, 9)); leaf(g, base, [-21, 15, 42, 9], { lw: 1.6, rimW: 2 }); g.restore(); }
function smoke(g, x, y, u) { if (u <= 0 || u >= 1) return; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(200,200,215,${.5 * (1 - u)})`; g.beginPath(); g.arc(x + Math.sin(k * 1.7 + u * 6) * 10, y - 30 - u * 90 - k * 16, 7 + k * 3 * u, 0, TAU); g.fill(); } }
function tent(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  const body = P2(q => { q.moveTo(-230, 0); q.lineTo(-170, -150); q.quadraticCurveTo(-60, -205, 0, -250); q.quadraticCurveTo(60, -205, 170, -150); q.lineTo(230, 0); q.closePath(); });
  g.fillStyle = '#efe4cc'; g.fill(body); g.save(); g.clip(body); for (let k = -6; k <= 6; k++) { if (k % 2) continue; g.fillStyle = VERM; g.beginPath(); g.moveTo(k * 38 - 19, 0); g.lineTo(k * 9 - 4, -260); g.lineTo(k * 9 + 5, -260); g.lineTo(k * 38 + 19, 0); g.closePath(); g.fill(); } g.restore(); rimShade(g, body, '#b9a27a', 10); ink(g, body, 2.6); maskErase(g, body);
  const door = P2(q => { q.moveTo(-50, 0); q.lineTo(-38, -120); q.quadraticCurveTo(0, -150, 38, -120); q.lineTo(50, 0); q.closePath(); }); paint(g, door, '#2a1a24', null, 0, 2.4);
  const fl = P2(q => { q.moveTo(-6, -250); q.lineTo(-6, -300); q.lineTo(40, -288); q.lineTo(-6, -276); }); paint(g, fl, VERM, VERM_D, 4, 1.8); leafCord(g, polyPath([[0, -250], [0, -306]]), 5, { ink: 1.6 });
  g.strokeStyle = INK; g.lineWidth = 2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 170, -150); g.lineTo(sd * 290, 10); g.stroke(); }
  pearlLine(g, [[-170, -146], [-60, -199], [0, -244], [60, -199], [170, -146]], 18, 2.4, .85); g.restore(); }
function divider(g, y) {   // the band between two registers of the panel: ultramarine/vermilion blocks, white-lead wave, gold stars, gold fillets
  const h = 64; for (let x = -120, i = 0; x < 1200; x += 180, i++) { const p = P2(q => q.rect(x, y - h / 2, 180, h)), c = i % 2 ? [VERM, VERM_D] : [ULTRA, ULTRA_D]; g.fillStyle = c[0]; g.fill(p); rimShade(g, p, c[1], 8); maskErase(g, p);
    g.strokeStyle = 'rgba(255,252,238,.88)'; g.lineWidth = 3; g.beginPath(); for (let xx = x + 12; xx <= x + 168; xx += 4) { const yy = y + Math.sin((xx - x) / 52 * TAU) * 12; xx === x + 12 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke(); ink(g, p, 2.2); }
  for (let x = -120; x <= 1200; x += 180) star(g, x, y, 26, .5, 0, 8);
  for (const yy of [y - h / 2 - 7, y + h / 2 + 7]) leafCord(g, polyPath([[-200, yy], [1280, yy]]), 10, { ink: 2.4 }); }
function mono(K) { K.sort((a, b) => a[0] - b[0]); for (let i = 1; i < K.length; i++) if (K[i][0] <= K[i - 1][0] + .05) K[i][0] = K[i - 1][0] + .05; return K; }

// ================================================================ Part 4 · Out of Egypt
// The twelve lamps (the tribes) are the one subject: chained in Egypt, through the parted sea, under the favours,
// around the calf, under the mountain. Layout keeps TikTok safe zones: subjects in the upper-middle, captions at
// mid-screen (y 1110), nothing important past x 940 or below y 1590.

// ---------------------------------------------------------------- small painted objects
function sun(g, x, y, r, dim) { for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, w = .12, r0 = r - 4, r1 = r + (k % 2 ? 34 : 58); const p = P2(q => { q.moveTo(x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0); q.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); q.lineTo(x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0); q.closePath(); }); leaf(g, p, [x - r - 60, y - r - 60, 2 * r + 120, 2 * r + 120], { lw: 1.8, rimW: 3, dim }); }
  const ring = P2(q => q.arc(x, y, r + 10, 0, TAU)); g.fillStyle = VERM; g.fill(ring); ink(g, ring, 2.2); maskErase(g, ring); pearls(g, x, y, r + 5, 36, 2.2); const d = P2(q => q.arc(x, y, r, 0, TAU)); leaf(g, d, [x - r, y - r, 2 * r, 2 * r], { lw: 2.4, rimW: 6, dim }); gpush(x, y, r * 1.5, .8); }
function cloud(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); const p = P2(q => { for (const [cx, cy, r] of [[-110, 10, 46], [-55, -18, 62], [15, -34, 74], [90, -10, 58], [140, 14, 40], [-20, 20, 60], [60, 22, 52]]) { q.moveTo(cx + r, cy); q.arc(cx, cy, r, 0, TAU); } });
  g.strokeStyle = INK; g.lineWidth = 5 * LWK; g.lineJoin = 'round'; g.stroke(p); g.fillStyle = '#f2ecdd'; g.fill(p); g.save(); g.clip(p); g.fillStyle = 'rgba(154,163,198,.45)'; g.fillRect(-200, 20, 400, 120); g.restore(); maskErase(g, p); g.strokeStyle = 'rgba(120,130,170,.5)'; g.lineWidth = 2.4; for (const [a, b, r] of [[-60, 0, 30], [20, -12, 40], [90, 8, 28]]) { g.beginPath(); g.arc(a, b, r, Math.PI * 1.1, Math.PI * 1.8); g.stroke(); } g.restore(); }
function bird(g, x, y, s, flap, face = -1) { g.save(); g.translate(x, y); g.scale(s * face, s); const body = P2(q => q.ellipse(0, 0, 20, 13, -.15, 0, TAU)); paint(g, body, OCHRE, OCHRE_D, 5, 2); const hd = P2(q => q.arc(18, -10, 8, 0, TAU)); paint(g, hd, OCHRE_D, null, 0, 2);
  g.fillStyle = INK; g.beginPath(); g.moveTo(25, -11); g.lineTo(33, -8); g.lineTo(25, -6); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.arc(20, -12, 1.8, 0, TAU); g.fill();
  const wy = -6 - 18 * flap, wg = P2(q => { q.moveTo(-8, -4); q.quadraticCurveTo(-4, wy - 6, 10, wy); q.quadraticCurveTo(6, -4, 6, -2); q.closePath(); }); paint(g, wg, '#b07a3a', OCHRE_D, 4, 1.8); for (let k = 0; k < 4; k++) triad(g, -10 + k * 6, 2 + (k % 2) * 3, 1.6, .7, k); g.restore(); }
function wheel(g, x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(rot); const rim = P2(q => { q.arc(0, 0, r, 0, TAU); q.arc(0, 0, r - 7, 0, TAU, true); }); paint(g, rim, WOOD, WOOD_D, 3, 2); g.strokeStyle = WOOD_D; g.lineWidth = 4; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6)); g.stroke(); }
  const hub = P2(q => q.arc(0, 0, 6, 0, TAU)); leaf(g, hub, [-6, -6, 12, 12], { lw: 1.4, dim: .6 }); g.restore(); }
function moon(g, x, y, r, ph) { const d = P2(q => q.arc(x, y, r, 0, TAU)); g.fillStyle = '#efe6cf'; g.fill(d); g.save(); g.clip(d); g.fillStyle = ULTRA_D; g.beginPath(); g.arc(x + Math.cos(ph) * r * 1.9, y - 4, r * 1.02, 0, TAU); g.fill(); g.restore(); ink(g, d, 2.2); triad(g, x - r * .3, y - r * .2, 2, .5, 1); }
function stampSeal(g, x, y, r, s, dim) { g.save(); g.translate(x, y); g.scale(s, s); const sp = P2(q => { for (let k = 0; k < 18; k++) { const an = k / 18 * TAU, rr = r + (k % 2 ? r * .09 : -r * .06); k ? q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : q.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.closePath(); });
  paint(g, sp, VERM, VERM_D, r * .14, 2.6); const st = P2(q => star8(q, 0, 0, r * .57, .45)); leaf(g, st, [-r * .6, -r * .6, r * 1.2, r * 1.2], { lw: 2, dim }); pearls(g, 0, 0, r * .8, 20, 2.2); g.restore(); gpush(x, y, r * 1.6, 1); }
function calf(g, x, y, s, dim) { g.save(); g.translate(x, y); g.scale(s, s); const p = P2(q => { q.ellipse(0, -72, 84, 40, 0, 0, TAU); for (const lx of [-58, -32, 30, 56]) q.rect(lx - 8, -46, 16, 46); q.moveTo(58, -96); q.quadraticCurveTo(80, -128, 100, -122); q.lineTo(112, -100); q.quadraticCurveTo(92, -84, 70, -60); q.closePath();
    q.ellipse(106, -112, 28, 20, .3, 0, TAU); q.moveTo(92, -128); q.quadraticCurveTo(78, -162, 96, -170); q.quadraticCurveTo(90, -150, 102, -130); q.closePath(); q.moveTo(112, -126); q.quadraticCurveTo(122, -160, 140, -160); q.quadraticCurveTo(128, -148, 120, -122); q.closePath(); q.moveTo(-80, -86); q.quadraticCurveTo(-104, -60, -96, -24); q.lineTo(-90, -24); q.quadraticCurveTo(-96, -60, -74, -78); q.closePath(); });
  leaf(g, p, [-110, -175, 260, 175], { lw: 2.4, rimW: 7, dim }); g.fillStyle = INK; g.beginPath(); g.arc(114, -116, 3.4, 0, TAU); g.fill(); g.restore(); gpush(x, y - 80 * s, 160 * s, 1); }
function decor(g, y0, yA, yB, seed, green = false) { const R = mulberry(seed);
  for (let k = 0; k < 7; k++) { const yy = y0 + yA + 30 + k * (yB - yA) / 7; g.strokeStyle = green ? 'rgba(29,70,38,.45)' : 'rgba(120,84,50,.4)'; g.lineWidth = 3; g.beginPath(); for (let x = -40; x <= 1120; x += 40) { const y = yy + Math.sin(x / 90 + k * 1.7) * 7; x === -40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 16; k++) { const x = 40 + R() * 1000, y = y0 + yA + 40 + R() * (yB - yA - 60), s = .7 + R() * .6; if (green && k % 3 === 0) { const f = P2(q => star8(q, x, y - 14 * s, 9 * s, .45, k)); paint(g, f, k % 2 ? VERM_L : WHITE, null, 0, 1.4); continue; }
    g.save(); g.translate(x, y); g.scale(s, s); for (const a of [-.5, 0, .5]) { const bl = P2(q => { q.moveTo(-3, 0); q.quadraticCurveTo(a * 30, -18, a * 26, -30); q.quadraticCurveTo(a * 20 + 2, -16, 3, 0); q.closePath(); }); paint(g, bl, green ? VERD_D : VERD, null, 0, 1.4); } g.restore();
    if (!green) { g.fillStyle = 'rgba(120,90,60,.5)'; g.beginPath(); g.ellipse(x + 30, y + 6, 7, 4, 0, 0, TAU); g.fill(); } } }
function curvePts(a, c, b, n = 24) { const P = []; for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u; P.push([v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]]); } return P; }
function stream(g, pts, u, t) { if (u <= 0) return; const L = arclen(pts), q = alongPath(pts, L, L[L.length - 1] * u), P = pts.slice(0, q.i).concat([[q.x, q.y]]); const p = polyPath(P); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 13; g.stroke(p); g.strokeStyle = AZUR; g.lineWidth = 9; g.stroke(p); g.strokeStyle = AZUR_L; g.lineWidth = 4; g.stroke(p); g.save(); g.setLineDash([10, 22]); g.lineDashOffset = -t * 90; g.strokeStyle = 'rgba(255,252,240,.9)'; g.lineWidth = 2.6; g.stroke(p); g.restore(); }
function lamp(g, x, y, s, flame, red, t, seed) { g.save(); g.translate(x, y); g.scale(s, s);
  const glass = P2(q => { q.moveTo(-15, -22); q.lineTo(15, -22); q.lineTo(18, 16); q.lineTo(-18, 16); q.closePath(); });
  const gc = flame > .05 ? mixH(mixH('#3a3550', '#f3d28c', clamp(flame * 1.2)), '#a0443a', red * .8) : '#3a3550'; g.fillStyle = gc; g.fill(glass); maskErase(g, glass);
  if (flame > .05) { const f = Math.floor(t * 10 + seed * 1.7) % 3, wob = [0, 1.5, -1.2][f], hg = [0, 2, -1.5][f], sc = .55 + .45 * flame; const fl = (w, h, c) => { const p = P2(q => { q.moveTo(0, 10); q.bezierCurveTo(-w, 7, -w * .7, -h * .5, wob, -h - hg); q.bezierCurveTo(w * .7, -h * .5, w, 7, 0, 10); }); g.fillStyle = c; g.fill(p); return p; };
    const p1 = fl(10 * sc, 22 * sc, mixH(VERM, '#5a1020', red)); g.strokeStyle = 'rgba(42,26,16,.7)'; g.lineWidth = 1.2; g.stroke(p1); fl(6.5 * sc, 14 * sc, mixH(OCHRE_L, VERM, red)); if (red < .6) fl(3 * sc, 8 * sc, WHITE); }
  ink(g, glass, 1.8); const cap = P2(q => { q.moveTo(-22, -22); q.quadraticCurveTo(-17, -42, 0, -46); q.quadraticCurveTo(17, -42, 22, -22); q.closePath(); }); leaf(g, cap, [-22, -46, 44, 24], { lw: 1.6, rimW: 2.5, dim: 1 - .7 * flame * (1 - red) });
  const base = P2(q => q.rect(-21, 15, 42, 9)); leaf(g, base, [-21, 15, 42, 9], { lw: 1.6, rimW: 2, dim: 1 - .7 * flame * (1 - red) }); const ring = P2(q => q.arc(0, -50, 5, 0, TAU)); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(ring); g.restore(); }
function mixH(a, b, u) { u = clamp(u); const A = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), B = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join(''); }

// ---------------------------------------------------------------- the twelve lamps (one group, keyed through the panel)
let GK = null, MODEK = null, FLK = null;
function formation(i, w) { const col = i % 6, row = Math.floor(i / 6), rows = [(col - 2.5) * 128, (row - .5) * 110];
  const a = Math.PI * (.06 + .88 * i / 11), arc = [-Math.cos(a) * 390, Math.sin(a) * 110 - 40];
  const c = i < 6 ? -1 : 1, j = i % 6, split = [c * 300 + (j % 3 - 1) * 100, (Math.floor(j / 3) - .5) * 110];
  const file = [(i % 2 - .5) * 84, (Math.floor(i / 2) - 2.5) * 64]; const F = [rows, arc, split, file];
  return [0, 1].map(d => F.reduce((a, f, k) => a + f[d] * w[k], 0)); }
function lampsAt(t) { const [gx, gy] = GK(t), w = MODEK(t), s = w.reduce((a, b) => a + b, 0) || 1, ww = w.map(v => v / s); const out = [];
  for (let i = 0; i < 12; i++) { const o = formation(i, ww), bob = Math.sin(t * 2.1 + i * 1.3) * 3; out.push([gx + o[0], gy + o[1] + bob]); } return out; }
function drawLamps(g, t) { const P = lampsAt(t), [b, red] = FLK(t), sc = .95;
  // twelve tiny gold rings fly from the lamps to the plinth just before the calf
  const tc = ev('calf');
  P.forEach(([x, y], i) => lamp(g, x, y, sc, b * (.85 + .15 * Math.sin(t * 7 + i)), red, t, i));
  if (t > tc - .9 && t < tc + .1) { const u = eo(seg(t, tc - .9, tc)); P.forEach(([x, y], i) => { const tx = 520 + (i - 5.5) * 8, ty = ST(5) + 760, px = lerp(x, tx, u), py = lerp(y - 30, ty, u) - Math.sin(u * Math.PI) * 120; const r = P2(q => { q.arc(px, py, 9, 0, TAU); q.arc(px, py, 5, 0, TAU, true); }); leaf(g, r, [px - 9, py - 9, 18, 18], { lw: 1.4, dim: .2 }); }); }
  return P; }
function chains(g, t, P) { const to = ev('out'); if (t > to + 2.2) return; const e = clamp((t - to - .05) / 1.6);
  for (let row = 0; row < 2; row++) { const pts = P.slice(row * 6, row * 6 + 6), yy = pts[0][1] + 18, xs = [-60, ...pts.map(p => p[0]), 1140];
    for (let k = 0; k < xs.length - 1; k++) { const x0 = xs[k] + (k ? 16 : 0), x1 = xs[k + 1] - (k < xs.length - 2 ? 16 : 0); const fall = e > 0 ? 700 * e * e : 0, rot = e > 0 ? (k % 2 ? 1 : -1) * e * .5 : 0, sway = e > 0 ? 0 : Math.sin(t * 2.4 + k + row) * 3;
      g.save(); g.globalAlpha = 1 - e; g.translate((x0 + x1) / 2, yy + fall + sway); g.rotate(rot); const n = Math.max(1, Math.floor((x1 - x0) / 24));
      for (let q = 0; q < n; q++) { const lx = -(x1 - x0) / 2 + (q + .5) * (x1 - x0) / n, sag = Math.sin((q + .5) / n * Math.PI) * 10; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); q % 2 ? g.ellipse(lx, sag, 11, 3.5, 0, 0, TAU) : g.ellipse(lx, sag, 12, 7, 0, 0, TAU); g.stroke(); g.strokeStyle = q % 2 ? '#6d6a7e' : '#8e8aa2'; g.lineWidth = 3.4; g.stroke(); }
      g.restore(); }
    for (const [x] of pts) { const cuff = P2(q => { q.rect(x - 22, yy - 8, 44, 16); }); g.save(); g.globalAlpha = 1 - e; paint(g, cuff, '#5a566c', '#3a3650', 4, 2); g.restore(); } } }

// ---------------------------------------------------------------- stations
function station0(g, t) {   // Egypt: pyramids, the Nile, the wall; the way of Abraham fading from the sky
  const y0 = ST(0), tf = ev('forgot'), tm = ev('moses'), to = ev('out');
  sky(g, y0 - 600, y0 + 1920); sparseStars(g, y0 + 240, y0 + 560, .9, 6, 111);
  // the way of Abraham: his tent in gold among the stars, fading as they forget
  const fa = 1 - .88 * ss(seg(t, tf - .1, ev('abraham') + .9)); g.save(); g.globalAlpha = fa; tent(g, 540, y0 + 440, .48); g.restore(); if (fa > .3) gpush(540, y0 + 360, 140, fa);
  for (const [x, b, w, h, c, cd] of [[540, 745, 260, 170, '#9d93b4', '#756b8e'], [210, 768, 380, 300, '#b9aec8', '#857a98'], [880, 772, 400, 330, '#b9aec8', '#857a98']]) { const p = P2(q => { q.moveTo(x - w / 2, y0 + b); q.lineTo(x, y0 + b - h); q.lineTo(x + w / 2, y0 + b); q.closePath(); }); paint(g, p, c, cd, 14, 2.6);
    g.save(); g.clip(p); g.strokeStyle = 'rgba(80,70,100,.45)'; g.lineWidth = 2.4; for (let yy = y0 + b - 20; yy > y0 + b - h; yy -= 26) { g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.stroke(); } g.restore();
    const cap = P2(q => { q.moveTo(x - w * .09, y0 + b - h * .82); q.lineTo(x, y0 + b - h); q.lineTo(x + w * .09, y0 + b - h * .82); q.closePath(); }); leaf(g, cap, [x - w * .09, y0 + b - h, w * .18, h * .18], { lw: 2, dim: .9 }); }
  // the light that rises when Moses is sent (a star from behind the far pyramid; no figure is drawn)
  const ml = eo(seg(t, tm - .2, tm + 1.1)); if (ml > 0) { const sy = y0 + lerp(700, 545, ml); star(g, 540, sy, 30 + 8 * ml, 1 - .85 * ml, t * .3); }
  ground(g, y0 + 762, '#cfa77c', '#9e774e', 8, 61);
  const nile = P2(q => { q.moveTo(-100, y0 + 786); q.quadraticCurveTo(540, y0 + 770, 1180, y0 + 790); q.lineTo(1180, y0 + 816); q.quadraticCurveTo(540, y0 + 800, -100, y0 + 812); q.closePath(); }); paint(g, nile, AZUR, AZUR_D, 8, 2.4);
  g.save(); g.clip(nile); g.strokeStyle = 'rgba(255,252,238,.6)'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const x = ((k * 140 + t * 40) % 1300) - 100; g.beginPath(); g.moveTo(x, y0 + 798); g.quadraticCurveTo(x + 20, y0 + 792, x + 40, y0 + 798); g.stroke(); } g.restore();
  // the wall behind the lamps: grows as they are worked; cracks open when they are brought out
  const crack = eo(seg(t, to - .05, to + .6)), extra = [ev('slaves') + .05, ev('slaves') + .4];
  for (let side = -1; side <= 1; side += 2) { g.save(); g.translate(side * 70 * crack, 0); g.beginPath(); side < 0 ? g.rect(-200, y0, 740 + 6 * Math.sin(1), 3000) : g.rect(540, y0, 900, 3000); g.clip();
    let top = 840; extra.forEach((te, k) => { const a = popS(clamp((t - te) / .3)); if (a > 0) top = Math.min(top, 840 - 40 * (k + 1) * clamp(a)); });
    const wall = P2(q => q.rect(-60, y0 + top, 1200, 1220 - top)); paint(g, wall, '#a8584a', '#7a3a30', 14, 2.6); g.save(); g.clip(wall); g.strokeStyle = 'rgba(60,24,18,.6)'; g.lineWidth = 3;
    for (let r = 0; r * 40 + top < 1220; r++) { const yy = y0 + top + r * 40; g.beginPath(); g.moveTo(-60, yy); g.lineTo(1140, yy); g.stroke(); for (let c = 0; c < 14; c++) { const x = c * 90 + (r % 2 ? 45 : 0); g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + 40); g.stroke(); } } g.restore(); g.restore(); }
  if (t > to - .1 && crack < 1) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); const R = mulberry(9); let x = 540; g.moveTo(x, y0 + 800); for (let yy = 840; yy < 1220; yy += 30) { x = 540 + (R() - .5) * 40; g.lineTo(x, y0 + yy); } g.stroke(); }
  // the ground below the wall: sand, and the small lamps of the sons (put out, one by one)
  const fg = P2(q => q.rect(-60, y0 + 1220, 1200, 900)); paint(g, fg, '#cfa77c', '#9e774e', 10, 2.4); decor(g, y0, 1240, 1700, 77);
  const ts = ev('slaughtered'); for (let k = 0; k < 6; k++) { const x = 220 + k * 128, tk = ts + .1 + k * .14, out = lit(t, tk, .25); lamp(g, x, y0 + 1350, .72, 1 - out, 0, t, k + 20); smoke(g, x, y0 + 1330, seg(t, tk, tk + 1.4)); }
}
function station1(g, t) {   // the sea, split; dry ground; the water returning over the chariots
  const y0 = ST(1), tsp = ev('split'), tdr = ev('drown');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 60, y0 + 240, .8, 4, 121); moon(g, 260, y0 + 160, 44, .9);
  const top = 280, bot = 1010, open = eo(seg(t, tsp - .15, tsp + 1.3)), close = eo(seg(t, tdr - .35, tdr + .7));
  const half = y => { const u = (y - top) / (bot - top); let o = open; if (y < top + 420) o *= 1 - close * clamp((top + 470 - y) / 120); return (70 + 150 * u) * o; };
  // the dry path
  const path = P2(q => { q.moveTo(540 - 80, y0 + top); q.lineTo(540 + 80, y0 + top); q.lineTo(540 + 240, y0 + bot); q.lineTo(540 - 240, y0 + bot); q.closePath(); }); paint(g, path, '#d8b48a', '#a8845a', 10, 2);
  g.save(); g.clip(path); const R = mulberry(5); for (let k = 0; k < 30; k++) { const yy = top + R() * (bot - top), xx = 540 + (R() - .5) * (100 + 300 * (yy - top) / (bot - top)); g.fillStyle = 'rgba(120,90,60,.5)'; g.beginPath(); g.ellipse(xx, y0 + yy, 6, 3, 0, 0, TAU); g.fill(); } g.restore();
  // what followed them in: chariot wheels and a red standard (no riders drawn)
  const ca = ss(seg(t, ev('dry') + 1.0, ev('dry') + 1.8)); if (ca > 0) { g.save(); g.globalAlpha = ca; const py = y0 + top + 150 + 40 * ss(seg(t, ev('dry') + 1, tdr)); wheel(g, 505, py + 20, 26, t * 3); wheel(g, 578, py + 26, 26, t * 3 + 1);
    g.strokeStyle = WOOD_D; g.lineWidth = 5; g.beginPath(); g.moveTo(545, py + 20); g.lineTo(545, py - 70); g.stroke(); const fl = P2(q => { q.moveTo(545, py - 70); q.quadraticCurveTo(575, py - 66 + Math.sin(t * 6) * 4, 600, py - 58); q.lineTo(545, py - 40); q.closePath(); }); paint(g, fl, VERM, VERM_D, 4, 1.8); g.restore(); }
  // the two walls of water
  for (const sd of [-1, 1]) { const pts = []; for (let y = top - 40; y <= bot; y += 20) pts.push([540 + sd * (half(Math.max(top, y)) + 4 * Math.sin(y / 30 + t * 3 + sd)), y0 + y]);
    const wl = P2(q => { q.moveTo(540 + sd * 900, y0 + top - 60); pts.forEach(p => q.lineTo(p[0], p[1])); q.lineTo(540 + sd * 900, y0 + bot); q.closePath(); }); paint(g, wl, AZUR, AZUR_D, 30, 2.6);
    g.save(); g.clip(wl); for (let k = 0; k < 16; k++) { const yy = y0 + top - 20 + k * 48 + ((t * 30) % 48); g.strokeStyle = k % 2 ? 'rgba(40,90,124,.6)' : 'rgba(106,163,194,.55)'; g.lineWidth = 6; g.beginPath(); for (let x = -300; x <= 1380; x += 30) { const y = yy + Math.sin(x / 60 + k + t * 1.5) * 8; x === -300 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.restore();
    g.strokeStyle = 'rgba(255,252,238,.92)'; g.lineWidth = 4; g.beginPath(); pts.forEach((p, i) => { const x = p[0] - sd * 6; i ? g.lineTo(x, p[1]) : g.moveTo(x, p[1]); }); g.stroke(); pts.forEach((p, i) => { if (i % 3 === 0) triad(g, p[0] - sd * 14, p[1], 2.6, .9, i); }); }
  // where they cross over: the far shore
  ground(g, y0 + bot, '#e0b88a', '#b98a5c', 10, 71); const fg = P2(q => q.rect(-60, y0 + bot + 40, 1200, 1000)); paint(g, fg, '#e0b88a', '#b98a5c', 8, 0); decor(g, y0, bot + 60, bot + 640, 79); for (const [x, s] of [[110, .7], [960, .8]]) palm(g, x, y0 + bot + 90, s, t);
}
function station2(g, t) {   // the covenant renewed: your part / My part, the seal from before; 2:40 in gold
  const y0 = ST(2), tr = ev('renewed'), tfu = ev('fulfil'), tyo = ev('yours');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 260, y0 + 1000, .7, 8, 131);
  for (const [x, lab, sd] of [[300, 'YOUR PART', -1], [760, 'MY PART', 1]]) { const p = P2(q => q.rect(x - 170, y0 + 300, 340, 250)); paint(g, p, VELL, '#c9b386', 10, 2.6); for (let k = 0; k < 4; k++) triad(g, x - 140 + k * 94, y0 + 322, 2.4, .9, k); write(g, lab, x, y0 + 362, '44px FellSC', VERM_D);
    if (sd < 0) { const u = eo(seg(t, tfu - .2, tfu + 1.1)); for (let k = 0; k < 3; k++) { const ww = 240 * clamp(u * 3 - k); if (ww > 0) { g.strokeStyle = 'rgba(70,40,18,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 120, y0 + 420 + k * 36); for (let q = 0; q < 12; q++) g.lineTo(x - 120 + q * ww / 11, y0 + 420 + k * 36 + Math.sin(q * 1.7 + k) * 4); g.stroke(); } } }
    else { const u = lit(t, tyo - .1, .5); for (let k = 0; k < 3; k++) { const ln = P2(q => q.rect(x - 120, y0 + 414 + k * 36, 240 * clamp(u * 3 - k), 10)); if (u * 3 - k > 0) leaf(g, ln, [x - 120, y0 + 410 + k * 36, 240, 14], { lw: 1.4, rimW: 2, dim: 1 - .8 * u }); } } }
  if (t > tr - .2) { const s = lerp(1.8, 1, eo(seg(t, tr, tr + .25))), a = clamp((t - tr + .2) / .2); g.save(); g.globalAlpha = a; stampSeal(g, 530, y0 + 425, 70, s, 1 - .8 * lit(t, tr + .05, .3)); g.restore(); }
  const w0 = tfu - .25, wa = eo(seg(t, w0, w0 + 1.9)); g.save(); g.globalAlpha = ss(seg(t, w0 - .5, w0)); if (g.globalAlpha > 0) vellum(g, 520, y0 + 700, 790, 150); g.restore(); goldText(g, 'وَأَوْفُوا بِعَهْدِي أُوفِ بِعَهْدِكُمْ', 520, y0 + 696, '70px Amiri', 1 - .8 * lit(t, tyo, .6), wa, true);
  write(g, '2:40', 520, y0 + 815, 'italic 36px FellI', 'rgba(255,248,226,.92)', ss(seg(t, w0 + 1.2, w0 + 1.8)));
  ground(g, y0 + 1000, VERD_L, VERD, 12, 141); decor(g, y0, 1030, 1700, 141, true); clump(g, 120, y0 + 1000, 200, 90, 2, ROCK, 143); clump(g, 990, y0 + 1006, 180, 80, 2, ROCK, 147);
}
function station3(g, t) {   // the favours: cloud shade, manna and quail, the rock with twelve springs
  const y0 = ST(3), tcl = ev('clouds'), tma = ev('manna'), tq = ev('quail'), trk = ev('rock'), ttw = ev('tw');
  sky(g, y0, y0 + 1920); sun(g, 760, y0 + 380, 72, .35);
  ground(g, y0 + 880, '#e0b88a', '#b98a5c', 18, 151); clump(g, 110, y0 + 880, 240, 100, 2, ROCK, 153); clump(g, 1000, y0 + 890, 220, 90, 2, ROCK, 157);
  const fg = P2(q => q.rect(-60, y0 + 1060, 1200, 1000)); paint(g, fg, '#d6ac80', '#a8845a', 8, 0); decor(g, y0, 900, 1700, 159);
  // the rock (it stands from the start; it splits into twelve springs)
  const rp = pop(t, trk - .1, .5); if (rp > 0) { g.save(); g.translate(540, y0 + 880); g.scale(1, rp); clump(g, 0, 0, 230, 120, 2, ROCKD, 161); g.restore(); }
  const P = lampsAt(t); for (let k = 0; k < 12; k++) { const u = eo(seg(t, ttw + k * .09, ttw + .55 + k * .09)); if (u <= 0) continue; const [lx, ly] = P[k], sx = 540 + (k - 5.5) * 9, sy = y0 + 760 + Math.abs(k - 5.5) * 6; stream(g, curvePts([sx, sy], [lerp(sx, lx, .5), Math.min(sy, ly) - 120], [lx, ly + 10]), u, t); }
  // the clouds slide in and shade them
  const cu = eo(seg(t, tcl - .4, tcl + 1.2)); if (cu > 0) { for (const [x, y, s, d] of [[330, 470, 1.0, 0], [700, 420, 1.15, .15], [520, 560, .8, .3]]) { const uu = eo(seg(t, tcl - .4 + d, tcl + 1.2 + d)); cloud(g, lerp(-300, x, uu) + Math.sin(t * .5 + x) * 8, y0 + y, s); } }
  // manna (white-lead flakes) and quail
  const ma = ss(seg(t, tma - .2, tma + .5)); if (ma > 0) { const R = mulberry(171); g.fillStyle = `rgba(255,252,240,${.9 * ma})`; for (let k = 0; k < 46; k++) { const x = 140 + R() * 800, ph = R() * 380, y = 600 + ((t - tma + 3) * 110 + ph) % 380; g.beginPath(); g.arc(x + Math.sin(t * 2 + k) * 6, y0 + y, 3.6, 0, TAU); g.fill(); } }
  for (let k = 0; k < 6; k++) { const u = eo(seg(t, tq + k * .12, tq + 1.1 + k * .12)); if (u <= 0) continue; const tx = [300, 360, 420, 660, 720, 780][k], ty = 850 + (k % 2) * 14; bird(g, lerp(1240, tx, u), y0 + lerp(420, ty, u) - Math.sin(u * Math.PI) * 60, .9, u < 1 ? .5 + .5 * Math.sin(t * 24 + k) : 0, -1); }
  write(g, ev('tw') < t ? '2:60' : '2:57', 180, y0 + 300, 'italic 44px FellI', 'rgba(255,248,226,.9)', ss(seg(t, tma, tma + .6)));
}
function station4(g, t) {   // the record: RESCUED / FED / WATERED, and what was owed
  const y0 = ST(4), tl = ev('loyalty');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 1000, y0 + 1500, .7, 6, 181);
  const p = P2(q => q.rect(140, y0 + 300, 760, 640)); paint(g, p, VELL, '#c9b386', 12, 2.8); g.save(); g.clip(p); g.globalAlpha = .45; g.fillStyle = g.__sp || (g.__sp = g.createPattern(SPKC, 'repeat')); g.fillRect(140, y0 + 300, 760, 640); g.restore(); for (let k = 0; k < 8; k++) triad(g, 170 + k * 100, y0 + 326, 2.4, .9, k);
  const go = Math.max(ST(4) ? 0 : 0, 0), t0 = Math.max(ev('rescued'), 35.6);
  const rows = [['RESCUED', Math.max(ev('rescued'), 35.62)], ['FED', Math.max(ev('fed'), 36.08)], ['WATERED', ev('watered')]];
  rows.forEach(([s, te], k) => { const y = y0 + 420 + k * 120; g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(180, y + 50); g.lineTo(860, y + 50); g.stroke();
    // icon: the sea, the manna, the spring
    if (k === 0) { g.strokeStyle = AZUR; g.lineWidth = 6; for (let q = 0; q < 2; q++) { g.beginPath(); for (let x = 0; x <= 60; x += 4) { const yy = y - 8 + q * 16 + Math.sin(x / 10) * 5; x ? g.lineTo(200 + x, yy) : g.moveTo(200 + x, yy); } g.stroke(); } }
    else if (k === 1) { const d = P2(q => q.arc(230, y, 26, 0, TAU)); paint(g, d, ULTRA, ULTRA_D, 4, 2); g.fillStyle = WHITE; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(230 + Math.cos(q) * 12, y + Math.sin(q * 2) * 10, 3.4, 0, TAU); g.fill(); } }
    else { const d = P2(q => { q.moveTo(230, y - 30); q.quadraticCurveTo(254, y, 246, y + 14); q.arc(230, y + 10, 16, .2, Math.PI - .2); q.quadraticCurveTo(206, y, 230, y - 30); q.closePath(); }); paint(g, d, AZUR, AZUR_D, 5, 2); }
    write(g, s, 290, y + 4, '58px FellSC', INK, eo(seg(t, te - .15, te + .25)), 'left');
    if (t > te) { const sc = lerp(1.7, 1, eo(seg(t, te, te + .2))), a = clamp((t - te) / .12); g.save(); g.globalAlpha = a; stampSeal(g, 790, y, 40, sc, .35); g.restore(); } });
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(180, y0 + 790); g.lineTo(860, y0 + 790); g.stroke(); g.beginPath(); g.moveTo(180, y0 + 798); g.lineTo(860, y0 + 798); g.stroke();
  write(g, 'OWED', 200, y0 + 868, '46px FellSC', VERM_D, eo(seg(t, tl - 1.2, tl - .7)), 'left'); goldText(g, 'LOYALTY', 640, y0 + 868, '72px FellSC', 1 - .85 * lit(t, tl, .5), eo(seg(t, tl - .2, tl + .5)), false);
  ground(g, y0 + 1180, '#cfa77c', '#9e774e', 10, 187); decor(g, y0, 1440, 1720, 189);
}
function station5(g, t) {   // forty nights; the calf; forgiven
  const y0 = ST(5), t40 = ev('forty'), tc = ev('calf'), tf = ev('forgave'), s6 = segT('s6');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 220, y0 + 700, .8, 7, 191);
  const nu = eo(seg(t, s6 + .3, t40 + .5)), n = Math.max(1, Math.round(lerp(1, 40, nu))); moon(g, 540, y0 + 330, 62, -1.6 + nu * 40 / 29.5 * TAU);
  const ca = 1 - ss(seg(t, tc + 1.4, tc + 2)); if (ca > 0 && t > s6) { g.save(); g.globalAlpha = ca * ss(seg(t, s6, s6 + .4)); write(g, `NIGHT ${n}`, 540, y0 + 470, '46px FellSC', 'rgba(255,248,226,.95)'); g.restore(); }
  // the mountain far off where he went (a small light on it; no figure)
  clump(g, 150, y0 + 900, 300, 120, 2, ROCKD, 193); const ml = .4 + .6 * (1 - ss(seg(t, tc - .2, tc + .4))); if (t > s6) star(g, 150, y0 + 590, 16, 1 - ml * .9, t);
  ground(g, y0 + 900, '#cfa77c', '#9e774e', 10, 197); const fg = P2(q => q.rect(-60, y0 + 1060, 1200, 1000)); paint(g, fg, '#c49a70', '#9e774e', 8, 0); decor(g, y0, 1060, 1700, 199);
  const pl = P2(q => q.rect(450, y0 + 830, 180, 60)); paint(g, pl, '#a596c4', '#6c5d92', 8, 2.4); const pl2 = P2(q => q.rect(430, y0 + 886, 220, 26)); paint(g, pl2, '#8a7aac', '#5c4e80', 6, 2.2);
  const cp = pop(t, tc, .5); if (cp > 0) { const dull = ss(seg(t, tf, tf + 1)); g.save(); g.globalAlpha = 1 - .55 * dull; calf(g, 520, y0 + 830, cp * 1.05, lerp(.15, .95, dull)); g.restore(); }
  const ga = ss(seg(t, ev('grateful') - .2, ev('grateful') + .4)); if (ga > 0) write(g, '2:51 · 2:52', 540, y0 + 470, 'italic 40px FellI', 'rgba(255,248,226,.95)', ga);
}
function station6(g, t) {   // the mountain raised over them; what did they answer?
  const y0 = ST(6), tm = ev('mountain'), u = eo(seg(t, tm - .5, tm + 1.3));
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 180, y0 + 700, .8, 8, 201);
  ground(g, y0 + 1000, '#cfa77c', '#9e774e', 12, 203); const fg = P2(q => q.rect(-60, y0 + 1080, 1200, 1000)); paint(g, fg, '#c49a70', '#9e774e', 8, 0); decor(g, y0, 1080, 1700, 209);
  const by = y0 + lerp(1000, 730, u), sc = lerp(.8, 1.12, u); if (u > 0) { g.fillStyle = `rgba(10,12,40,${.35 * u})`; g.beginPath(); g.ellipse(540, y0 + 1010, 380 * sc, 40, 0, 0, TAU); g.fill(); }
  g.save(); g.translate(540, by); g.scale(sc, sc); clump(g, 0, 0, 420, 190, 4, ROCKD, 207); const base = P2(q => { q.moveTo(-330, -6); q.quadraticCurveTo(0, 80, 330, -6); q.closePath(); }); paint(g, base, '#4a5a8a', '#2e3a62', 10, 2.4); g.restore();
  if (u > 0 && u < 1) { const R = mulberry(211); for (let k = 0; k < 14; k++) { const x = 540 + (R() - .5) * 560, f = (u * 1.6 + R()) % 1; g.fillStyle = `rgba(90,80,120,${.8 * (1 - f)})`; g.beginPath(); g.arc(x, by + 30 + f * 220, 5 + R() * 6, 0, TAU); g.fill(); } }
  write(g, '2:63', 180, y0 + 300, 'italic 44px FellI', 'rgba(255,248,226,.9)', ss(seg(t, tm + .4, tm + 1)));
}
const STATIONS = [station0, station1, station2, station3, station4, station5, station6];

// ---------------------------------------------------------------- camera, the lamps' path, their flame
let CAMK = null;
function buildTracks() {
  const s = segT, E = ev;
  const K = [[0, [540, 1000, 1.3]], [E('chain') + .3, [540, 990, 1.24]], [E('forgot') - .2, [540, 980, 1.2]], [E('forgot') + .9, [540, 900, 1.0]], [E('slaughtered') - .3, [540, 920, 1.0]], [E('slaughtered') + .5, [540, 980, 1.04]],
    [E('slaves') + .4, [540, 940, 1.04]], [E('moses') - .3, [540, 930, 1.03]], [E('moses') + .6, [540, 880, 1.0]], [E('out') + .5, [540, 900, 1.02]],
    [11.7, [540, 900, 1.02]], [12.6, [540, 1920 + 760, 1.06]], [E('dry') - .1, [540, 1920 + 760, 1.06]], [16.3, [540, 1920 + 820, 1.08]], [E('drown') + 1, [540, 1920 + 800, 1.05]],
    [s('s3') - .3, [540, 1920 + 800, 1.05]], [s('s3') + .6, [540, 3840 + 820, 1.06]], [E('renewed') + .4, [540, 3840 + 760, 1.12]], [E('fulfil') - .3, [540, 3840 + 780, 1.1]], [E('fulfil') + .6, [540, 3840 + 880, 1.0]], [E('yours') + 1, [540, 3840 + 880, 1.02]],
    [s('s4') - .3, [540, 3840 + 880, 1.02]], [s('s4') + .7, [540, 5760 + 860, 1.08]], [E('rock') - .2, [540, 5760 + 860, 1.1]], [E('rock') + .5, [540, 5760 + 860, 1.24]], [E('tribes') + .2, [540, 5760 + 860, 1.1]],
    [34.9, [540, 5760 + 860, 1.1]], [35.5, [540, 7680 + 900, 1.0]], [E('loyalty') - .3, [540, 7680 + 900, 1.01]], [E('loyalty') + .6, [540, 7680 + 880, 1.08]],
    [s('s6') - .3, [540, 7680 + 880, 1.08]], [s('s6') + .6, [540, 9600 + 860, 1.06]], [E('calf') - .3, [540, 9600 + 860, 1.07]], [E('calf') + .5, [540, 9600 + 850, 1.18]], [E('forgave') + .6, [540, 9600 + 860, 1.06]],
    [s('s8') - .3, [540, 9600 + 860, 1.06]], [s('s8') + .7, [540, 11520 + 860, 1.04]], [E('mountain') - .3, [540, 11520 + 860, 1.04]], [E('mountain') + 1.3, [540, 11520 + 820, .96]], [T.total, [540, 11520 + 820, .98]]];
  CAMK = track(mono(K));
  const G = [[0, [540, 935]], [E('out') + .4, [540, 935]], [12.6, [540, 1920 + 300]], [E('dry') - .1, [540, 1920 + 310]], [16.2, [540, 1920 + 850]], [s('s3') - .3, [540, 1920 + 850]], [s('s3') + .6, [540, 3840 + 1290]],
    [s('s4') - .3, [540, 3840 + 1290]], [s('s4') + .8, [540, 5760 + 845]], [34.9, [540, 5760 + 845]], [35.5, [540, 7680 + 1350]], [s('s6') - .3, [540, 7680 + 1350]], [s('s6') + .6, [540, 9600 + 925]], [s('s8') - .3, [540, 9600 + 925]], [s('s8') + .7, [540, 11520 + 900]], [T.total, [540, 11520 + 900]]];
  GK = track(mono(G));
  MODEK = track(mono([[0, [1, 0, 0, 0]], [E('out') + .4, [1, 0, 0, 0]], [12.4, [0, 0, 0, 1]], [s('s3') - .3, [0, 0, 0, 1]], [s('s3') + .6, [1, 0, 0, 0]], [s('s4') - .1, [1, 0, 0, 0]], [s('s4') + .9, [0, 1, 0, 0]], [34.9, [0, 1, 0, 0]], [35.5, [1, 0, 0, 0]], [s('s6') - .2, [1, 0, 0, 0]], [s('s6') + .7, [0, 0, 1, 0]], [s('s8') - .2, [0, 0, 1, 0]], [s('s8') + .7, [1, 0, 0, 0]], [T.total, [1, 0, 0, 0]]]));
  FLK = track(mono([[0, [.4, 0]], [E('forgot') - .1, [.4, 0]], [E('abraham') + .5, [.25, 0]], [E('out') - .1, [.25, 0]], [E('out') + .4, [1, 0]], [E('calf') - .1, [1, 0]], [E('calf') + .7, [.45, 1]], [E('forgave') - .1, [.45, 1]], [E('forgave') + .7, [1, 0]], [T.total, [1, 0]]]));
}
function lightsAt(t) { const [gx, gy] = GK(t), [b] = FLK(t);
  const Ls = [{ type: 'r', x: gx, y: gy, r: 560, a: .25 + .8 * b }], ring = (t0, x, y, sp = 900, a = 1.3) => { const e = t - t0; if (e > 0 && e < 1.6) Ls.push({ type: 'o', x, y, rad: e * sp, w: 70, a: a * (1 - e / 1.6) }); };
  const band = (t0, y, d = 1.4, a = 1.1) => { const e = (t - t0) / d; if (e > 0 && e < 1) Ls.push({ type: 'b', x: 0, y: y - 700 + e * 1400, nx: 0, ny: 1, w: 120, a: a * Math.sin(e * Math.PI) }); };
  ring(ev('moses'), 540, 640, 700, 1.1); ring(ev('out'), 540, 930, 900, 1.3); band(ev('split') - .1, 1920 + 650, 1.4, .9); ring(ev('renewed') + .05, 530, 3840 + 425, 800, 1.3); band(ev('yours') - .1, 3840 + 600, 1.3, 1.1);
  ring(ev('tw'), 540, 5760 + 800, 700, 1.1); band(ev('tribes') - .2, 5760 + 950, 1.2, 1); ring(ev('loyalty'), 620, 7680 + 868, 600, 1.2); band(ev('forgave') - .2, 9600 + 800, 1.4, 1.2); ring(ev('mountain'), 540, 11520 + 600, 900, 1.1);
  return Ls; }

// ---------------------------------------------------------------- captions: a vellum banderole at mid-screen (safe zone), then the end plaque
let CHUNKS = null, BANDW = 0; const CAPX = 518, CAPY = 1110;
function buildChunks() { CHUNKS = []; T.segs.forEach(s => { if (!s.words) return; let cur = []; s.words.forEach((w, i) => { cur.push(w); const last = i === s.words.length - 1; if (cur.length >= 4 || /[.,?:;!]$/.test(w[0]) && cur.length >= 2 || last) { CHUNKS.push({ words: cur, t0: cur[0][1], seg: s }); cur = []; } }); });
  CHUNKS.forEach((c, i) => { const nx = CHUNKS[i + 1]; c.t1 = nx && nx.seg === c.seg ? nx.t0 : c.seg.start + c.seg.dur; });
  ctx.font = 'italic 52px FellI'; CHUNKS.forEach(c => { BANDW = Math.max(BANDW, ctx.measureText(c.words.map(w => w[0]).join(' ')).width); }); BANDW = Math.min(BANDW, 660); }
function captions(t) { const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); setZoom(1); const MKs = MK; MK = null;
  const te = ev('end'); if (t >= te - .05) { const a = eo(seg(t, te - .05, te + .45)); g.save(); g.globalAlpha = a; vellum(g, CAPX, CAPY, 780, 120); write(g, 'What did they answer?', CAPX, CAPY + 2, 'italic 60px FellI', '#4a2c16', eo(seg(t, te, te + .8)));
    write(g, 'PART 5 NEXT', CAPX, CAPY + 118, '38px FellSC', 'rgba(255,248,226,.95)', eo(seg(t, te + 1, te + 1.6))); g.restore(); MK = MKs; return; }
  const c = CHUNKS.find(c => t >= c.t0 - .05 && t < c.t1); if (!c) { MK = MKs; return; }
  const hw = BANDW / 2 + 50, h = 100; vellum(g, CAPX, CAPY, hw * 2, h); const s = c.words.map(w => w[0]).join(' '); g.font = 'italic 52px FellI'; let fs = 52; while (g.measureText(s).width > hw * 2 - 50 && fs > 36) { fs -= 2; g.font = `italic ${fs}px FellI`; }
  const full = g.measureText(s).width; let x = CAPX - full / 2; g.textBaseline = 'middle'; g.textAlign = 'left';
  c.words.forEach((w, i) => { const ww = g.measureText(w[0] + ' ').width, on = t >= w[1], curr = on && (i === c.words.length - 1 || t < c.words[i + 1][1]); g.fillStyle = curr ? VERM_D : on ? '#4a2c16' : 'rgba(74,44,22,.28)'; g.fillText(w[0], x, CAPY + 3); x += ww; });
  MK = MKs; }

// ---------------------------------------------------------------- frame
function render(t) {
  if (!CAMK) { buildTracks(); buildChunks(); }
  TX = []; GP = []; DIM = .55;
  const [cx, cy, z] = CAMK(t), c = { x: cx, y: cy, z, r: 0 };
  resetCtx(FRg); MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' };
  const M = camMatrix(c); setZoom(z); FRg.setTransform(M); FRg.fillStyle = ULTRA_D; FRg.fillRect(-500, cy - 2000, 2100, 4000);
  const vr = viewRect(c); for (let k = 0; k < STATIONS.length; k++) { const y0 = ST(k); if (y0 + 1920 + 200 < vr[1] || y0 - 400 > vr[3]) continue; FRg.save(); FRg.beginPath(); FRg.rect(-600, k ? y0 : y0 - 600, 2280, k ? 1920 : 2520); FRg.clip(); STATIONS[k](FRg, t); FRg.restore(); }
  for (let k = 1; k < STATIONS.length; k++) { const y = ST(k); if (y + 80 > vr[1] && y - 80 < vr[3]) divider(FRg, y); }
  const P = drawLamps(FRg, t); chains(FRg, t, P);
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .13; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore();
  MK = null; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(FR, 0, 0);
  const [gx, gy] = GK(t), [b, red] = FLK(t); ctx.setTransform(M); ctx.globalCompositeOperation = 'screen'; { const rr = 520, rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, rr); rg.addColorStop(0, `rgba(255,${190 - 80 * red},${110 - 40 * red},${.32 * b})`); rg.addColorStop(.45, `rgba(220,150,80,${.1 * b})`); rg.addColorStop(1, 'rgba(200,140,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(gx, gy, rr, 0, TAU); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lights = lightsAt(t); glintPass(M, lights, .05); glowPass(.55); flashes(M, lights);
  ctx.setTransform(1, 0, 0, 1, 0, 0); const v = ctx.createRadialGradient(W * .5, H * .45, H * .36, W / 2, H / 2, H * .9); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,12,40,.38)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  captions(t);
}
window.frame = t => render(t);
(async () => {
  await Promise.all(['40px FellSC', '40px Fell', 'italic 40px FellI', '80px Amiri'].map(f => document.fonts.load(f, f.includes('Amiri') ? 'وَأَوْفُوا بِعَهْدِي' : 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true }); window.READY = true;
})();
