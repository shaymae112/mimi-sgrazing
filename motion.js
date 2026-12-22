/* Loading screen and what is particular to each page. */
{
const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* a phone on its side is too short for the pinned scenes, so it gets the simple layout; the film still plays */
const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches, flatNow = () => innerHeight < 480 && innerWidth > innerHeight, flat = flatNow(), calm = quiet || flat, phone = Math.min(innerWidth, screen.width || 9999) <= 820;
let typed = false; addEventListener('input', () => { typed = true; }); addEventListener('orientationchange', () => setTimeout(() => { if (flatNow() !== flat && !typed && !document.querySelector('#o-body')?.offsetParent) location.reload(); }, 350));
root.classList.add('js'); if (calm) root.classList.add('still');
/* write a value only when it changes: the browser then has nothing to redraw */
const put = (e, k, v) => { const m = e._v || (e._v = {}); v = String(v); if (m[k] !== v) { m[k] = v; e.style.setProperty(k, v); } };
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

/* ---------- loading screen ---------- */
const ld = $('#ld');
const write = () => { ld.classList.remove('play'); void ld.offsetWidth; ld.classList.add('play'); };
const picturesReady = () => Promise.race([Promise.all([document.fonts.ready, ...$$('img').filter(i => i.offsetParent && i.getBoundingClientRect().top < innerHeight && !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; }))]), wait(3500)]);
const lift = async () => { await Promise.all([picturesReady(), wait(calm ? 250 : 1250)]); ld.classList.remove('on', 'first'); root.classList.add('ready'); measure(); };
const cover = async () => { root.classList.remove('ready'); ld.classList.remove('play'); ld.classList.add('on'); await wait(calm ? 0 : 460); };
window.MIMI_TURN = async swap => { ld.style.animation = 'none'; await cover(); swap(); if (window.MIMI_WALL) MIMI_WALL.layout(); if (window.MIMI_MENU) MIMI_MENU(); if (window.MIMI_LOOK) MIMI_LOOK(); write(); await lift(); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.origin !== location.origin || (a.pathname === location.pathname && a.hash) || a.getAttribute('href').startsWith('#') || !/^http|^file/.test(a.protocol)) return;
  e.preventDefault(); cover().then(() => { location.href = a.href; });
});
addEventListener('pageshow', e => { if (e.persisted) { ld.classList.remove('on'); root.classList.add('ready'); } });

const glideTo = y => scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
window.MIMI_GO = el => glideTo(scrollY + el.getBoundingClientRect().top - topbar() - 10);
let tb = 0; const topbar = () => tb || (tb = parseFloat(getComputedStyle(root).getPropertyValue('--top'))); addEventListener('resize', () => { tb = 0; });
const pick = (els, y) => { let best = 0, gap = 1e9; els.forEach((e, i) => { const r = e.getBoundingClientRect(), g = Math.abs((r.top + r.bottom) / 2 - y); if (g < gap) { gap = g; best = i; } }); return best; };
const mark = (els, n) => els.forEach((e, i) => e.classList.toggle('on', i === n));
/* clips are fetched only when they are about to be seen, in a lighter version on phones */
const wake = v => { const s = v.dataset.src; if (s) { delete v.dataset.src; v.src = phone ? s.replace('video/', 'video/m/') : s; } return v; };
const roll = v => { if (!calm) wake(v).play().catch(() => {}); };

/* ---------- landing film ---------- */
const land = $('.land'), vid = $('#film');
if (vid) {
  const f = innerWidth <= 820 && !flat ? vid.dataset.tall : vid.dataset.wide, b = $('#playb'); vid.poster = f + '.jpg'; vid.src = f + '.mp4';
  let want = !quiet; const say = () => { b.textContent = want ? 'Pause film' : 'Play film'; }, go = on => { if (on) vid.play().catch(() => {}); else vid.pause(); }; say();
  b.onclick = () => { want = !want; say(); go(want); };
  new IntersectionObserver(l => go(l[l.length - 1].isIntersecting && want)).observe(land);
}
/* short clips elsewhere play only while they can be seen */
const clips = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) roll(x.target); else x.target.pause(); }), { threshold: .2 });
$$('video[data-auto]').forEach(v => clips.observe(v));

/* the film's music. Browsers only allow sound after a visitor taps or clicks, so it waits for that when it has to. */
const sb = $('#sndb');
if (sb) {
  const au = new Audio(); au.preload = 'none'; au.loop = true; au.src = (window.MIMI || {}).filmSound || 'video/film-sound.m4a'; au.volume = 0; let want = !quiet, vol = 0, tm = 0;
  try { if (sessionStorage.getItem('mimi.quiet')) want = false; } catch (e) {}
  const seen = () => { if (document.hidden || !land.offsetParent) return 0; const r = land.getBoundingClientRect(); return clamp((r.bottom - topbar()) / (r.height * .7)) * (choose ? clamp((choose.getBoundingClientRect().top - topbar()) / (innerHeight * .55)) : 1); };
  const say = () => { const on = !au.paused; sb.classList.toggle('on', on); sb.setAttribute('aria-pressed', on); sb.setAttribute('aria-label', on ? 'Turn the sound off' : 'Turn the sound on'); };
  const loop = () => { const t = want ? seen() * .7 : 0; if (au.paused) vol = 0; else vol += (t - vol) * .12; if (!au.paused && Math.abs(t - vol) < .004) vol = t; au.volume = clamp(vol); if (!t && vol < .01 && !au.paused) { au.pause(); say(); } if (t && au.paused) go(); };
  let tried = false; const go = () => { if (tried) return; tried = true; au.play().then(() => { tried = false; say(); }, () => { say(); }); };
  tm = setInterval(loop, 60); au.onpause = say; say();
  sb.onclick = () => { want = au.paused; try { want ? sessionStorage.removeItem('mimi.quiet') : sessionStorage.setItem('mimi.quiet', '1'); } catch (e) {} if (want) { tried = false; go(); } else { vol = 0; au.pause(); say(); } };
  const first = e => { if (e.target.closest && e.target.closest('#sndb')) return; if (!want || !au.paused) return; tried = false; if (seen()) go(); else au.play().then(() => { au.pause(); tried = false; }, () => {}); };
  ['pointerup', 'keydown'].forEach(t => addEventListener(t, first, { once: true }));
}

/* the landing headline: its last word follows what is happening in the film */
const kw = $('#kw');
if (kw && !calm) {
  const T = [[0, 'drizzled'], [3.3, 'scattered'], [4.9, 'torn'], [8.4, 'finished'], [10.25, 'gathered']]; let now = '', first = true;
  const pen = async w => { if (w === now) return; now = w; kw.classList.add('off'); await wait(first ? 0 : 240); first = false; if (w !== now) return; kw.textContent = w; kw.classList.remove('w', 'off'); void kw.offsetWidth; kw.classList.add('w'); };
  const tick = () => { if (!root.classList.contains('ready')) return; let w = T[0][1]; T.forEach(([t, x]) => { if (vid.currentTime >= t) w = x; }); pen(w); };
  setInterval(() => { if (kw.offsetParent) tick(); }, 120);
}

/* ---------- sections that melt into one another ---------- */
const flows = $$('.flow').map(f => ({ f, s: $$('[data-bg]', f).map(e => ({ e, c: e.dataset.bg.match(/\w\w/g).map(h => parseInt(h, 16)) })) }));
if (!calm) flows.forEach(x => x.f.classList.add('live'));
const lead = $('.leadin');
const choose = $('#choose'); let dp = 1;
const drawDoors = () => { if (!choose || calm || !choose.offsetParent) return; const r = choose.getBoundingClientRect(), V = innerHeight; if (r.bottom < -V && dp === 1) return; const q = clamp((topbar() - r.top - V * .06) / (V * .6)); dp = ease(q); if (dp > .4) choose.style.pointerEvents = 'none'; else choose.style.pointerEvents = ''; put(choose, '--dp', dp.toFixed(4)); choose.style.visibility = dp > .995 ? 'hidden' : ''; put(mk, '--dp', ease(clamp(q * 1.15)).toFixed(4)); put(mk, '--dr', ease(clamp((q - .12) / .5)).toFixed(3)); put(mk, '--dl', clamp((q - .55) / .4).toFixed(3)); mk.inert = dp < .5; $('.mk-p', mk).style.visibility = dp > 0 ? '' : 'hidden'; };
const drawFlow = () => {
  if (calm) return; const V = innerHeight;
  flows.forEach(({ f, s }) => {
    if (!f.offsetParent) return; const R = s.map(x => x.e.getBoundingClientRect()); let c = s[0].c;
    s.forEach((x, i) => { put(x.e, '--in', i ? ease(clamp((V * .96 - R[i].top) / (V * .46))).toFixed(3) : 1); put(x.e, '--out', ease(clamp((V * .5 - R[i].bottom) / (V * .42))).toFixed(3)); if (i) { const t = x.e === mk ? dp : ease(clamp((V * .98 - R[i].top) / (V * .6))); if (t > 0) c = t >= 1 ? x.c : c.map((v, k) => mix(v, x.c[k], t)); } });
    const bg = `rgb(${c.map(Math.round)})`; if (f._bg !== bg) { f._bg = bg; f.style.backgroundColor = bg; }
  });
  if (lead && lead.offsetParent) put(land, '--lv', ease(clamp(-lead.getBoundingClientRect().top / V)).toFixed(3));
};

/* ---------- home: a real photograph that fills up, one piece at a time ---------- */
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }), script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const mk = $('#mk'), sc = $('#sc'), PH = [1548, 2100], BC = [.4476, .6127];      /* photo size, and where the middle of the board sits in it */
let bits = null, mkp = -1, view = null, B3 = null, q3 = null, r3 = 0, last3 = ''; const ORD = [['brie', 'blue', 'gouda', 'cheddar', 'feta'], ['bresa', 'bresb', 'salami'], ['grapes', 'figs', 'olives'], ['nuts']];
if (mk) {
  const cv = $('#b3'), ORDER = ORD;
  const start = async () => { try { await script('pieces.js'); const M = window.MIMI_PIECES.m.map((r, i) => ({ tag: r[0], x: r[1], y: r[2], w: r[3], h: r[4], u: r[5], v: r[6], solid: r[7], n: i }));
      ORDER.forEach((tags, st) => { const slot = .165 / tags.length; tags.forEach((t, k) => { const L = M.filter(o => o.tag === t && !o.solid), at = .05 + st * .195 + k * slot; L.sort((p, q) => (p.y - q.y) * .4 + (p.x - q.x) * .6); L.forEach((o, i) => { o.from = at + i / L.length * slot * .85; o.len = .06; }); M.filter(o => o.tag === t && o.solid).forEach(o => { o.from = at + slot * .85 + .055; o.len = .03; }); }); });
      const plain = async () => { mk.classList.remove('g3'); B3 = null; const [a, s] = await Promise.all([load('cut/pieces.webp'), load('cut/shade.webp')]); bits = { a, s, M, x: cv.getContext('2d') }; mkp = -1; ask(); };
      try { await script('board3.js'); B3 = await window.MIMI_BOARD3($('#g3'), load, M); } catch (e) { B3 = null; }
      if (!B3) return plain(); $('#g3').addEventListener('gone', plain); bits = { M }; mk.classList.add('g3'); ask(); } catch (e) {} };
  if (!calm) new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: '1400px' }).observe(mk);
}
/* where each kind of food lands, for the line that ties the words to it */
let shots = null, foc = [.45, .6];
const route = () => { const l = [[0, BC[0], BC[1]]]; ORD.forEach((tags, st) => { const slot = .165 / tags.length; tags.forEach((t, k) => { const L = bits.M.filter(o => o.tag === t); let a = 0, x = 0, y = 0; L.forEach(o => { const n = o.w * o.h; a += n; x += (o.x + o.w / 2) * n; y += (o.y + o.h / 2) * n; }); if (a) l.push([.05 + st * .195 + (k + .55) * slot, x / a / PH[0], y / a / PH[1]]); }); }); return l; };
const aim = p => { if (!bits) return BC; if (!shots) shots = route(); let i = 0; while (i < shots.length - 1 && shots[i + 1][0] <= p) i++; const a = shots[i], b = shots[i + 1] || a, t = b === a ? 0 : ease(clamp((p - a[0]) / (b[0] - a[0]))); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
const frame = (q, p = 1) => {
  const r = $('.mk-r', mk), w = r.clientWidth, h = r.clientHeight, wide = innerWidth > 820, W = wide ? Math.min(w, Math.max(h * .97 / .855, Math.min(w * .8, h * 1.03 / .855))) : Math.min(w * 1.1, h * .97 / .855), H = W * PH[1] / PH[0], f = aim(p);
  foc = f; sc.style.width = W + 'px'; sc.style.height = H + 'px';
  /* the whole board stays in view from the first piece to the last; at the end it eases back to show the honey and bread */
  const pin = (y, s) => s < h ? h - s : Math.min(0, Math.max(h - s, y)), a = [wide ? w - W : w * .5 - W * BC[0], pin(h * .5 - H * BC[1], H), 1], k = wide ? .86 : Math.min(1, Math.max(h / H, w / W)), b = [wide ? w - W * k : w * .5 - W * k * .5, pin(h - H * k, H * k), k];
  view = a.map((v, i) => mix(v, b[i], q)); sc.style.transform = `translate(${view[0].toFixed(1)}px,${view[1].toFixed(1)}px) scale(${view[2].toFixed(4)})`; const cv = $('#b3'), px = Math.min(PH[0], Math.round(W * Math.min(2, devicePixelRatio || 1))); if (cv.width !== px) { cv.width = px; cv.height = Math.round(px * PH[1] / PH[0]); return true; } return false;
};
const paint = p => {
  const { a, s, M, x } = bits, k = x.canvas.width / PH[0]; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.imageSmoothingQuality = 'high';
  const put = (im, z, o, sc, cx, cy, rot, al) => { x.globalAlpha = al; const c = Math.cos(rot) * sc * k, n = Math.sin(rot) * sc * k; x.setTransform(c, n, -n, c, cx * k, cy * k); x.drawImage(im, o.u / z, o.v / z, o.w / z, o.h / z, -o.w / 2, -o.h / 2, o.w, o.h); };
  M.forEach(o => { const t = clamp((p - o.from) / o.len); if (!t || !o.solid) return; put(a, 1, o, 1, o.x + o.w / 2, o.y + o.h / 2, 0, t); });
  const live = M.filter(o => !o.solid && p > o.from).map(o => { const t = clamp((p - o.from) / o.len), q = 1 - t * t, sgn = o.n % 2 ? 1 : -1; return { o, q, cx: o.x + o.w / 2 - q * 60, cy: o.y + o.h / 2 - q * 330, sc: 1 + q * .75, rot: q * .9 * sgn, al: clamp(t * 5) }; });
  live.forEach(l => put(s, 4, l.o, 1.03 + l.q * .5, l.o.x + l.o.w / 2 + 7 + l.q * 90, l.o.y + l.o.h / 2 + 9 + l.q * 70, l.rot, l.al * mix(.55, .16, l.q)));
  live.sort((m, n) => m.q - n.q).forEach(l => put(a, 1, l.o, l.sc, l.cx, l.cy, l.rot, l.al));
};
/* a fine line ties the words to the food being placed */
const line = () => {
  const L = $('.lead-l', mk), s = mk.dataset.s | 0, who = s && s < 5 ? foc : 0, ok = who && bits && innerWidth > 820; L.classList.toggle('on', !!ok); if (!ok) return;
  const f = $('.mk-p', mk).getBoundingClientRect(), c = sc.getBoundingClientRect(), h = $('.mk-t>.on h2', mk), t = document.createRange(); t.selectNodeContents(h); const r = t.getBoundingClientRect(), g = B3 && B3.at(who[0], who[1]), X = g ? g[0] : c.left - f.left + who[0] * c.width, Y = g ? g[1] : c.top - f.top + who[1] * c.height, x0 = r.right - f.left + 18, y0 = r.bottom - f.top - 20 - new DOMMatrix(getComputedStyle(h.parentNode).transform).m42;
  $('path', L).setAttribute('d', `M${x0} ${y0}C${mix(x0, X, .5)} ${y0} ${mix(x0, X, .5)} ${Y} ${X} ${Y}`); $('circle', L).setAttribute('cx', X); $('circle', L).setAttribute('cy', Y);
};
/* the 3D board follows the scroll with a little give, so the food falls instead of jumping */
const draw3 = () => {
  r3 = 0; if (!B3 || !mk.offsetParent) return; const b = $('.mk-p', mk), w = b.clientWidth, h = b.clientHeight, wide = innerWidth > 820, L = $('.mk-l', mk);
  if (q3 === null) q3 = want3; q3 += (want3 - q3) * .17; if (Math.abs(want3 - q3) < .0004) q3 = want3;
  const t = ease(clamp(q3 / .86)), key = [w, h, q3.toFixed(4)].join(); if (key !== last3) { last3 = key; B3.view(w, h, wide ? mix(40, 23, t) : mix(33, 15, t), wide ? L.offsetLeft + L.offsetWidth + 14 : 0); B3.draw(q3, clamp((q3 - .895) / .05)); put(b, '--re', Math.max(0, w - B3.edge()).toFixed(0) + 'px'); if (!wide) put(b, '--ph', Math.max(196, B3.at(.5, 0, 0)[1]).toFixed(0) + 'px'); foc = aim(q3); line(); }
  if (q3 !== want3) r3 = requestAnimationFrame(draw3);
};
let want3 = 0;
const drawMk = () => {
  if (!mk || !mk.offsetParent) return; if (calm) { frame(0); return; } const r = mk.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const lead0 = innerHeight * .62, p = clamp((topbar() - r.top - lead0) / (mk.offsetHeight - innerHeight + topbar() - lead0)), sized = B3 ? false : frame(ease(clamp((p - .7) / .2)), p); if (B3) { want3 = p; if (!r3) r3 = requestAnimationFrame(draw3); }
  if (bits && !B3 && (p !== mkp || sized)) { mkp = p; paint(p); } put(sc, '--full', bits ? clamp((p - .84) / .05).toFixed(3) : 0);
  const s = p < .045 ? 0 : p > .88 ? 5 : Math.min(4, 1 + Math.floor((p - .045) / .195)); if (mk.dataset.s !== String(s)) { $('.lead-l', mk).classList.add('hold'); clearTimeout(mk.t); mk.t = setTimeout(() => { $('.lead-l', mk).classList.remove('hold'); line(); }, 950); } mk.dataset.s = s; $$('.mk-t>div', mk).forEach((d, i) => { d.classList.toggle('on', i === s); d.classList.toggle('gone', i < s); }); $$('.mk-s li', mk).forEach((l, i) => l.classList.toggle('on', i < s)); line();
};

/* ---------- home: cards, book, gallery, gathering ---------- */
const fan = $('#fan'); if (fan) new IntersectionObserver(l => l.forEach(x => fan.classList.toggle('open', x.isIntersecting)), { threshold: innerWidth > 820 ? .45 : .05 }).observe(fan);
const through = e => { const r = e.getBoundingClientRect(); return r.top > innerHeight || r.bottom < 0 ? -1 : clamp((topbar() - r.top) / (e.offsetHeight - innerHeight + topbar())); };
const book = $('#book');
const drawBook = () => { if (!book || calm || !book.offsetParent) return; const p = through(book); if (p < 0) return; const w = $('.bookw', book); put(w, '--op', ease(clamp(p / .16)).toFixed(3)); $$('.leaf:not(.last-l)', book).forEach((l, i) => { const f = ease(clamp((p - .03 - i * .23) / .15)); put(l, '--f', f.toFixed(4)); l.classList.toggle('past', f > .5); }); };
const zoom = $('#zoom');
const drawZoom = () => { if (!zoom || calm || !zoom.offsetParent) return; const p = through(zoom); if (p < 0) return; const z = $('.z0', zoom), b = $('.zoom-p', zoom), q = 1 - ease(clamp((p - .08) / .72)), full = Math.max(b.clientWidth / z.offsetWidth, b.clientHeight / z.offsetHeight) * 1.01, r = zoom.getBoundingClientRect(); put(zoom, '--zs', (1 + (full - 1) * q).toFixed(4)); put(zoom, '--zq', q.toFixed(4)); put(zoom, '--zt', clamp((q - .55) / .4).toFixed(3)); put(zoom, '--zin', ease(clamp((innerHeight - r.top) / (innerHeight * .75))).toFixed(3)); };
const gath = $('#gath');
const drawGath = () => { if (!gath || calm || !gath.offsetParent) return; const r = gath.getBoundingClientRect(); if (r.top > innerHeight) return; put($('.gi', gath), '--far', (1 - ease(clamp((innerHeight - r.top) / (innerHeight * .8)))).toFixed(4)); };
if (gath && !calm) gath.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const g = $('.gi', gath); put(g, '--gx', (e.clientX / innerWidth - .5).toFixed(3)); put(g, '--gy', (e.clientY / innerHeight - .5).toFixed(3)); });

/* ---------- our story: a line that winds down past each chapter ---------- */
const vt = $('#vt'); let vlen = 0, vw = 0, vpts = [];
const layLine = () => {
  const W = vt.clientWidth, T = vt.getBoundingClientRect().top, small = W < 760, pts = [[W * .5, 0]];
  $$('.vc,.vq,.vend', vt).forEach((e, i) => { const r = e.getBoundingClientRect(), y = r.top - T; if (e.matches('.vc')) { const rv = e.classList.contains('rv'); pts.push([W * (small ? (rv ? .9 : .1) : .5 + (rv ? .035 : -.035)), y + r.height * .5]); } else if (e.matches('.vq')) { pts.push([W * .07, y + r.height * .25]); pts.push([W * .07, y + r.height * .8]); } else pts.push([W * .5, y + r.height * .55]); });
  let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = (b[1] - a[1]) * .5, sw = small ? 0 : W * .05 * (i % 2 ? 1 : -1); d += `C${a[0] + sw} ${a[1] + k} ${b[0] + sw} ${b[1] - k} ${b[0]} ${b[1]}`; }
  const s = $('.vline', vt); s.setAttribute('viewBox', `0 0 ${W} ${vt.offsetHeight}`); const pa = $('path', s); pa.setAttribute('d', d); vlen = pa.getTotalLength(); vw = W * 1e5 + vt.offsetHeight; pa.style.strokeDasharray = vlen; const N = 260; vpts = Array.from({ length: N + 1 }, (_, i) => { const q = pa.getPointAtLength(vlen * i / N); return [vlen * i / N, q.x, q.y]; });
};
const drawVt = () => {
  if (!vt || !vt.offsetParent) return; if (vw !== vt.clientWidth * 1e5 + vt.offsetHeight) layLine(); const pa = $('.vline path', vt), c = $('.vline circle', vt), T = vt.getBoundingClientRect().top; if (calm) { pa.style.strokeDashoffset = 0; return; }
  const y = innerHeight * .62 - T; let i = 0; while (i < vpts.length - 2 && vpts[i + 1][2] < y) i++; const A = vpts[i], B = vpts[i + 1], t = clamp((y - A[2]) / Math.max(.01, B[2] - A[2])), a = mix(A[0], B[0], t); pa.style.strokeDashoffset = (vlen - a).toFixed(1); c.setAttribute('cx', mix(A[1], B[1], t).toFixed(1)); c.setAttribute('cy', mix(A[2], B[2], t).toFixed(1));
  const on = $$('[data-bg="#5A1F22"]', vt).some(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight * .62 && r.bottom > innerHeight * .3; }); $('.vline', vt).style.stroke = on ? '#D8C8AE' : ''; c.style.fill = on ? '#D8C8AE' : '';
};

/* ---------- menu: the carousel ---------- */
const ring = $('#ring');
if (ring) {
  let at = 0, rot = 0; const C = $$('.rc', ring), I = $$('.ri'), inn = $('.ring-in', ring);
  const set = (n, tell = true) => { n = (n + 6) % 6; let d = n - at; if (d > 3) d -= 6; if (d < -3) d += 6; rot -= d * 60; at = n; put(inn, '--rot', rot); C.forEach((c, i) => { c.classList.toggle('on', i === n); c.tabIndex = i === n ? 0 : -1; }); mark(I, n); if (tell && window.MIMI_TAB) window.MIMI_TAB($$('.mbar a')[n].getAttribute('href').slice(1)); };
  window.MIMI_RING = n => { if (n !== at) set(n, false); }; set(0, false);
  $('#r-prev').onclick = () => set(at - 1); $('#r-next').onclick = () => set(at + 1);
  let x0 = null, moved = false; ring.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; }); addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) { moved = true; set(at + (d < 0 ? 1 : -1)); } });
  ring.addEventListener('dragstart', e => e.preventDefault());
  C.forEach((c, i) => { c.onclick = () => { if (moved) { moved = false; return; } if (i === at) MIMI_GO($('#m-details')); else set(i); }; });
  ring.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); set(at + d); C[at].focus({ preventScroll: true }); } });
}

/* ---------- a board that shows what has been chosen: menu and order pages ---------- */
const LOOKS = { Brie: ['brie'], Camembert: ['brie', 'camembert'], Gouda: ['gouda'], Emmental: ['gouda', 'emmental'], Manchego: ['gouda', 'manchego'], Cheddar: ['cheddar'], 'Goat cheese': ['goat'], 'Blue cheese': ['blue', 'blue2'], Bresaola: ['bresb'], 'Paprika salami': ['salami'], 'Smoked turkey': ['bresa', 'turkey'], 'Smoked beef': ['bresa', 'beef'] };
const SPOT = { goat: [.3, -.17], cheddar: [.36, .66], gouda: [-.42, .6], brie: [-.62, -.42], blue: [-.76, .3], salami: [-.2, .27], bresb: [.76, .1], bresa: [.12, -.7], mid: [-.28, -.24] };
const SIDE = { Grapes: 'grapes', Blueberries: 'berries', Nuts: 'nuts', Olives: 'olives', Honey: 'honey' };
const plan = s => {
  const out = [], free = new Set(Object.keys(SPOT)), names = [...s.cheeses, ...(s.kind === 'c' ? s.colds : [])], later = [];
  const hasG = s.acc.includes('Grapes'); if (hasG) free.delete('mid');
  names.forEach(n => { const l = LOOKS[n]; if (!l) return; if (free.has(l[0]) && !l[1]) { free.delete(l[0]); out.push({ key: n, vis: l[0], label: n, spot: SPOT[l[0]] }); } else later.push([n, l]); });
  later.forEach(([n, l]) => { let k = free.has(l[0]) ? l[0] : [...free][0]; if (!k) return; free.delete(k); const home = k === l[0]; out.push({ key: n + (home ? '' : '@' + k), vis: l[0], tint: l[1], label: n, spot: SPOT[k], at: home ? null : SPOT[k], turn: home ? 0 : 1.9, sc: home ? 1 : .8 }); });
  s.acc.forEach(a => { if (SIDE[a]) out.push({ key: '+' + a, vis: SIDE[a] }); }); return out;
};
const CUT = {"brie":[["p-brie",9.88,9.37,33.73,42.46]],"blue":[["p-blue",2.27,28.09,22.42,43.52]],"gouda":[["p-gouda",8.09,59.44,34.32,31.55]],"cheddar":[["p-cheddar",43.21,61.95,37.1,37.43]],"goat":[["p-fetaonly",45.33,23.92,41.66,43.38]],"bresa":[["p-bresa",41.09,3.82,37.23,27.71]],"bresb":[["p-bresb",74.69,35.03,22.02,45.5]],"salami":[["p-salami",12.26,42.57,46.49,36.31]],"grapes":[["p-grapes",17.75,10.76,44.97,48.15],["p-grapes2",46.98,53.29,25.13,24.01]],"nuts":[["p-nuts",62.98,13.01,28.44,28.7],["p-nuts2",37.39,34.9,18.39,22.95],["p-nuts3",64.11,55.93,19.44,17.53]],"olives":[["p-olives",45.79,24.39,38.82,39.95]]};
CUT.honey = [['p-honey', -6, -9, 27, 25]]; CUT.berries = [[46, 40, 9], [20, 47, 8], [66, 74, 8], [44, 78, 9], [82, 42, 7]].map(([x, y, w]) => ['p-berries', x, y, w, w * 1.05]);
const TONE = { camembert: 'sepia(.16) brightness(1.05)', emmental: 'brightness(1.12) saturate(.7)', manchego: 'sepia(.4) brightness(.98) saturate(.75)', blue2: 'grayscale(.85) brightness(1.35) contrast(1.05)', turkey: 'saturate(.42) brightness(1.75) sepia(.25)', beef: 'saturate(.55) brightness(.72) sepia(.35)' };
window.MIMI_PLATE = box => {
  const w = document.createElement('div'); w.className = 'pl8'; w.setAttribute('role', 'img'); w.innerHTML = '<img class="bd" src="img/board-empty.jpg" alt="" style="left:3.99%;top:-35.27%;width:102.38%">'; const have = {};
  const fit = () => put(w, '--ph', box.clientHeight + 'px'); const ro = new ResizeObserver(fit); box.append(w); ro.observe(box); fit();
  return { set(s) {
    const L = plan(s), want = new Set(L.map(o => o.key)); w.setAttribute('aria-label', 'Your board: ' + (L.filter(o => o.label).map(o => o.label).join(', ') || 'nothing chosen yet'));
    Object.keys(have).forEach(k => { if (!want.has(k)) { have[k].forEach(e => { e.classList.add('up'); e.classList.remove('on'); setTimeout(() => e.remove(), 400); }); delete have[k]; } });
    let n = 0; L.forEach(o => { if (have[o.key]) return; const E = have[o.key] = [], C = CUT[o.vis]; C.forEach(([f, x, y, cw, ch]) => { const e = new Image(); e.src = 'cut/' + f + '.webp'; e.alt = ''; e.className = 'sp up'; if (o.at) { x = 50 + o.at[0] * 50 - cw / 2; y = 50 + o.at[1] * 50 - ch / 2; put(e, '--r', o.turn * 57 + 'deg'); put(e, '--k', o.sc); } e.style.cssText += `;left:${x}%;top:${y}%;width:${cw}%;height:${ch}%;z-index:${{ grapes: 4, nuts: 5, olives: 3, berries: 6, honey: 7 }[o.vis] || 2};transition-delay:${n++ * 45}ms`; if (o.tint) e.style.filter = TONE[o.tint]; w.append(e); E.push(e); });
      if (o.label) { const t = document.createElement('span'); t.className = 'tg'; t.textContent = o.label; t.style.cssText = `left:${50 + o.spot[0] * 50}%;top:${50 + o.spot[1] * 50}%;z-index:9`; w.append(t); E.push(t); } });
    void w.offsetWidth; Object.values(have).flat().forEach(e => { e.classList.remove('up'); if (e.classList.contains('tg')) setTimeout(() => e.classList.add('on'), 500); });
  }, move(to) { if (to !== box) { ro.unobserve(box); box = to; box.append(w); ro.observe(box); fit(); } } };
};

/* ---------- catering ---------- */
const g3 = $('#go3'); if (g3) { const A = $$('.g3-l a', g3), I = $$('.g3-p img', g3), on = n => { mark(A, n); mark(I, n); }; A.forEach((a, i) => { a.addEventListener('pointerenter', () => on(i)); a.addEventListener('focus', () => on(i)); }); }
const hw = $$('.hw li'); if (hw.length) { let n = 0, see = false; mark(hw, 0); if (!calm) { new IntersectionObserver(l => { see = l[l.length - 1].isIntersecting; }, { threshold: .4 }).observe(hw[0].parentNode); setInterval(() => { if (see) mark(hw, n = (n + 1) % 4); }, 2600); } }

/* ---------- gallery: take the board apart ---------- */
const ap = $('#apart');
if (ap) {
  const B = $('.ap-b', ap), I = $$('img', B), K = $$('[data-p]', ap), D = $('#ap-d'), rest = D.textContent; let maps = null;
  I.forEach(i => { const x = parseFloat(i.style.left) + parseFloat(i.style.width) / 2 - 50, y = parseFloat(i.style.top) + parseFloat(i.style.height) / 2 - 50, w = parseFloat(i.style.width), h = parseFloat(i.style.height); put(i, '--ox', (x * 34 / w).toFixed(0)); put(i, '--oy', (y * 34 / h).toFixed(0)); });
  const lift = k => { K.forEach(b => b.setAttribute('aria-pressed', b === k)); const n = k ? k.dataset.p.split(' ') : []; I.forEach(i => i.classList.toggle('up', n.includes(i.dataset.n))); B.classList.toggle('dim', !!k); if (k) B.classList.remove('out'); D.textContent = k ? k.textContent + '. ' + k.dataset.d : rest; if (k) $('#ap-x').textContent = 'Take it all apart'; };
  K.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.onclick = () => lift(b.getAttribute('aria-pressed') === 'true' ? null : b); });
  /* which piece is under the pointer: read from the cut-outs themselves */
  const load = () => { maps = I.map(i => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d', { willReadFrequently: true }); try { x.drawImage(i, 0, 0, 64, 64); return x.getImageData(0, 0, 64, 64).data; } catch (e) { return null; } }); };
  const at = e => { if (!maps) load(); const r = B.getBoundingClientRect(), X = (e.clientX - r.left) / r.width * 100, Y = (e.clientY - r.top) / r.height * 100; for (let n = I.length - 1; n > 0; n--) { const s = I[n].style, u = (X - parseFloat(s.left)) / parseFloat(s.width), v = (Y - parseFloat(s.top)) / parseFloat(s.height); if (u >= 0 && u < 1 && v >= 0 && v < 1 && maps[n] && maps[n][((v * 64 | 0) * 64 + (u * 64 | 0)) * 4 + 3] > 170) return K.find(b => b.dataset.p.split(' ').includes(I[n].dataset.n)); } return null; };
  let was; B.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || B.classList.contains('out')) return; const k = at(e); B.style.cursor = k ? 'pointer' : ''; if (k !== was) { was = k; lift(k || null); } }); B.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && was) { was = null; lift(null); } }); B.addEventListener('click', e => { const k = at(e); if (k) lift(k); });
  $('#ap-x').onclick = () => { lift(null); const o = B.classList.toggle('out'); $('#ap-x').textContent = o ? 'Put it back together' : 'Take it all apart'; };
}
const gh = $('.ghero'); if (gh && !calm) gh.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const p = $('.gh-p', gh); put(p, '--mx', (e.clientX / innerWidth - .5).toFixed(3)); put(p, '--my', (e.clientY / innerHeight - .5).toFixed(3)); });
if ($('#g-mix')) $('#g-mix').onclick = () => { const G = $('#gal'), L = $$('.gp', G); window.MIMI_WALL.mix(L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])); };

/* ---------- questions: cards that turn over ---------- */
const fq = $('#fq-g');
if (fq) {
  const C = $$('.fcard', fq), T = $$('#fq-t button'), q = $('#fq-q'); let g = 'all';
  const turn = (c, on) => { c.classList.toggle('open', on); $('.ff', c).setAttribute('aria-expanded', on); $('.fb', c).inert = !on; };
  C.filter(c => $('.ff', c)).forEach(c => { turn(c, false); $('.ff', c).onclick = () => { C.forEach(x => { if (x !== c && x.classList.contains('open')) turn(x, false); }); turn(c, true); }; $('.fb', c).onclick = e => { if (!e.target.closest('a')) { turn(c, false); $('.ff', c).focus({ preventScroll: true }); } }; c.addEventListener('keydown', e => { if (e.key === 'Escape') { turn(c, false); $('.ff', c).focus(); } }); });
  const show = () => { const w = q.value.trim().toLowerCase(); let n = 0; C.forEach(c => { const hit = (g === 'all' || c.dataset.g === g) && (!w || (!c.classList.contains('pic') && c.textContent.toLowerCase().includes(w))); c.hidden = !hit; if (hit) { put(c, '--o', n++); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; } }); $('#fq-0').hidden = n > 0; T.forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g)); };
  T.forEach(b => { b.onclick = () => { g = b.dataset.g; show(); }; }); q.oninput = () => { g = 'all'; show(); }; show();
}

/* ---------- gallery: even rows, every photo whole ---------- */
const wall = $('#wall');
if (wall) {
  const gal = $('#gal'), all = $$('.gp', gal), more = $('#g-more'); let open = false;
  const layout = () => {
    if (!wall.offsetParent) return; const W = gal.clientWidth, big = innerWidth > 820, g = big ? 16 : 10, want = big ? Math.min(620, Math.max(430, W * .37)) : W * .72, fit = all.filter(b => !b.dataset.off), cap = open ? 99 : big ? 9 : 7, list = fit.slice(0, cap);
    all.forEach(b => { b.hidden = !list.includes(b); }); more.hidden = fit.length <= cap; const ar = list.map(b => { const m = $('img', b); return m.getAttribute('width') / m.getAttribute('height'); });
    const sum = ar.reduce((a, b) => a + b, 0), rows = Math.max(1, Math.round(sum * want / W)), goal = sum / rows; let y = 0, i = 0, used = 0;
    for (let r = 0; r < rows; r++) {
      const row = []; let s = 0; while (i < list.length && (row.length === 0 || r === rows - 1 || used + s + ar[i] / 2 <= goal * (r + 1))) { row.push(i); s += ar[i]; i++; }
      if (!row.length) break; used += s; let h = (W - g * (row.length - 1)) / s; h = Math.min(h, want * 1.5); let x = (W - (s * h + g * (row.length - 1))) / 2; row.forEach(n => { list[n].style.cssText = `left:${x}px;top:${y}px;width:${ar[n] * h}px;height:${h}px`; x += ar[n] * h + g; }); y += h + g;
    }
    gal.style.height = y - g + 'px';
  };
  more.onclick = () => { open = true; layout(); };
  window.MIMI_WALL = { layout, mix: l => { all.splice(0, all.length, ...l); layout(); } }; addEventListener('resize', layout);
}

/* ---------- small print ---------- */
$$('.legal').forEach(l => $$('h2', l).forEach(h => { const a = document.createElement('a'); a.href = '#'; a.textContent = h.textContent; a.onclick = e => { e.preventDefault(); glideTo(scrollY + h.getBoundingClientRect().top - topbar() - 40); }; $('.idx', l).append(a); }));

/* ---------- contact: the phone scrolls the page, then plays the reels ---------- */
const call = $('#call'); let playing = -2;
if (call) {
  $$('.rl', call).forEach((r, i) => put(r, '--i', i)); let st = 0, r = 0, o = 0, gy = 0, t0 = 0, see = false; const g = $('.igin', call), scr = $('.scr', call);
  const next = n => { st = n; t0 = performance.now(); };
  $('.iggrid', call).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { next(+b.dataset.reel); if (calm) showReel(st - 1, 1); } }); $('.reelbox', call).addEventListener('click', () => { next(st < 4 && st ? st + 1 : 0); if (calm) showReel(-1, 0); });
  new IntersectionObserver(l => { see = l[l.length - 1].isIntersecting; if (see) { t0 = performance.now(); requestAnimationFrame(run); } else { $$('video', call).forEach(v => v.pause()); playing = -2; } }, { threshold: .15 }).observe(call);
  const run = t => { if (!see || calm) return; if (t - t0 > (st ? 5200 : 4200)) next((st + 1) % 5); const room = Math.max(0, g.scrollHeight - scr.clientHeight), k = clamp((t - t0) / 4000); gy += ((st ? gy : -room * Math.sin(k * Math.PI)) - gy) * .08; put(g, '--gy', gy.toFixed(1)); o += ((st ? 1 : 0) - o) * .09; if (o < .004) o = 0; const want = Math.max(0, st - 1); if (o < .02) r = want; r += (want - r) * .1; showReel(r, o); requestAnimationFrame(run); };
}
const showReel = (r, open) => {
  const box = $('.reelbox', call), scr = $('.scr', call), W = scr.clientWidth, H = scr.clientHeight, tile = $('.iggrid button', call), g = $('.igin', call), y = parseFloat(g.style.getPropertyValue('--gy')) || 0;
  const tl = tile.offsetLeft, tt = tile.offsetTop + g.offsetTop + y, tw = tile.offsetWidth, th = tile.offsetHeight, e = ease(clamp(open));
  box.style.visibility = open > 0 ? 'visible' : 'hidden';
  [['--c1', tt], ['--c2', W - tl - tw], ['--c3', H - tt - th], ['--c4', tl]].forEach(([k, v]) => put(box, k, mix(Math.max(0, v), 0, e).toFixed(1) + 'px'));
  if (r >= 0) put(box, '--r', r.toFixed(3));
  const now = open > 0 ? Math.round(Math.max(0, r)) : -1;
  if (now !== playing) { playing = now; $$('video', call).forEach((v, i) => { if (i === now && (!calm || open)) wake(v).play().catch(() => {}); else v.pause(); }); }
};
/* ---------- scrolling ---------- */
let queued = false; const bar0 = $('.top') && $('.top').appendChild(Object.assign(document.createElement('i'), { className: 'readln' }));
const measure = () => {
  queued = false; if (bar0) bar0.style.transform = `scaleX(${clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4)})`;
  root.classList.toggle('over', !!land && !!land.offsetParent && (lead ? $('.over-land').getBoundingClientRect().top : land.getBoundingClientRect().bottom) > topbar() + 10);
  drawDoors(); drawFlow(); drawMk(); drawBook(); drawZoom(); drawGath(); drawVt();
};
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(measure); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);

/* ---------- menu: tabs that turn like pages ---------- */
const bar = $('.mbar');
if (bar) {
  const T = $$('a', bar), D = T.map(t => $(t.getAttribute('href'))), pans = $('.pans'), foot = $('.turn'), row = $('.wrap', bar); let at = 0, busy = false;
  row.setAttribute('role', 'tablist'); T.forEach((t, i) => { t.setAttribute('role', 'tab'); t.id = 'tab-' + i; t.setAttribute('aria-controls', D[i].id); D[i].setAttribute('role', 'tabpanel'); D[i].setAttribute('aria-labelledby', t.id); $$('.tx>*,tbody tr', D[i]).forEach((e, n) => put(e, '--i', n)); });
  const label = () => {
    setTimeout(() => { if (window.MIMI_MENU) window.MIMI_MENU(); }, 380);
    if (window.MIMI_RING) window.MIMI_RING(at);
    T.forEach((t, i) => { t.setAttribute('aria-selected', i === at); t.tabIndex = i === at ? 0 : -1; });
    row.scrollTo({ left: T[at].offsetLeft - (row.clientWidth - T[at].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    const arrow = '<svg viewBox="0 0 44 14" aria-hidden="true"><path d="M0 7h42M36 1l6 6-6 6"/></svg>', [a, b] = $$('button', foot);
    a.hidden = at === 0; b.hidden = at === T.length - 1; if (at) a.innerHTML = arrow + '<span>' + T[at - 1].textContent.trim() + '</span>'; if (at < T.length - 1) b.innerHTML = '<span>' + T[at + 1].textContent.trim() + '</span>' + arrow;
  };
  /* links elsewhere can open a category directly */
  const openTab = id => { const n = D.findIndex(d => d.id === id); if (n < 0) return; at = n; D.forEach((d, i) => { d.hidden = i !== n; d.classList.remove('in', 'out'); }); label(); };
  const turn = async n => {
    if (busy || n === at || n < 0 || n >= T.length) return; busy = true;
    put(pans, '--dir', n > at ? 1 : -1); const old = D[at], now = D[n]; at = n; label();
    const y = pans.getBoundingClientRect().top - bar.offsetHeight - bar.getBoundingClientRect().top;
    if (y < -4) glideTo(scrollY + pans.getBoundingClientRect().top - bar.offsetHeight - parseFloat(getComputedStyle(root).getPropertyValue('--top')));
    old.classList.remove('in'); old.classList.add('out'); await wait(calm ? 0 : 320); old.hidden = true; old.classList.remove('out');
    now.hidden = false; now.classList.add('in'); busy = false; ask();
  };
  D.forEach((d, i) => { d.hidden = i !== 0; }); label();
  let want = location.hash.slice(1); try { want = sessionStorage.getItem('mimi.tab') || want; sessionStorage.removeItem('mimi.tab'); } catch (e) {} openTab(want); window.MIMI_TAB = openTab;
  bar.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); turn(T.indexOf(a)); } });
  bar.addEventListener('keydown', e => { const n = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: T.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const go = clamp(n, 0, T.length - 1); turn(go); T[go].focus({ preventScroll: true }); });
  foot.addEventListener('click', e => { const b = e.target.closest('button'); if (b) turn(at + (b === foot.firstElementChild ? -1 : 1)); });
  let sx = 0, sy = 0; pans.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  pans.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) turn(at + (dx < 0 ? 1 : -1)); }, { passive: true });
}

document.addEventListener('click', e => { const a = e.target.closest('[data-tab]'); if (!a) return; if (window.MIMI_TAB) window.MIMI_TAB(a.dataset.tab); else try { sessionStorage.setItem('mimi.tab', a.dataset.tab); } catch (x) {} }, true);
if (window.MIMI_WALL) MIMI_WALL.layout(); if (window.MIMI_MENU) MIMI_MENU(); if (window.MIMI_LOOK) MIMI_LOOK(); measure(); write(); lift();
/* ---------- catering: photographs land on the wall one by one, then part to make way for the enquiry card ---------- */
const wl = $('#wl');
if (wl) {
  const st = $('.wl-s', wl), B = $$('.wl-g button', wl), form = $('#quote'), big = () => $('.big', wl); let k = 0, raf = null;
  const shut = () => { const b = big(); if (b) { b.classList.remove('big'); b.style.removeProperty('--bt'); if (b._v) delete b._v['--bt']; st.classList.remove('has'); } };
  const open = b => { const was = big(); shut(); if (was === b) return; const S = st.getBoundingClientRect(), r = b.getBoundingClientRect(), s = Math.min(S.width * .86 / b.offsetWidth, (S.height - 90) / b.offsetHeight, 2.6); let x = 0, y = 0, o = b; while (o && o !== st) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; } put(b, '--bt', `translate(${(S.width / 2 - x - b.offsetWidth / 2).toFixed(1)}px,${((S.height - 34) / 2 - y - b.offsetHeight / 2).toFixed(1)}px) scale(${s.toFixed(3)})`); put(b, '--bs', (1 / s).toFixed(3)); b.classList.add('big'); st.classList.add('has'); };
  B.forEach(b => b.addEventListener('click', () => open(b))); st.addEventListener('click', e => { if (!e.target.closest('button')) shut(); }); addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  if (!calm) {
    /* where each photograph comes from, and which way it leaves */
    const IN = [[-30, 90, -14], [-20, 110, 10], [0, 120, -9], [16, 115, 12], [34, 95, -12]], OUT = [[-.62, -.10, -9], [-.62, .16, 8], [-.365, .02, -10], [.345, -.04, 9], [.62, .08, -9]];
    const place = () => {
      const S = st.getBoundingClientRect(), a = clamp(k / .5), z = clamp((k - .62) / .38), small = innerWidth <= 820; put(st, '--z', z.toFixed(4));
      B.forEach((b, i) => { const t = ease(clamp((a - i * .15) / .4)), u = ease(clamp((z - (i === 2 || i === 3 ? .05 : 0)) / .58)), q = 1 - t; put(b, '--t', `translate(${(IN[i][0] * q * S.width / 100 + (small ? Math.sign(OUT[i][0]) * 1.05 : OUT[i][0]) * u * S.width).toFixed(1)}px,${(IN[i][1] * q * S.height / 100 + OUT[i][1] * u * S.height).toFixed(1)}px) rotate(${(IN[i][2] * q + OUT[i][2] * u).toFixed(2)}deg)`); });
      put(form, '--f', ease(clamp((z - .30) / .42)).toFixed(4));
    };
    const step = () => { raf = null; if (!wl.offsetParent) return; const r = wl.getBoundingClientRect(), want = clamp((topbar() - r.top + innerHeight * .6) / (wl.offsetHeight - st.offsetHeight + innerHeight * .6)); k += (want - k) * .15; if (Math.abs(want - k) < .0006) k = want; if (k !== want && big()) shut(); place(); if (k !== want) raf = requestAnimationFrame(step); };
    const go = () => { if (!raf) raf = requestAnimationFrame(step); }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { shut(); go(); }); go(); new ResizeObserver(go).observe(st);
  }
}

/* ---------- catering: the photographs round the headline glide into the four occasions ---------- */
const ce = $('#ce'); let ceT = null, ceN = 0;
if (ce && !calm) {
  const st = $('.ce-s', ce), G = $$('.ce-r a', ce), pic = G.map(a => $('.ph', a));
  /* opening places: middle x, middle y, height (as shares of the screen), tilt */
  const BIG = [[.135, .37, .60, -4], [.262, .755, .42, 5], [.885, .665, .54, 4], [.825, .215, .32, -3]], MID = [[.12, .24, .36, -4], [.17, .79, .33, 5], [.88, .75, .38, 4], [.85, .20, .23, -3]], SM = [[.235, .735, .33, -5], [.60, .69, .235, 3], [.845, .80, .27, 5], [.50, .915, .135, -2]];
  const place = () => {
    const S = st.getBoundingClientRect(), k = ceN, P = innerWidth > 1180 ? BIG : innerWidth > 820 ? MID : SM; put(st, '--k', k.toFixed(4)); st.classList.toggle('done', k > .97); st.classList.toggle('open', k < .5);
    pic.forEach((e, i) => { const t = ease(clamp((k - i * .05) / .85)), w = e.offsetWidth, h = e.offsetHeight; let x = 0, y = 0, o = e; while (o && o !== st) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; } const s = P[i][2] * S.height / h; e.style.transform = `translate(${mix(P[i][0] * S.width - x - w / 2, 0, t).toFixed(1)}px,${mix(P[i][1] * S.height - y - h / 2, 0, t).toFixed(1)}px) rotate(${mix(P[i][3], 0, t).toFixed(2)}deg) scale(${mix(s, 1, t).toFixed(4)})`; put(G[i], '--c', clamp((k - .72 - i * .05) / .13).toFixed(3)); });
  };
  /* follows the scroll with a little give, so it never jumps */
  const step = () => { ceT = null; if (!ce.offsetParent) return; const r = ce.getBoundingClientRect(), want = clamp((topbar() - r.top) / ((ce.offsetHeight - st.offsetHeight) * .82)); ceN += (want - ceN) * .16; if (Math.abs(want - ceN) < .0006) ceN = want; place(); if (ceN !== want) ceT = requestAnimationFrame(step); };
  const go = () => { if (!ceT) ceT = requestAnimationFrame(step); };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); new ResizeObserver(go).observe(st); $$('img', ce).forEach(i => i.addEventListener('load', go)); go();
}
}
