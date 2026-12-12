'use strict';
// Qalam Stories · Al-Baqarah Part 3 · "Friend of God". One tall illuminated panel (1080 × 17280 world units),
// travelled top to bottom; Abraham's lamp is the light that moves through it and lights the gold.
// Uses lib.js (Lemo-Opuscar Gilded Illumination kit, MIT). render(t) depends only on t.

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

// ---------------------------------------------------------------- stations
function tent(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  const body = P2(q => { q.moveTo(-230, 0); q.lineTo(-170, -150); q.quadraticCurveTo(-60, -205, 0, -250); q.quadraticCurveTo(60, -205, 170, -150); q.lineTo(230, 0); q.closePath(); });
  g.fillStyle = '#efe4cc'; g.fill(body); g.save(); g.clip(body); for (let k = -6; k <= 6; k++) { if (k % 2) continue; g.fillStyle = VERM; g.beginPath(); g.moveTo(k * 38 - 19, 0); g.lineTo(k * 9 - 4, -260); g.lineTo(k * 9 + 5, -260); g.lineTo(k * 38 + 19, 0); g.closePath(); g.fill(); } g.restore(); rimShade(g, body, '#b9a27a', 10); ink(g, body, 2.6); maskErase(g, body);
  const door = P2(q => { q.moveTo(-50, 0); q.lineTo(-38, -120); q.quadraticCurveTo(0, -150, 38, -120); q.lineTo(50, 0); q.closePath(); }); paint(g, door, '#2a1a24', null, 0, 2.4);
  const fl = P2(q => { q.moveTo(-6, -250); q.lineTo(-6, -300); q.lineTo(40, -288); q.lineTo(-6, -276); }); paint(g, fl, VERM, VERM_D, 4, 1.8); leafCord(g, polyPath([[0, -250], [0, -306]]), 5, { ink: 1.6 });
  g.strokeStyle = INK; g.lineWidth = 2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 170, -150); g.lineTo(sd * 290, 10); g.stroke(); }
  pearlLine(g, [[-170, -146], [-60, -199], [0, -244], [60, -199], [170, -146]], 18, 2.4, .85); g.restore(); }
const LAMP0 = [540, 1255];
function station0(g, t) {   // the tent at dawn under the ultramarine; the cartouche with his name
  const y0 = ST(0), tf = ev('friend'), dimC = 1 - .75 * lit(t, tf, .9);
  sky(g, y0 - 400, y0 + 1920); sparseStars(g, y0 + 60, y0 + 420, .5, 6, 11);
  // the sun low on the right, as Part 2 left it
  const S = { x: 880, y: y0 + 1110, r: 96 }, disc = P2(q => q.arc(S.x, S.y, S.r, 0, TAU));
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, w = .12, r0 = S.r - 4, r1 = S.r + (k % 2 ? 38 : 64); const p = P2(q => { q.moveTo(S.x + Math.cos(a - w) * r0, S.y + Math.sin(a - w) * r0); q.lineTo(S.x + Math.cos(a) * r1, S.y + Math.sin(a) * r1); q.lineTo(S.x + Math.cos(a + w) * r0, S.y + Math.sin(a + w) * r0); q.closePath(); }); leaf(g, p, [S.x - 170, S.y - 170, 340, 340], { lw: 1.8, rimW: 3, dim: dimC }); }
  const ring = P2(q => q.arc(S.x, S.y, S.r + 10, 0, TAU)); g.fillStyle = VERM; g.fill(ring); ink(g, ring, 2.2); maskErase(g, ring); pearls(g, S.x, S.y, S.r + 5, 40, 2.2); leaf(g, disc, [S.x - S.r, S.y - S.r, S.r * 2, S.r * 2], { lw: 2.4, rimW: 6, dim: dimC }); gpush(S.x, S.y, 150, .8);
  clump(g, 150, y0 + 1290, 300, 120, 3, ROCK, 5); clump(g, 990, y0 + 1300, 240, 100, 2, ROCK, 9);
  ground(g, y0 + 1300, '#e0b88a', '#b98a5c', 22, 3);
  // the garden laid around the tent when "steward" is said (brush fill, centre out)
  const gr = 900 * eo(seg(t, ev('steward') - .1, ev('steward') + 1.6));
  if (gr > 0) { g.save(); g.beginPath(); g.arc(540, y0 + 1350, gr, 0, TAU); g.clip(); ground(g, y0 + 1330, VERD_L, VERD, 16, 4);
    for (let k = 0; k < 6; k++) { const yy = y0 + 1400 + k * 26; g.strokeStyle = VERD_D; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, yy); g.lineTo(1130, yy + 6); g.stroke(); }
    const well = P2(q => q.ellipse(300, y0 + 1395, 46, 16, 0, 0, TAU)); paint(g, well, AZUR, AZUR_D, 6); const wr = P2(q => { q.rect(254, y0 + 1395, 92, 36); }); paint(g, wr, '#c9b8a0', '#9a8770', 6); g.restore(); }
  for (const [x, yy, s, d] of [[130, 1335, .95, 0], [930, 1340, 1.05, .15], [810, 1370, .7, .3], [250, 1380, .62, .45]]) { const a = ss(seg(t, ev('steward') + d, ev('steward') + d + .5)); if (a > 0) palm(g, x, y0 + yy + (1 - a) * 30, s * a, t); }
  tent(g, 540, y0 + 1330, 1.0);
  // the cartouche: gold ground, his title in ink
  const cy = y0 + 640, cw = 760, ch = 300, cart = P2(q => { q.moveTo(540 - cw / 2 + 60, cy - ch / 2); q.lineTo(540 + cw / 2 - 60, cy - ch / 2); q.quadraticCurveTo(540 + cw / 2, cy - ch / 2, 540 + cw / 2, cy); q.quadraticCurveTo(540 + cw / 2, cy + ch / 2, 540 + cw / 2 - 60, cy + ch / 2); q.lineTo(540 - cw / 2 + 60, cy + ch / 2); q.quadraticCurveTo(540 - cw / 2, cy + ch / 2, 540 - cw / 2, cy); q.quadraticCurveTo(540 - cw / 2, cy - ch / 2, 540 - cw / 2 + 60, cy - ch / 2); q.closePath(); });
  const frame = P2(q => { q.rect(540 - cw / 2 - 26, cy - ch / 2 - 26, cw + 52, ch + 52); }); paint(g, frame, ULTRA, ULTRA_D, 12, 2.6); for (let k = 0; k < 14; k++) { const x = 540 - cw / 2 - 13 + k * (cw + 26) / 13; triad(g, x, cy - ch / 2 - 13, 2.4, .9, k); triad(g, x, cy + ch / 2 + 13, 2.4, .9, k); }
  leaf(g, cart, [540 - cw / 2, cy - ch / 2, cw, ch], { lw: 3, rimW: 9, dim: dimC }); for (const sd of [-1, 1]) star(g, 540 + sd * (cw / 2 - 52), cy, 26, dimC, 0, 8);
  write(g, 'خليل الله', 540, cy - 40, '150px Amiri', INK); write(g, 'ABRAHAM · FRIEND OF GOD', 540, cy + 92, '46px FellSC', INK); gpush(540, cy, 300, 1);
  write(g, '4:125', 540, cy + ch / 2 + 62, 'italic 34px FellI', 'rgba(255,248,226,.9)');
  // the question Part 2 ended on, on a speech scroll (rolls away as it is answered)
  const qa = 1 - ss(seg(t, ev('friend2') + .2, ev('friend2') + .8)); if (qa > 0) { g.save(); g.globalAlpha = qa; vellum(g, 540, y0 + 330 - (1 - qa) * 40, 860, 92); write(g, 'Why was he called God’s friend?', 540, y0 + 334 - (1 - qa) * 40, 'italic 50px FellI', '#4a2c16'); g.restore(); }
}
function station1(g, t) {   // the covenant: your part / my part, sealed; the land; the garden
  const y0 = ST(1), tc = ev('covenant'), seal = lit(t, tc + .05, .3);
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 120, y0 + 600, .6, 5, 21);
  const C = [[290, y0 + 400, 'YOUR PART', ev('your')], [790, y0 + 400, 'MY PART', ev('mine') - .2]];
  for (const [x, y, s, tw] of C) { const a = ss(seg(t, tc - .4, tc + .1)); if (a <= 0) continue; g.save(); g.globalAlpha = a; const p = P2(q => q.rect(x - 200, y - 150, 400, 300)); paint(g, p, VELL, '#c9b386', 10, 2.6); for (let k = 0; k < 4; k++) triad(g, x - 170 + k * 113, y - 128, 2.4, .9, k);
    write(g, s, x, y - 80, '50px FellSC', VERM_D, eo(seg(t, tw, tw + .5)));
    if (x < 540) { const u = eo(seg(t, ev('completely') - .4, ev('completely') + .8)); for (let k = 0; k < 4; k++) { const ww = 260 * clamp(u * 4 - k); if (ww > 0) { g.strokeStyle = 'rgba(70,40,18,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 130, y - 20 + k * 36); for (let q = 0; q < 12; q++) g.lineTo(x + 130 - q * ww / 11, y - 20 + k * 36 + Math.sin(q * 1.7 + k) * 4); g.stroke(); } } }
    else { const u1 = lit(t, ev('land') - .2, .5), u2 = lit(t, ev('righteous') - .2, .5); if (u1 > 0) { g.globalAlpha = a * u1; palm(g, x - 70, y + 110, .5, t); const fld = P2(q => q.rect(x - 20, y + 60, 130, 50)); paint(g, fld, VERD_L, VERD, 6, 2); g.globalAlpha = a; }
      if (u2 > 0) { const arch = P2(q => { q.moveTo(x + 60, y + 110); q.lineTo(x + 60, y + 10); q.quadraticCurveTo(x + 110, y - 50, x + 160, y + 10); q.lineTo(x + 160, y + 110); q.closePath(); }); g.globalAlpha = a * u2; leaf(g, arch, [x + 60, y - 50, 100, 160], { lw: 2, dim: .4 }); g.globalAlpha = a; } }
    g.restore(); }
  // the seal pressed between them
  if (t > tc - .2) { const s = lerp(1.7, 1, eo(seg(t, tc, tc + .25))), a = clamp((t - tc + .2) / .2); g.save(); g.globalAlpha = a; g.translate(540, y0 + 420); g.scale(s, s); const sp = P2(q => { for (let k = 0; k < 18; k++) { const an = k / 18 * TAU, rr = 70 + (k % 2 ? 6 : -4); k ? q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : q.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.closePath(); });
    paint(g, sp, VERM, VERM_D, 10, 2.6); const st = P2(q => star8(q, 0, 0, 40, .45)); leaf(g, st, [-40, -40, 80, 80], { lw: 2, dim: 1 - .8 * seal }); pearls(g, 0, 0, 56, 22, 2.4); g.restore(); gpush(540, y0 + 420, 120, 1); }
  // below: the land, filled when "established in the land" is said
  const land = eo(seg(t, ev('land') - .3, ev('land') + 1.4)); clump(g, 120, y0 + 1060, 220, 100, 2, ROCK, 31); clump(g, 960, y0 + 1060, 260, 110, 3, ROCK, 37);
  ground(g, y0 + 1040, '#e0b88a', '#b98a5c', 18, 7);
  if (land > 0) { g.save(); g.beginPath(); g.rect(540 - 640 * land, y0 + 900, 1280 * land, 700); g.clip(); ground(g, y0 + 1046, VERD_L, VERD, 14, 8); for (let k = 0; k < 5; k++) { const yy = y0 + 1100 + k * 30; g.strokeStyle = VERD_D; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, yy); g.lineTo(1130, yy - 4); g.stroke(); }
    for (const [x, s] of [[200, .8], [380, .62], [700, .7], [880, .9]]) palm(g, x, y0 + 1080, s, t); for (const x of [520, 600]) tree(g, x, y0 + 1100, .6, t, 1, x); g.restore(); }
  // the garden of the righteous: a gold-ground arch rising behind the land
  const ga = lit(t, ev('righteous') - .3, .6); if (ga > 0) { const ax = 540, ay = y0 + 1030; const arch = P2(q => { q.moveTo(ax - 150, ay); q.lineTo(ax - 150, ay - 160); q.bezierCurveTo(ax - 150, ay - 290, ax - 30, ay - 300, ax, ay - 360); q.bezierCurveTo(ax + 30, ay - 300, ax + 150, ay - 290, ax + 150, ay - 160); q.lineTo(ax + 150, ay); q.closePath(); });
    g.save(); g.globalAlpha = ga; const fr = P2(q => { q.moveTo(ax - 180, ay + 10); q.lineTo(ax - 180, ay - 160); q.bezierCurveTo(ax - 180, ay - 320, ax - 40, ay - 330, ax, ay - 400); q.bezierCurveTo(ax + 40, ay - 330, ax + 180, ay - 320, ax + 180, ay - 160); q.lineTo(ax + 180, ay + 10); q.closePath(); }); paint(g, fr, VERM, VERM_D, 8, 2.6);
    leaf(g, arch, [ax - 150, ay - 360, 300, 360], { lw: 2.6, rimW: 8, dim: .5 }); tree(g, ax - 70, ay - 6, .55, t, 1, 4); tree(g, ax + 70, ay - 6, .55, t, 1, 6); tree(g, ax, ay - 30, .7, t, 1, 8); g.restore(); gpush(ax, ay - 200, 220, 1);
  }
}
const KID = [[200, 940], [320, 1010], [440, 1050], [540, 1062], [640, 1050], [760, 1010], [880, 940]], BAD = [1, 3, 5];
function station2(g, t) {   // "what about my children?" · 2:124
  const y0 = ST(2), tc = ev('children'), tw = ev('wrongdoers');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 100, y0 + 1300, .7, 8, 41);
  ground(g, y0 + 1300, '#cfa77c', '#9e774e', 20, 12); clump(g, 110, y0 + 1300, 220, 90, 2, ROCK, 51); clump(g, 980, y0 + 1310, 200, 90, 2, ROCK, 53);
  const qa = eo(seg(t, segT('s4') + 1.2, segT('s4') + 2.2)); if (qa > 0) { vellum(g, 540, y0 + 330, 760, 96); write(g, 'What about my children?', 540, y0 + 334, 'italic 52px FellI', '#4a2c16', qa); }
  // the thread between them (bloodline): drawn, then it stops mattering
  const th = eo(seg(t, ev('bloodline') - .3, ev('bloodline') + .9)), fade = ss(seg(t, ev('job2') - .2, ev('job2') + .6));
  if (th > 0) { const pts = KID.map(([x, y]) => [x, y0 + y + 30]), L = arclen(pts), q = alongPath(pts, L, L[L.length - 1] * th); const part = pts.slice(0, q.i).concat([[q.x, q.y]]); g.save(); g.globalAlpha = 1 - .7 * fade; leafCord(g, polyPath(part), 6, { ink: 2 }); g.restore(); }
  KID.forEach(([x, y], k) => { const a = ss(seg(t, tc + .1 + k * .13, tc + .4 + k * .13)); if (a <= 0) return; const bad = BAD.includes(k), out = bad ? lit(t, tw + .15 + BAD.indexOf(k) * .22, .3) : 0;
    lantern(g, x, y0 + y, .9 * a, 1 - out, t, 60); smoke(g, x, y0 + y, bad ? seg(t, tw + .15 + BAD.indexOf(k) * .22, tw + 1.6 + BAD.indexOf(k) * .22) : 0); });
  // 2:124, written right to left, then gilded
  const w0 = segT('s5') + .4, wa = eo(seg(t, w0, w0 + 1.8)); if (wa > 0) { vellum(g, 540, y0 + 600, 920, 200); goldText(g, 'لَا يَنَالُ عَهْدِي ٱلظَّٰلِمِينَ', 540, y0 + 580, '82px Amiri', 1 - .8 * lit(t, tw, .6), wa, true);
    write(g, 'My covenant does not include the wrongdoers · 2:124', 540, y0 + 668, 'italic 32px FellI', '#5c3a1e', ss(seg(t, w0 + 1.4, w0 + 2))); }
}
function road(g, pts, u, w = 10) { if (u <= 0) return; const L = arclen(pts), q = alongPath(pts, L, L[L.length - 1] * u); leafCord(g, polyPath(pts.slice(0, q.i).concat([[q.x, q.y]])), w, { ink: 2.4 }); }
function station3(g, t) {   // two sons: Canaan and Bakkah
  const y0 = ST(3);
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 80, y0 + 300, .6, 4, 61);
  const top = y0 + 380; ground(g, top + 60, '#e0b88a', '#b98a5c', 14, 21);
  // Canaan: green rounded hills with olive trees (left)
  for (const [x, y, rx, ry, c] of [[200, top + 520, 300, 150, VERD], [380, top + 560, 260, 120, VERD_L], [90, top + 600, 220, 110, VERD_L]]) { const h = P2(q => { q.ellipse(x, y, rx, ry, 0, Math.PI, TAU); q.closePath(); }); paint(g, h, c, VERD_D, 12, 2.4); }
  for (const [x, y] of [[150, top + 470], [270, top + 455], [400, top + 500], [80, top + 520]]) tree(g, x, y, .55, t, 1, x);
  // Bakkah: a valley between dark stepped rock (right, lower)
  clump(g, 700, top + 1010, 420, 150, 3, ROCKD, 71); clump(g, 1010, top + 1000, 460, 160, 3, ROCKD, 73);
  const vl = P2(q => { q.moveTo(760, top + 1010); q.quadraticCurveTo(860, top + 960, 960, top + 1010); q.closePath(); }); paint(g, vl, '#d8b48a', '#a8845a', 6);
  tent(g, 540, top + 40, .55);
  const ti = ev('isaac'), tm = ev('ishmael');
  road(g, [[520, top + 50], [430, top + 140], [320, top + 230], [250, top + 330]], eo(seg(t, ti - .2, ti + 1.2)));
  road(g, [[560, top + 50], [640, top + 220], [760, top + 420], [830, top + 640], [862, top + 860]], eo(seg(t, tm - .2, tm + 2.2)));
  const ra = pop(t, ti), rb = pop(t, tm + .3); if (ra > 0) { g.save(); g.translate(250, top + 330); g.scale(ra, ra); roundel(g, 0, 0, 92, 1 - .8 * lit(t, ti, .5), 'ISAAC', 'إسحاق'); g.restore(); }
  write(g, 'CANAAN', 250, top + 690, '44px FellSC', 'rgba(255,248,226,.95)', eo(seg(t, ev('canaan'), ev('canaan') + .5)));
  if (rb > 0) { g.save(); g.translate(760, top + 300); g.scale(rb, rb); roundel(g, 0, 0, 92, 1 - .8 * lit(t, tm, .5), 'ISHMAEL', 'إسماعيل'); g.restore(); }
  const bk = lit(t, ev('bakkah') - .2, .5); if (bk > 0) { lantern(g, 862, top + 905, .9, bk, t, 0); write(g, 'BAKKAH', 862, top + 790, '44px FellSC', 'rgba(255,248,226,.95)', bk); }
}
function station4(g, t) {   // Isaac → Jacob (Israel) → twelve tribes
  const y0 = ST(4), tj = ev('jacob'), tw = ev('tw');
  sky(g, y0, y0 + 1920); ground(g, y0 + 1330, VERD, VERD_D, 14, 31);
  const grow = eo(seg(t, segT('s8') - .3, tj + .2)), trunk = [[540, y0 + 1260], [530, y0 + 1100], [550, y0 + 960], [540, y0 + 830]];
  road(g, trunk, grow, 18);
  roundel(g, 540, y0 + 1250, 82, .3, 'ISAAC', 'إسحاق');
  const ja = pop(t, tj); if (ja > 0) { g.save(); g.translate(540, y0 + 820); g.scale(ja, ja); roundel(g, 0, 0, 104, 1 - .8 * lit(t, tj, .5), 'JACOB', '', 1); write(g, 'ISRAEL', 0, 50, '30px FellSC', '#5a2a10', eo(seg(t, ev('israel'), ev('israel') + .4))); g.restore(); }
  for (let k = 0; k < 12; k++) { const a = Math.PI * (1.08 + .84 * k / 11), R = 400, ex = 540 + Math.cos(a) * R, ey = y0 + 820 + Math.sin(a) * R * .95; const u = eo(seg(t, tw - .3 + k * .1, tw + .3 + k * .1)); if (u <= 0) continue;
    road(g, [[540 + Math.cos(a) * 104, y0 + 820 + Math.sin(a) * 104], [lerp(540, ex, .6) + Math.cos(a + 1.57) * 18, lerp(y0 + 820, ey, .6)], [ex, ey]], u, 7);
    if (u >= 1) { const lf = P2(q => { q.ellipse(ex, ey, 30, 46, a + Math.PI / 2, 0, TAU); }); leaf(g, lf, [ex - 46, ey - 46, 92, 92], { lw: 2, dim: 1 - .85 * lit(t, tw + .2 + k * .1, .3) }); gpush(ex, ey, 60, .9); } }
  const pa = eo(seg(t, ev('coi') - .2, ev('coi') + .7)); if (pa > 0) { vellum(g, 540, y0 + 300, 720, 92); write(g, 'THE CHILDREN OF ISRAEL', 540, y0 + 304, '44px FellSC', '#4a2c16', pa); }
}
const CHAIN = [['JACOB', 'يعقوب', 1290], ['ISAAC', 'إسحاق', 1060], ['ABRAHAM', 'إبراهيم', 830], ['NOAH', 'نوح', 600], ['ADAM', 'آدم', 370]];
function station5(g, t) {   // the chain back to Adam
  const y0 = ST(5), TC = ev('chain'), tp = ev('passed');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 60, y0 + 1500, .6, 10, 81);
  for (let k = 0; k < 4; k++) { const ya = y0 + CHAIN[k][2] - 70, yb = y0 + CHAIN[k + 1][2] + 70; leafCord(g, polyPath([[540, ya], [540, yb]]), 9, { ink: 2.4 }); for (let q = ya - 20; q > yb + 10; q -= 34) { const ln = P2(p => p.ellipse(540, q, 11, 16, 0, 0, TAU)); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(ln); } }
  CHAIN.forEach(([n, a, y], k) => { const on = lit(t, TC[k] - .1, .35); roundel(g, 540, y0 + y, 72, 1 - .8 * on, n, a); });
  write(g, 'ONE JOB, PASSED DOWN', 540, y0 + 210, '44px FellSC', 'rgba(255,248,226,.95)', eo(seg(t, tp - .3, tp + .5)));
}
function station6(g, t) {   // 2:130: this world and the hereafter, both lit
  const y0 = ST(6), tch = ev('chose'), trg = ev('righteous2');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 520, y0 + 700, .6, 4, 91);
  const qa = eo(seg(t, segT('s10') + .5, segT('s10') + 1.7)); if (qa > 0) { vellum(g, 540, y0 + 300, 940, 150); write(g, 'Who would turn away from', 540, y0 + 272, 'italic 46px FellI', '#4a2c16', qa); write(g, 'the way of Abraham?', 540, y0 + 326, 'italic 46px FellI', '#4a2c16', ss(seg(t, segT('s10') + 1.2, segT('s10') + 2))); }
  // the hereafter (upper): a gold-ground garden arch
  const ax = 540, ay = y0 + 930, hl = lit(t, ev('hereafter') - .2, .5); const arch = P2(q => { q.moveTo(ax - 230, ay); q.lineTo(ax - 230, ay - 120); q.bezierCurveTo(ax - 230, ay - 250, ax - 50, ay - 270, ax, ay - 330); q.bezierCurveTo(ax + 50, ay - 270, ax + 230, ay - 250, ax + 230, ay - 120); q.lineTo(ax + 230, ay); q.closePath(); });
  const fr = P2(q => { q.moveTo(ax - 262, ay + 12); q.lineTo(ax - 262, ay - 120); q.bezierCurveTo(ax - 262, ay - 284, ax - 64, ay - 300, ax, ay - 372); q.bezierCurveTo(ax + 64, ay - 300, ax + 262, ay - 284, ax + 262, ay - 120); q.lineTo(ax + 262, ay + 12); q.closePath(); }); paint(g, fr, VERM, VERM_D, 8, 2.6); pearlLine(g, [[ax - 246, ay], [ax - 246, ay - 120], [ax, ay - 350], [ax + 246, ay - 120], [ax + 246, ay]], 20, 2.4, .85);
  leaf(g, arch, [ax - 230, ay - 330, 460, 330], { lw: 2.6, rimW: 9, dim: 1 - .8 * hl }); for (const [x, s] of [[-120, .6], [0, .85], [120, .6]]) tree(g, ax + x, ay - 4, s, t, 1, x + 9); gpush(ax, ay - 160, 260, 1);
  write(g, 'THE HEREAFTER', ax, ay - 420, '40px FellSC', 'rgba(255,248,226,.95)', hl);
  // this world (lower): his land, palms and fields
  const wl = lit(t, tch - .2, .6); ground(g, y0 + 1080, '#e0b88a', '#b98a5c', 14, 44); if (wl > 0) { g.save(); g.beginPath(); g.rect(540 - 640 * wl, y0 + 900, 1280 * wl, 800); g.clip(); ground(g, y0 + 1086, VERD_L, VERD, 12, 45); for (const [x, s] of [[150, .8], [330, .6], [750, .65], [930, .85]]) palm(g, x, y0 + 1120, s, t); tent(g, 540, y0 + 1150, .42); g.restore(); }
  write(g, 'THIS WORLD', 540, y0 + 1300, '40px FellSC', 'rgba(255,248,226,.95)', wl);
  const rd = pop(t, segT('s10') + .2); if (rd > 0) { g.save(); g.translate(920, y0 + 560); g.scale(rd, rd); roundel(g, 0, 0, 62, 1 - .8 * lit(t, trg, .5), '2:130', ''); g.restore(); }
}
function station7(g, t) {   // three communities, one father
  const y0 = ST(7), t3 = ev('three'), cx = 540, cy = y0 + 720;
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 100, y0 + 1300, .6, 9, 101);
  const P = [[200, y0 + 1180], [880, y0 + 1180], [540, y0 + 330]];
  P.forEach(([x, y], k) => { const u = eo(seg(t, t3 + k * .3 - .1, t3 + k * .3 + .8)); road(g, [[x, y], [lerp(x, cx, .5) + (k - 1) * 30, lerp(y, cy, .5)], [cx, cy]], u, 7); });
  P.forEach(([x, y], k) => { const a = pop(t, t3 + k * .3 - .3); if (a > 0) lantern(g, x, y, 1.1 * a, 1, t, 0); });
  roundel(g, cx, cy, 120, 1 - .8 * lit(t, ev('worked') - .1, .6), 'ABRAHAM', 'إبراهيم');
  write(g, 'ONE FATHER', cx, cy + 330, '44px FellSC', 'rgba(255,248,226,.95)', eo(seg(t, t3 + 1.2, t3 + 1.8)));
}
function station8(g, t) {   // generations later: Egypt
  const y0 = ST(8), te = ev('egypt'), tend = ev('end');
  sky(g, y0, y0 + 1920); sparseStars(g, y0 + 60, y0 + 500, .9, 7, 111);
  for (const [x, b, w, h] of [[300, 1000, 420, 330], [690, 1010, 520, 420], [960, 1000, 300, 230]]) { const p = P2(q => { q.moveTo(x - w / 2, y0 + b); q.lineTo(x, y0 + b - h); q.lineTo(x + w / 2, y0 + b); q.closePath(); }); paint(g, p, '#b9aec8', '#857a98', 14, 2.6);
    g.save(); g.clip(p); g.strokeStyle = 'rgba(80,70,100,.45)'; g.lineWidth = 2.4; for (let yy = y0 + b - 20; yy > y0 + b - h; yy -= 26) { g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.stroke(); } g.restore();
    const cap = P2(q => { q.moveTo(x - w * .09, y0 + b - h * .82); q.lineTo(x, y0 + b - h); q.lineTo(x + w * .09, y0 + b - h * .82); q.closePath(); }); leaf(g, cap, [x - w * .09, y0 + b - h, w * .18, h * .18], { lw: 2, dim: .9 }); }
  ground(g, y0 + 1000, '#cfa77c', '#9e774e', 10, 61); const nile = P2(q => { q.moveTo(-100, y0 + 1060); q.quadraticCurveTo(540, y0 + 1020, 1180, y0 + 1070); q.lineTo(1180, y0 + 1110); q.quadraticCurveTo(540, y0 + 1070, -100, y0 + 1100); q.closePath(); }); paint(g, nile, AZUR, AZUR_D, 8, 2.4);
  for (const [x, s] of [[90, .8], [990, .9]]) palm(g, x, y0 + 1150, s, t);
  // the brick wall, twelve lamps behind it, dimming
  const wall = P2(q => q.rect(-40, y0 + 1150, 1160, 270)); paint(g, wall, '#a8584a', '#7a3a30', 14, 2.6); g.save(); g.clip(wall); g.strokeStyle = 'rgba(60,24,18,.6)'; g.lineWidth = 3; for (let r = 0; r < 7; r++) { const yy = y0 + 1150 + r * 40; g.beginPath(); g.moveTo(-40, yy); g.lineTo(1120, yy); g.stroke(); for (let c = 0; c < 14; c++) { const x = c * 90 + (r % 2 ? 45 : 0); g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + 40); g.stroke(); } } g.restore();
  const dimL = .35 + .65 * (1 - ss(seg(t, te - .2, te + 1.2)));
  for (let k = 0; k < 12; k++) { const x = 90 + k * 82, y = y0 + 1120; lantern(g, x, y, .6, dimL, t, 30); }
  for (let k = 0; k < 13; k++) { const x = 49 + k * 82; g.strokeStyle = '#3a3240'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y0 + 1046); g.lineTo(x, y0 + 1150); g.stroke(); }
  write(g, 'EGYPT', 540, y0 + 1480, '44px FellSC', 'rgba(255,248,226,.9)', eo(seg(t, te - .2, te + .5)));
  // the end plaque: lettered in bole, then gilded
  if (t > tend - .2) { const a = eo(seg(t, tend - .2, tend + .5)); g.save(); g.globalAlpha = a; vellum(g, 540, y0 + 330, 900, 190); write(g, 'Did they keep', 540, y0 + 300, 'italic 58px FellI', '#4a2c16', eo(seg(t, tend, tend + .7))); write(g, 'the condition?', 540, y0 + 368, 'italic 58px FellI', '#4a2c16', eo(seg(t, tend + .5, tend + 1.2)));
    write(g, 'PART 4 NEXT', 540, y0 + 500, '36px FellSC', 'rgba(255,248,226,.9)', eo(seg(t, tend + 1.2, tend + 1.8))); g.restore(); }
}
function divider(g, y) {   // the band between two registers of the panel: ultramarine/vermilion blocks, white-lead wave, gold stars, gold fillets
  const h = 64; for (let x = -120, i = 0; x < 1200; x += 180, i++) { const p = P2(q => q.rect(x, y - h / 2, 180, h)), c = i % 2 ? [VERM, VERM_D] : [ULTRA, ULTRA_D]; g.fillStyle = c[0]; g.fill(p); rimShade(g, p, c[1], 8); maskErase(g, p);
    g.strokeStyle = 'rgba(255,252,238,.88)'; g.lineWidth = 3; g.beginPath(); for (let xx = x + 12; xx <= x + 168; xx += 4) { const yy = y + Math.sin((xx - x) / 52 * TAU) * 12; xx === x + 12 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke(); ink(g, p, 2.2); }
  for (let x = -120; x <= 1200; x += 180) star(g, x, y, 26, .5, 0, 8);
  for (const yy of [y - h / 2 - 7, y + h / 2 + 7]) leafCord(g, polyPath([[-200, yy], [1280, yy]]), 10, { ink: 2.4 }); }
const STATIONS = [station0, station1, station2, station3, station4, station5, station6, station7, station8];

// ---------------------------------------------------------------- camera and the lamp
let CAMK = null, LAMPK = null;
function mono(K) { K.sort((a, b) => a[0] - b[0]); for (let i = 1; i < K.length; i++) if (K[i][0] <= K[i - 1][0] + .05) K[i][0] = K[i - 1][0] + .05; return K; }
function buildTracks() {
  const s = segT, mv = (t0, d = 1.0) => [t0, t0 + d];
  const K = [[0, [540, 760, 1.2]], [ev('friend'), [540, 800, 1.16]], [s('s1') - .2, [540, 940, 1.02]], [ev('steward') + 1.2, [540, 1020, 1.08]], [ev('promise') + .1, [540, 1020, 1.08]],
    [s('s2') + .3, [540, 1920 + 560, 1.18]], [ev('mine') + .2, [540, 1920 + 600, 1.1]], [ev('land') - .4, [540, 1920 + 760, 1.0]], [ev('righteous') + 1.5, [540, 1920 + 700, 1.02]],
    [s('s4') - .4, [540, 1920 + 700, 1.02]], [s('s4') + .7, [540, 3840 + 760, 1.0]], [s('s6') + 2.8, [540, 3840 + 820, 1.04]],
    [s('s7') - .3, [540, 3840 + 820, 1.04]], [s('s7') + .8, [540, 5760 + 880, 1.0]], [ev('bakkah') + .6, [600, 5760 + 1000, 1.06]],
    [s('s8') - .3, [600, 5760 + 1000, 1.06]], [s('s8') + .8, [540, 7680 + 860, 1.0]], [ev('coi') + 1.2, [540, 7680 + 800, 1.02]],
    [s('s9') - .3, [540, 7680 + 800, 1.02]], [s('s9') + .6, [540, 9600 + 1180, 1.22]], [ev('chain')[2], [540, 9600 + 860, 1.22]], [ev('chain')[4], [540, 9600 + 520, 1.22]], [ev('passed') + .6, [540, 9600 + 860, .98]],
    [s('s10') - .3, [540, 9600 + 860, .98]], [s('s10') + .7, [540, 11520 + 800, 1.0]], [ev('righteous2') + .8, [540, 11520 + 820, 1.02]],
    [s('s11') - .3, [540, 11520 + 820, 1.02]], [s('s11') + .7, [540, 13440 + 780, 1.0]], [ev('three') + 2.4, [540, 13440 + 760, 1.05]],
    [s('s12') - .3, [540, 13440 + 760, 1.05]], [s('s12') + 1.2, [540, 15360 + 860, 1.0]], [ev('egypt') + .5, [540, 15360 + 880, 1.04]], [T.total, [540, 15360 + 820, 1.0]]];
  CAMK = track(mono(K));
  const L = [[0, LAMP0], [s('s1') + .8, LAMP0], [s('s2') + .3, [540, 1920 + 230]], [s('s4') - .4, [540, 1920 + 230]], [s('s4') + .9, [540, 3840 + 200]], [s('s7') - .3, [540, 3840 + 200]], [s('s7') + .8, [540, 5760 + 300]],
    [s('s8') - .3, [540, 5760 + 300]], [s('s8') + .8, [880, 7680 + 560]], [s('s9') - .3, [880, 7680 + 560]], [s('s9') + .6, [680, 9600 + 1290]], ...ev('chain').map((c, k) => [c, [680, 9600 + CHAIN[k][2]]]), [ev('passed') + .2, [680, 9600 + 370]], [ev('passed') + 1.2, [680, 9600 + 1290]],
    [s('s10') - .3, [680, 9600 + 1290]], [s('s10') + .7, [170, 11520 + 600]], [s('s11') - .3, [170, 11520 + 600]], [s('s11') + .7, [870, 13440 + 430]], [s('s12') - .3, [870, 13440 + 430]], [s('s12') + 1.2, [170, 15360 + 720]], [T.total, [170, 15360 + 720]]];
  LAMPK = track(mono(L));
}
function lightsAt(t, lamp) {
  const Ls = [{ type: 'r', x: lamp[0], y: lamp[1], r: 520, a: 1.05 }], ring = (t0, x, y, sp = 900, a = 1.3) => { const e = t - t0; if (e > 0 && e < 1.6) Ls.push({ type: 'o', x, y, rad: e * sp, w: 70, a: a * (1 - e / 1.6) }); };
  const band = (t0, y, d = 1.4, a = 1.1) => { const e = (t - t0) / d; if (e > 0 && e < 1) Ls.push({ type: 'b', x: 0, y: y - 700 + e * 1400, nx: 0, ny: 1, w: 120, a: a * Math.sin(e * Math.PI) }); };
  ring(ev('friend'), LAMP0[0], LAMP0[1], 700, 1.4); ring(ev('friend2') - .1, 540, 640, 500, .9); ring(ev('covenant') + .05, 540, 1920 + 420, 800, 1.3); band(ev('righteous') - .2, 1920 + 700);
  band(ev('job2') - .2, 3840 + 1000, 1.2, 1); ring(ev('bakkah'), 862, 5760 + 1285, 500, 1); band(ev('tw') + .1, 7680 + 600, 1.6, 1); ring(ev('jacob'), 540, 7680 + 820, 600, 1);
  band(ev('passed') - .2, 9600 + 800, 1.4, 1.2); band(ev('chose') - .2, 11520 + 1100, 1.3, 1); band(ev('righteous2') - .3, 11520 + 600, 1.4, 1.2); ring(ev('worked') - .1, 540, 13440 + 720, 700, 1.2); ring(ev('end') + .5, 540, 15360 + 330, 700, .9);
  return Ls;
}

// ---------------------------------------------------------------- captions on a fixed vellum scroll
let CHUNKS = null, BANDW = 0;
function buildChunks() { CHUNKS = []; T.segs.forEach(s => { let cur = []; s.words.forEach((w, i) => { cur.push(w); const last = i === s.words.length - 1; if (cur.length >= 5 || /[.,?:;!]$/.test(w[0]) && cur.length >= 2 || last) { CHUNKS.push({ words: cur, t0: cur[0][1], seg: s }); cur = []; } }); });
  CHUNKS.forEach((c, i) => { const nx = CHUNKS[i + 1]; c.t1 = nx && nx.seg === c.seg ? nx.t0 : c.seg.start + c.seg.dur; });
  ctx.font = 'italic 52px FellI'; CHUNKS.forEach(c => { BANDW = Math.max(BANDW, ctx.measureText(c.words.map(w => w[0]).join(' ')).width); }); BANDW = Math.min(BANDW, 900); }
function captions(t) { if (t >= ev('end')) return; const c = CHUNKS.find(c => t >= c.t0 - .05 && t < c.t1); if (!c) return;
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); setZoom(1); const MKs = MK; MK = null; const cx = 540, cy = 1545, hw = BANDW / 2 + 50, h = 100;
  const band = vellum(g, cx, cy, hw * 2, h); const s = c.words.map(w => w[0]).join(' '); g.font = 'italic 52px FellI'; let fs = 52; while (g.measureText(s).width > hw * 2 - 50 && fs > 36) { fs -= 2; g.font = `italic ${fs}px FellI`; }
  const full = g.measureText(s).width; let x = cx - full / 2; g.textBaseline = 'middle'; g.textAlign = 'left';
  c.words.forEach((w, i) => { const ww = g.measureText(w[0] + ' ').width, on = t >= w[1], curr = on && (i === c.words.length - 1 || t < c.words[i + 1][1]); g.fillStyle = curr ? VERM_D : on ? '#4a2c16' : 'rgba(74,44,22,.28)'; g.fillText(w[0], x, cy + 3); x += ww; });
  MK = MKs; }

// ---------------------------------------------------------------- frame
function render(t) {
  if (!CAMK) { buildTracks(); buildChunks(); }
  TX = []; GP = []; DIM = .55;
  const [cx, cy, z] = CAMK(t), lamp = LAMPK(t), c = { x: cx, y: cy, z, r: 0 };
  resetCtx(FRg); MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' };
  const M = camMatrix(c); setZoom(z); FRg.setTransform(M); FRg.fillStyle = ULTRA_D; FRg.fillRect(-500, cy - 2000, 2100, 4000);
  const vr = viewRect(c); for (let k = 0; k < STATIONS.length; k++) { const y0 = ST(k); if (y0 + 1920 + 200 < vr[1] || y0 - 400 > vr[3]) continue; FRg.save(); FRg.beginPath(); FRg.rect(-600, k ? y0 : y0 - 600, 2280, k ? 1920 : 2520); FRg.clip(); STATIONS[k](FRg, t); FRg.restore(); }
  for (let k = 1; k < 9; k++) { const y = ST(k); if (y + 80 > vr[1] && y - 80 < vr[3]) divider(FRg, y); }
  lantern(FRg, lamp[0], lamp[1], 1.25, 1, t, 160);
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .13; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore();
  MK = null; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(FR, 0, 0);
  ctx.setTransform(M); ctx.globalCompositeOperation = 'screen'; { const rr = 460, rg = ctx.createRadialGradient(lamp[0], lamp[1], 0, lamp[0], lamp[1], rr); rg.addColorStop(0, 'rgba(255,190,110,.3)'); rg.addColorStop(.4, 'rgba(220,150,80,.1)'); rg.addColorStop(1, 'rgba(200,140,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(lamp[0], lamp[1], rr, 0, TAU); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lights = lightsAt(t, lamp); glintPass(M, lights, .05); glowPass(.55); flashes(M, lights);
  ctx.setTransform(1, 0, 0, 1, 0, 0); const v = ctx.createRadialGradient(W * .5, H * .45, H * .36, W / 2, H / 2, H * .9); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,12,40,.38)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  captions(t);
}
window.frame = t => render(t);
(async () => {
  await Promise.all(['40px FellSC', '40px Fell', 'italic 40px FellI', '80px Amiri'].map(f => document.fonts.load(f, f.includes('Amiri') ? 'خليل الله' : 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true }); window.READY = true;
})();
