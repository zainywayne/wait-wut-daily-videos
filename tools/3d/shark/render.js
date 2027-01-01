const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const out = process.argv[2] || 'out.mp4'; const only = process.argv[3];
(async () => {
  const T = JSON.parse(fs.readFileSync(__dirname + '/timing.json')); const FPS = +(process.env.FPS || 30);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { const x = m.text(); if (!/GPU stall|WebGL/.test(x)) console.log('LOG', x.slice(0, 300)); });
  await p.goto('file://' + __dirname + '/page.html'); await p.waitForFunction(() => window.READY); await p.evaluate(t => setTiming(t), T); await p.evaluate(async () => { await document.fonts.load('34px L'); await document.fonts.ready; window.FONTOK && window.FONTOK(); });
  if (only) { for (const t of only.split(',')) { const t0 = Date.now(); await p.evaluate(x => frame(x), +t); await p.screenshot({ path: `/tmp/sh/s_${t}.jpg`, type: 'jpeg', quality: 85 }); console.log(t, Date.now() - t0, 'ms'); } await b.close(); return; }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '16', '-pix_fmt', 'yuv420p', out]);
  const n = Math.floor(T.total * FPS); const SEG = process.env.SEG ? process.env.SEG.split(',').map(Number) : [0, n];
  for (let f = SEG[0]; f < SEG[1]; f++) { await p.evaluate(x => frame(x), f / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 150 === 0) console.log('frame', f, '/', n, new Date().toISOString()); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('OK', out);
})();
