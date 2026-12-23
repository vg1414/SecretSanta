/* Ritar bilder/gissa-dela.jpg (1200×630), som visas när länken till gissa.html delas.
   Kör: node verktyg/skapa-delningsbild.js (kräver Chromium) */
const os = require('os'), path = require('path'), fs = require('fs');
const { chromium } = require(os.homedir() + '/.local/lib/pw/node_modules/playwright-core');
const rot = path.join(__dirname, '..');
const paket = (c) => `<div class="cell"><span class="pk c${c}"><span class="pk-lid"><svg class="pk-bow" viewBox="0 0 110 56"><path d="M55 48C30 8 4 12 8 34c4 16 32 18 47 14z"/><path d="M55 48C80 8 106 12 102 34c-4 16-32 18-47 14z"/><circle cx="55" cy="46" r="9"/></svg></span><span class="pk-body"></span></span><span class="shelf"></span><span class="slot"><span class="hang" style="transform:rotate(${[-3, 2, -2, 3, -2][c]}deg)"><i></i>?</span></span></div>`;
const lampor = Array.from({ length: 21 }, (_, i) => { const x = i * 60, y = 14 + 34 * Math.sin((x % 600) / 600 * Math.PI), f = ['#ff5a4a', '#ffcf5a', '#4fd08a', '#ffe9c2', '#ff8a3a'][i % 5]; return `<ellipse cx="${x}" cy="${y + 15}" rx="8" ry="12" fill="${f}" style="filter:drop-shadow(0 0 9px ${f})"/>`; }).join('');
const html = `<html><head><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Fraunces:opsz,wght@9..144,900&display=swap" rel="stylesheet"><style>${fs.readFileSync(rot + '/gissa.css', 'utf8')}
*{animation:none!important}
body{width:1200px;height:630px;overflow:hidden}
.garland{height:100px}
.sign-wrap{position:absolute;z-index:3;top:92px;left:0;right:0}
.sign{padding:26px 64px 24px}.sign h1{font-size:96px}.sign p{font-size:42px;margin-top:6px}
.sign::before,.sign::after{top:-94px;height:98px}
.shelves{position:absolute;z-index:3;left:70px;right:70px;top:318px;margin:0;grid-template-columns:repeat(5,1fr)}
.cell .pk{font-size:19px}.shelf{height:18px}.slot{height:100px}
.hang{height:62px;min-width:100px;font-size:46px;padding-top:7px}
</style></head><body><div class="bg"></div><div class="vignette"></div>
<div class="garland"><svg viewBox="0 0 1200 100"><path d="M0 14Q300 82 600 14Q900 82 1200 14" stroke="#1c2b1f" stroke-width="4" fill="none"/>${lampor}</svg></div>
<div class="sign-wrap"><div class="sign"><span class="nail l"></span><span class="nail r"></span><h1>Vem gav vad?</h1><p>Hemliga Tomten</p></div></div>
<div class="shelves">${[0, 1, 2, 3, 4].map(paket).join('')}</div></body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/chromium' });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: rot + '/bilder/gissa-dela.jpg', type: 'jpeg', quality: 86 });
  await b.close();
})();
