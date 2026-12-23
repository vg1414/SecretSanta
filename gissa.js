/* Vem gav vad? – gissningsleken till Hemliga Tomten.
   Ingen server: gissningarna sparas i mobilen, och facit skickas som en kod på 6 tecken. */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================== LJUD (syntetiserat, inga filer) ================== */
const Sound = (() => {
  let ac = null, master = null;
  let on = localStorage.getItem('santa-sound') !== 'off';
  const btn = $('#soundBtn');
  const paint = () => { btn.classList.toggle('off', !on); };
  paint();
  btn.onclick = () => { on = !on; localStorage.setItem('santa-sound', on ? 'on' : 'off'); paint(); if (on) { wake(); bell(1568, 0, .8, .08); } };
  function wake() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = .7; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
  }
  function bell(freq, delay = 0, dur = 1.6, vol = .12) {
    if (!on || !ac) return;
    const t = ac.currentTime + delay;
    [[1, vol], [2.76, vol * .35], [5.4, vol * .12]].forEach(([m, v]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur / m ** .4);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .1);
    });
  }
  let noiseBuf = null;
  function noise(delay, dur, f1, f2, vol, type = 'bandpass') {
    if (!on || !ac) return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05);
  }
  return {
    wake, bell,
    tap: () => bell(2093, 0, .25, .04),
    sleigh: (d = 0) => { noise(d, .12, 7000, 9000, .05); noise(d + .06, .1, 8000, 9500, .035); },
    whoosh: () => noise(0, .7, 400, 3000, .09),
    pop: () => { noise(0, .18, 3000, 300, .18, 'lowpass'); bell(660, 0, .3, .05); },
    thud: () => { if (!on || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(50, t + .25); g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(master); o.start(t); o.stop(t + .35); },
    wrong: () => { bell(330, 0, .4, .07); bell(311, .12, .5, .07); },
    jingle: () => { [1046.5, 1318.5, 1568, 2093, 1568, 2093, 2637].forEach((f, i) => bell(f, i * .11, 1.8, .09)); [1046.5, 1318.5, 1568].forEach((f) => bell(f, .9, 2.6, .06)); },
    sparkle: () => { for (let i = 0; i < 8; i++) bell(2000 + Math.random() * 2500, i * .05, .5, .025); }
  };
})();

/* ================== SNÖ ================== */
(() => {
  const c = $('#snow'), x = c.getContext('2d');
  let W, H, flakes = [];
  const DPR = Math.min(devicePixelRatio || 1, 2);
  function size() {
    W = innerWidth; H = innerHeight; c.width = W * DPR; c.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(160, (W * H) / 9000) * (RM ? .3 : 1));
    flakes = Array.from({ length: n }, () => mk(true));
  }
  function mk(any) {
    const z = Math.random();
    return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: .6 + z * 2.6, z, s: 12 + z * 40, p: Math.random() * 6.28, w: .4 + Math.random() };
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    x.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.s * dt; f.p += dt * f.w; f.x += Math.sin(f.p) * (6 + f.z * 14) * dt;
      if (f.y > H + 10) Object.assign(f, mk(false));
      x.globalAlpha = .25 + f.z * .6;
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fillStyle = '#fff6ea'; x.fill();
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', size); size(); requestAnimationFrame(frame);
})();

/* ================== LJUSSLINGA ================== */
(() => {
  const svg = $('#garland');
  const colors = ['#ff5a4a', '#ffcf5a', '#4fd08a', '#ffe9c2', '#ff8a3a'];
  function draw() {
    const W = innerWidth, sag = Math.min(46, W * .06);
    const ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', `0 0 ${W} 90`);
    svg.innerHTML = '';
    const segs = Math.max(2, Math.round(W / 380));
    let d = `M -10 8`;
    const step = (W + 20) / segs;
    for (let i = 0; i < segs; i++) { const x0 = -10 + i * step; d += ` Q ${x0 + step / 2} ${8 + sag * 2} ${x0 + step} 8`; }
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d); path.setAttribute('stroke', '#1c2b1f'); path.setAttribute('stroke-width', '2.5'); path.setAttribute('fill', 'none');
    svg.appendChild(path);
    const L = path.getTotalLength(), n = Math.round(W / 46);
    for (let i = 1; i < n; i++) {
      const p = path.getPointAtLength((L * i) / n), col = colors[i % colors.length];
      const g = document.createElementNS(ns, 'g');
      g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${(i % 2 ? 1 : -1) * 8})`);
      g.innerHTML = `<rect x="-3" y="0" width="6" height="6" rx="1" fill="#3b3b33"/><ellipse class="bulb" cx="0" cy="13" rx="5.5" ry="8.5" fill="${col}" style="--c:${col};animation-delay:${(-Math.random() * 3).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 2).toFixed(2)}s"/><ellipse cx="-1.8" cy="10" rx="1.5" ry="3" fill="rgba(255,255,255,.6)"/>`;
      svg.appendChild(g);
    }
  }
  let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(draw, 150); }); draw();
})();

/* ================== KONFETTI ================== */
const Confetti = (() => {
  const c = $('#confetti'), x = c.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 2);
  let P = [], running = false, last = 0;
  const cols = ['#e2574b', '#f3c56b', '#ffe9c2', '#2f8a63', '#ffffff', '#ff9a5a'];
  function fit() { c.width = innerWidth * DPR; c.height = innerHeight * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0); }
  addEventListener('resize', fit); fit();
  function burst(cx, cy, n = 140, power = 900, spread = Math.PI * .9) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * spread, v = power * (.35 + Math.random() * .75);
      const kind = Math.random() < .22 ? 'spark' : Math.random() < .2 ? 'star' : 'paper';
      P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - .5) * 14,
        w: 6 + Math.random() * 7, h: 9 + Math.random() * 8, c: cols[(Math.random() * cols.length) | 0], kind, life: 0, max: 3 + Math.random() * 2.5, t: Math.random() * 6 });
    }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
  }
  function star(r) { x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); }
  function tick(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    x.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter((p) => p.life < p.max && p.y < innerHeight + 40);
    for (const p of P) {
      p.life += dt; p.t += dt * 8;
      const drag = p.kind === 'paper' ? 2.6 : 1.6;
      p.vx -= p.vx * drag * dt; p.vy -= p.vy * drag * dt; p.vy += (p.kind === 'paper' ? 520 : 380) * dt;
      p.x += (p.vx + (p.kind === 'paper' ? Math.sin(p.t) * 40 : 0)) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const fade = Math.min(1, (p.max - p.life) * 1.5);
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = fade;
      if (p.kind === 'paper') { x.scale(1, Math.cos(p.t)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      else if (p.kind === 'star') { x.fillStyle = '#ffd77a'; x.shadowColor = '#ffcf6a'; x.shadowBlur = 10; star(6); x.fill(); }
      else { const s = 1.5 + Math.abs(Math.sin(p.t)) * 2.5; x.fillStyle = '#fff2c4'; x.shadowColor = '#ffd27a'; x.shadowBlur = 12; x.beginPath(); x.arc(0, 0, s, 0, 6.283); x.fill(); }
      x.restore();
    }
    if (P.length) requestAnimationFrame(tick); else { running = false; x.clearRect(0, 0, innerWidth, innerHeight); }
  }
  return { burst, clear: () => { P = []; } };
})();

/* ================== DATA ================== */
const DATA = window.SANTA_DATA;
const NAMES = DATA.people.map((p) => p.name);
const N = NAMES.length;
const ALL = NAMES.map((_, i) => i);
const COUNT = N - 1; // den egna klappen räknas inte

function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 13)) >>> 0; }
const GROUP = hash(NAMES.join('|') + DATA.event.date).toString(36);
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privat läge: spelet fungerar ändå tills fliken stängs */ } };
const KEY = 'santa-gissa:' + GROUP, FKEY = 'santa-facit:' + GROUP;

/* I alla listor är platsen = den som FICK klappen och värdet = den som GAV den. */
const blank = () => ({ me: null, g: Array(N).fill(null), locked: false, code: null, seen: null });
let S = load(KEY) || blank();
let F = load(FKEY) || Array(N).fill(null);
const put = () => save(KEY, S);

/* ================== FACITKODEN ==================
   10 personer kan ordnas på 10! = 3 628 800 sätt. Ordningens nummer (22 bitar) och en
   kontrollsumma (8 bitar) blir 30 bitar = 6 tecken. Kontrollsumman fångar felskrivningar. */
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // utan I, L, O och U
const check = (g) => hash(GROUP + ':' + g.join(',')) & 255;
function encode(g) {
  let rank = 0; const left = ALL.slice();
  g.forEach((x) => { const i = left.indexOf(x); rank = rank * left.length + i; left.splice(i, 1); });
  let v = rank * 256 + check(g), s = '';
  for (let i = 0; i < 6; i++) { s = ABC[v % 32] + s; v = Math.floor(v / 32); }
  return s;
}
const clean = (s) => s.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
function decode(raw) {
  const s = clean(raw); if (s.length !== 6) return null;
  let v = 0;
  for (const c of s) { const i = ABC.indexOf(c); if (i < 0) return null; v = v * 32 + i; }
  const sum = v % 256; let rank = Math.floor(v / 256);
  const d = Array(N);
  for (let i = N - 1; i >= 0; i--) { d[i] = rank % (N - i); rank = Math.floor(rank / (N - i)); }
  if (rank) return null;
  const left = ALL.slice(), g = d.map((i) => left.splice(i, 1)[0]);
  return check(g) === sum && g.every((x, i) => x !== i) ? g : null;
}

/* ================== SMÅDELAR ================== */
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nm = (i) => esc(NAMES[i]);
const TICK = '<svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7"/></svg>';
const DASH = '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>';
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20C2 13 5 5 9 5c2 0 3 2 3 3 0-1 1-3 3-3 4 0 7 8-3 15z"/></svg>';
const pkg = (i) => `<span class="pk c${i % 5}"><span class="pk-lid"><svg class="pk-bow" viewBox="0 0 110 56"><path d="M55 48C30 8 4 12 8 34c4 16 32 18 47 14z"/><path d="M55 48C80 8 106 12 102 34c-4 16-32 18-47 14z"/><circle cx="55" cy="46" r="9"/></svg></span><span class="pk-body"></span><span class="pk-to">${nm(i)}</span></span>`;
const app = $('#app');
function show(html) { app.innerHTML = ''; const v = el(`<section class="view">${html}</section>`); app.append(v); return v; }
const on = (v, sel, fn) => { const b = $(sel, v); if (b) b.onclick = () => { Sound.wake(); Sound.tap(); fn(b); }; };

function ask(title, text, yes, fn, kind = '') {
  const d = el(`<div class="dialog" role="alertdialog" aria-modal="true"><div><h2>${title}</h2><p>${text}</p><div class="row"><button class="btn ghost">Avbryt</button><button class="btn ${kind}">${yes}</button></div></div></div>`);
  const [no, ok] = d.querySelectorAll('button');
  d.onclick = (e) => { if (e.target === d) d.remove(); };
  no.onclick = () => d.remove();
  ok.onclick = () => { d.remove(); Sound.wake(); fn(); };
  document.body.append(d); ok.focus({ preventScroll: true });
}

async function share(text, url, btn) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); } catch { /* avbrutet */ } return; }
  const all = url ? text + ' ' + url : text, old = btn.textContent;
  let ok = false;
  try { await navigator.clipboard.writeText(all); ok = true; } catch { // utan https finns inte clipboard
    const t = el('<textarea style="position:fixed;opacity:0"></textarea>'); t.value = all; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove();
  }
  btn.textContent = ok ? 'Kopierat' : 'Gick inte att kopiera'; setTimeout(() => { btn.textContent = old; }, 1800);
}

/* ================== VYER ================== */
let mode = 'play'; // 'play' eller 'facit'
function render() {
  closeSheet();
  if (mode === 'facit') return viewBoard();
  if (S.me === null) return viewStart();
  if (!S.locked) return viewBoard();
  const truth = S.code && decode(S.code);
  if (truth && S.seen === S.code) return viewResult(truth);
  viewWait(truth);
}
const go = (m) => { mode = m; render(); scrollTo({ top: 0 }); };

function viewStart() {
  const v = show(`<p class="lead"><b>Vem är du?</b>Gissa vem som gav varje julklapp.</p><div class="tags"></div><div class="links"><button class="link" data-f>Fyll i facit</button></div>`);
  v.id = 'view-start';
  const styles = ['', '', 'red', '', 'green', ''];
  ALL.forEach((i) => {
    const w = el(`<div class="tag-wrap" style="--d:${(.3 + i * .07).toFixed(2)}s;--sw:${(3.4 + Math.random() * 1.8).toFixed(2)}s;--a:${(1.8 + Math.random() * 2).toFixed(1)}deg"><button class="tag ${styles[i % 6]}"><span class="hole"></span><span class="nm">${nm(i)}</span></button></div>`);
    $('button', w).onclick = () => { if (S.me !== null) return; Sound.wake(); Sound.sleigh(); S = { ...blank(), me: i, code: S.code }; put(); w.classList.add('picked'); setTimeout(() => go('play'), RM ? 0 : 480); };
    $('.tags', v).append(w);
  });
  on(v, '[data-f]', () => go('facit'));
}

const list = () => (mode === 'facit' ? F : S.g);
const label = (g) => (mode === 'play' && g === S.me ? 'Jag' : nm(g));
function hang(g, isNew) {
  if (g === null) return '<span class="hang none"><i></i>Vem gav?</span>';
  return `<span class="hang ${mode === 'play' && g === S.me ? 'me' : ''} ${isNew ? 'new' : ''}" style="--sw:${(3.8 + Math.random() * 1.6).toFixed(1)}s"><i></i>${label(g)}</span>`;
}
const shelves = (g, off, extra = () => '') => `<div class="shelves">${ALL.map((i) => `<button class="cell" data-i="${i}" ${off ? 'disabled' : ''} style="--d:${(i * .06).toFixed(2)}s" aria-label="Klappen till ${nm(i)}${g[i] === null ? '' : ', från ' + label(g[i])}">${pkg(i)}<span class="shelf"></span><span class="slot">${hang(g[i])}</span>${extra(i)}</button>`).join('')}</div>`;

function viewBoard() {
  const fac = mode === 'facit';
  const v = show(`<p class="lead">${fac ? '<b>Så var det på riktigt</b>Fyll i vem som gav varje klapp, så får du en kod att läsa upp för alla.' : `<b>Hej ${nm(S.me)}!</b>Tryck på en klapp och välj vem som gav den. Din egen klapp hänger du på Jag, den räknas inte.`}</p>
    ${!fac && S.code ? '<p class="hs">Facit har kommit. Lås in dina gissningar först.</p>' : ''}
    ${shelves(list(), false)}
    <div class="links">${fac ? '<button class="link" data-back>Tillbaka till gissningarna</button><button class="link" data-pins>Hämta facit med koder</button><button class="link" data-clear>Töm facit</button>' : '<button class="link" data-who>Jag är någon annan</button><button class="link" data-f>Fyll i facit</button>'}</div>
    <div class="bar"><div><div class="prog"></div><div class="lamps">${'<i></i>'.repeat(N)}</div></div><button class="btn gold" data-done>${fac ? 'Skapa facitkod' : 'Lås in'}</button></div>`);
  v.querySelectorAll('.cell').forEach((c) => { c.onclick = () => { Sound.wake(); Sound.tap(); openSheet(+c.dataset.i); }; });
  on(v, '[data-f]', () => go('facit'));
  on(v, '[data-back]', () => go('play'));
  on(v, '[data-pins]', viewPins);
  on(v, '[data-clear]', () => ask('Tömma facit?', 'Alla lappar du har hängt upp i facit tas bort.', 'Töm', () => { F = Array(N).fill(null); save(FKEY, F); render(); }));
  on(v, '[data-who]', () => ask('Byta person?', 'Gissningarna som är gjorda här tas bort.', 'Byt', restart));
  on(v, '[data-done]', () => {
    if (fac) return viewCode(encode(F));
    ask('Låsa in gissningarna?', 'Efter det går de inte att ändra.', 'Lås in', () => { S.locked = true; put(); Sound.thud(); render(); scrollTo({ top: 0, behavior: 'smooth' }); }, 'gold');
  });
  progress();
}
const restart = () => { S = { ...blank(), code: S.code }; put(); go('play'); };

function progress() {
  const n = list().filter((x) => x !== null).length;
  $('.prog').textContent = `${n} av ${N} klara`;
  document.querySelectorAll('.bar .lamps i').forEach((x, i) => x.classList.toggle('on', i < n));
  const b = $('[data-done]'); b.disabled = n < N; b.classList.toggle('ready', n === N);
}

function viewWait(truth) {
  const v = show(`<div class="mission">${truth
    ? '<h2>Facit har kommit</h2><p>Dags att se vem som gav vad.</p><div class="row"><button class="btn gold ready" data-open>Öppna klapparna</button></div>'
    : '<h2>Gissningarna är inlåsta</h2><p>Skriv facitkoden när alla klappar är öppnade.</p><form><input class="codein" aria-label="Facitkod, 6 tecken" placeholder="••••••" maxlength="8" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go"><p class="err" role="status"></p><button class="btn gold">Rätta mina gissningar</button></form>'}</div>
    ${shelves(S.g, true, (i) => `<span class="wax stamp" style="--d:${(.7 + i * .09).toFixed(2)}s">${TICK}</span>`)}
    <div class="links"><button class="link" data-f>Fyll i facit</button><button class="link" data-re>Börja om</button></div>`);
  on(v, '[data-open]', () => reveal(truth));
  on(v, '[data-f]', () => go('facit'));
  on(v, '[data-re]', () => ask('Börja om?', 'Dina gissningar tas bort och du får gissa på nytt.', 'Börja om', restart));
  const f = $('form', v);
  if (f) f.onsubmit = (e) => {
    e.preventDefault(); Sound.wake();
    const inp = $('input', f), g = decode(inp.value);
    if (!g) {
      Sound.wrong(); $('.err', f).textContent = clean(inp.value).length === 6 ? 'Koden stämmer inte. Kolla varje tecken.' : 'Koden har 6 tecken.';
      inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); return;
    }
    inp.blur(); S.code = encode(g); put(); reveal(g);
  };
}

function viewCode(code) {
  const url = location.href.split('#')[0] + '#f=' + code;
  const v = show(`<div class="mission"><h2>Facitkoden</h2><p>Läs upp koden, eller skicka länken till alla.</p>
    <div class="tiles" aria-label="${code}">${[...code].map((c, i) => `<b style="--i:${i}">${c}</b>`).join('')}</div>
    <div class="row"><button class="btn gold" data-share>Dela länken</button>${S.locked ? '<button class="btn" data-mine>Rätta mina gissningar</button>' : ''}</div></div>
    <div class="links"><button class="link" data-edit>Ändra facit</button><button class="link" data-back>Tillbaka till gissningarna</button></div>`);
  scrollTo({ top: 0, behavior: 'smooth' }); Sound.jingle();
  on(v, '[data-share]', (b) => share('Facit till Hemliga Tomten har kommit! Koden är ' + code + '.', url, b));
  on(v, '[data-mine]', () => { S.code = code; S.seen = null; put(); mode = 'play'; render(); reveal(decode(code)); });
  on(v, '[data-edit]', () => go('facit'));
  on(v, '[data-back]', () => go('play'));
}

/* Facit ur lottningens koder. Paren visas aldrig här, bara facitkoden.
   Saknas en enda kod är svaret ändå givet: den mottagare som blir över. */
const PKEY = 'santa-koder:' + GROUP;
function viewPins() {
  const pins = load(PKEY) || {}, to = {}; // to[givare] = mottagare
  const v = show(`<p class="lead"><b>Hämta facit med koder</b>Skriv koderna från lottningen. Det räcker med ${N - 1} av ${N}, och du får inte se vem som gav vad.</p>
    <ul class="list pins">${ALL.map((i) => `<li><span class="wax miss" data-w="${i}">${DASH}</span><label class="nm" for="pin${i}">${nm(i)}</label><small role="status" data-m="${i}"></small><input id="pin${i}" data-p="${i}" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"></li>`).join('')}</ul>
    <div class="links"><button class="link" data-f>Fyll i för hand</button><button class="link" data-back>Tillbaka till gissningarna</button></div>
    <div class="bar"><div><div class="prog"></div><div class="lamps">${'<i></i>'.repeat(N)}</div></div><button class="btn gold" data-done>Skapa facitkod</button></div>`);
  scrollTo({ top: 0 });
  const paint = () => {
    const n = Object.keys(to).length, b = $('[data-done]', v);
    $('.prog', v).textContent = `${n} av ${N} koder`;
    v.querySelectorAll('.lamps i').forEach((x, i) => x.classList.toggle('on', i < n));
    b.disabled = n < N - 1; b.classList.toggle('ready', n >= N - 1);
  };
  const mark = (i, ok, text) => { const w = $(`[data-w="${i}"]`, v); w.className = 'wax ' + (ok ? 'stamp' : 'miss'); w.innerHTML = ok ? TICK : DASH; $(`[data-m="${i}"]`, v).textContent = text; };
  async function test(i, inp) {
    const pin = inp.value = inp.value.replace(/\D/g, '');
    delete to[i]; delete pins[i]; save(PKEY, pins); mark(i, false, ''); paint();
    if (pin.length < 4) return;
    if (!crypto.subtle) return mark(i, false, 'Kräver https');
    mark(i, false, 'Kollar…');
    let res = null;
    try { res = await SantaCrypto.decryptFor(DATA.people[i], pin, DATA.iterations); } catch { /* fel kod */ }
    if (inp.value !== pin || !v.isConnected) return; // ändrad under tiden
    if (!res) { Sound.wrong(); return mark(i, false, 'Fel kod'); }
    to[i] = NAMES.indexOf(res.to); pins[i] = pin; save(PKEY, pins); mark(i, true, ''); Sound.bell(1568, 0, .5, .05); paint();
  }
  v.querySelectorAll('input').forEach((inp) => { const i = +inp.dataset.p; inp.oninput = () => { Sound.wake(); test(i, inp); }; if (pins[i]) { inp.value = pins[i]; test(i, inp); } });
  on(v, '[data-f]', () => go('facit')); on(v, '[data-back]', () => go('play'));
  on(v, '[data-done]', () => {
    const g = Array(N).fill(null); Object.entries(to).forEach(([a, b]) => { g[b] = +a; });
    if (g.includes(null)) g[g.indexOf(null)] = ALL.find((x) => !(x in to));
    viewCode(encode(g));
  });
  paint();
}

/* ================== VÄLJ GIVARE (bottenark) ================== */
const sheet = $('#sheet'), backdrop = $('#backdrop');
let target = null, drag = null, moved = false;
function openSheet(i) {
  target = i; const g = list(), at = (x) => g.indexOf(x);
  $('#sheetName').textContent = mode === 'play' && i === S.me ? 'dig' : NAMES[i];
  $('#sheetSub').textContent = g.some((x) => x !== null) ? 'Väljer du en upptagen lapp flyttas den hit.' : 'Varje person har gett en klapp.';
  $('#clearBtn').style.visibility = g[i] === null ? 'hidden' : '';
  const box = $('#picks'); box.innerHTML = '';
  ALL.filter((x) => x !== i).forEach((x, k) => {
    const p = at(x), b = el(`<button class="pick ${p === i ? 'sel' : p >= 0 ? 'used' : ''}" style="--d:${k * .025}s">${label(x)}${p >= 0 && p !== i ? `<small>till ${nm(p)}</small>` : ''}</button>`);
    b.onclick = () => { if (!moved) choose(x, b); };
    box.append(b);
  });
  backdrop.classList.add('open'); sheet.style.transform = ''; sheet.classList.add('open');
}
function closeSheet() { sheet.classList.remove('open', 'dragging'); sheet.style.transform = ''; backdrop.classList.remove('open'); target = null; }
const cell = (i) => $(`.cell[data-i="${i}"]`);
function setSlot(i, isNew) { $('.slot', cell(i)).innerHTML = hang(list()[i], isNew); }

function choose(x, btn) {
  const g = list(), i = target, from = g.indexOf(x), before = g[i];
  if (from === i) return closeSheet();
  // Lappen satt på en annan klapp: byt plats, om det inte gör att någon ger till sig själv.
  if (from >= 0) { g[from] = before !== null && before !== from ? before : null; setSlot(from, true); }
  g[i] = x; mode === 'facit' ? save(FKEY, g) : put();
  const a = btn.getBoundingClientRect(); closeSheet(); setSlot(i, false); progress();
  const h = $('.hang', cell(i)), b = h.getBoundingClientRect();
  const land = () => { if (!h.isConnected) return; h.style.visibility = ''; h.classList.add('new'); Sound.bell(1568 + Math.random() * 500, 0, .5, .05); navigator.vibrate && navigator.vibrate(12);
    $('.pk', cell(i)).animate([{ transform: 'none' }, { transform: 'scale(1.06,.93)' }, { transform: 'scale(.98,1.03)' }, { transform: 'none' }], { duration: RM ? 0 : 380 }); };
  if (RM) return land();
  Sound.whoosh(); h.style.visibility = 'hidden';
  const fl = el(`<div class="flyer" style="left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px">${label(x)}</div>`); document.body.append(fl);
  const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
  fl.animate([
    { transform: `translate(${dx}px,${dy}px) scale(1.1)` },
    { transform: `translate(${dx * .5}px,${Math.min(dy, 0) - 70}px) rotate(${dx > 0 ? -14 : 14}deg) scale(1.3)`, offset: .5 },
    { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.45,.05,.35,1)' }).finished.finally(() => { fl.remove(); land(); });
}
$('#clearBtn').onclick = () => { if (moved || target === null) return; const i = target; list()[i] = null; mode === 'facit' ? save(FKEY, F) : put(); closeSheet(); setSlot(i, true); progress(); };

// Tryck eller svep på det mörka stänger. Ytan ligger kvar tills fingret släppts, så att inget under träffas.
let outside = false;
backdrop.addEventListener('pointerdown', () => { outside = true; });
backdrop.addEventListener('pointermove', (e) => { if (outside && Math.abs(e.movementY) + Math.abs(e.movementX) > 6) { outside = false; closeSheet(); } });
backdrop.addEventListener('click', () => { outside = false; closeSheet(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { const d = $('.dialog'); d ? d.remove() : closeSheet(); } });
sheet.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, t: performance.now(), d: 0 }; moved = false; });
addEventListener('pointermove', (e) => {
  if (!drag) return; drag.d = e.clientY - drag.y;
  if (!moved && Math.abs(drag.d) > 8) { moved = true; sheet.classList.add('dragging'); }
  if (moved) sheet.style.transform = `translateY(${drag.d > 0 ? drag.d : drag.d * .15}px)`;
});
const drop = () => {
  if (!drag) return; const { d, t } = drag; drag = null; sheet.classList.remove('dragging');
  if (moved && (d > 120 || d / Math.max(1, performance.now() - t) > .6)) closeSheet(); else sheet.style.transform = '';
  setTimeout(() => { moved = false; }, 0);
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

/* ================== AVSLÖJANDET ================== */
const stage = $('#stage'), scene = $('#scene');
const hits = (truth) => truth.filter((g, i) => g !== S.me && S.g[i] === g).length;
let nudge = null, run = 0;
stage.addEventListener('click', () => { if (nudge) nudge(); });
// Väntar en stund, men ett tryck på skärmen går vidare direkt.
const wait = (ms) => new Promise((r) => { const t = setTimeout(done, RM ? Math.min(ms, 900) : ms); function done() { clearTimeout(t); if (nudge === done) nudge = null; r(); } nudge = done; });
const anim = (n, frames, duration, easing = 'ease', delay = 0) => n.animate(frames, { duration: RM ? 1 : duration, delay: RM ? 0 : delay, easing, fill: 'both' });

async function reveal(truth) {
  const id = ++run, dead = () => id !== run;
  Sound.wake(); stage.hidden = false; document.body.style.overflow = 'hidden'; Confetti.clear();
  dispatchEvent(new Event('resize'));
  const order = ALL.filter((i) => truth[i] !== S.me).sort(() => Math.random() - .5);
  let score = 0;
  scene.innerHTML = `<div class="stage-top"><span></span><div class="lamps">${'<i></i>'.repeat(COUNT)}</div></div><div id="act"></div><button class="link skip">Hoppa över</button>`;
  const act = $('#act'), lamps = scene.querySelectorAll('.lamps i'), top = $('.stage-top span');
  const tally = () => { top.textContent = `${score} rätt`; }; tally();
  $('.skip').onclick = (e) => { e.stopPropagation(); if (dead()) return; run++; nudge = null; finale(truth); };
  for (let k = 0; k < order.length; k++) {
    const i = order[k], right = S.g[i] === truth[i];
    act.innerHTML = `<p class="st-text">Klappen till ${i === S.me ? 'dig' : nm(i)}</p><div class="mid"><div class="rays"></div><div class="truth"><div><small>från</small>${nm(truth[i])}</div></div>${pkg(i)}<div class="guess">Du gissade <b>${S.g[i] === S.me ? 'dig själv' : nm(S.g[i])}</b></div><div class="verdict ${right ? '' : 'miss'}"><span>${right ? 'Rätt!' : 'Inte den här gången'}</span></div></div>`;
    const p = $('.pk', act), lid = $('.pk-lid', act), tr = $('.truth', act), vd = $('.verdict', act);
    vd.style.whiteSpace = 'nowrap'; if (!right) { vd.style.left = '-130px'; vd.style.width = '260px'; }
    anim($('.st-text', act), [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], 450);
    anim(p, [{ transform: 'translateX(110vw) rotate(16deg)' }, { transform: 'translateX(-14px) rotate(-3deg)', offset: .75 }, { transform: 'none' }], 620, 'cubic-bezier(.2,.8,.3,1)');
    anim($('.guess', act), [{ opacity: 0 }, { opacity: 1 }], 400, 'ease', 350);
    Sound.whoosh(); await wait(1150); if (dead()) return;
    anim(p, [0, -4, 4, -5, 5, -6, 6, 0].map((r) => ({ transform: `rotate(${r}deg) scale(${1 + Math.abs(r) / 160})` })), 620); Sound.sleigh(); Sound.sleigh(.25); Sound.sleigh(.45);
    await wait(680); if (dead()) return;
    lid.style.transition = 'none';
    anim(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translate(3em,-9em) rotate(70deg)', opacity: 1, offset: .6 }, { transform: 'translate(7em,-3em) rotate(170deg)', opacity: 0 }], 850, 'cubic-bezier(.2,.7,.5,1)');
    anim(tr, [{ opacity: 0, transform: 'translateY(150px) scale(.3) rotate(-10deg)' }, { opacity: 1, transform: 'translateY(-14px) scale(1.06) rotate(3deg)', offset: .7 }, { opacity: 1, transform: 'none' }], 750, 'cubic-bezier(.2,.8,.3,1)');
    Sound.pop(); await wait(750); if (dead()) return;
    anim(vd, [{ opacity: 0, transform: 'scale(2.2) rotate(-12deg)' }, { opacity: 1, transform: 'scale(.94) rotate(-3deg)', offset: .7 }, { opacity: 1, transform: 'rotate(-3deg)' }], 380, 'ease-out');
    lamps[k].className = right ? 'on' : 'miss';
    if (right) { score++; tally(); $('.rays', act).classList.add('on'); Confetti.burst(innerWidth / 2, innerHeight / 2 - 40, 70, 720); [1318.5, 1568, 2093].forEach((f, j) => Sound.bell(f, j * .08, 1.2, .08)); navigator.vibrate && navigator.vibrate(30); }
    else Sound.thud();
    await wait(right ? 1700 : 1450); if (dead()) return;
    anim($('.mid', act), [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-60vw)', opacity: 0 }], 300, 'ease-in');
    await wait(280); if (dead()) return;
  }
  run++; finale(truth);
}

function rank(n) {
  if (n === COUNT) return ['Är du Tomten själv?', 'Du såg igenom precis alla.'];
  if (n >= 5) return ['Tomtens högra hand', 'Dig går det inte att lura.'];
  if (n >= 3) return ['Skarpsynt nisse', 'Du har koll på familjen.'];
  if (n >= 1) return ['Nisse på prov', 'Några hemligheter höll sig hemliga.'];
  return ['Helt lurad', 'Alla lyckades hålla tyst inför dig.'];
}

function finale(truth) {
  const n = hits(truth), [title, text] = rank(n), id = ++run;
  S.seen = S.code; put();
  let leaves = '';
  for (let i = 0; i < 64; i++) {
    const a = i * 360 / 64, r = [104, 118, 130][i % 3], tilt = [-28, 12, 40][i % 3], c = ['#1f5a42', '#2f7a5a', '#174632'][(i * 7) % 3];
    leaves += `<g transform="rotate(${a} 150 150) translate(150 ${150 - r}) rotate(${90 + tilt})"><path class="leaf" style="--d:${(i * .016).toFixed(2)}s" d="M0 12C-10 2-8-18 0-26 8-18 10 2 0 12z" fill="${c}"/></g>`;
  }
  for (let i = 0; i < COUNT; i++) { // ett bär per möjligt rätt, tända = rätt
    const a = (i * 360 / COUNT - 90) * Math.PI / 180;
    leaves += `<circle class="leaf" style="--d:${(1.1 + i * .1).toFixed(1)}s" cx="${150 + Math.cos(a) * 118}" cy="${150 + Math.sin(a) * 118}" r="10" fill="${i < n ? '#ffcf6a' : '#6d6259'}" stroke="${i < n ? '#c8923a' : '#4a423b'}" stroke-width="2"/>`;
  }
  scene.innerHTML = `<div class="mid"><div class="rays ${n ? 'on' : ''}"></div></div><div class="final"><div class="wreath"><svg viewBox="0 0 300 300" aria-hidden="true">${leaves}</svg><div class="num"><b>0</b><span>av ${COUNT} rätt</span></div></div><h2 class="late">${title}</h2><p class="late">${text}</p><button class="btn gold late">Se vem som gav vad</button></div>`;
  $('button', scene).onclick = () => { run++; stage.hidden = true; scene.innerHTML = ''; Confetti.clear(); document.body.style.overflow = ''; render(); scrollTo({ top: 0 }); };
  const num = $('.num b', scene);
  for (let i = 1; i <= n; i++) setTimeout(() => { if (id !== run) return; num.textContent = i; anim(num, [{ transform: 'scale(1.25)' }, { transform: 'none' }], 260); Sound.bell(1046.5 * 2 ** (i / 9), 0, .8, .08); }, RM ? 0 : 1000 + i * 110);
  setTimeout(() => { if (id !== run) return; if (n) { Sound.jingle(); const w = innerWidth, h = innerHeight; for (let j = 0; j < Math.min(5, Math.ceil(n / 2) + 1); j++) setTimeout(() => { if (id === run) Confetti.burst(w * (.2 + Math.random() * .6), h * (.35 + Math.random() * .3), 50 + n * 9, 950); }, j * 330); } else Sound.sleigh(); }, RM ? 0 : 1250 + n * 110);
}

/* ================== RESULTATET ================== */
function yarn(truth) {
  const W = 420, H = 370, cx = W / 2, cy = H / 2, R = 132;
  const pt = (i, r = R) => { const a = (i * 360 / N - 90) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  let s = '';
  truth.map((g, i) => [g, i]).sort((a, b) => a[0] - b[0]).forEach(([g, i], k) => {
    const [x1, y1] = pt(g, R - 8), [x2, y2] = pt(i, R - 13), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const qx = mx + (cx - mx) * .45 + (y2 - y1) * .12, qy = my + (cy - my) * .45 - (x2 - x1) * .12;
    const col = g === S.me ? '#5fb08c' : S.g[i] === g ? '#f3c56b' : '#a3958a', a = Math.atan2(y2 - qy, x2 - qx) * 180 / Math.PI;
    s += `<path class="t" pathLength="1" style="--d:${(.4 + k * .16).toFixed(2)}s" stroke="${col}" d="M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}"/><g class="tip" style="--d:${(1.3 + k * .16).toFixed(2)}s"><path fill="${col}" transform="translate(${x2} ${y2}) rotate(${a})" d="M5 0L-6-5.500V5.500z"/></g>`;
  });
  ALL.forEach((i) => { const [x, y] = pt(i), [tx, ty] = pt(i, R + 14), dx = tx - cx; s += `<circle class="pin" cx="${x}" cy="${y}" r="5.500"/><text x="${tx}" y="${ty + (Math.abs(dx) < 5 ? (ty < cy ? -2 : 14) : 6)}" text-anchor="${Math.abs(dx) < 5 ? 'middle' : dx > 0 ? 'start' : 'end'}">${nm(i)}</text>`; });
  return `<svg class="yarn" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trådar från varje givare till den som fick klappen">${s}</svg>`;
}

function viewResult(truth) {
  const n = hits(truth), [title, text] = rank(n);
  const v = show(`<div class="mission"><div class="score">${n} <small>av ${COUNT} rätt</small></div><h2 style="margin-top:12px">${title}</h2><p>${text}</p>
      <div class="row"><button class="btn gold" data-again>Se avslöjandet igen</button><button class="btn ghost" data-share>Dela resultatet</button></div></div>
    <h2 class="h">Så gick klapparna</h2><p class="hs">Guld = du gissade rätt, grön = din egen klapp</p>${yarn(truth)}
    <ul class="list">${truth.map((g, i) => { const own = g === S.me, ok = S.g[i] === g; return `<li><span class="wax ${own ? 'own' : ok ? '' : 'miss'}">${own ? HEART : ok ? TICK : DASH}</span><span><span class="nm">${nm(g)}<em>till</em>${nm(i)}</span><small>${own ? 'Din egen klapp' : ok ? 'Du gissade rätt' : 'Du gissade ' + (S.g[i] === S.me ? 'dig själv' : nm(S.g[i]))}</small></span></li>`; }).join('')}</ul>
    <div class="links"><button class="link" data-new>Skriv ny facitkod</button><button class="link" data-f>Fyll i facit</button><button class="link" data-re>Börja om</button></div>`);
  on(v, '[data-again]', () => reveal(truth));
  on(v, '[data-share]', (b) => share(`Jag fick ${n} av ${COUNT} rätt i Hemliga Tomten. ${title}`, '', b));
  on(v, '[data-new]', () => { S.code = S.seen = null; put(); go('play'); });
  on(v, '[data-f]', () => go('facit'));
  on(v, '[data-re]', () => ask('Börja om?', 'Dina gissningar och ditt resultat tas bort.', 'Börja om', restart));
}

/* ================== START ================== */
// Facitlänk (#f=KOD): spara koden men avslöja inget förrän gissningarna är inlåsta.
function readHash() {
  const m = /^#f=(.+)$/.exec(location.hash); if (!m) return;
  const g = decode(m[1]); history.replaceState(null, '', location.pathname + location.search);
  if (g) { S.code = encode(g); put(); mode = 'play'; }
}
addEventListener('hashchange', () => { readHash(); render(); });
readHash(); render();
})();
