/* Hemliga Tomten – kryptering och dragning.
   Delas av index.html, admin.html och demo-skriptet (Node 18+).
   Varje persons resultat krypteras med AES-GCM. Nyckeln tas fram ur
   personens PIN + namn med PBKDF2, så att källkoden inte avslöjar något. */
(function (g) {
  const subtle = g.crypto.subtle;
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  const toB64 = (buf) => {
    const bytes = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  };
  const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const PAD = 128; // bytes
  const norm = (name) => name.normalize('NFC').trim().toLowerCase();

  async function deriveKey(pin, name, salt, iterations) {
    const base = await subtle.importKey('raw', enc.encode(pin + '|' + norm(name)), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      base,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptFor(name, pin, payload, iterations) {
    const salt = g.crypto.getRandomValues(new Uint8Array(16));
    const iv = g.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pin, name, salt, iterations);
    // Fyll ut till fast längd så att den krypterade textens längd inte avslöjar namnets längd.
    const raw = enc.encode(JSON.stringify(payload));
    if (raw.length > PAD) throw new Error('För långt namn');
    const padded = new Uint8Array(PAD).fill(32); // mellanslag – ofarligt i JSON
    padded.set(raw);
    const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, padded);
    return { name, salt: toB64(salt), iv: toB64(iv), ct: toB64(ct) };
  }

  // Kastar fel om PIN är fel (AES-GCM upptäcker det).
  async function decryptFor(person, pin, iterations) {
    const key = await deriveKey(pin, person.name, fromB64(person.salt), iterations);
    const pt = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(person.iv) }, key, fromB64(person.ct));
    return JSON.parse(dec.decode(pt));
  }

  function randInt(n) {
    // Opartiskt slumptal 0..n-1
    const max = Math.floor(0x100000000 / n) * n;
    const a = new Uint32Array(1);
    do g.crypto.getRandomValues(a); while (a[0] >= max);
    return a[0] % n;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Dra lotter. exclusions = [[a,b],...] gäller åt båda håll.
     avoidMutual = ingen får någon som också fått en själv.
     Returnerar { giver: mottagare } eller null om det är omöjligt. */
  function draw(names, exclusions = [], avoidMutual = false) {
    const banned = new Set();
    for (const [a, b] of exclusions) {
      banned.add(a + '\u0000' + b);
      banned.add(b + '\u0000' + a);
    }
    for (let attempt = 0; attempt < 50000; attempt++) {
      const perm = shuffle(names);
      let ok = true;
      const map = {};
      for (let i = 0; i < names.length && ok; i++) {
        const giver = names[i], recv = perm[i];
        if (giver === recv || banned.has(giver + '\u0000' + recv)) ok = false;
        map[giver] = recv;
      }
      if (ok && avoidMutual) {
        for (const giver of names) if (map[map[giver]] === giver) { ok = false; break; }
      }
      if (ok) return map;
    }
    return null;
  }

  function makePin(used) {
    let pin;
    do pin = String(randInt(10000)).padStart(4, '0');
    while (used.has(pin) || /^(\d)\1{3}$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin));
    used.add(pin);
    return pin;
  }

  g.SantaCrypto = { encryptFor, decryptFor, draw, makePin, shuffle };
})(typeof window !== 'undefined' ? window : globalThis);
