// Island Part 5 (FINALE): you chase him. His camp. He's your father. The wreck is your mother's boat.
const CAMP_X = 2650, WX = -1050, WY = SEA - 6, YOU_X = CAMP_X - 260, DAD_X = CAMP_X + 150;
function s5(n) { return T.segs.find(q => q.shot === n); }
function mirror(x, y, s, pose, t, a = 1, shirt) { X.save(); X.translate(x, y); X.scale(-1, 1); person(0, 0, s, pose, t, a, shirt); X.restore(); }
// your father: grey hair, grey beard, a ring on a string, faces left toward you
function dad(x, y, s, t, o = {}) { const a = o.a == null ? 1 : o.a; if (a <= 0) return; mirror(x, y, s, o.pose || 'breath', t, a, '#b8a98a'); X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s);
  if (o.back) { X.fillStyle = '#b9b5ae'; X.beginPath(); X.arc(0, -96, 28, 0, 7); X.fill(); X.restore(); return; }
  X.fillStyle = '#b9b5ae'; X.beginPath(); X.arc(0, -104, 27, Math.PI * 1.02, Math.PI * 1.98); X.fill(); X.fillRect(-27, -106, 9, 16); X.fillRect(18, -106, 9, 16);
  X.fillStyle = '#d6d2cb'; X.beginPath(); X.moveTo(-22, -92); X.quadraticCurveTo(0, -48, 22, -92); X.quadraticCurveTo(0, -80, -22, -92); X.fill();
  X.fillStyle = '#2b2f3a'; X.beginPath(); X.arc(-8, -102, 3.5, 0, 7); X.arc(4, -102, 3.5, 0, 7); X.fill(); X.strokeStyle = '#8f8a83'; X.lineWidth = 3; X.beginPath(); X.moveTo(-14, -111); X.lineTo(-2, -109); X.moveTo(0, -109); X.lineTo(10, -111); X.stroke();
  if (o.tear) { X.fillStyle = 'rgba(140,200,255,.9)'; const ph = (t * 0.8) % 1; X.beginPath(); X.ellipse(-9, -96 + ph * 22, 2.5, 4, 0, 0, 7); X.fill(); }
  X.strokeStyle = '#6b5a3a'; X.lineWidth = 1.5; X.beginPath(); X.moveTo(-10, -70); X.lineTo(0, -40); X.lineTo(10, -70); X.stroke(); X.strokeStyle = '#e8c33a'; X.lineWidth = 3; X.beginPath(); X.arc(0, -36, 5, 0, 7); X.stroke(); X.restore(); }
function you(x, y, s, t, pose = 'stand', o = {}) { person(x, y + (o.run ? -Math.abs(Math.sin(t * 12)) * 12 : 0), s, pose, t); X.fillStyle = '#d9c7a0'; X.fillRect(x - 24 * s, y - 34 * s, 22 * s, 18 * s); X.fillStyle = 'rgba(160,40,30,.35)'; X.fillRect(x - 22 * s, y - 28 * s, 16 * s, 4 * s); star(x - 13 * s, y - 25 * s, 4 * s, 'rgba(255,255,255,.8)'); }
function hut(t) { const by = bY(CAMP_X); X.strokeStyle = '#6a4a2c'; X.lineWidth = 14; X.beginPath(); for (const dx of [-140, 140]) { X.moveTo(CAMP_X + dx, by); X.lineTo(CAMP_X + dx, by - 200); } X.stroke();
  X.fillStyle = '#3e8a46'; X.beginPath(); X.moveTo(CAMP_X - 200, by - 190); X.lineTo(CAMP_X, by - 300); X.lineTo(CAMP_X + 200, by - 190); X.fill(); X.fillStyle = '#358a3e'; for (let q = 0; q < 8; q++) { X.beginPath(); X.ellipse(CAMP_X - 170 + q * 48, by - 200 - (q < 4 ? q : 7 - q) * 22, 34, 12, 0.4 * (q < 4 ? -1 : 1), 0, 7); X.fill(); }
  X.fillStyle = 'rgba(40,26,14,.35)'; X.fillRect(CAMP_X - 130, by - 190, 260, 190);
  // twenty years of tally marks on the left post
  X.strokeStyle = 'rgba(240,225,190,.85)'; X.lineWidth = 2.5; for (let g = 0; g < 20; g++) { const gy = by - 20 - g * 9, gx = CAMP_X - 152; for (let k = 0; k < 4; k++) { X.beginPath(); X.moveTo(gx + 5 + k * 5, gy); X.lineTo(gx + 5 + k * 5, gy - 7); X.stroke(); } X.beginPath(); X.moveTo(gx + 2, gy - 1); X.lineTo(gx + 26, gy - 6); X.stroke(); }
  // a small fire
  const fx = CAMP_X + 40; X.fillStyle = '#6f6a62'; for (let q = 0; q < 5; q++) { X.beginPath(); X.ellipse(fx - 30 + q * 15, by - 4, 8, 5, 0, 0, 7); X.fill(); } for (const [dx, hh, col] of [[0, 40, '#ff7a2a'], [-6, 28, '#ffb030']]) { const fl = hh * (0.85 + 0.15 * Math.sin(t * 13 + dx)); X.fillStyle = col; X.beginPath(); X.moveTo(fx + dx - 14, by - 6); X.quadraticCurveTo(fx + dx, by - fl * 1.6, fx + dx + 14, by - 6); X.fill(); } }
// his own beacon, 20 years old, switched off, on a stump
function oldBeacon(x, t, glow = 0) { const by = bY(x); X.fillStyle = '#6a4a2c'; X.fillRect(x - 30, by - 40, 60, 40); X.save(); X.translate(x, by - 40); X.fillStyle = '#b8902a'; X.beginPath(); X.roundRect(-24, -94, 48, 94, 10); X.fill(); X.fillStyle = 'rgba(80,60,30,.5)'; for (const [a, b] of [[-14, -60], [8, -30], [-4, -14]]) { X.beginPath(); X.arc(a, b, 6, 0, 7); X.fill(); } X.fillStyle = '#2a2a2a'; X.fillRect(-24, -60, 48, 12); X.strokeStyle = '#333'; X.lineWidth = 4; X.beginPath(); X.moveTo(12, -94); X.lineTo(18, -170); X.stroke(); X.fillStyle = '#4a1c1c'; X.beginPath(); X.arc(-5, -106, 14, Math.PI, 0); X.fill(); X.fillStyle = '#ddd'; X.fillRect(-10, -34, 20, 13); X.fillStyle = '#d03a3a'; X.fillRect(0, -32, 9, 10); X.restore(); }
function raft(x, y, t, cover, tilt = 0) { X.save(); X.translate(x, y); X.rotate(tilt); for (let q = 0; q < 7; q++) { X.fillStyle = q % 2 ? '#8a6a44' : '#7a5a38'; X.beginPath(); X.roundRect(-160, -40 + q * 12, 320, 14, 7); X.fill(); } X.strokeStyle = '#d9c7a0'; X.lineWidth = 4; for (const dx of [-120, 0, 120]) { X.beginPath(); X.moveTo(dx, -42); X.lineTo(dx, 46); X.stroke(); }
  X.strokeStyle = '#6a4a2c'; X.lineWidth = 9; X.beginPath(); X.moveTo(0, -40); X.lineTo(0, -300); X.stroke(); X.fillStyle = '#e6dcc4'; X.beginPath(); X.moveTo(6, -290); X.lineTo(6, -70); X.lineTo(140, -90); X.closePath(); X.fill(); star(55, -150, 22, '#c94a3a');
  if (cover > 0) { X.globalAlpha = cover; X.fillStyle = '#358a3e'; for (let q = 0; q < 9; q++) { X.beginPath(); X.ellipse(-150 + q * 38, -60 - (q % 3) * 30, 70, 18, (q % 2 ? 0.5 : -0.5), 0, 7); X.fill(); } X.fillStyle = '#3e9a46'; X.beginPath(); X.ellipse(10, -190, 120, 120, 0, Math.PI, 0); X.fill(); X.globalAlpha = 1; }
  X.restore(); }
// the wreck, close up; the barnacles scrape away to show a name
function bigWreck(t, reveal) { X.save(); X.translate(WX, WY - 34); X.rotate(-0.22);
  X.fillStyle = '#6b3f26'; X.beginPath(); X.moveTo(-180, -50); X.lineTo(180, -50); X.lineTo(130, 46); X.lineTo(-130, 46); X.fill();
  X.fillStyle = '#a8432f'; X.fillRect(-170, -38, 340, 12); star(-120, -6, 13, 'rgba(255,255,255,.75)');
  X.fillStyle = 'rgba(255,255,255,.95)'; X.font = '34px P'; X.textAlign = 'center'; X.globalAlpha = reveal; X.fillText('MARIA', 30, 10); X.globalAlpha = 1;
  X.fillStyle = 'rgba(150,80,40,.8)'; const B = [[-40, 4, 16], [0, -2, 14], [40, 6, 18], [80, 0, 14], [20, 10, 12], [60, -6, 10]]; for (const [x, y, r] of B) { X.beginPath(); X.arc(x, y, r * (1 - reveal), 0, 7); X.fill(); }
  X.fillStyle = 'rgba(150,80,40,.7)'; for (const [x, y, r] of [[110, 24, 20], [-140, 26, 12], [-80, 30, 10]]) { X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
  X.strokeStyle = '#4a3a2a'; X.lineWidth = 10; X.beginPath(); X.moveTo(-10, -50); X.lineTo(-40, -250); X.stroke(); X.beginPath(); X.moveTo(-40, -250); X.lineTo(10, -320); X.stroke();
  X.fillStyle = 'rgba(220,210,190,.5)'; X.beginPath(); X.moveTo(-30, -230); X.lineTo(40, -120); X.lineTo(-20, -90); X.fill(); X.restore(); }
window.p2night = (n, u) => n === 'x_home' ? 0.32 : 0;
window.p2cam = (n, u, t) => {
  let cx = 1500, cy = 920, cs = 1.0;
  if (n === 'x_hook') { cx = lerp(1700, 2000, u); cy = 930; cs = 1.35; }
  if (n === 'x_chase') { cx = lerp(1000, 2300, sm(u)); cy = 930; cs = 1.5; }
  if (n === 'x_camp') { cx = CAMP_X + 60; cy = 900; cs = lerp(1.15, 1.25, u); }
  if (n === 'x_tally') { cx = CAMP_X - 140; cy = bY(CAMP_X) - 110; cs = 3.2; }
  if (n === 'x_beacon') { cx = CAMP_X - 330; cy = bY(CAMP_X) - 110; cs = 2.8; }
  if (n === 'x_turn' || n === 'x_why' || n === 'x_once') { cx = lerp(DAD_X - 40, DAD_X - 10, u); cy = bY(DAD_X) - 120; cs = n === 'x_once' ? lerp(2.6, 3.2, sm(u)) : 2.4; }
  if (n === 'x_dad') { cx = (YOU_X + DAD_X) / 2; cy = bY(DAD_X) - 90; cs = 1.6; }
  if (n === 'x_wreck') { cx = lerp(-700, WX + 30, sm(u / 0.5)); cy = WY - 20; cs = lerp(1.3, 3.0, sm(u / 0.6)); }
  if (n === 'x_mom') { cx = WX + 30; cy = WY - 10; cs = 3.0; }
  if (n === 'x_why2') { cx = WX; cy = WY - 60; cs = lerp(2.0, 1.6, u); }
  if (n === 'x_raft') { cx = CAMP_X + 300; cy = 920; cs = 1.5; }
  if (n === 'x_home' || n === 'end') { cx = lerp(380, 120, u); cy = 960; cs = 1.2; }
  return { cx, cy, cs };
};
window.p2world = (t, n, u, night) => {
  window.BEACON_ON = false;
  window.NOCAP = n === 'end';
  if (['x_camp', 'x_tally', 'x_beacon', 'x_turn', 'x_dad', 'x_why', 'x_once', 'x_raft'].includes(n)) { hut(t); oldBeacon(CAMP_X - 330, t); }
  if (['x_camp', 'x_tally', 'x_beacon', 'x_turn', 'x_dad', 'x_why', 'x_once'].includes(n)) raft(CAMP_X + 470, bY(CAMP_X + 470) - 40, t, 1);
  if (['x_wreck', 'x_mom', 'x_why2'].includes(n)) bigWreck(t, n === 'x_wreck' ? sm((u - 0.55) / 0.35) : 1);
  // footprints, limping (one foot drags)
  if (n === 'x_hook' || n === 'x_chase') for (let q = 0; q < 40; q++) { const x = 900 + q * 42, by = bY(x); X.fillStyle = 'rgba(95,70,35,.75)'; X.save(); X.translate(x, by + 18 + (q % 2 ? 16 : 0)); X.beginPath(); X.ellipse(0, 0, q % 2 ? 26 : 20, 9, 0, 0, 7); X.fill(); X.restore(); }
  if (n === 'x_hook') { you(lerp(1450, 1700, u), bY(1600), 1.15, t, 'stand', { run: true }); dad(lerp(1980, 2150, u), bY(2050) + Math.abs(Math.sin(t * 3)) * 8, 1.15, t, { back: true }); }
  if (n === 'x_chase') { const x = lerp(1000, 2300, sm(u)); you(x, bY(x), 1.15, t, 'stand', { run: true }); }
  if (n === 'x_camp') { you(YOU_X, bY(YOU_X), 1.15, t, 'breath'); dad(DAD_X, bY(DAD_X), 1.15, t, { back: true }); }
  if (n === 'x_tally' || n === 'x_beacon') { you(YOU_X, bY(YOU_X), 1.15, t, 'breath'); dad(DAD_X, bY(DAD_X), 1.15, t, { back: true }); }
  if (n === 'x_turn') { you(YOU_X, bY(YOU_X), 1.15, t, 'stand'); dad(DAD_X, bY(DAD_X), 1.15, t, u < 0.3 ? { back: true } : {}); }
  if (n === 'x_dad' || n === 'x_why') { you(YOU_X + 120, bY(YOU_X), 1.15, t, n === 'x_dad' ? 'hands' : 'stand'); dad(DAD_X, bY(DAD_X), 1.15, t, { tear: n === 'x_dad' }); }
  if (n === 'x_once') { you(YOU_X + 120, bY(YOU_X), 1.15, t, 'stand'); dad(DAD_X, bY(DAD_X), 1.15, t, { tear: true }); }
  if (n === 'x_raft') { const p = sm(u / 0.4); raft(CAMP_X + 470, bY(CAMP_X + 470) - 40, t, 1 - p); you(CAMP_X + 120, bY(CAMP_X + 120), 1.15, t, 'stand'); dad(CAMP_X + 300, bY(CAMP_X + 300), 1.15, t, { pose: 'hands' }); }
  if (n === 'x_home' || n === 'end') { const x = lerp(560, 260, n === 'end' ? 1 : sm(u)), y = SEA - 26 + Math.sin(t * 2) * 6; raft(x, y, t, 0, Math.sin(t * 1.6) * 0.04); you(x - 60, y - 40, 0.95, t, 'stand'); dad(x - 120, y - 40, 0.95, t, {}); }
};
window.p2over = (t, n, u) => {
  if (n === 'x_home' || n === 'end') { const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,110,50,.45)'); g.addColorStop(0.6, 'rgba(255,160,80,.3)'); g.addColorStop(1, 'rgba(80,30,60,.2)'); X.fillStyle = g; X.fillRect(0, 0, W, H); }
  // flashback card: the family photo
  if (n === 'x_dad') { const a = sm((u - 0.35) / 0.15), r = -0.06; if (a > 0) { X.save(); X.globalAlpha = a; X.translate(540, 1470); X.rotate(r); X.fillStyle = '#f6f1e4'; X.fillRect(-250, -170, 500, 340); X.fillStyle = '#9cc8e0'; X.fillRect(-220, -140, 440, 240); X.fillStyle = '#e8d29a'; X.fillRect(-220, 60, 440, 40); person(-90, 80, 0.9, 'breath', 0, 1, '#b8a98a'); X.fillStyle = '#4a3324'; X.beginPath(); X.arc(-90, -10, 24, Math.PI, 0); X.fill(); person(80, 80, 0.9, 'stand', 0, 1, '#c94a7a'); X.fillStyle = '#6a3a24'; X.beginPath(); X.ellipse(80, -2, 30, 34, 0, Math.PI * 0.9, Math.PI * 2.1); X.fill(); person(0, 80, 0.55, 'stand', 0); txt('20 YEARS AGO', 0, 150, 30, '#5a4a3a', 'center', 1); X.restore(); } }
  // your boat had the same name
  if (n === 'x_mom') { const a = sm((u - 0.45) / 0.12); if (a > 0) { X.save(); X.globalAlpha = a; X.translate(540, 1450); X.fillStyle = 'rgba(8,10,16,.9)'; X.beginPath(); X.roundRect(-330, -230, 660, 420, 30); X.fill(); X.save(); X.beginPath(); X.rect(-310, -150, 620, 300); X.clip(); X.translate(0, 60); X.scale(1.2, 1.2); boat(0, 0, 0, 0); X.restore(); X.fillStyle = '#c94a3a'; X.font = '56px P'; X.textAlign = 'center'; X.fillText('MARIA', 0, 140); txt('YOUR BOAT', 0, -175, 40, '#ffd23f', 'center', 1); X.restore(); } }
  if (t < 3.0) { const a = 1 - sm((t - 2.6) / 0.4), p = 1 + 0.05 * Math.sin(t * 6); X.save(); X.globalAlpha = a; X.translate(540, 1560); X.scale(p, p); X.fillStyle = '#d42d2d'; X.beginPath(); X.roundRect(-300, -50, 600, 96, 22); X.fill(); X.restore(); txt('FINAL PART', 540, 1578, 56, '#fff', 'center', a);
    X.save(); X.globalAlpha = a; X.fillStyle = '#ffd23f'; X.beginPath(); X.roundRect(150, 1650, 780, 90, 45); X.fill(); X.restore(); txt('PART 5 · YOU VOTED: CHASE HIM', 540, 1710, 40, '#10141c', 'center', a); }
  if (n === 'end') { const a = sm(u / 0.15); X.fillStyle = `rgba(6,8,14,${a})`; X.fillRect(0, 0, W, H); txt('THE END', 540, 760, 120, '#ffd23f', 'center', a); txt('He switched it off to save', 540, 900, 46, '#fff', 'center', a); txt('whoever came for you.', 540, 962, 46, '#fff', 'center', a); txt('NEW SERIES TOMORROW', 540, 1240, 56, '#ff6a5a', 'center', sm((u - 0.2) / 0.15)); txt('Follow so you don’t miss part 1', 540, 1320, 42, '#fff', 'center', sm((u - 0.25) / 0.15)); }
};
