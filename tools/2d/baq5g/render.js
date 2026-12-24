const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const out = process.argv[2] || 'out.mp4'; const only = process.argv[3]; const FPS = 30;
(async () => {
  const T = JSON.parse(fs.readFileSync(__dirname + '/timing.json'));
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('file://' + __dirname + '/index.html'); await p.waitForFunction(() => window.READY === true); await p.evaluate(t => setTiming(t), T);
  if (only) { for (const t of only.split(',')) { await p.evaluate(x => frame(x), +t); await p.screenshot({ path: `/tmp/np/g_${t}.jpg`, type: 'jpeg', quality: 85 }); } await b.close(); return; }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
  const n0 = Math.floor(T.total * FPS), [f0, n] = process.env.SEG ? process.env.SEG.split(',').map(Number) : [0, n0];
  for (let f = f0; f < n; f++) { await p.evaluate(x => frame(x), f / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 300 === 0) console.log('frame', f, '/', n); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('OK', out);
})();
