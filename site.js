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
    if (b.dataset.reel) { const v = document.createElement('video'), n = b.dataset.reel; m = document.createElement('div'); m.className = 'iph'; const s = document.createElement('span'); s.className = 'isc'; v.src = (Math.min(innerWidth, screen.width || 9999) <= 820 ? 'video/m/reel-' : 'video/reel-') + n + '.mp4'; v.poster = bg = 'video/reel-' + n + '.jpg'; v.controls = v.loop = v.playsInline = true; v.muted = true; v.defaultMuted = true; v.defaultMuted = true; s.append(v); m.append(s); cap = b.getAttribute('aria-label').replace('Watch: ', ''); cap = cap[0].toUpperCase() + cap.slice(1); const pl = v.play(); if (pl) pl.catch(() => {}); }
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

/* photo walls that move while you scroll: start loading their photos early, so Safari never shows empty frames */
(() => {
  const walls = document.querySelectorAll('#zoom, #wl, .bookw'); if (!walls.length) return;
  const go = w => w.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  if (!('IntersectionObserver' in window)) return walls.forEach(go);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { go(e.target); io.unobserve(e.target); } }), { rootMargin: '150% 0px' });
  walls.forEach(w => io.observe(w));
})();
if ($('#order-app')) {
  const STEPS = ['Choose', 'Customise', 'Review', 'Details', 'Submit'];
  const blank = () => ({ step: 0, kind: '', guests: 6, style: 1, occasion: '', occOther: '', cheeses: [], colds: [], leaveOut: [], qty: 1, mini1: '', mini2: '', sweet: '', spread: '', boxReq: '', extras: {} });
  const noDetails = () => ({ name: '', email: '', phone: '', date: '', time: '', delivery: '', location: '', maps: '', dietary: '', notes: '' });
  let S = blank(), D = noDetails(), M = null, Q = null, seq = 0, timer = 0, busy = false;
  const money = n => 'EGP ' + Number(n).toLocaleString('en-US');
  const isBox = () => S.kind === 'lm' || S.kind === 'gs';
  const boxOf = k => M.boxes.find(b => /little/i.test(b.name) === (k === 'lm'));
  const size = () => M.sizes.find(z => S.guests >= z.from && S.guests <= z.to);
  const lim = () => { const z = size(); return S.kind === 'c' ? { ch: z.cc, co: z.cold } : { ch: z.cb, co: 0 }; };
  const save = () => store.set('mimi.order', S);
  const isG = () => S.kind === 'g';
  const picked = () => GM.filter(i => (S.extras || {})[i.id] > 0);
  const exSum = () => picked().reduce((a, i) => a + i.price * S.extras[i.id], 0);
  const exFrom = () => picked().some(i => i.from);
  const exLines = () => picked().map(i => `${i.name} × ${S.extras[i.id]} (${i.per}) ${money(i.price * S.extras[i.id])}`);

  const selection = () => ({ product: isBox() ? 'box' : 'board', board: S.kind === 'b' ? 'b' : 'c', guests: S.guests, style: S.style, occasion: S.occasion, cheeses: S.cheeses, colds: S.kind === 'c' ? S.colds : [], leaveOut: S.leaveOut, box: isBox() ? boxOf(S.kind).name : '', qty: S.qty, mini1: S.mini1, mini2: S.kind === 'gs' ? S.mini2 : '', sweet: S.sweet });

  const quote = () => {
    clearTimeout(timer); const my = ++seq;
    if (!S.kind) { Q = null; return total(); }
    if (isG()) { Q = exSum() ? { ok: true, price: 0, from: exFrom() } : null; return total(); }
    $$('#o-tot,#o-tot2').forEach(e => { e.style.opacity = .5; });
    timer = setTimeout(async () => { let q; try { q = await call('quote', selection()); } catch (e) { q = { ok: false, msg: 'We couldn’t work out the price just now. You can still send your request.' }; } if (my === seq) { Q = q; total(); } }, 250);
  };
  const total = () => {
    const from = Q && Q.ok && (Q.from || exFrom()), t = Q && Q.ok ? (from ? 'From ' : '') + money(Q.price + exSum()) : '–';
    $$('#o-tot,#o-tot2').forEach(e => { e.textContent = t; e.style.opacity = 1; });
    $('#o-sub').textContent = !S.kind ? 'Your estimate appears here as you choose.' : isG() && !Q ? 'Add items to see your total.' : !Q ? 'Working out your estimate…' : !Q.ok ? Q.msg : isG() ? (from ? 'Salads are starting prices.' : 'Total for your items.') : from ? (PV && !isBox() ? 'Preview only: a sample starting price that doesn’t follow your choices. On your website this is the exact price, the same as mimisgrazing.com.' : 'Starting price. It updates once you’ve made your choices.') : 'Estimated total.';
    $('#o-sub2').textContent = !S.kind ? 'Choose what to order' : from ? 'Starting price · setup and delivery not included' : 'Setup and delivery not included';
    const r = $('#r-total'); if (r) r.textContent = t;
  };
  const nice = d => { const [y, m, a] = d.split('-').map(Number); return new Date(y, m - 1, a).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); };
  const rowsBuild = () => {
    if (!S.kind) return [];
    const ex = ['Extras', exLines().join('; ')];
    if (isG()) return [['Type', 'Grazing menu'], ['Guests', S.guests], ['Items', exLines().join('; ')], ['Occasion', S.occasion === 'Other' ? S.occOther : S.occasion]].filter(r => r[1]);
    if (isBox()) return [['Box', boxOf(S.kind).name], ['Quantity', S.qty], ['Mini Delight', [S.mini1, S.kind === 'gs' ? S.mini2 : ''].filter(Boolean).join(', ')], ['Sweet', S.sweet], ['Spread', S.spread], ex, ['Requests', S.boxReq]].filter(r => r[1]);
    return [['Board', (S.kind === 'c' ? 'Charcuterie' : 'Cheese') + ', ' + size().name], ['Guests', S.guests], ['Serving', M.styles[S.style].label], ['Cheeses', S.cheeses.join(', ')], ['Cold cuts', S.kind === 'c' ? S.colds.join(', ') : ''], ['Leave out', S.leaveOut.join(', ')], ['Occasion', S.occasion === 'Other' ? S.occOther : S.occasion], ex].filter(r => r[1]);
  };
  const dl = rows => rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('');
  const side = () => { $('#o-side').innerHTML = dl(rowsBuild()); };

  const chips = (id, list, on, type, off) => `<div class="chips" id="${id}">${list.map((n, i) => `<label class="chip"><input type="${type}" id="${id}-${i}" name="${id}" value="${esc(n)}" ${on.includes(n) ? 'checked' : ''} ${off && !on.includes(n) ? 'disabled' : ''}>${esc(n)}${EXTRA.test(n) ? '<sup title="Additional charge">*</sup>' : ''}</label>`).join('')}</div>`;
  const field = (k, label, hint, attrs, cls) => `<div class="${cls || ''}"><label for="d-${k}">${label}</label>${hint ? `<p class="hint" id="h-${k}">${hint}</p>` : ''}<input id="d-${k}" data-d="${k}" value="${esc(D[k])}" ${hint ? `aria-describedby="h-${k}"` : ''} ${attrs || ''}></div>`;

  const occ = () => `<div class="q"><label for="b-occ">What’s the occasion?</label><select id="b-occ"><option value="">Choose one</option>${M.occasions.map(o => `<option ${S.occasion === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${S.occasion === 'Other' ? `<label for="b-occo" style="margin-top:20px">Tell us the occasion</label><input id="b-occo" maxlength="100" value="${esc(S.occOther)}">` : ''}</div>`;
  const star = '<p class="hint star">* Additional charge. The estimate includes it.</p>';
  const gList = () => [...new Set(GM.map(i => i.group))].map(g => `<fieldset class="gx-g"><legend class="lab">${esc(g)}</legend>${GM.filter(i => i.group === g).map(i => { const q = (S.extras || {})[i.id] || 0; return `<div class="gx-r${q ? ' on' : ''}"><span class="gx-n"><b>${esc(i.name)}</b><em>${esc(i.per)}</em></span><span class="gx-p">${i.from ? 'From ' : ''}${money(i.price)}</span><div class="num gx-q"><button type="button" data-x="-1" data-k="${i.id}" aria-label="One fewer ${esc(i.name)}" ${q ? '' : 'disabled'}>–</button><output aria-live="polite">${q}</output><button type="button" data-x="1" data-k="${i.id}" aria-label="One more ${esc(i.name)}">+</button></div></div>`; }).join('')}</fieldset>`).join('');
  const gExtra = () => GM.length ? `<details class="q gx" ${picked().length ? 'open' : ''}><summary>Add from our grazing menu <span>${picked().length ? picked().length + ' added, ' + money(exSum()) : 'Sandwiches, bites, sweets and more'}</span></summary><div class="gx-b">${gList()}<p class="fee sm" role="note"><b>Setup, waitstaff and delivery are not included</b> in these prices.</p></div></details>` : '';

  const views = [
    () => `<h1>What would you like to order?</h1><p class="lead">Boards are sized to your group. Boxes are individual. The grazing menu is priced by the piece.</p>
<div class="pick" role="radiogroup" aria-label="Product">${[['c', 'board-top', 'Charcuterie board', 'Cheeses and cold cuts', 'Priced by guests'], ['b', 'cheese-board', 'Cheese board', 'Cheeses only', 'Priced by guests'], ['lm', 'grazing-box', 'Little Moment', '1 Mini Delight and 1 sweet', 'From ' + money(boxOf('lm').from)], ['gs', 'box-branded', 'Gather & Share', '2 Mini Delights and 1 sweet', 'From ' + money(boxOf('gs').from)], ['g', 'happiness-cups', 'Grazing menu', 'Mini sandwiches, bites, salads, sweets, bakery and Happiness Cups', 'From ' + money(Math.min(...GM.map(i => i.price)))]].map(p => `<label${p[0] === 'g' ? ' class="wide"' : ''}><span class="ph" style="padding:0"><img src="img/${p[1]}.jpg" alt=""></span><input type="radio" name="kind" id="k-${p[0]}" value="${p[0]}" ${S.kind === p[0] ? 'checked' : ''}><b>${esc(p[2])}</b><span>${p[3]}</span><span class="from">${p[4]}</span></label>`).join('')}</div>
<p style="margin-top:28px">More than ${M.maxGuests} guests, or a grazing table? <a href="{{catering}}">Request a catering quote</a></p>`,

    () => {
      if (isBox()) { const b = boxOf(S.kind), two = S.kind === 'gs'; return `<h1>${esc(b.name)}</h1><p>${esc(b.incl)}</p>
<div class="q"><label for="b-qty">How many boxes?</label><div class="num"><button type="button" data-n="-1" aria-label="One fewer">–</button><input id="b-qty" type="number" min="1" max="200" inputmode="numeric" value="${S.qty}"><button type="button" data-n="1" aria-label="One more">+</button></div></div>
<fieldset class="q"><legend class="lab">${two ? 'First Mini Delight' : 'Your Mini Delight'}</legend>${chips('b-mini1', M.minis, [S.mini1], 'radio')}</fieldset>
${two ? `<fieldset class="q"><legend class="lab">Second Mini Delight</legend><p class="hint">It can be the same as the first.</p>${chips('b-mini2', M.minis, [S.mini2], 'radio')}</fieldset>` : ''}
<fieldset class="q"><legend class="lab">Something sweet</legend>${chips('b-sweet', M.sweets, [S.sweet], 'radio')}</fieldset>
<fieldset class="q"><legend class="lab">Your spread</legend>${chips('b-spread', C.spreads || ['Honey', 'Jam'], [S.spread], 'radio')}</fieldset>${star}
<div class="q"><label for="b-req">Special requests (optional)</label><p class="hint">For example, different Mini Delights across several boxes, or name labels.</p><textarea id="b-req" maxlength="500">${esc(S.boxReq)}</textarea></div>
${gExtra()}<p class="hint">Want both kinds of box? Send a separate request for each.</p>`; }
      if (isG()) return `<h1>Our grazing menu</h1><p>Choose what you’d like and how many. Prices are in EGP.</p><p class="fee" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5v.5"/></svg><span><b>Setup, waitstaff and delivery are not included</b> in these prices. We confirm them with you before you pay.</span></p>
<div class="q"><label for="b-guests">How many guests?</label><div class="num"><button type="button" data-n="-1" aria-label="One fewer guest">–</button><input id="b-guests" type="number" min="1" max="500" inputmode="numeric" value="${S.guests}"><button type="button" data-n="1" aria-label="One more guest">+</button></div><p class="hint">So we can tell you if it’s enough food.</p></div>
${occ()}<div class="gx-b gx-full" id="b-items">${gList()}</div>
<p class="hint">Planning a full grazing table or a big event? <a href="{{catering}}">Request a catering quote</a></p>`;
      const L = lim(), z = size(), acc = M.accByStyle[S.style];
      return `<h1>Your ${S.kind === 'c' ? 'charcuterie' : 'cheese'} board</h1>
<div class="q"><label for="b-guests">How many guests?</label><div class="num"><button type="button" data-n="-1" aria-label="One fewer guest">–</button><input id="b-guests" type="number" min="1" max="${M.maxGuests}" inputmode="numeric" value="${S.guests}"><button type="button" data-n="1" aria-label="One more guest">+</button><em>${esc(z.name)} board</em></div><p class="hint">More than ${M.maxGuests} guests? Choose your favourites below and we’ll advise on the right selection, or <a href="{{catering}}">ask for a catering quote</a>.</p></div>
${occ()}
<fieldset class="q"><legend class="lab">How filling should it be?</legend><div class="styles" id="b-style">${M.styles.map(s => `<label class="lab"><input type="radio" name="style" id="s-${s.i}" value="${s.i}" ${S.style === s.i ? 'checked' : ''}>${esc(s.label)}<span>${esc(s.desc.charAt(0).toUpperCase() + s.desc.slice(1))}</span></label>`).join('')}</div></fieldset>
<fieldset class="q"><legend class="lab">Cheeses</legend><p class="hint">Choose up to ${L.ch} for ${S.guests} ${S.guests === 1 ? 'guest' : 'guests'}. You’ve chosen ${S.cheeses.length}.</p>${chips('b-cheeses', M.cheeses.map(x => x.name), S.cheeses, 'checkbox', S.cheeses.length >= L.ch)}</fieldset>
${S.kind === 'c' ? `<fieldset class="q"><legend class="lab">Cold cuts</legend><p class="hint">Choose up to ${L.co}. You’ve chosen ${S.colds.length}.</p>${chips('b-colds', M.colds.map(x => x.name), S.colds, 'checkbox', S.colds.length >= L.co)}</fieldset>` : ''}
<fieldset class="q"><legend class="lab">Accompaniments</legend><p class="hint">All of these come with your board. Untick anything you’d like left out.</p>${chips('b-acc', acc, acc.filter(a => !S.leaveOut.includes(a)), 'checkbox')}</fieldset>
${star}${gExtra()}`;
    },

    () => `<h1>Review your choices</h1><p>Happy with it? Next, tell us who it’s for and where it’s going.</p>
<div class="rev"><section><div class="hd"><h3>${isG() ? 'Your order' : isBox() ? 'Your box' : 'Your board'}</h3><button class="link" type="button" data-go="1">Change</button></div><dl class="rows">${dl(rowsBuild())}</dl></section>
<section><h3>Estimated total</h3><p class="tot" id="r-total" style="color:var(--wine)">–</p><p class="fee" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5v.5"/></svg><span><b>Setup and delivery are not included</b> in this price. We confirm both with you before you pay.</span></p></section></div>`,

    () => { const t = new Date(); t.setDate(t.getDate() + (C.minDaysAhead || 0)); const min = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'), String(t.getDate()).padStart(2, '0')].join('-'), del = D.delivery === 'Delivery'; return `<h1>Your details</h1><p>So we know who it’s for, and where and when to bring it.</p>
<div class="f2" style="margin-top:30px">
${field('name', 'Full name', '', 'autocomplete="name" maxlength="120"')}
${field('email', 'Email', '', 'type="email" autocomplete="email" maxlength="120"')}
${field('phone', 'WhatsApp number', 'Include your country code. We’ll confirm your order here.', 'type="tel" autocomplete="tel" placeholder="+20" maxlength="40"', 'full')}
${field('date', 'Event date', '', `type="date" min="${min}"`)}
${field('time', 'Start time (optional)', '', 'type="time"')}
<fieldset class="full"><legend class="lab">Delivery or collection?</legend>${chips('d-delivery', M.delivery, [D.delivery], 'radio')}</fieldset>
${field('location', del ? 'Venue name and area' : 'Event venue and area', '', 'placeholder="For example, Zamalek, Cairo" maxlength="300"', 'full')}
${field('maps', del ? 'Google Maps link' : 'Google Maps link (optional)', del ? 'In Google Maps, find the place, tap Share and copy the link. The delivery fee depends on the area.' : '', 'type="url" placeholder="https://maps.app.goo.gl/…" maxlength="500"', 'full')}
<div class="full"><label for="d-dietary">Allergies or dietary needs</label><p class="hint" id="h-dietary">Our food contains dairy, wheat and nuts, and some items contain fish. Tell us about any allergy among your guests.</p><textarea id="d-dietary" data-d="dietary" maxlength="500" aria-describedby="h-dietary">${esc(D.dietary)}</textarea></div>
<div class="full"><label for="d-notes">Anything else? (optional)</label><textarea id="d-notes" data-d="notes" maxlength="900" placeholder="A surprise, access instructions, a preferred delivery time">${esc(D.notes)}</textarea></div></div>`; },

    () => `<h1>Send your order</h1><p>Next, WhatsApp opens with your order written out. We reply with our InstaPay details, and your order is confirmed once the payment arrives.</p>
<div class="rev"><section><div class="hd"><h3>${isG() ? 'Your order' : isBox() ? 'Your box' : 'Your board'}</h3><button class="link" type="button" data-go="1">Change</button></div><dl class="rows">${dl(rowsBuild())}</dl></section>
<section><div class="hd"><h3>Your details</h3><button class="link" type="button" data-go="3">Change</button></div><dl class="rows">${dl([['Name', D.name], ['Email', D.email], ['WhatsApp', D.phone], ['Date', nice(D.date) + (D.time ? ', ' + D.time : '')], ['Delivery', D.delivery], ['Venue', D.location], ['Map', D.maps], ['Allergies', D.dietary || 'None given'], ['Notes', D.notes]].filter(r => r[1]))}</dl></section>
<section><h3>Estimated total</h3><p class="tot" id="r-total" style="color:var(--wine)">–</p><p class="fee" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5v.5"/></svg><span><b>Setup and delivery are not included</b> in this price. We confirm both with you before you pay.</span></p></section></div>`
  ];

  const links = h => h.replace(/\{\{(\w+)\}\}/g, (_, p) => window.MIMI_LINK(p));
  const err = (m, el) => { $('#o-err').textContent = m || ''; $$('#o-body [aria-invalid]').forEach(e => e.removeAttribute('aria-invalid')); if (m && el) { const e = $(el); if (e) { if (e.matches('input,select,textarea')) e.setAttribute('aria-invalid', 'true'); (e.matches('input,select,textarea') ? e : $('input:not(:disabled)', e) || e).focus(); } } return !m; };
  const check = n => {
    if (n === 0) return S.kind ? err() : err('Choose what you’d like to order.', '.pick');
    if (n === 1) {
      if (isBox()) { if (!S.mini1) return err('Choose your Mini Delight.', '#b-mini1'); if (S.kind === 'gs' && !S.mini2) return err('Choose your second Mini Delight.', '#b-mini2'); if (!S.sweet) return err('Choose your sweet.', '#b-sweet'); if (!S.spread) return err('Choose honey or jam.', '#b-spread'); return err(); }
      if (isG()) { if (!picked().length) return err('Add at least one item from the menu.', '#b-items'); if (!S.occasion) return err('Choose the occasion.', '#b-occ'); if (S.occasion === 'Other' && !S.occOther.trim()) return err('Tell us the occasion.', '#b-occo'); return err(); }
      if (!S.cheeses.length) return err('Choose at least one cheese.', '#b-cheeses');
      if (S.kind === 'c' && !S.colds.length) return err('Choose at least one cold cut.', '#b-colds');
      if (!S.occasion) return err('Choose the occasion.', '#b-occ');
      if (S.occasion === 'Other' && !S.occOther.trim()) return err('Tell us the occasion.', '#b-occo');
      return err();
    }
    if (n === 3) {
      if (!D.name.trim()) return err('Add your name.', '#d-name');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D.email.trim())) return err('Check your email address. It should look like name@example.com.', '#d-email');
      if (D.phone.replace(/\D/g, '').length < 8) return err('Add your full WhatsApp number, with the country code.', '#d-phone');
      if (!D.date) return err('Choose your event date.', '#d-date');
      if ($('#d-date') && D.date < $('#d-date').min) return err('That date is too soon. Choose a later one.', '#d-date');
      if (!D.delivery) return err('Choose delivery or collection.', '#d-delivery');
      if (!D.location.trim()) return err('Add your venue name and area.', '#d-location');
      if (D.delivery === 'Delivery' && !D.maps.trim()) return err('Paste a Google Maps link so we can find your venue.', '#d-maps');
      if (D.maps.trim() && !/^https?:\/\/\S+$/.test(D.maps.trim())) return err('The map link should start with https://. Copy it from Share in Google Maps.', '#d-maps');
      return err();
    }
    return err();
  };
  const reach = () => !S.kind ? 0 : S.max || 0;
  const draw = () => {
    $('#o-body').innerHTML = links(views[S.step]());
    $('#o-prog').innerHTML = STEPS.map((s, i) => `<li><button type="button" data-go="${i}" ${i === S.step ? 'aria-current="step"' : ''} ${i > reach() ? 'disabled' : ''}>${i + 1}. ${s}</button></li>`).join('');
    const next = ['Continue', 'Review your choices', 'Add your details', 'Continue', 'Send order request'][S.step];
    $('#o-nav').innerHTML = `<button class="btn" type="button" id="o-next">${next}</button>${S.step ? '<button class="btn line" type="button" id="o-back">Back</button>' : ''}`;
    $('#o-next2').textContent = S.step === 4 ? 'Send request' : S.step === 1 ? 'Review' : 'Continue';
    side(); total(); save(); look();
  };
  let pl = null; const look = () => { const h = $('#o-pl'), on = S.step === 1 && (S.kind === 'c' || S.kind === 'b') && M && window.MIMI_PLATE; h.hidden = !on; if (!on) return; if (!pl) pl = window.MIMI_PLATE($('.mb-c', h)); pl.set({ ...S, acc: M.accByStyle[S.style].filter(a => !S.leaveOut.includes(a)) }); }; window.MIMI_LOOK = () => { if (M) look(); };
  const redraw = () => { const id = document.activeElement && document.activeElement.id; draw(); if (id && document.getElementById(id)) document.getElementById(id).focus(); };
  const go = n => { S.step = n; S.max = Math.max(S.max || 0, n); err(); draw(); const bd = $('#o-body'); bd.classList.remove('step'); void bd.offsetWidth; bd.classList.add('step'); scrollTo({ top: 0, behavior: 'instant' }); const h = $('#o-body h1'); h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); };
  const next = () => { if (busy) return; if (!check(S.step)) return; S.step < 4 ? go(S.step + 1) : send(); };
  const tidy = () => { if (isBox() || isG() || !S.kind) return; S.guests = Math.min(S.guests, M.maxGuests); const L = lim(); S.cheeses = S.cheeses.slice(0, L.ch); S.colds = S.colds.slice(0, L.co); S.leaveOut = S.leaveOut.filter(a => M.accByStyle[S.style].includes(a)); };
  const setKind = k => { if (S.kind !== k) { S.kind = k; S.max = 0; if (k === 'c' || k === 'b') tidy(); else if (k === 'g' && S.guests < 10) S.guests = 10; } };

  /* after sending: the seal stamps, the signature writes itself, the total counts up and the rest rises in */
  const celebrate = (pre, price) => {
    const th = $('#o-thanks'), tot = $('#o-thanks #o-tot'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    th.classList.remove('play'); void th.offsetWidth; th.classList.add('play');
    if (calm || !price) return;
    const t0 = performance.now() + 1150, dur = 1100, ease = x => 1 - Math.pow(1 - x, 3);
    const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); tot.textContent = pre + money(Math.round(price * ease(k) / 5) * 5 || 0); if (k < 1) requestAnimationFrame(step); else tot.textContent = pre + money(price); };
    tot.textContent = pre + money(0); requestAnimationFrame(step);
  };
  const send = async () => {
    for (const n of [1, 3]) if (!check(n)) { const m = $('#o-err').textContent; go(n); check(n); $('#o-err').textContent = m; return; }
    busy = true; $$('#o-next,#o-next2').forEach(b => { b.disabled = true; b.textContent = 'Sending…'; });
    const o = { ...selection(), ...D, occOther: S.occOther, boxReq: S.boxReq };
    /* spaced out so Google Sheets keeps it as text and the leading 0 stays */
    o.phone = /^\+?\d{8,}$/.test(D.phone.replace(/[\s-]/g, '')) ? D.phone.replace(/[\s-]/g, '').replace(/^(\+?\d{3})(\d{3,4})(\d+)$/, '$1 $2 $3') : D.phone.trim();
    const ref = 'MG-' + new Date().toISOString().slice(5, 10).split('-').reverse().join('') + '-' + Array.from({ length: 3 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
    const ex = exSum(), exTxt = ex ? 'Extras from the grazing menu: ' + exLines().join('; ') + '. Extras total: ' + money(ex) + (exFrom() ? ' (starting prices)' : '') : '';
    delete o.time; o.notes = ['Order ref: ' + ref, D.time ? 'Event start time: ' + D.time : '', S.spread ? 'Spread: ' + S.spread : '', exTxt, D.notes].filter(Boolean).join('\n');
    let r;
    if (isG()) {
      /* grazing-menu orders go to the catering tab of the sheet; WhatsApp carries them either way */
      const a = { 'Full name': D.name, 'Email address': D.email, 'Contact number (WhatsApp)': o.phone, 'What type of event are you hosting?': S.occasion === 'Other' ? S.occOther : S.occasion, 'What is the event date?': D.date, 'What time will the event take place?': D.time, 'What is the event location?': [D.delivery, D.location, D.maps].filter(Boolean).join(', '), 'How many guests are expected?': String(S.guests), 'Would you like any additional items?': 'Grazing menu order: ' + exLines().join('; ') + '. Total ' + (exFrom() ? 'from ' : '') + money(ex), 'Does anyone have food allergies or dietary requirements?': D.dietary, 'What else would you like us to know about your event?': ['Order ref: ' + ref, D.notes].filter(Boolean).join('. ') };
      let saved = false; try { const x = await call('submitCatering', a); saved = !!(x && x.ok); } catch (e) {}
      r = { ok: true, price: ex, saved };
    } else try { r = await call('submitOrder', o); } catch (e) { r = { ok: false, msg: 'Your order may not have reached us because the connection dropped. Check your internet, and message us before sending it again.' }; }
    busy = false; $$('#o-next,#o-next2').forEach(b => { b.disabled = false; });
    if (!r || !r.ok) { draw(); return err((r && r.msg) || 'Something went wrong. Please try again.'); }
    /* the order is already saved; WhatsApp carries it to Mimi's with everything written out, ready for payment */
    const base = isG() ? 0 : r.price || (Q && Q.ok && !Q.from ? Q.price : 0), price = isG() ? ex : base ? base + ex : 0, fromP = isG() && exFrom(), lines = rowsBuild().filter(x => x[1]).map(x => x[0] + ': ' + String(x[1]).replace(/<[^>]*>/g, ''));
    const msg = ["Hello Mimi's! I'd like to place an order.", '', 'Order: ' + ref, ...lines, price ? 'Total: ' + (fromP ? 'from ' : '') + money(price) + ' (setup and delivery not included)' : '', 'Event date: ' + nice(D.date) + (D.time ? ', ' + D.time : ''), D.delivery ? D.delivery + (D.location ? ': ' + D.location : '') : '', 'Name: ' + D.name, '', "I'd like to proceed with payment."].filter((x, i, a) => x || a[i - 1]).join('\n');
    $('#o-msg').textContent = 'Thank you for choosing Mimi’s. We’ve received your order' + (price ? ' with an estimated total of ' + (fromP ? 'from ' : '') + money(price) + ', excluding delivery' : '') + '. Mimi will be in touch with you on WhatsApp to confirm your order, final pricing, and delivery fee.';
    $('#o-ref').textContent = 'Order ' + ref; $('#o-tot').textContent = price ? (fromP ? 'From ' : '') + money(price) : 'Price to be confirmed';
    const w = $('#o-wa'), num = (C.whatsapp || '').replace(/\D/g, '');
    if (num || PV) { w.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg); w.onclick = null; }
    else { w.lastChild.textContent = 'Send your order on Instagram'; w.firstElementChild.style.display = 'none'; w.href = C.instagram; w.onclick = () => { try { navigator.clipboard.writeText(msg); } catch (e) {} }; }
    $('#o-got').textContent = PV ? 'This is a preview, so nothing was sent. On your website, the order is saved in your Orders sheet before WhatsApp opens.' + (num ? '' : ' Add your WhatsApp number in config.js so the button opens your chat.') : isG() && !r.saved ? 'Send the WhatsApp message so your order reaches us.' : num ? 'Your order is saved with us, so nothing is lost if you close WhatsApp.' : 'Your order is saved with us. Your message is copied: paste it into our Instagram chat.';
    $('#order-app').hidden = true; $('#o-thanks').hidden = false; celebrate(price ? (fromP ? 'From ' : '') : '', price); S = blank(); D = noDetails(); Q = null; save(); $('#o-thanks').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' });
  };

  const app = $('#order-app');
  app.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.id === 'o-next' || t.id === 'o-next2') next();
    else if (t.id === 'o-back') go(S.step - 1);
    else if (t.dataset.go) { const n = +t.dataset.go; if (n <= S.step || check(S.step)) go(n); }
    else if (t.dataset.x) { const k = t.dataset.k; S.extras = { ...(S.extras || {}) }; S.extras[k] = Math.max(0, Math.min(99, (S.extras[k] || 0) + +t.dataset.x)); if (!S.extras[k]) delete S.extras[k]; err(); const open = !!$('.gx[open]'); redraw(); if (open && $('.gx')) $('.gx').open = true; const b = $(`[data-k="${k}"][data-x="${t.dataset.x}"]`); if (b && !b.disabled) b.focus(); else if (b) $(`[data-k="${k}"][data-x="1"]`).focus(); quote(); }
    else if (t.dataset.n) { const i = $('input', t.parentNode); i.value = (+i.value || 1) + +t.dataset.n; i.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  app.addEventListener('input', e => { const t = e.target; if (t.dataset.d) { D[t.dataset.d] = t.value; t.removeAttribute('aria-invalid'); } if (t.id === 'b-req') { S.boxReq = t.value; save(); } if (t.id === 'b-occo') { S.occOther = t.value; save(); side(); } });
  app.addEventListener('change', e => {
    const t = e.target, on = n => $$('#' + n + ' input:checked').map(x => x.value), clamp = (v, a, b) => Math.min(b, Math.max(a, Math.round(+v) || a));
    if (t.name === 'kind') { setKind(t.value); err(); draw(); $('#k-' + t.value).focus(); return quote(); }
    if (t.id === 'b-guests') { S.guests = clamp(t.value, 1, isG() ? 500 : M.maxGuests); tidy(); }
    else if (t.id === 'b-qty') S.qty = clamp(t.value, 1, 200);
    else if (t.name === 'style') { S.style = +t.value; tidy(); }
    else if (t.name === 'b-cheeses') S.cheeses = on('b-cheeses');
    else if (t.name === 'b-colds') S.colds = on('b-colds');
    else if (t.name === 'b-acc') S.leaveOut = $$('#b-acc input:not(:checked)').map(x => x.value);
    else if (t.name === 'b-mini1') S.mini1 = t.value;
    else if (t.name === 'b-mini2') S.mini2 = t.value;
    else if (t.name === 'b-sweet') S.sweet = t.value;
    else if (t.name === 'b-spread') S.spread = t.value;
    else if (t.id === 'b-occ') { S.occasion = t.value; err(); return redraw(); }
    else if (t.name === 'd-delivery') { D.delivery = t.value; err(); return redraw(); }
    else return;
    err(); redraw(); quote();
  });
  $('#o-again').onclick = () => { $('#o-thanks').hidden = true; app.hidden = false; go(0); quote(); };
  window.mimiPick = k => { if (!M) return; setKind(k); const s0 = store.get('mimi.start'); if (s0 && s0.kind === k) { S = { ...S, ...s0 }; if (!isBox()) tidy(); } store.set('mimi.start', null); $('#o-thanks').hidden = true; app.hidden = false; S.step = 1; S.max = Math.max(S.max || 0, 1); store.set('mimi.pick', null); err(); draw(); quote(); };

  const boot = async saved => {
    try { M = await menuOnce(); if (M === BASE && !PV) throw 0; } catch (e) {
      $('#o-body').innerHTML = '<h1>The menu didn’t load</h1><p class="lead">Check your internet connection and try again. If it keeps happening, message us on Instagram and we’ll take your order there.</p><div class="acts"><button class="btn" type="button" id="o-retry">Try again</button></div>';
      $('#o-retry').onclick = () => boot(saved); return;
    }
    const s = saved.S || store.get('mimi.order'); if (s && typeof s === 'object') S = { ...blank(), ...s }; if (saved.D) D = { ...D, ...saved.D };
    const names = l => l.map(x => x.name);
    S.cheeses = S.cheeses.filter(x => names(M.cheeses).includes(x)); S.colds = S.colds.filter(x => names(M.colds).includes(x)); if (!isG()) S.guests = Math.min(S.guests, M.maxGuests); S.extras = Object.fromEntries(Object.entries(S.extras || {}).filter(([k, v]) => GM.some(i => i.id === k) && v > 0));
    if (!(C.spreads || ['Honey', 'Jam']).includes(S.spread)) S.spread = '';
    if (!M.minis.includes(S.mini1)) S.mini1 = ''; if (!M.minis.includes(S.mini2)) S.mini2 = ''; if (!M.sweets.includes(S.sweet)) S.sweet = '';
    if (S.step > 4) S.step = 0; if (S.step > 3 && !D.name) S.step = 3;
    if (S.kind) tidy();
    const p = store.get('mimi.pick'); if (p) window.mimiPick(p); else { draw(); quote(); }
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, D }));
  let up = false; const once = d => { if (!up) { up = true; boot(d || {}); } }; if (hot && hot.ready) { try { hot.ready(once); } catch (e) {} setTimeout(once, 700); } else once();
}
}
