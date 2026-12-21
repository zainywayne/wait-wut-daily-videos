// ---------------- part 3 pieces ----------------
const KBOATS = [[2700, 1960, 0.0], [2900, 2080, 0.25], [2500, 1880, 0.5], [3100, 2200, 0.15]]; // start x, end x, delay
const SWIM = [[-150, 0.0], [-70, 0.7], [20, 1.4], [110, 2.1], [190, 2.8]];
function margaretState(t) { const lift = t < E('lifting') - 0.2 ? 0 : eo((t - E('lifting') + 0.2) / 1.6), roll = t < E('rolls') - 0.15 ? 0 : eio((t - E('rolls') + 0.15) / 1.1); return { lift: lift * (1 - roll * 0.9), roll }; }
function margaret3(t, ms) { const [x, y] = MARG, b = Math.sin(t * 1.1) * 8 * (1 - ms.roll), r = Math.sin(t * 0.9) * 0.06 * (1 - ms.lift) + ms.lift * -0.12 + ms.roll * 2.75;
  X.save(); X.translate(x, y + b - ms.lift * 150 + ms.roll * 26); X.rotate(r);
  X.fillStyle = '#2f5a3a'; X.beginPath(); X.moveTo(-120, -10); X.lineTo(130, -10); X.lineTo(100, 34); X.lineTo(-100, 34); X.fill(); X.fillStyle = '#e8e2d4'; X.fillRect(-120, -18, 250, 10); X.fillRect(-60, -70, 70, 52); X.fillStyle = '#8a2a2a'; X.fillRect(-66, -78, 82, 10);
  const lit = ms.roll < 0.4 ? 1 : 0; X.fillStyle = lit ? '#ffd27a' : '#3a3a3a'; X.fillRect(-48, -58, 18, 14); X.fillRect(-20, -58, 18, 14); X.strokeStyle = '#2a2a2a'; X.lineWidth = 6; X.beginPath(); X.moveTo(60, -18); X.lineTo(60, -140); X.stroke();
  X.font = '20px P'; X.fillStyle = '#e8e2d4'; X.textAlign = 'center'; X.fillText('MARGARET', 0, 22);
  if (lit) { glow(52, -140, 40, 'rgba(255,70,70,A)', 0.9); glow(68, -140, 40, 'rgba(80,255,120,A)', 0.9); glow(-30, -52, 80, 'rgba(255,200,110,A)', 0.4); }
  if (ms.lift > 0.02 && ms.roll < 1) { // the crew, tiny, clinging on
    for (let q = 0; q < 3; q++) { X.fillStyle = '#e07a2a'; X.fillRect(-90 + q * 70, -36, 12, 18); X.fillStyle = '#f1c7a4'; X.beginPath(); X.arc(-84 + q * 70, -42, 7, 0, 7); X.fill(); } }
  X.restore(); }
function hump(t, ms) { if (ms.lift <= 0.01) return; const [x, y] = MARG; X.fillStyle = '#16244a'; X.beginPath(); X.moveTo(x - 360, y + 40); X.quadraticCurveTo(x, y - 220 * ms.lift, x + 360, y + 40); X.fill(); X.strokeStyle = 'rgba(200,220,255,.45)'; X.lineWidth = 4; X.beginPath(); X.moveTo(x - 300, y + 20); X.quadraticCurveTo(x, y - 200 * ms.lift, x + 300, y + 20); X.stroke(); }
function underShape(t, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(205,225,230,.26)'; X.beginPath(); X.ellipse(1500, SEA + 760, 1500, 560, -0.05, 0, 7); X.fill(); X.fillStyle = 'rgba(205,225,230,.2)'; X.beginPath(); X.ellipse(2500, SEA + 980, 900, 300, 0.2, 0, 7); X.fill(); X.beginPath(); X.ellipse(780, SEA + 1000, 700, 240, -0.3, 0, 7); X.fill();
  X.strokeStyle = 'rgba(220,235,240,.24)'; X.lineWidth = 70; X.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[600, SEA + 820, -300, SEA + 1300], [2700, SEA + 900, 3500, SEA + 1500]]) { X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo((x0 + x1) / 2, y0 + 400, x1, y1); X.stroke(); } X.restore(); }
function bigEye(t, open) { if (open <= 0) return; const x = 1430, y = SEA + 46, w = 300, h = 120 * open; X.save(); glow(x, y, 520, 'rgba(255,170,60,A)', 0.35 * open);
  X.fillStyle = '#0e1220'; X.beginPath(); X.ellipse(x, y, w + 40, 150 * open + 20, 0, 0, 7); X.fill();
  X.save(); X.beginPath(); X.ellipse(x, y, w, h, 0, 0, 7); X.clip(); const g = X.createRadialGradient(x - 40, y - 20, 10, x, y, w); g.addColorStop(0, '#ffd27a'); g.addColorStop(0.5, '#f09a2a'); g.addColorStop(1, '#8a3a10'); X.fillStyle = g; X.fillRect(x - w, y - 160, 2 * w, 320);
  X.strokeStyle = 'rgba(120,50,10,.5)'; X.lineWidth = 4; for (let q = 0; q < 18; q++) { const a = q / 18 * 6.283; X.beginPath(); X.moveTo(x + Math.cos(a) * 40, y + Math.sin(a) * 30); X.lineTo(x + Math.cos(a) * 200, y + Math.sin(a) * 110); X.stroke(); }
  const px = x - 30 + Math.sin(t * 0.7) * 10; X.fillStyle = '#05060a'; X.beginPath(); X.ellipse(px, y, 26, 110, 0, 0, 7); X.fill(); X.fillStyle = 'rgba(255,255,255,.75)'; X.beginPath(); X.ellipse(x - 90, y - 40, 22, 12, -0.4, 0, 7); X.fill(); X.restore();
  // water washing over the lower lid
  X.fillStyle = 'rgba(22,38,80,.9)'; X.beginPath(); X.moveTo(x - 420, y + 60); for (let q = -420; q <= 420; q += 20) X.lineTo(x + q, y + 52 + Math.sin(q * 0.03 + t * 2) * 10); X.lineTo(x + 420, y + 200); X.lineTo(x - 420, y + 200); X.fill(); X.restore(); }
function keeperBoat(x, y, t, hookUp, ph) { const b = Math.sin(t * 1.3 + ph * 9) * 6; X.save(); X.translate(x, y + b);
  X.fillStyle = '#241f2a'; X.beginPath(); X.moveTo(-90, -6); X.lineTo(90, -6); X.lineTo(66, 26); X.lineTo(-66, 26); X.fill(); X.fillStyle = '#3a3240'; X.fillRect(-92, -10, 184, 8);
  // a hooded Keeper, lantern + hook pole
  X.fillStyle = '#1a1a22'; X.beginPath(); X.moveTo(-20, -10); X.lineTo(20, -10); X.lineTo(12, -80); X.lineTo(-12, -80); X.fill(); X.beginPath(); X.arc(0, -92, 16, 0, 7); X.fill();
  glow(-34, -70, 90, 'rgba(255,190,90,A)', 0.9); X.fillStyle = '#ffd27a'; X.beginPath(); X.arc(-34, -70, 7, 0, 7); X.fill(); X.strokeStyle = '#2a2a2a'; X.lineWidth = 3; X.beginPath(); X.moveTo(-34, -78); X.lineTo(-16, -60); X.stroke();
  const ang = lerp(-1.25, -0.55, hookUp); X.save(); X.translate(10, -60); X.rotate(ang); X.strokeStyle = '#6a5038'; X.lineWidth = 7; X.beginPath(); X.moveTo(0, 0); X.lineTo(190, 0); X.stroke(); X.strokeStyle = '#a8b0bc'; X.lineWidth = 7; X.beginPath(); X.moveTo(190, 0); X.lineTo(214, 0); X.arc(214, 22, 22, -Math.PI / 2, Math.PI * 0.6); X.stroke(); X.restore();
  X.restore(); }
function swimmers(t, a) { if (a <= 0) return; const [x0] = MARG; SWIM.forEach(([dx, p], q) => { const x = x0 + dx + Math.sin(t * 0.8 + p) * 14, y = SEA + 14 + Math.sin(t * 2.2 + p) * 6, k = cl((a - q * 0.08) * 2); if (k <= 0) return; X.save(); X.globalAlpha = k;
  X.fillStyle = '#e07a2a'; X.beginPath(); X.ellipse(x, y + 8, 16, 9, 0, 0, 7); X.fill(); X.fillStyle = '#f1c7a4'; X.beginPath(); X.arc(x, y - 6, 11, 0, 7); X.fill(); X.fillStyle = '#3a2a20'; X.beginPath(); X.arc(x, y - 9, 11.5, Math.PI, 0); X.fill();
  const wv = Math.sin(t * 5 + p * 3); if (wv > 0.2) { X.strokeStyle = '#f1c7a4'; X.lineWidth = 6; X.beginPath(); X.moveTo(x + 10, y); X.lineTo(x + 22, y - 26 - wv * 8); X.stroke(); }
  X.fillStyle = 'rgba(220,235,255,.5)'; X.beginPath(); X.ellipse(x, y + 12, 24, 4, 0, 0, 7); X.fill(); X.restore(); }); }
function sea3(t, fl, ms) {
  for (const [ph, sz] of BOATS) { const a = ph * 6.283 + t * 0.08; const x = CX + Math.sin(a) * 900, dpt = Math.cos(a), y = SEA + 30 + dpt * 40; if (dpt < -0.2) continue;
    X.fillStyle = '#1a1c2c'; X.beginPath(); X.moveTo(x - 30 * sz, y); X.lineTo(x + 30 * sz, y); X.lineTo(x + 20 * sz, y + 14 * sz); X.lineTo(x - 20 * sz, y + 14 * sz); X.fill(); glow(x, y - 16 * sz, 50 * sz, 'rgba(255,190,90,A)', 0.8); X.fillStyle = '#ffd27a'; X.beginPath(); X.arc(x, y - 16 * sz, 5 * sz, 0, 7); X.fill(); }
  hump(t, ms); margaret3(t, ms);
  const kb = t < E('rolls') ? 0 : eio((t - E('rolls')) / (E('hooks') - E('rolls') + 0.4)); if (kb > 0) KBOATS.forEach(([x0, x1, d], q) => keeperBoat(lerp(x0, x1, cl(kb * 1.2 - d * 0.3)), SEA + 4, t, t > E('hooks') - 0.2 ? eo((t - E('hooks') + 0.2 - q * 0.1) / 0.5) : 0, q));
  for (let L = 0; L < 4; L++) { const y0 = SEA + L * 60, col = ['#1c2c5c', '#182650', '#132044', '#0f1a38'][L];
    X.fillStyle = col; X.beginPath(); X.moveTo(-1600, 4600); for (let x = -1600; x <= 3600; x += 40) X.lineTo(x, y0 + Math.sin(x * 0.012 + t * (1.4 - L * 0.2) + L) * (14 - L * 2) + Math.sin(x * 0.031 - t * 1.1) * 5); X.lineTo(3600, 4600); X.fill();
    X.strokeStyle = `rgba(160,190,255,${0.18 - L * 0.03})`; X.lineWidth = 3; X.beginPath(); for (let x = -1600; x <= 3600; x += 40) { const yy = y0 + Math.sin(x * 0.012 + t * (1.4 - L * 0.2) + L) * (14 - L * 2) + Math.sin(x * 0.031 - t * 1.1) * 5; x === -1600 ? X.moveTo(x, yy) : X.lineTo(x, yy); } X.stroke();
  }
  if (fl > 0) { X.fillStyle = `rgba(200,210,255,${0.25 * fl})`; X.fillRect(-1600, SEA - 20, 5200, 2000); }
}
function beamAim(t, k, tx, ty) { // the light swung off its rotation and held on the sea
  const y = TOPY - 125, a = t * 0.85, side = Math.cos(a); X.save(); X.globalCompositeOperation = 'lighter';
  if (k < 1) for (const sd of [1, -1]) { const kk = Math.max(0, side * sd) * (1 - k); if (kk <= 0.02) continue; const w = 0.5 + 0.5 * Math.abs(Math.sin(a)); const g = X.createLinearGradient(CX, y, CX + sd * 1400, y); g.addColorStop(0, `rgba(255,240,190,${0.38 * kk})`); g.addColorStop(1, 'rgba(255,240,190,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(CX + sd * 60, y - 30); X.lineTo(CX + sd * 1400, y - 260 * w); X.lineTo(CX + sd * 1400, y + 260 * w); X.lineTo(CX + sd * 60, y + 30); X.fill(); }
  if (k > 0) { const dx = tx - CX, dy = ty - y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, wd = 300 * k; const g = X.createLinearGradient(CX, y, tx, ty); g.addColorStop(0, `rgba(255,240,190,${0.3 * k})`); g.addColorStop(1, `rgba(255,240,190,${0.08 * k})`); X.fillStyle = g; X.beginPath(); X.moveTo(CX + nx * 30, y + ny * 30); X.lineTo(tx + nx * wd, ty + ny * wd); X.lineTo(tx - nx * wd, ty - ny * wd); X.lineTo(CX - nx * 30, y - ny * 30); X.fill(); glow(tx, ty, 520, 'rgba(255,240,190,A)', 0.35 * k); }
  X.restore(); }
function armToGlass(t, ext, cx, cy) { if (ext <= 0) return; const sx = cx + 20, sy = cy - 120, gx = CX + 132, gy = TOPY - 150, ex = lerp(sx, gx, ext), ey = lerp(sy, gy, ext);
  X.save(); X.strokeStyle = '#07080c'; X.lineCap = 'round'; X.lineWidth = 30; X.beginPath(); X.moveTo(sx, sy); X.quadraticCurveTo(lerp(sx, ex, 0.5) + 70, lerp(sy, ey, 0.5) + 30, ex, ey); X.stroke();
  X.fillStyle = '#07080c'; X.beginPath(); X.ellipse(ex + 8, ey, 20, 30, 0, 0, 7); X.fill(); X.lineWidth = 9; for (let f = 0; f < 4; f++) { const a = -2.2 + f * 0.45; X.beginPath(); X.moveTo(ex, ey); X.lineTo(ex + Math.cos(a) * 56, ey + Math.sin(a) * 56); X.stroke(); } X.restore(); }
function under(cx, cy, R, t, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = '#000'; X.globalAlpha = a * 0.7; X.fillRect(0, 0, W, H); X.globalAlpha = a; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.clip();
  const g = X.createLinearGradient(0, cy - R, 0, cy + R); g.addColorStop(0, '#1a2c5a'); g.addColorStop(0.25, '#0a0f24'); g.addColorStop(1, '#03040a'); X.fillStyle = g; X.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  // the sea's surface seen from underneath
  X.fillStyle = 'rgba(120,160,230,.35)'; X.beginPath(); X.moveTo(cx - R, cy - R); X.lineTo(cx + R, cy - R); for (let x = R; x >= -R; x -= 20) X.lineTo(cx + x, cy - R + 120 + Math.sin(x * 0.03 + t * 1.6) * 12); X.fill();
  // a sky full of lights below it
  for (let q = 0; q < 70; q++) { const x = cx - R + hash(q + 3) * 2 * R, y = cy - R + 170 + hash(q + 9) * (R * 1.25), r = 2 + hash(q + 5) * 4, c = q % 9 === 0 ? 'rgba(255,190,110,A)' : q % 13 === 0 ? 'rgba(255,90,70,A)' : 'rgba(220,230,255,A)'; glow(x, y, r * 5, c, 0.5 + 0.3 * Math.sin(t * 2 + q)); X.fillStyle = c.replace('A', 1); X.beginPath(); X.arc(x, y, r * 0.6, 0, 7); X.fill(); }
  for (const [x, y] of [[cx - 170, cy + 40], [cx + 120, cy - 40], [cx + 230, cy + 110]]) { X.fillStyle = 'rgba(255,214,120,.9)'; X.fillRect(x, y, 22, 16); glow(x + 11, y + 8, 50, 'rgba(255,214,120,A)', 0.5); } // kitchen windows
  { const a = t * 1.2, x = cx - 60, y = cy - 120; X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(255,240,190,.35)'; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a) * 160 - Math.sin(a) * 40, y + Math.sin(a) * 50 + Math.cos(a) * 10); X.lineTo(x + Math.cos(a) * 160 + Math.sin(a) * 40, y + Math.sin(a) * 50 - Math.cos(a) * 10); X.fill(); X.restore(); glow(x, y, 30, 'rgba(255,250,220,A)', 0.9); } // a lighthouse beam
  X.fillStyle = '#05060c'; X.beginPath(); X.moveTo(cx - R, cy + R * 0.62); for (let x = -R; x <= R; x += 40) X.lineTo(cx + x, cy + R * 0.62 + Math.sin(x * 0.01) * 10); X.lineTo(cx + R, cy + R); X.lineTo(cx - R, cy + R); X.fill(); // the endless plain
  X.restore(); X.save(); X.globalAlpha = a; X.strokeStyle = '#c8ced4'; X.lineWidth = 14; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.stroke(); X.restore(); }
function watchFace(x, y, r, hh, mm, ss, dive, red) { X.save(); X.translate(x, y);
  X.fillStyle = dive ? '#14161c' : '#c9a24e'; X.beginPath(); X.arc(0, 0, r + (dive ? 26 : 12), 0, 7); X.fill(); if (dive) { X.fillStyle = '#e8e2d4'; for (let q = 0; q < 12; q++) { const a = q / 12 * 6.283; X.beginPath(); X.arc(Math.sin(a) * (r + 13), -Math.cos(a) * (r + 13), q === 0 ? 6 : 3, 0, 7); X.fill(); } }
  X.fillStyle = dive ? '#0c0e14' : '#f4efe2'; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.strokeStyle = dive ? '#e8e2d4' : '#2b2d36'; for (let q = 0; q < 12; q++) { const a = q / 12 * 6.283; X.lineWidth = q % 3 ? 4 : 8; X.beginPath(); X.moveTo(Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82); X.lineTo(Math.sin(a) * r * 0.95, -Math.cos(a) * r * 0.95); X.stroke(); }
  const hand = (ang, len, w, col) => { X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(ang) * len, -Math.cos(ang) * len); X.stroke(); };
  hand((hh % 12 + mm / 60) / 12 * 6.283, r * 0.5, 12, dive ? '#ff8a2a' : '#2b2d36'); hand(mm / 60 * 6.283, r * 0.78, 8, dive ? '#ff8a2a' : '#2b2d36'); if (ss !== null) hand(ss / 60 * 6.283, r * 0.85, 3, '#d23a3a');
  X.fillStyle = dive ? '#ff8a2a' : '#2b2d36'; X.beginPath(); X.arc(0, 0, 10, 0, 7); X.fill(); if (dive) { X.strokeStyle = 'rgba(255,255,255,.35)'; X.lineWidth = 3; X.beginPath(); X.moveTo(-r * 0.6, -r * 0.2); X.lineTo(-r * 0.1, r * 0.1); X.lineTo(r * 0.2, -r * 0.4); X.stroke(); }
  X.restore(); }
function watches(t, a, slide, twelve) { if (a <= 0) return; const cx = 540, cy = 860, R = 410; X.save(); X.globalAlpha = a * 0.75; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.globalAlpha = a; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.clip();
  X.fillStyle = '#20232e'; X.fillRect(cx - R, cy - R, 2 * R, 2 * R); const off = -slide * 900;
  // Mac's wrist + stopped dive watch
  X.fillStyle = '#2a3a5c'; X.fillRect(cx + off - R, cy - 70, 260, 140); X.fillStyle = '#efc3a0'; X.fillRect(cx + off - R + 250, cy - 60, 560, 120); X.fillStyle = '#3a3c46'; X.fillRect(cx + off - 60, cy - 66, 120, 132);
  watchFace(cx + off, cy, 150, 3, 12, null, true); txt('3:12', cx + off, cy + 300, 96, '#ffd23f');
  // your wrist + working watch
  const wx = cx + off + 900, mm = twelve > 0 ? 12 : 11, sec = twelve > 0 ? 0 : (t * 1) % 60; X.fillStyle = '#f2b632'; X.fillRect(wx - R, cy - 70, 260, 140); X.fillStyle = '#f3cba8'; X.fillRect(wx - R + 250, cy - 60, 560, 120); X.fillStyle = '#5a3a20'; X.fillRect(wx - 50, cy - 66, 100, 132);
  watchFace(wx, cy, 140, 3, mm, sec, false); txt(twelve > 0 ? '3:12' : '3:11', wx, cy + 300, 96, twelve > 0 ? '#ff5a4a' : '#ffffff');
  X.restore(); X.save(); X.globalAlpha = a; X.strokeStyle = '#c8ced4'; X.lineWidth = 14; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.stroke(); X.restore(); }

// ---------------- frame ----------------
window.frame = (t) => {
  if (!T) return; const sh = shotAt(t), u = sh.u, at = n => sh.name === n, ki = ORDER.indexOf(sh.name), from = n => ki >= ORDER.indexOf(n);
  const cam = camAt(t, sh), fl = flashAt(t); LQ = [];
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  X.save(); X.translate(540, 960); X.scale(cam.s, cam.s); X.translate(-cam.x, -cam.y);
  const ms = margaretState(t), aimK = from('p_swing') ? eio((t - E('swing') - 0.1) / 0.9) : 0, eyeOpen = from('p_eye') ? eo((t - E('huge') + 0.15) / 0.5) : 0;
  sky(t, fl); sea3(t, fl, ms); underShape(t, from('p_eye') ? 0.4 * eyeOpen + 0.6 * cl((t - E('bigger') + 0.3) / 0.8) : 0); bigEye(t, eyeOpen); swimmers(t, t > E('rolls') + 0.3 ? cl((t - E('rolls') - 0.3) / 0.8) : 0); rock();
  if (from('p_hand') && slideK(t) > 0.75 && slideK(t) < 1) { const k = (slideK(t) - 0.75) / 0.25; X.strokeStyle = `rgba(220,235,255,${0.8 * (1 - k)})`; X.lineWidth = 5; for (let q = 0; q < 3; q++) { X.beginPath(); X.ellipse(1120, SEA + 10, 40 + k * 160 + q * 30, 10 + k * 30, 0, 0, 7); X.stroke(); } }
  towerShell(t);
  stairs(FL[0], FL[1], false); stairs(FL[1], FL[2], true); stairs(FL[2], FL[3], false); stairs(FL[3], FL[4], true); stairs(FL[4], FL[5], false);
  for (let i = 1; i < FL.length; i++) floorSlab(FL[i]);
  X.fillStyle = '#5a4030'; X.fillRect(CX - hw(BASE) + WT, BASE - 6, 2 * (hw(BASE) - WT), 10);
  lamp(700, FL[0] - 120, t); lamp(CX + 60, FL[3] - 150, t); lamp(CX - 70, FL[2] - 160, t, 0.7); lamp(CX + 90, FL[1] - 160, t, at('p_hook') ? 0.15 : 0.8); lamp(CX, FL[4] - 160, t, 0.5);
  // ground floor: door + the barricade from part 2
  const dL = CX - hw(2470) + 2, bx0 = dL + WT + 30;
  X.fillStyle = '#14101a'; X.fillRect(dL - 6, DOORY0, WT + 12, BASE - DOORY0); X.save(); X.translate(dL + WT - 12, 0); X.fillStyle = '#6b4a33'; X.fillRect(0, DOORY0 + 6, 16, BASE - DOORY0 - 8); X.fillStyle = '#2b2d36'; for (const y of [DOORY0 + 30, DOORY0 + 150]) X.fillRect(-2, y, 20, 10); X.restore();
  X.fillStyle = '#5e4230'; X.fillRect(dL + 50, DOORY0 - 70, 210, 46); X.font = '13px P'; X.fillStyle = '#e9d7a8'; X.textAlign = 'center'; X.fillText('WHATEVER THE SEA GIVES BACK,', dL + 155, DOORY0 - 50); X.fillText('GIVE BACK.', dL + 155, DOORY0 - 32);
  for (let q = 0; q < 2; q++) { X.save(); X.translate(bx0 + 30 + q * 74, BASE - 50); X.fillStyle = '#7a5236'; X.beginPath(); X.ellipse(0, 0, 34, 44, 0, 0, 7); X.fill(); X.fillStyle = '#2b2d36'; X.fillRect(-36, -26, 72, 7); X.fillRect(-36, 19, 72, 7); X.restore(); }
  X.save(); X.translate(bx0 + 60, BASE - 100); X.rotate(-1.35); X.fillStyle = '#8a5e3a'; X.fillRect(-90, -10, 180, 18); X.fillStyle = '#6b4a30'; X.fillRect(-80, 8, 12, 70); X.fillRect(68, 8, 12, 70); X.restore();
  // radio room
  X.save(); X.translate(CX + 110, FL[3] - 20); X.fillStyle = '#7a5236'; X.fillRect(-80, -50, 160, 12); X.fillRect(-70, -38, 10, 38); X.fillRect(60, -38, 10, 38);
  X.fillStyle = '#3e4a3a'; X.beginPath(); X.roundRect(-50, -112, 100, 62, 8); X.fill(); const rk = at('p_radio') ? 1 : 0; X.fillStyle = rk ? '#b8ffcb' : '#6a8f74'; X.fillRect(-36, -100, 46, 14); X.fillStyle = '#ddd'; X.beginPath(); X.arc(28, -84, 9, 0, 7); X.fill(); X.strokeStyle = '#222'; X.lineWidth = 3; X.beginPath(); X.moveTo(40, -112); X.lineTo(52, -170); X.stroke();
  if (rk) { glow(-13, -93, 70, 'rgba(170,255,200,A)', 0.6); X.strokeStyle = 'rgba(170,255,200,.85)'; X.lineWidth = 4; for (let w2 = 0; w2 < 3; w2++) { const p = (t * 1.3 + w2 / 3) % 1; X.globalAlpha = 1 - p; X.beginPath(); X.arc(52, -172, 10 + p * 50, -0.9, 0.9); X.stroke(); } X.globalAlpha = 1; }
  X.restore();
  X.fillStyle = '#7a5236'; for (let q = 0; q < 3; q++) X.fillRect(CX - 150 + q * 50, FL[2] - 70, 40, 66); X.fillStyle = '#c9a24e'; X.fillRect(CX + 60, FL[2] - 54, 80, 50);
  const bk = (x, y) => { X.fillStyle = '#5b4632'; X.fillRect(x - 6, y - 70, 8, 70); X.fillRect(x + 190, y - 70, 8, 70); X.fillStyle = '#6b8fb8'; X.beginPath(); X.roundRect(x, y - 46, 190, 24, 8); X.fill(); X.fillStyle = '#efefe8'; X.beginPath(); X.roundRect(x + 6, y - 58, 44, 16, 6); X.fill(); };
  bk(CX + 10, FL[1] - 8); bk(CX - 220, FL[1] - 8);
  // ---- characters (inside the tower) ----
  if (at('p_hook')) { // Mac asleep in his bunk; you shake him awake
    const woke = t > E('woke') + 0.35, sh2 = woke ? 0 : Math.sin(t * 30) * 4;
    X.save(); X.translate(CX + 110 + sh2, FL[1] - 62); X.rotate(-Math.PI / 2); person(0, 0, 0.9, { ...MAC, noShadow: 1, eyes: woke ? 'open' : 'shut', look: [0.6, 0], brow: woke ? -0.4 : 0, arms: { l: [-20, -30], r: [20, -30] } }, t); X.restore();
    X.fillStyle = 'rgba(90,120,170,.95)'; X.beginPath(); X.roundRect(CX + 20, FL[1] - 70, 110, 30, 10); X.fill();
    P(CX + 172, FL[1], 1.0, { ...WALT, face: -1, eyes: 'wide', brow: 0.8, look: [0.7, 0.5], arms: { l: [62 + sh2, -46], r: [70 + sh2, -36] } }, t); }
  if (at('p_calm')) { const u1 = climbU(t), [mx, my, d, dir] = along(u1), [wx, wy, d2, dir2] = along(Math.max(0, u1 - 0.07));
    P(wx, wy, 1.0, { ...WALT, face: dir2, pose: u1 > 0.02 && u1 < 0.99 ? 'walk' : 'stand', ph: d2 / 110, eyes: 'wide', brow: 0.7, look: [0.5, -0.6] }, t);
    P(mx, my, 1.05, { ...MAC, face: dir, pose: u1 > 0.01 && u1 < 0.99 ? 'walk' : 'stand', ph: d / 110, eyes: 'open', brow: -0.2, look: [0.6, -0.5] }, t); }
  // walls over the interior
  towerWalls(t, 0);
  // the creature: at the glass, then down the wall and into the sea
  const [qx, qy, qa] = creaturePos(t), armExt = at('p_hand') ? (t < E('letgo') ? eo((t - E('same') + 0.15) / 0.5) * (t > E('same') - 0.15 ? 1 : 0) : 1 - eo((t - E('letgo')) / 0.35)) : 0;
  if (!from('p_rule') || slideK(t) < 1) { X.save(); X.globalAlpha = qa; creature(qx, qy, t, 1.0, from('p_hand') ? 0 : 1); X.restore(); armToGlass(t, armExt, qx, qy); }
  lantern(t, 0);
  beamAim(t, aimK, 1450, SEA + 30);
  // lantern room people
  const inLantern = from('p_hand') && !from('p_radio') || at('p_swing');
  if (inLantern) { const fy = TOPY - 6; let wO = { ...WALT, face: 1, eyes: 'open', brow: 0.5, look: [0.8, 0] }, mO = { ...MAC, face: 1, eyes: 'open', brow: 0, look: [0.8, -0.1] };
    if (at('p_hand')) { const hk = eo((t - E('glass') + 0.2) / 0.4); mO.arms = { r: [lerp(32, 44, hk), lerp(-18, -64, hk)] }; wO.eyes = t > E('same') ? 'wide' : 'open'; if (t > E('letgo')) { mO.arms = null; mO.look = [0.8, 0.9]; mO.bow = 6; } }
    if (at('p_rule') || at('p_tale')) { mO.face = -1; mO.talk = 0.4 + 0.4 * Math.sin(t * 13); mO.brow = 0.5; mO.look = [0.7, 0.1]; wO.eyes = 'wide'; wO.look = [0.8, -0.1]; }
    if (at('p_tale')) { mO.brow = 0.2; mO.arms = { r: [40, -60 + Math.sin(t * 1.5) * 6] }; }
    if (at('p_laugh')) { const lg = t < E('doesnt') - 0.1; wO.eyes = lg ? 'shut' : 'open'; wO.talk = lg ? 0.6 + 0.5 * Math.abs(Math.sin(t * 16)) : 0; wO.mouth = lg ? 'o' : null; wO.tilt = lg ? -0.12 : 0; mO.face = -1; mO.brow = 0.9; mO.look = [0.8, 0]; mO.talk = 0; }
    if (at('p_watch')) { mO.face = -1; mO.arms = { l: [-10, -50] }; mO.look = [0.2, 0.9]; wO.arms = { r: [20, -50] }; wO.look = [0.5, 0.8]; }
    if (at('p_swing')) { const sk = eo((t - E('swing') + 0.2) / 0.5); wO.arms = { l: [lerp(-30, 20, sk), -70], r: [lerp(32, 60, sk), -62] }; wO.brow = -0.6; wO.look = [0.9, 0.7]; mO.face = -1; mO.eyes = 'wide'; mO.look = [-0.6, 0.6]; mO.brow = 0.8; }
    P(CX - 82, fy, 0.92, wO, t); P(CX + 82, fy, 0.95, mO, t);
    X.fillStyle = 'rgba(180,210,240,.08)'; X.fillRect(CX - 125, TOPY - 250, 250, 244); }
  const q = LQ; LQ = null; for (const L of q) label(...L);
  X.restore();
  // ---- screen-space overlays ----
  rain(t, cam, at('p_eye') ? 0.6 : 1);
  if (from('p_tale') && !from('p_watch')) under(540, 860, 420, t, at('p_tale') ? cl((t - E('sky') + 0.3) / 0.35) : 1 - cl((t - st('p_laugh') - 0.05) / 0.3));
  if (at('p_watch')) watches(t, cl((t - E('watch') + 0.2) / 0.3), eio((t - E('yours') + 0.15) / 0.5), 0);
  if (at('p_roll') && t < E('rolls') - 0.15) { const a = cl((t - E('twelve2') + 0.35) / 0.2) * (1 - cl((t - E('rolls') + 0.45) / 0.3)); watches(t, a, 1, t > E('twelve2') - 0.05 ? 1 : 0); }
  const vg = X.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = vg; X.fillRect(0, 0, W, H);
  if (t < 2.4) txt("IT'S AT THE GLASS", 540, 560, 64, '#ff5a4a', 'center', 1 - cl((t - 2.0) / 0.4));
  if (t < 1.0) { const a = 1 - cl((t - 0.7) / 0.3), y = TOPY - 190; }
  // captions: one word at a time, mid-screen
  if (!at('p_ask') && !at('end')) { const S = T.segs[sh.i]; let cur = null; for (const w of S.words) if (t >= w[1] - 0.02) cur = w; if (cur && t < S.end + 0.25) { const raw = cur[0].replace(/[.,?!:;]/g, '').toUpperCase(); const key = raw.length >= 5 || ['MAC', 'GLASS', 'SEA', 'SKY', 'STAR', 'HUGE', 'HOOKS', 'FIVE', 'LIGHT', 'LAUGH'].includes(raw);
    const pop = 1 + 0.18 * Math.exp(-Math.max(0, t - cur[1]) * 16); X.save(); X.translate(540, 1330); X.scale(pop, pop); txt(raw, 0, 0, 84, S.v === 'R' ? '#a8ffbe' : S.v === 'M' ? '#ffb38a' : key ? '#ffd23f' : '#ffffff'); X.restore(); } }
  // vote card
  if (from('p_ask')) { const a = cl((t - st('p_ask') - 0.05) / 0.35); X.fillStyle = `rgba(6,8,16,${0.86 * a})`; X.fillRect(0, 0, W, H); if (a > 0.02) { X.globalAlpha = a;
    txt('PART 3: YOU DECIDE', 540, 640, 66, '#ffd23f'); txt('Five people in the water.', 540, 712, 40, '#ffffff'); txt('The Keepers have hooks.', 540, 764, 40, '#ff6a5a');
    const opts = [['1', 'Save the crew', '#6af0a8'], ['2', "Follow Mac's rule", '#5ec3ff'], ['3', 'Kill the light', '#ff8a5e']];
    opts.forEach(([n, s, c], i) => { const y = 860 + i * 150, sl = back((t - st('p_ask') - 0.2 - i * 0.12) / 0.4); if (sl <= 0) return; X.save(); X.translate(540, y + 60); X.scale(sl, sl); X.translate(-540, -(y + 60)); X.globalAlpha = a; X.strokeStyle = c; X.lineWidth = 6; X.fillStyle = 'rgba(255,255,255,.06)'; X.beginPath(); X.roundRect(180, y, 720, 120, 30); X.fill(); X.stroke(); X.fillStyle = c; X.beginPath(); X.arc(260, y + 60, 40, 0, 7); X.fill(); X.font = '52px P'; X.textAlign = 'center'; X.fillStyle = '#10141c'; X.fillText(n, 260, y + 78); X.font = '42px P'; X.textAlign = 'left'; X.fillStyle = '#fff'; X.fillText(s, 330, y + 76); X.restore(); });
    txt('Comment 1, 2 or 3', 540, 1360, 46, '#ffffff', 'center', a); txt('Top comment decides.', 540, 1420, 36, '#ffd23f', 'center', a); X.globalAlpha = 1; } }
  if (t > T.total - 0.7) { X.fillStyle = `rgba(0,0,0,${cl((t - (T.total - 0.7)) / 0.6)})`; X.fillRect(0, 0, W, H); }
};
