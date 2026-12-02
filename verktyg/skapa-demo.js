// Skapar en demo-data.js där alla koder är 1234. Kör: node verktyg/skapa-demo.js
const fs = require('fs'), path = require('path');
require(path.join(__dirname, '..', 'santa-crypto.js'));
const { draw, encryptFor } = globalThis.SantaCrypto;
(async () => {
  const names = ['Anna', 'Björn', 'Clara', 'David', 'Elsa', 'Filip', 'Greta', 'Hugo', 'Ida', 'Johan'];
  const ITER = 300000;
  const map = draw(names, [['Anna', 'Björn']], true);
  const people = [];
  for (const n of names) people.push(await encryptFor(n, '1234', { to: map[n] }, ITER));
  const data = { title: 'Hemliga Tomten', demo: true, version: 1, iterations: ITER,
    event: { subtitle: 'Tomteverkstaden · 2026', budget: '300 kr', date: '2026-12-23T18:00', place: 'Hemma hos mormor', note: 'Glögg och pepparkakor bjuder tomten på!' },
    people };
  fs.writeFileSync(path.join(__dirname, '..', 'data.js'), '/* DEMO – alla koder är 1234. Ersätt med data.js från admin.html. */\nwindow.SANTA_DATA = ' + JSON.stringify(data, null, 1) + ';\n');
  console.log('OK', map);
})();
