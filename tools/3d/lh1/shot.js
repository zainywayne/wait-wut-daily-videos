const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
 const p = await b.newPage({ viewport: { width: +process.argv[3] || 1200, height: +process.argv[4] || 1000 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
 await p.goto('file://' + __dirname + '/' + process.argv[2]); await p.waitForFunction(() => window.DONE, null, { timeout: 120000 }); await p.screenshot({ path: process.argv[5] || '/tmp/np/ct.jpg', type: 'jpeg', quality: 85 }); await b.close(); })();
