{
const C = window.MIMI, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------- menu button and contact links ---------- */
const nav = $('#nav'), burger = $('#burger');
const menuOpen = on => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'Close' : 'Menu'; };
burger.onclick = () => menuOpen(!nav.classList.contains('open'));
nav.addEventListener('click', e => { if (e.target.closest('a')) menuOpen(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menuOpen(false); burger.focus(); } });
const wa = C.whatsapp ? 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') : '';
$$('[data-if]').forEach(e => { e.hidden = !C[e.dataset.if]; });
$$('[data-wa]').forEach(a => { if (wa) a.href = wa; });
$$('[data-mail]').forEach(a => { if (C.email) { a.href = 'mailto:' + C.email; a.textContent = C.email; } });
$$('[data-mailto]').forEach(a => { if (C.email) a.href = 'mailto:' + C.email; });
if (window.MIMI_PREVIEW) $$('.wafl[hidden]').forEach(a => { a.hidden = false; a.classList.add('off'); a.removeAttribute('href'); a.title = 'WhatsApp shortcut: works once your number is added'; });
if (window.MIMI_PREVIEW) $$('.soc[hidden],.wy[hidden]').forEach(a => { a.hidden = false; a.classList.add('off'); (a.querySelector('em') || a).append(a.dataset.if === 'email' ? ' (add address)' : ' (add number)'); a.removeAttribute('href'); });
$$('[data-ask]').forEach(a => { a.href = wa || C.instagram; });
$$('[data-jump]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); if (window.MIMI_GO) window.MIMI_GO(t); else t.scrollIntoView(); } }));

/* ---------- gallery ---------- */
if ($('#gal')) {
  const view = $('#view'), gal = $$('.gh-p .iph,#gal .ph'); let at = 0;
  $('#g-tabs').onclick = e => {
    const b = e.target.closest('[data-filter]'); if (!b) return;
    $$('#g-tabs [data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('#gal .gp').forEach(x => { if (b.dataset.filter !== 'All' && $('.ph', x).dataset.cat !== b.dataset.filter) x.dataset.off = 1; else delete x.dataset.off; });
    if (window.MIMI_WALL) window.MIMI_WALL.layout();
  };
  const pic = $('#v-pic'), show = (b, d = 0) => {
    const c = b.dataset.cat, o = $('#v-order'), i = $('img', b); at = gal.indexOf(b); let m, bg, cap;
    if (b.dataset.reel) { const v = document.createElement('video'), n = b.dataset.reel; m = document.createElement('div'); m.className = 'iph'; const s = document.createElement('span'); s.className = 'isc'; v.src = (Math.min(innerWidth, screen.width || 9999) <= 820 ? 'video/m/reel-' : 'video/reel-') + n + '.mp4'; v.poster = bg = 'video/reel-' + n + '.jpg'; v.controls = v.loop = v.playsInline = true; v.muted = false; v.volume = 1; s.append(v); m.append(s); cap = b.getAttribute('aria-label').replace('Watch: ', ''); cap = cap[0].toUpperCase() + cap.slice(1); const pl = v.play(); if (pl) pl.catch(() => {}); }
    else { m = new Image(); if (i.srcset) { m.srcset = i.srcset; m.sizes = '(max-width:820px) 70vw, 60vw'; } m.src = bg = i.getAttribute('src'); if (i.srcset) bg = i.srcset.split(' ')[0]; m.alt = cap = i.alt; }
    m.style.setProperty('--d', d); pic.replaceChildren(m); $('#v-bg').style.backgroundImage = 'url("' + bg + '")'; $('#v-cap').textContent = cap;
    o.hidden = !(c === 'Boards' || c === 'Cheese' || c === 'Boxes'); o.dataset.pick = c === 'Boxes' ? 'lm' : c === 'Cheese' ? 'b' : 'c'; if (!view.open) { view.showModal(); document.documentElement.style.overflow = 'hidden'; }
  };
  const step = d => { let n = at; do { n = (n + d + gal.length) % gal.length; } while (gal[n].closest('.gp') && gal[n].closest('.gp').dataset.off); show(gal[n], d); };
  gal.forEach(b => b.addEventListener('click', () => show(b)));
  $('#v-prev').onclick = () => step(-1); $('#v-next').onclick = () => step(1); $('#v-close').onclick = () => view.close();
  view.addEventListener('keydown', e => { if (e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  view.addEventListener('close', () => { if (view.open) return; pic.replaceChildren(); document.documentElement.style.overflow = ''; });
  let sx = 0; pic.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); pic.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 60 && e.target.tagName !== 'VIDEO') step(d < 0 ? 1 : -1); }, { passive: true });
  $('#v-order').addEventListener('click', () => view.close()); pic.onclick = e => { if (e.target === pic) view.close(); };
}

/* ---------- order ---------- */
document.addEventListener('click', e => { const a = e.target.closest('[data-pick]'); if (a) { store.set('mimi.pick', a.dataset.pick); if (window.mimiPick) window.mimiPick(a.dataset.pick); } });

/* The order service holds the prices. This page only ever receives the selling price. */
const PV = window.MIMI_PREVIEW;
const call = async (fn, arg) => {
  if (PV) return PV[fn](arg);
  const r = await fetch(C.orderService, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, arg }) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
};

/* names and rules only, so the menu page works at once; the live menu replaces it when it arrives */
const BASE = {"styles": [{"i": 0, "label": "Light Snack", "desc": "appetiser or light grazing"}, {"i": 1, "label": "Moderate Meal", "desc": "alongside other food"}, {"i": 2, "label": "Heavy Meal", "desc": "the board is the main meal"}], "sizes": [{"from": 1, "to": 4, "name": "Small", "cc": 1, "cold": 1, "cb": 2}, {"from": 5, "to": 8, "name": "Medium", "cc": 2, "cold": 3, "cb": 5}, {"from": 9, "to": 12, "name": "Large", "cc": 3, "cold": 4, "cb": 6}, {"from": 13, "to": 16, "name": "Extra Large", "cc": 4, "cold": 4, "cb": 6}, {"from": 17, "to": 20, "name": "Extra Large", "cc": 5, "cold": 4, "cb": 6}], "maxGuests": 20, "cheeses": [{"name": "Brie"}, {"name": "Cheddar"}, {"name": "Gouda"}, {"name": "Camembert"}, {"name": "Goat cheese"}, {"name": "Blue cheese"}, {"name": "Emmental"}, {"name": "Manchego"}], "colds": [{"name": "Smoked turkey"}, {"name": "Smoked beef"}, {"name": "Paprika salami"}, {"name": "Bresaola"}], "accByStyle": [["Grapes", "Blueberries", "Nuts", "Olives", "Honey", "Crackers"], ["Grapes", "Blueberries", "Nuts", "Olives", "Honey", "Baguette"], ["Grapes", "Blueberries", "Nuts", "Olives", "Honey", "Baguette"]], "boxes": [{"name": "Little Moment Box", "price": 415, "from": 520, "incl": "A selection of cheddar, brie, gouda, bresaola, seasonal fruits, mini toasts, assorted crackers, olives, gherkins and nuts, plus 1 Mini Delight and 1 Sweet of your choice."}, {"name": "Gather & Share Box", "price": 600, "from": 810, "incl": "A selection of cheddar, brie, gouda, bresaola, seasonal fruits, mini toasts, assorted crackers, olives, gherkins and nuts, plus 2 Mini Delights and 1 Sweet of your choice."}], "minis": ["Turkey Roll", "Tuna Club Sandwich", "Roast Beef Bagel", "Salmon Bagel"], "sweets": ["Pancakes", "Waffles"], "occasions": ["Birthday", "Wedding", "Corporate event", "Dinner party", "Casual gathering", "Picnic", "Other"], "delivery": ["Delivery", "Collection"]};
/* board sizes follow the printed menu (config.js), so the choices match what customers read */
const fit = m => { const z = C.boardSizes; if (m && z && z.length) { m.sizes = z.map(s => ({ from: s.from, to: s.to, name: s.name, cc: s.charcuterie[0], cold: s.charcuterie[1], cb: s.cheese })); m.maxGuests = Math.max(m.maxGuests || 0, z[z.length - 1].to); } return m; };
fit(BASE);
let live = null; const menuOnce = () => live || (live = call('getMenu').then(fit).catch(() => { live = null; return fit(BASE); }));
const EXTRA = /blue|emmental|manchego|paprika|bresaola|roast beef bagel|salmon bagel/i; /* marked * on the menu: additional charge */
const GM = (C.grazingMenu || []).flatMap((g, gi) => g.items.map((it, ii) => ({ id: gi + '-' + ii, group: g.group, name: it[0], price: it[1], per: it[2] || '', from: !!it[3] })));
const cash = n => 'EGP ' + Number(n).toLocaleString('en-US');

/* ---------- menu page: make a board or a box ---------- */
if ($('.mb')) {
  let M = BASE, plate = null, where = null; const st = { c: { kind: 'c', guests: 6, style: 1, cheeses: ['Brie', 'Cheddar'], colds: ['Bresaola', 'Paprika salami'], leaveOut: [] }, b: { kind: 'b', guests: 6, style: 1, cheeses: ['Brie', 'Cheddar', 'Gouda', 'Goat cheese'], colds: [], leaveOut: [] }, x: { kind: 'gs', mini1: 'Turkey Roll', mini2: 'Salmon Bagel', sweet: 'Pancakes', qty: 1 } };
  const STEPS = { c: ['Guests', 'Cheeses', 'Cold cuts', 'Extras'], b: ['Guests', 'Cheeses', 'Extras'], x: ['Box', 'Mini Delights', 'Sweet'] };
  const size = s => M.sizes.find(z => s.guests >= z.from && s.guests <= z.to), lim = s => { const z = size(s); return s.kind === 'c' ? [z.cc, z.cold] : [z.cb, 0]; };
  const chip = (g, l, on, type, max) => `<div class="chips">${l.map(n => `<label class="chip"><input type="${type}" name="${g}" value="${esc(n)}" ${on.includes(n) ? 'checked' : ''} ${max && on.length >= max && !on.includes(n) ? 'disabled' : ''}>${esc(n)}</label>`).join('')}</div>`;
  const seq = {}, price = (k, box) => { const s = st[k], my = seq[k] = (seq[k] || 0) + 1, P = $('[data-pr]', box); P.style.opacity = .5; clearTimeout(s.t); s.t = setTimeout(async () => { let q = null; const bx = k === 'x'; try { q = await call('quote', { product: bx ? 'box' : 'board', board: k === 'b' ? 'b' : 'c', guests: s.guests || 1, style: s.style || 0, occasion: '', cheeses: s.cheeses || [], colds: s.colds || [], leaveOut: s.leaveOut || [], box: bx ? M.boxes.find(b => /little/i.test(b.name) === (s.kind === 'lm')).name : '', qty: s.qty || 1, mini1: s.mini1 || '', mini2: s.kind === 'gs' ? s.mini2 : '', sweet: s.sweet || '' }); } catch (e) {} if (my !== seq[k]) return; P.style.opacity = 1; P.textContent = q && q.ok ? (q.from ? 'From ' : '') + cash(q.price) : 'On the next page'; $('[data-note]', box).textContent = (q && q.ok && q.from ? (PV && !bx ? 'Preview only: sample starting price, not your choices. ' : 'Starting price. ') : '') + 'You don’t pay anything online.'; }, 250); };
  const draw = k => {
    const s = st[k], box = $('[data-mb="' + k + '"]'), O = $('[data-opt]', box), f = document.activeElement, keep = f && O.contains(f) ? [f.name, f.value] : null;
    if (k === 'x') {
      const two = s.kind === 'gs';
      O.innerHTML = `<div data-s="0"><fieldset><legend class="lab">Which box?</legend><div class="chips"><label class="chip"><input type="radio" name="xk" value="lm" ${two ? '' : 'checked'}>Little Moment</label><label class="chip"><input type="radio" name="xk" value="gs" ${two ? 'checked' : ''}>Gather &amp; Share</label></div></fieldset><div class="qn"><label for="xq">How many boxes?</label><div class="num"><button type="button" data-q="-1" aria-label="One fewer">–</button><input id="xq" type="number" min="1" max="200" value="${s.qty}"><button type="button" data-q="1" aria-label="One more">+</button></div></div></div><div data-s="1"><fieldset><legend class="lab">${two ? 'First Mini Delight' : 'Your Mini Delight'}</legend>${chip('x1', M.minis, [s.mini1], 'radio')}</fieldset>${two ? `<fieldset><legend class="lab">Second Mini Delight</legend>${chip('x2', M.minis, [s.mini2], 'radio')}</fieldset>` : ''}</div><div data-s="2"><fieldset><legend class="lab">Something sweet</legend>${chip('x3', M.sweets, [s.sweet], 'radio')}</fieldset></div>`;
      $('#bx-i').classList.toggle('on', !two); $('#bx-j').classList.toggle('on', two); $('#bx-i').setAttribute('aria-hidden', two); $('#bx-j').setAttribute('aria-hidden', !two);
    } else {
      const [a, b] = lim(s), z = size(s), acc = M.accByStyle[s.style]; s.cheeses = s.cheeses.slice(0, a); s.colds = s.colds.slice(0, b);
      $('#gs-' + k).value = s.guests; $('#gs-' + k + '-o').textContent = s.guests; $('[data-gt="' + k + '"]').textContent = `${z.name} board, with up to ${a} ${a === 1 ? 'cheese' : 'cheeses'}${b ? ` and ${b} ${b === 1 ? 'cold cut' : 'cold cuts'}` : ''} of your choice.`;
      $$('tbody tr', box.closest('.dish')).forEach(t => { const [f, l] = t.children[1].textContent.split('–').map(Number); t.classList.toggle('hit', s.guests >= f && s.guests <= l); });
      O.innerHTML = `<div data-s="0"><fieldset><legend class="lab">How filling?</legend><div class="chips">${M.styles.map(x => `<label class="chip"><input type="radio" name="${k}s" value="${x.i}" ${s.style === x.i ? 'checked' : ''}>${esc(x.label)}</label>`).join('')}</div></fieldset></div><div data-s="1"><fieldset><legend class="lab">Choose up to ${a} ${a === 1 ? 'cheese' : 'cheeses'}</legend>${chip(k + 'c', M.cheeses.map(x => x.name), s.cheeses, 'checkbox', a)}</fieldset></div>${b ? `<div data-s="2"><fieldset><legend class="lab">Choose up to ${b} ${b === 1 ? 'cold cut' : 'cold cuts'}</legend>${chip(k + 'm', M.colds.map(x => x.name), s.colds, 'checkbox', b)}</fieldset></div>` : ''}<div data-s="${k === 'c' ? 3 : 2}"><fieldset><legend class="lab">All included. Untick anything you don’t like</legend>${chip(k + 'a', acc, acc.filter(x => !s.leaveOut.includes(x)), 'checkbox')}</fieldset></div>`;
      if (where === k && plate) plate.set({ ...s, acc: acc.filter(x => !s.leaveOut.includes(x)) });
    }
    /* one question at a time */
    const names = STEPS[k], cnt = k === 'x' ? [] : [String(s.guests), `${s.cheeses.length} of ${lim(s)[0]}`, k === 'c' ? `${s.colds.length} of ${lim(s)[1]}` : ''], sp = $('[data-stp]', box), at = s.step || 0, had = sp.contains(document.activeElement);
    sp.innerHTML = names.map((n, i) => `<button type="button" data-to="${i}" aria-pressed="${i === at}">${n}${cnt[i] ? `<i>${cnt[i]}</i>` : ''}</button>`).join(''); if (had) $$('button', sp)[at].focus({ preventScroll: true });
    $$('[data-s]', O).forEach(d => { d.hidden = +d.dataset.s !== at; }); const g = $('.gs', box); if (g) g.hidden = at !== 0; const nx = $('[data-nx]', box); nx.hidden = at === names.length - 1; if (!nx.hidden) nx.textContent = 'Next: ' + names[at + 1];
    if (keep) { const n = $$('input', O).find(x => x.name === keep[0] && x.value === keep[1]); if (n) n.focus({ preventScroll: true }); }
    price(k, box);
  };
  $$('.mb').forEach(box => {
    const k = box.dataset.mb;
    box.addEventListener('input', e => { if (e.target.dataset.gs) { st[k].guests = +e.target.value; draw(k); } });
    box.addEventListener('change', e => { const t = e.target, s = st[k], vals = n => $$(`[name="${n}"]:checked`, box).map(x => x.value); if (t.dataset.gs) return; if (t.name === k + 's') { s.style = +t.value; } else if (t.name === k + 'c') s.cheeses = t.checked ? [...s.cheeses, t.value] : s.cheeses.filter(x => x !== t.value); else if (t.name === k + 'm') s.colds = t.checked ? [...s.colds, t.value] : s.colds.filter(x => x !== t.value); else if (t.name === k + 'a') { const on = vals(k + 'a'); s.leaveOut = M.accByStyle[s.style].filter(x => !on.includes(x)); } else if (t.name === 'xk') s.kind = t.value; else if (t.name === 'x1') s.mini1 = t.value; else if (t.name === 'x2') s.mini2 = t.value; else if (t.name === 'x3') s.sweet = t.value; else if (t.id === 'xq') s.qty = Math.min(200, Math.max(1, Math.round(+t.value) || 1)); draw(k); });
    box.addEventListener('click', e => { const q = e.target.closest('[data-q]'), g = e.target.closest('[data-go-order]'), to = e.target.closest('[data-to]'); if (to || e.target.closest('[data-nx]')) { st[k].step = to ? +to.dataset.to : (st[k].step || 0) + 1; draw(k); if (!to) $$('[data-to]', box)[st[k].step].focus({ preventScroll: true }); } if (q) { st.x.qty = Math.min(200, Math.max(1, st.x.qty + +q.dataset.q)); draw('x'); } if (g) { const s = st[k], { t, step, ...o } = s; store.set('mimi.start', o); store.set('mimi.pick', s.kind); const a = document.createElement('a'); a.href = window.MIMI_LINK('order'); document.body.append(a); if (window.mimiPick) window.mimiPick(s.kind); a.click(); a.remove(); } });
  });
  /* one 3D board, moved to whichever board category is open */
  window.MIMI_MENU = () => { ['c', 'b'].forEach(k => { const h = $('[data-mb="' + k + '"] .mb-c'); if (!h.offsetParent) return; if (!plate) plate = window.MIMI_PLATE(h); else plate.move(h); if (where !== k) { where = k; draw(k); } }); };
  ['c', 'b', 'x'].forEach(draw); menuOnce().then(m => { if (m !== BASE) { M = m; const ok = (l, a) => l.filter(x => a.includes(x)), C = m.cheeses.map(x => x.name), K = m.colds.map(x => x.name); [st.c, st.b].forEach(s => { s.cheeses = ok(s.cheeses, C); s.colds = ok(s.colds, K); }); if (!m.minis.includes(st.x.mini1)) st.x.mini1 = m.minis[0]; if (!m.minis.includes(st.x.mini2)) st.x.mini2 = m.minis[0]; if (!m.sweets.includes(st.x.sweet)) st.x.sweet = m.sweets[0]; ['c', 'b', 'x'].forEach(draw); } });
}

/* ---------- catering enquiry ---------- */
if ($('#cform')) {
  const F = $('#cform'), P = $$('.cf-p', F), E = $('#cf-err'), S = $$('#cf-s li'); let at = 0, top8 = 0, busy = false;
  const T = { 'cf-name': 'Full name', 'cf-email': 'Email address', 'cf-phone': 'Contact number (WhatsApp)', 'cf-type': 'What type of event are you hosting?', 'cf-date': 'What is the event date?', 'cf-time': 'What time will the event take place?', 'cf-loc': 'What is the event location?', 'cf-guests': 'How many guests are expected?', 'cf-who': 'Who will be attending? Adults, children, or both?', 'cf-style': 'Catering style', 'cf-meal': 'What type of meal would you prefer?', 'cf-serv': 'Would you prefer self-service or waiter service?', 'cf-pref': 'Do you have any food preferences?', 'cf-boards': 'Would you like to add any boards to your order?', 'cf-all': 'Does anyone have food allergies or dietary requirements?', 'cf-avoid': 'Are there any food items or ingredients you would prefer to avoid?', 'cf-place': 'Will the event be indoors or outdoors?', 'cf-setup': 'What type of table setup would you prefer?', 'cf-deco': 'Would you like additional decorations?', 'cf-extra': 'Would you like any additional items?', 'cf-theme': 'Do you have a preferred theme or colour palette?', 'cf-table': 'Will a table be provided, or is there a designated space for the setup?', 'cf-from': 'What time can we start setting up?', 'cf-by': 'Is there a specific time by which the setup must be completed?', 'cf-budget': 'Do you have a specific budget in mind?', 'cf-more': 'What else would you like us to know about your event?' };
  const val = id => { const e = document.getElementById(id); return e.matches('fieldset') ? $$('input:checked', e).map(x => x.value).join(', ') : e.value.trim(); }, nm = id => { const e = document.getElementById(id); return (e.matches('fieldset') ? $('legend', e) : $('label[for="' + id + '"]')).textContent; };
  const d = new Date(), pad = n => String(n).padStart(2, '0'); $('#cf-date').min = [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  const bad = (id, m) => { E.textContent = m; const e = document.getElementById(id), f = e.matches('fieldset') ? $('input', e) : e; f.setAttribute('aria-invalid', 'true'); f.focus(); return false; };
  const check = n => { E.textContent = ''; $$('[aria-invalid]', F).forEach(e => e.removeAttribute('aria-invalid')); for (const e of $$('[data-r]', P[n])) { const v = val(e.id); if (!v) return bad(e.id, 'Please answer: ' + nm(e.id)); if (e.id === 'cf-email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return bad(e.id, 'Check your email address. It should look like name@example.com.'); if (e.id === 'cf-phone' && v.replace(/\D/g, '').length < 8) return bad(e.id, 'Add your full WhatsApp number, with the country code.'); if (e.id === 'cf-guests' && !(+v >= 1)) return bad(e.id, 'Add the number of guests.'); if (e.id === 'cf-date' && v < e.min) return bad(e.id, 'That date has passed. Choose a later one.'); } return true; };
  const show = (n, move = true) => { at = n; top8 = Math.max(top8, n); P.forEach((p, i) => { p.hidden = i !== n; }); S.forEach((l, i) => { l.classList.toggle('on', i === n); l.classList.toggle('done', i < n); $('button', l).setAttribute('aria-current', i === n ? 'step' : 'false'); }); $('#cf-back').hidden = !n; $('#cf-next').textContent = n === 3 ? 'Send catering enquiry' : 'Continue'; if (move) { F.scrollIntoView({ block: 'start' }); $('h3', P[n]).focus({ preventScroll: true }); } };
  const to = n => { while (at < n) { if (!check(at)) return; show(at + 1, at + 1 === n); } if (n < at) { E.textContent = ''; show(n); } };
  S.forEach((l, i) => { $('button', l).onclick = () => to(i); }); $('#cf-back').onclick = () => { E.textContent = ''; show(at - 1); }; show(0, false);
  const done = (h, p) => { $('#cf-okh').textContent = h; $('#cf-okp').textContent = p; F.hidden = true; $('#cf-ok').hidden = false; $('#cf-ok').scrollIntoView({ block: 'center' }); $('#cf-ok').focus({ preventScroll: true }); };
  const okh = $('#cf-okh').textContent, okp = $('#cf-okp').textContent; $('#cf-new').onclick = () => { F.reset(); top8 = 0; $('#cf-ok').hidden = true; F.hidden = false; show(0); };
  F.onsubmit = async e => {
    e.preventDefault(); if (busy) return; if (at < 3) return to(at + 1); for (let n = 0; n < 4; n++) if (!check(n)) { const m = E.textContent; show(n); check(n); E.textContent = m; return; }
    const a = {}; Object.keys(T).forEach(id => { const v = val(id); if (v) a[T[id]] = v; });
    if (PV) return done('Your enquiry is ready to go.', 'This is a preview, so nothing was sent. On your website, it goes to your Catering enquiries sheet.');
    busy = true; const b = $('#cf-next'); b.disabled = true; b.textContent = 'Sending…'; let r = null; try { r = await call('submitCatering', a); } catch (x) {} busy = false; b.disabled = false; b.textContent = 'Send catering enquiry';
    if (r && r.ok) return done(okh, okp); if (r && r.msg) { E.textContent = r.msg; return; }
    /* the service didn't take it: hand the whole enquiry to the customer's own app so nothing is lost */
    const text = 'Catering enquiry\n\n' + Object.keys(a).map(k => k + '\n' + a[k]).join('\n\n');
    if (wa) { open(wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); return done('One more step.', 'Your enquiry is written out in WhatsApp. Press send there to finish.'); }
    if (C.email) { location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Catering enquiry') + '&body=' + encodeURIComponent(text); return done('One more step.', 'Your enquiry is written out in your email app. Press send there to finish.'); }
    try { await navigator.clipboard.writeText(text); done('One more step.', 'We couldn’t send it from here, so we’ve copied your answers. Paste them into a message to @mimisgrazing on Instagram.'); } catch (x) { E.textContent = 'We couldn’t send your enquiry. Please message @mimisgrazing on Instagram.'; }
  };
  $$('[data-type]').forEach(l => l.addEventListener('click', () => { $('#cf-type').value = l.dataset.type; }));
  if (!PV) call('getCatering').then(o => { if (!o) return; Object.keys(T).forEach(id => { const l = o[T[id]], e = document.getElementById(id); if (!l || !l.length) return; if (e.matches('select')) e.innerHTML = '<option value="">Choose one</option>' + l.map(x => `<option>${esc(x)}</option>`).join(''); else if (e.matches('fieldset')) { const t = $('input', e).type; $('.chips', e).innerHTML = l.map(x => `<label class="chip"><input type="${t}" name="${id}" value="${esc(x)}">${esc(x)}</label>`).join(''); } }); }).catch(() => {});
}

/* ---------- contact: the enquiry opens in WhatsApp or email, ready to send ---------- */
if ($('#eform')) {
  const F = $('#eform'), E = m => { $('#e-err').textContent = m || ''; }, v = k => $('#e-' + k).value.trim(), way = wa ? 'wa' : C.email ? 'mail' : 'ig';
  $('#e-how').textContent = { wa: 'Your message opens in WhatsApp, ready to send.', mail: 'Your message opens in your email app, ready to send.', ig: 'We answer on Instagram. We’ll copy your message and open our chat, so you only need to paste it.' }[way];
  $('#e-more').onclick = () => { $('#desk').classList.remove('sealed'); $('#sent').hidden = true; F.inert = false; F.reset(); $('#e-name').focus(); };
  F.onsubmit = async e => {
    e.preventDefault(); E(); 
    if (!v('name')) { E('Add your name.'); return $('#e-name').focus(); }
    if (!v('msg')) { E('Write your message.'); return $('#e-msg').focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) { E('Check your email address. It should look like name@example.com.'); return $('#e-email').focus(); }
    const text = [v('sub'), '', v('msg'), '', v('name'), v('email'), v('phone')].filter((x, i) => x || i < 5).join('\n');
    const fold = t => { $('#e-ok').textContent = ''; $('#desk').classList.add('sealed'); F.inert = true; $('#desk').scrollIntoView({ block: 'center' }); setTimeout(() => { $('#sent').hidden = false; $('#e-ok').textContent = t; }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 2500); };
    if (PV) return fold('This is a preview, so nothing was sent. ' + $('#e-how').textContent);
    /* first choice: straight into Mimi's inbox through the order service; if that isn't switched on yet, the usual way */
    const b = $('#eform .btn'); b.disabled = true; let r = null; try { r = await call('submitContact', { name: v('name'), subject: v('sub'), message: v('msg'), email: v('email'), phone: v('phone') }); } catch (x) {} b.disabled = false;
    if (r && r.ok) return fold('Your letter is on its way to Mimi’s. We’ll reply by email or WhatsApp soon.');
    if (r && r.msg) return E(r.msg);
    if (way === 'wa') { open(wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); fold('Your message is open in WhatsApp. Press send there and it’s on its way.'); }
    else if (way === 'mail') { location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(v('sub')) + '&body=' + encodeURIComponent(text); fold('Your message is open in your email app. Press send there and it’s on its way.'); }
    else { const tab = open('', '_blank'); let ok = true; try { await navigator.clipboard.writeText(text); } catch (x) { ok = false; } if (tab) { tab.opener = null; tab.location = 'https://ig.me/m/mimisgrazing'; } if (ok) fold('Your message is copied. Paste it into our Instagram chat to send it.'); else E('We couldn’t copy your message. Copy it from the letter and send it to @mimisgrazing on Instagram.'); }
  };
}

if ($('#oc')) {
  /* The order calculator: the same questions, wording and rules as Mimi's "Order with Mimi's" page. Prices come from the order service. */
  const k = id => document.getElementById('k-' + id);
  const IMG = { c: 'img/board-top.jpg', b: 'img/cheese-board.jpg', lm: 'img/grazing-box.jpg', gs: 'img/box-branded.jpg' };
  const STYLE_DESC = ['A light bite or appetiser, for example before dinner or with drinks.', 'A generous spread served alongside other food.', 'The board is the main meal for your guests.'];
  const fresh = () => ({ product: 'board', board: 'c', guests: 5, style: 0, occasion: '', cheeses: [], colds: [], leaveOut: [], box: '', qty: 1 });
  let M = null, S = fresh(), seq = 0, timer = 0, lastQuote = null, busy = false;
  const money = n => 'EGP ' + Math.round(n).toLocaleString('en-US');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const sizeFor = g => M.sizes.find(z => g >= z.from && g <= z.to) || null;
  const limits = () => { const z = sizeFor(S.guests); if (!z) return { cheese: 0, cold: 0, name: '' }; return { cheese: S.board === 'c' ? z.cc : z.cb, cold: S.board === 'c' ? z.cold : 0, name: z.name }; };
  const plural = (n, one, many) => n === 1 ? one : many;
  const two = () => /gather|share/i.test(S.box);

  const cards = (box, list, isOn, onPick) => {
    box.innerHTML = '';
    list.forEach(x => {
      const inner = '<b>' + esc(x.title) + '</b><span>' + esc(x.sub || '') + '</span>', on = isOn(x);
      const b = el('button', 'oc-card' + (x.img ? ' pic' : '') + (on ? ' on' : ''), x.img ? '<img src="' + x.img + '" alt="" loading="lazy"><span class="oc-ct">' + inner + '</span>' : inner);
      b.type = 'button'; b.setAttribute('aria-pressed', on); b.onclick = () => onPick(x); box.appendChild(b);
    });
  };
  const chips = (box, list, state, max, offMode) => {
    box.innerHTML = '';
    list.forEach(x => {
      const name = x.name || x, on = state.indexOf(name) >= 0;
      const c = el('button', 'oc-chip' + (offMode ? (on ? ' off' : ' on') : (on ? ' on' : '')), esc(name) + (x.premium ? '<small>premium</small>' : ''));
      c.type = 'button'; c.setAttribute('aria-pressed', offMode ? !on : on);
      if (!offMode && !on && max && state.length >= max) c.disabled = true;
      c.onclick = () => { const i = state.indexOf(name); if (i >= 0) state.splice(i, 1); else state.push(name); render(); const n = [...box.children].find(b => b.textContent.startsWith(name)); if (n && !n.disabled) n.focus(); };
      box.appendChild(c);
    });
  };
  const groups = field => {
    const out = [];
    M.sizes.forEach(z => { const key = field.map(f => z[f]).join('|'), last = out[out.length - 1]; if (last && last.key === key && last.to + 1 === z.from) last.to = z.to; else out.push({ from: z.from, to: z.to, key, z }); });
    return out;
  };
  const renderGuides = () => {
    const c = S.board === 'c';
    k('boardSecTitle').textContent = c ? 'Your charcuterie board' : 'Your cheese board';
    k('cheeseLabel').innerHTML = 'Which cheeses would you like on your ' + (c ? 'charcuterie' : 'cheese') + ' board? <span class="req">*</span>';
    k('guideIntro').textContent = c ? 'Choose your favourite cheeses and cold cuts. Please choose the number that matches your guest count:' : 'Choose your favourite cheeses. Please choose the number that matches your guest count:';
    k('varGuide').innerHTML = groups(c ? ['cc', 'cold'] : ['cb']).map(g => { const z = g.z, txt = c ? z.cc + ' ' + plural(z.cc, 'cheese', 'cheeses') + ' and ' + z.cold + ' ' + plural(z.cold, 'cold cut', 'cold cuts') : z.cb + ' ' + plural(z.cb, 'cheese', 'cheeses'); return '<li>' + g.from + '–' + g.to + ' guests: ' + txt + '</li>'; }).join('');
    k('accGuide').innerHTML = (M.accByStyle || []).map((list, i) => '<li>' + esc(M.styles[i] ? M.styles[i].label : '') + ': ' + esc(list.join(', ').toLowerCase()) + '</li>').join('');
  };
  const renderBoxLabels = () => {
    const b = S.box, t = two(), many = b ? b.replace(/Box$/, 'Boxes') : 'boxes';
    k('boxSec').hidden = !b;
    k('boxSecTitle').textContent = b || 'Your box';
    k('qtyLabel').innerHTML = 'How many ' + esc(many) + ' would you like? <span class="req">*</span>';
    k('mini1Label').innerHTML = (t ? 'First Mini Delight' : 'Choose your Mini Delight') + ' <span class="req">*</span>';
    k('mini1Hint').textContent = t ? 'Your first Mini Delight.' : 'Your Mini Delight for the boxes in this order.';
    k('sweetLabel').innerHTML = 'Which sweet would you like in your ' + esc(b || 'box') + '? <span class="req">*</span>';
    k('boxReqLabel').textContent = 'Any special requests for your ' + many + '?';
  };
  const trim = () => { const L = limits(); if (L.cheese) S.cheeses = S.cheeses.slice(0, L.cheese); if (S.board === 'c' && L.cold) S.colds = S.colds.slice(0, L.cold); };

  function render() {
    const isBox = S.product === 'box';
    k('tBoard').className = isBox ? '' : 'on'; k('tBox').className = isBox ? 'on' : '';
    k('tBoard').setAttribute('aria-pressed', !isBox); k('tBox').setAttribute('aria-pressed', isBox);
    k('boardFlow').hidden = isBox; k('boxFlow').hidden = !isBox;
    if (!isBox) {
      cards(k('boardCards'), [{ k: 'c', title: 'Charcuterie board', sub: 'Cheeses and cold cuts', img: IMG.c }, { k: 'b', title: 'Cheese board', sub: 'Cheeses only', img: IMG.b }],
        x => x.k === S.board, x => { S.board = x.k; if (x.k === 'b') S.colds = []; trim(); render(); });
      cards(k('styleCards'), M.styles.map(s => ({ k: s.i, title: s.label, sub: STYLE_DESC[s.i] || s.desc })), x => x.k === S.style, x => { S.style = x.k; render(); });
      const L = limits();
      k('guests').value = S.guests;
      k('sizeBadge').textContent = L.name ? L.name + ' board' : '';
      k('guestNote').textContent = S.guests > M.maxGuests ? 'For more than ' + M.maxGuests + ' guests, please send your order and Mimi will tailor it for you.' : '';
      k('cheeseHint').textContent = L.cheese ? 'Choose up to ' + L.cheese + (L.cheese === 1 ? ' cheese' : ' cheeses') + ' for ' + S.guests + ' guests.' : 'Choose your cheeses.';
      chips(k('cheeseChips'), M.cheeses, S.cheeses, L.cheese, false);
      k('coldSec').hidden = S.board !== 'c';
      k('coldHint').textContent = L.cold ? 'Choose up to ' + L.cold + (L.cold === 1 ? ' cold cut.' : ' cold cuts.') : 'Choose your cold cuts.';
      chips(k('coldChips'), M.colds, S.colds, L.cold, false);
      chips(k('accChips'), M.acc || [...new Set([].concat(...(M.accByStyle || [])))], S.leaveOut, 0, true);
      renderGuides();
    } else {
      cards(k('boxCards'), M.boxes.map(b => ({ k: b.name, title: b.name + ' · from ' + money(b.from), sub: b.incl, img: /little/i.test(b.name) ? IMG.lm : /gather|share/i.test(b.name) ? IMG.gs : '' })), x => x.k === S.box, x => { S.box = x.k; render(); });
      k('qty').value = S.qty;
      k('mini2Wrap').hidden = !two();
      renderBoxLabels();
    }
    requestQuote();
  }
  const selection = () => ({ product: S.product, board: S.board, guests: S.guests, style: S.style, occasion: S.occasion, cheeses: S.cheeses.slice(), colds: S.colds.slice(), leaveOut: S.leaveOut.slice(), box: S.box, qty: S.qty, mini1: k('mini1').value, mini2: k('mini2').value, sweet: k('sweet').value });
  function requestQuote() {
    clearTimeout(timer); k('amt').style.opacity = .55;
    timer = setTimeout(async () => { const my = ++seq; let q; try { q = await call('quote', selection()); } catch (e) { q = { ok: false, msg: 'Could not calculate right now.' }; } if (my === seq) showQuote(q); }, 250);
  }
  function showQuote(q) {
    lastQuote = q; k('amt').style.opacity = 1;
    if (q && q.ok) {
      k('barLbl').textContent = q.from ? 'Starting from' : 'Estimated total';
      k('amt').textContent = money(q.price);
      k('barSub').textContent = q.from ? (S.product === 'box' ? 'Choose your Mini Delight and sweet for your exact price' : (S.board === 'c' ? 'Choose your cheeses and cold cuts' : 'Choose your cheeses') + ' for your exact price') : 'Setup and delivery not included';
    } else {
      k('barLbl').textContent = 'Estimated total'; k('amt').textContent = '–';
      k('barSub').textContent = (q && q.msg) || (S.product === 'box' ? 'Choose a box to see the price' : '');
    }
    renderSummary();
  }
  const rowsNow = () => {
    const rows = [], none = 'Not chosen yet';
    if (S.product === 'box') {
      rows.push(['Box', S.box || none]); rows.push(['Number of boxes', String(S.qty)]);
      rows.push([two() ? 'Mini Delights' : 'Mini Delight', [k('mini1').value, two() ? k('mini2').value : ''].filter(String).join(' + ') || none]);
      rows.push(['Sweet', k('sweet').value || none]);
    } else {
      const L = limits(), st = M.styles[S.style];
      rows.push(['Board', S.board === 'c' ? 'Charcuterie board' : 'Cheese board']);
      rows.push(['Guests', S.guests + (S.guests === 1 ? ' person' : ' people')]);
      rows.push(['Serving style', st ? st.label : none]);
      if (L.name) rows.push(['Board size', L.name]);
      if (S.occasion) rows.push(['Occasion', S.occasion === 'Other' && k('occOther').value.trim() ? k('occOther').value.trim() : S.occasion]);
      rows.push(['Cheeses', S.cheeses.join(', ') || none]);
      if (S.board === 'c') rows.push(['Cold cuts', S.colds.join(', ') || none]);
      rows.push(['Accompaniments', S.leaveOut.length ? 'All except ' + S.leaveOut.join(', ') : 'All included']);
    }
    return rows;
  };
  function renderSummary() {
    if (!M) return;
    const q = lastQuote, ok = q && q.ok;
    k('sum').innerHTML = rowsNow().map(r => '<div class="r"><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>').join('') +
      '<div class="tot"><span>' + (ok && q.from ? 'Starting from' : 'Estimated total') + '</span><b>' + (ok ? money(q.price) : '–') + '</b></div>' +
      '<p class="fee sm" role="note"><b>Setup and delivery are not included.</b> Delivery fee and availability are confirmed by Mimi on WhatsApp before you pay.</p>';
  }
  const fillSelect = (sel, list, ph) => { sel.innerHTML = ''; if (ph) { const o = el('option', '', esc(ph)); o.value = ''; sel.appendChild(o); } (list || []).forEach(v => { const o = el('option', '', esc(v)); o.value = v; sel.appendChild(o); }); };
  const setGuests = n => { S.guests = Math.max(1, Math.min(200, Math.floor(Number(n) || 1))); trim(); render(); };
  const setQty = n => { S.qty = Math.max(1, Math.min(200, Math.floor(Number(n) || 1))); render(); };

  async function send() {
    if (busy) return;
    k('err').textContent = '';
    const o = selection();
    ['name', 'phone', 'email', 'date', 'delivery', 'location', 'dietary', 'notes', 'mini1', 'mini2', 'sweet', 'boxReq', 'occOther', 'maps'].forEach(f => { o[f] = k(f).value; });
    let e = '';
    if (o.product === 'board') {
      if (!o.cheeses.length) e = 'Please choose at least one cheese.';
      else if (o.board === 'c' && !o.colds.length) e = 'Please choose at least one cold cut.';
      else if (!o.occasion) e = 'Please choose the occasion.';
      else if (o.occasion === 'Other' && !o.occOther.trim()) e = 'Please tell us the occasion.';
      else if (o.guests > M.maxGuests) e = 'For more than ' + M.maxGuests + ' guests, please mention the details in the notes and choose ' + M.maxGuests + ' guests.';
    } else if (!o.box) e = 'Please choose a box.';
    else if (!o.mini1 || !o.sweet || (two() && !o.mini2)) e = 'Please choose what goes inside your box.';
    if (!e && (!o.name.trim() || !o.phone.trim())) e = 'Please add your name and WhatsApp number.';
    if (!e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email.trim())) e = 'Please add a valid email address.';
    if (!e && !o.location.trim()) e = 'Please add your venue name and area.';
    if (!e && /deliver/i.test(o.delivery) && !o.maps.trim()) e = 'Please paste your Google Maps location link.';
    if (!e && o.maps.trim() && !/^https?:\/\/\S+$/.test(o.maps.trim())) e = 'Please paste a full Google Maps link (starting with https://).';
    if (!e && !o.date) e = 'Please choose your event date.';
    if (!e && !o.delivery) e = 'Please choose delivery or collection.';
    if (e) { k('err').textContent = e; return; }
    /* spaced out so Google Sheets keeps it as text and the leading 0 stays */
    const ph = o.phone.replace(/[\s-]/g, ''); if (/^\+?\d{8,}$/.test(ph)) o.phone = ph.replace(/^(\+?\d{3})(\d{3,4})(\d+)$/, '$1 $2 $3');
    busy = true; k('send').disabled = true; k('send').textContent = 'Sending…';
    let r; try { r = await call('submitOrder', o); } catch (x) { r = null; }
    busy = false; k('send').disabled = false; k('send').textContent = 'Send my order';
    if (!r || !r.ok) { k('err').textContent = (r && r.msg) || 'Something went wrong. Please try again or message Mimi on WhatsApp.'; return; }
    k('thxTotal').textContent = r.price ? 'We’ve received your order with an estimated total of ' + money(r.price) + ', excluding delivery.' : 'We’ve received your order.';
    const num = (C.whatsapp || '').replace(/\D/g, ''), wa = k('wa');
    if (num) {
      const msg = ["Hello Mimi's! I've just sent an order on your website.", '', ...rowsNow().map(x => x[0] + ': ' + x[1]), r.price ? 'Estimated total: ' + money(r.price) + ' (setup and delivery not included)' : '', 'Event date: ' + o.date, 'Name: ' + o.name].filter(x => x !== null).join('\n');
      wa.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg); wa.hidden = false;
    } else wa.hidden = true;
    k('main').hidden = true; k('bar').hidden = true; $('.oc-head').hidden = true; k('thanks').hidden = false; scrollTo(0, 0); k('thanks').focus();
  }
  const again = () => {
    S = fresh(); lastQuote = null;
    ['occasion', 'occOther', 'mini1', 'mini2', 'sweet', 'boxReq', 'notes', 'dietary', 'date', 'location', 'maps', 'delivery'].forEach(f => { k(f).value = ''; });
    k('occOtherWrap').hidden = true; k('err').textContent = '';
    k('thanks').hidden = true; $('.oc-head').hidden = false; k('main').hidden = false; k('bar').hidden = false; scrollTo(0, 0); render();
  };
  /* choices carried from the menu page's "Order this" or a "Build your board" button */
  const pickUp = p => {
    const s = store.get('mimi.start'); store.set('mimi.start', null); store.set('mimi.pick', null);
    if (!p && !s) return;
    const kind = (s && s.kind) || p;
    if (kind === 'lm' || kind === 'gs') {
      S.product = 'box'; const b = M.boxes.find(x => /little/i.test(x.name) === (kind === 'lm')); S.box = b ? b.name : '';
      if (s) { S.qty = s.qty || 1; ['mini1', 'mini2', 'sweet'].forEach(f => { if (s[f] && (f === 'sweet' ? M.sweets : M.minis).includes(s[f])) k(f).value = s[f]; }); }
    } else if (kind === 'c' || kind === 'b') {
      S.product = 'board'; S.board = kind;
      if (s) { S.guests = s.guests || S.guests; S.style = s.style ?? S.style; const n = l => l.map(x => x.name); S.cheeses = (s.cheeses || []).filter(x => n(M.cheeses).includes(x)); S.colds = kind === 'c' ? (s.colds || []).filter(x => n(M.colds).includes(x)) : []; S.leaveOut = (s.leaveOut || []).slice(); trim(); }
    }
  };
  window.mimiPick = p => { if (!M) return; pickUp(p); if (!k('thanks').hidden) again(); else render(); };

  const boot = async () => {
    try { M = await menuOnce(); if (M === BASE && !PV) throw 0; } catch (e) {
      k('loading').innerHTML = 'Sorry, the order page could not load. <button type="button" class="oc-link" id="k-retry">Try again</button>'; k('retry').onclick = () => { k('loading').textContent = 'Loading the menu…'; boot(); }; return;
    }
    k('loading').hidden = true; k('main').hidden = false; k('bar').hidden = false;
    fillSelect(k('occasion'), M.occasions, 'Choose the occasion');
    fillSelect(k('delivery'), M.delivery, 'Choose one');
    fillSelect(k('mini1'), M.minis, 'Choose a Mini Delight'); fillSelect(k('mini2'), M.minis, 'Choose a Mini Delight');
    fillSelect(k('sweet'), M.sweets, 'Choose a sweet');
    const t = new Date(); t.setDate(t.getDate() + 1); k('date').min = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'), String(t.getDate()).padStart(2, '0')].join('-');
    k('tBoard').onclick = () => { S.product = 'board'; render(); };
    k('tBox').onclick = () => { S.product = 'box'; render(); };
    k('gMinus').onclick = () => setGuests(S.guests - 1); k('gPlus').onclick = () => setGuests(S.guests + 1); k('guests').onchange = function () { setGuests(this.value); };
    k('qMinus').onclick = () => setQty(S.qty - 1); k('qPlus').onclick = () => setQty(S.qty + 1); k('qty').onchange = function () { setQty(this.value); };
    k('occasion').onchange = function () { S.occasion = this.value; k('occOtherWrap').hidden = this.value !== 'Other'; requestQuote(); };
    k('occOther').oninput = renderSummary;
    k('delivery').onchange = () => { k('mapsReq').hidden = !/deliver/i.test(k('delivery').value) && !!k('delivery').value; render(); };
    k('toDetails').onclick = () => k('sumSec').scrollIntoView({ behavior: 'smooth' });
    ['mini1', 'mini2', 'sweet'].forEach(f => { k(f).onchange = () => { renderSummary(); requestQuote(); }; });
    k('send').onclick = send; k('again').onclick = again;
    pickUp(store.get('mimi.pick'));
    render();
  };
  boot();
}
}
