// White Line shop: the bag, live stock from the Google Sheet, and checkout over WhatsApp.
// Orders are not paid on the site: checkout opens WhatsApp with the order and delivery
// details filled in, and Kirk confirms availability, delivery fee and payment there.

export const WHATSAPP = '233570900062';            // +233 57 090 0062, no + or spaces
export const PRICE = 350;                          // GHS per tee
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const STOCK_SHEET = '1wnT5q2UNzY_khGR0_Qe4X_45eq8SmJTUj1pFNtacB2o';   // "White Line — Stock" in Google Drive
const STOCK_URL = `https://docs.google.com/spreadsheets/d/${STOCK_SHEET}/gviz/tq?tqx=out:csv`;
const LOW = 3;                                     // "Only n left" at or below this
const KEY = 'wl:bag', CUST = 'wl:customer';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ghs = n => 'GHS ' + n.toLocaleString('en-GH');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ───────── stock (Google Sheet → { slug: { S: n|null, … } }) ───────── */
// An empty cell means "not tracked": the size stays orderable and is confirmed on WhatsApp.
let stock = null; const stockSubs = new Set();
function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r') f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
export async function loadStock() {
  try {
    const r = await fetch(STOCK_URL, { cache: 'no-store' }); if (!r.ok) throw 0;
    const rows = parseCSV(await r.text()), head = rows.shift().map(h => h.trim().toUpperCase()), out = {};
    const si = head.indexOf('SLUG');
    rows.forEach(r => { const slug = (r[si] || '').trim(); if (!slug) return; out[slug] = {};
      SIZES.forEach(s => { const v = (r[head.indexOf(s)] || '').trim(); out[slug][s] = v === '' || isNaN(+v) ? null : Math.max(0, Math.floor(+v)); }); });
    stock = out;
  } catch { stock = stock || {}; }   // offline or blocked: everything stays orderable
  stockSubs.forEach(f => f()); return stock;
}
export const onStock = f => (stockSubs.add(f), () => stockSubs.delete(f));
export const left = (slug, size) => (stock && stock[slug] ? stock[slug][size] ?? null : null);   // null = untracked
const inBag = (slug, size) => bag.filter(i => i.slug === slug && i.size === size).reduce((a, i) => a + i.qty, 0);
export const canAdd = (slug, size) => { const n = left(slug, size); return n === null || inBag(slug, size) < n; };
export function sizeNote(slug, size) { const n = left(slug, size); if (n === null) return ''; if (n <= 0) return 'Sold out'; if (n <= LOW) return `Only ${n} left`; return ''; }

/* ───────── the bag ───────── */
let bag = store.get(KEY, []).filter(i => i && i.slug && i.size && i.qty > 0);
const subs = new Set(); const save = () => { store.set(KEY, bag); subs.forEach(f => f()); };
export const onBag = f => (subs.add(f), () => subs.delete(f));
export const count = () => bag.reduce((a, i) => a + i.qty, 0);
export function add(d, cw, size) {
  if (!canAdd(d.slug, size)) return false;
  const hit = bag.find(i => i.slug === d.slug && i.cw === cw && i.size === size);
  hit ? hit.qty++ : bag.push({ slug: d.slug, name: d.name, car: d.car, cw, size, qty: 1 });
  save(); return true;
}

/* ───────── drawer UI ───────── */
let ui = null, opts = {};
export function initShop(o = {}) {
  opts = o;
  const root = document.createElement('div'); root.className = 'bag'; root.id = 'bag'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'bagTitle');
  root.innerHTML = `<div class="bag-scrim" data-close></div>
  <aside class="bag-panel">
    <header class="bag-head"><h2 id="bagTitle">Your bag <span class="jp" aria-hidden="true">袋</span></h2><button class="bag-x" data-close aria-label="Close bag">×</button></header>
    <div class="bag-body">
      <section class="bag-step" data-step="items"><ul class="bag-list" id="bagList"></ul>
        <div class="bag-empty" id="bagEmpty"><p>Your bag is empty.</p><a class="btn line" href="#drops" data-close>Browse all drops</a></div></section>
      <form class="bag-step" data-step="details" id="bagForm" novalidate hidden>
        <p class="cap">Delivery details</p>
        <label>Full name<input name="name" autocomplete="name" required></label>
        <label>Phone (WhatsApp)<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="024 000 0000" required></label>
        <fieldset><legend>Delivery</legend>
          <label class="radio"><input type="radio" name="method" value="Delivery in Accra" checked> Delivery in Accra</label>
          <label class="radio"><input type="radio" name="method" value="Delivery outside Accra"> Outside Accra</label>
          <label class="radio"><input type="radio" name="method" value="Pick up"> Pick up</label></fieldset>
        <label data-for="addr">Town / area<input name="area" autocomplete="address-level2" placeholder="East Legon, Accra" required></label>
        <label data-for="addr">Street, landmark or GhanaPost GPS<input name="addr" autocomplete="street-address" placeholder="GA-123-4567, near the Shell station"></label>
        <fieldset><legend>Payment</legend>
          <label class="radio"><input type="radio" name="pay" value="Mobile Money" checked> Mobile Money</label>
          <label class="radio"><input type="radio" name="pay" value="Cash on delivery"> Cash on delivery</label></fieldset>
        <label>Note <small>(optional)</small><textarea name="note" rows="2" placeholder="Delivery time, gift note…"></textarea></label>
        <p class="bag-err" id="bagErr" role="alert"></p>
      </form>
      <section class="bag-step bag-done" data-step="done" hidden>
        <p class="jp" aria-hidden="true">送信</p><h3>Finish your order in WhatsApp</h3>
        <p>WhatsApp has opened with your order. Press send, and we'll confirm stock, the delivery fee and payment there.</p>
        <p class="cap">Didn't open? <a id="bagWaAgain" target="_blank" rel="noopener">Open WhatsApp again</a></p>
        <div class="row"><button class="btn line" type="button" id="bagClear">Clear bag</button><button class="btn line" type="button" data-close>Keep browsing</button></div>
      </section>
    </div>
    <footer class="bag-foot" id="bagFoot">
      <div class="bag-sum"><span>Subtotal</span><b id="bagTotal">GHS 0</b></div>
      <p class="bag-fine" id="bagFine">Delivery fee is confirmed on WhatsApp.</p>
      <div class="row"><button class="btn line" type="button" id="bagBack" hidden>←</button>
        <button class="btn wa" type="button" id="bagGo"><span>Checkout</span></button></div>
    </footer>
  </aside>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  ui = { root, $, step: 'items' };
  root.addEventListener('click', e => { if (e.target.closest('[data-close]')) { const a = e.target.closest('a[href^="#"]'); close(); if (a) { e.preventDefault(); opts.scrollTo && opts.scrollTo(a.getAttribute('href')); } } });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Tab') trap(e); });
  $('#bagList').addEventListener('click', e => { const b = e.target.closest('button[data-act]'); if (!b) return; const i = bag[+b.dataset.i]; if (!i) return;
    if (b.dataset.act === 'inc') { if (!canAdd(i.slug, i.size)) return flashErr(sizeNote(i.slug, i.size) || 'No more in stock'); i.qty++; }
    if (b.dataset.act === 'dec') i.qty--; if (b.dataset.act === 'rm') i.qty = 0;
    bag = bag.filter(x => x.qty > 0); save(); });
  $('#bagGo').onclick = () => (ui.step === 'items' ? go('details') : submit());
  $('#bagBack').onclick = () => go('items');
  $('#bagClear').onclick = () => { bag = []; save(); go('items'); };
  const form = $('#bagForm'), saved = store.get(CUST, {});
  ['name', 'phone', 'area', 'addr'].forEach(k => saved[k] && (form.elements[k].value = saved[k]));
  if (saved.method) form.querySelectorAll('[name=method]').forEach(r => r.checked = r.value === saved.method);
  form.addEventListener('change', syncMethod); syncMethod();
  form.addEventListener('submit', e => { e.preventDefault(); submit(); });
  onBag(render); onStock(render); render();
  document.querySelectorAll('.cart').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  loadStock();
}
function syncMethod() { const pick = ui.$('[name=method]:checked').value === 'Pick up';
  ui.root.querySelectorAll('[data-for=addr]').forEach(l => { l.hidden = pick; }); ui.$('[name=area]').required = !pick; }
function flashErr(m) { const e = ui.$('#bagErr'); e.textContent = m; if (ui.step !== 'details') { opts.toast ? opts.toast(m) : 0; } }
function render() {
  if (!ui) return; const n = count();
  document.querySelectorAll('.cart').forEach(a => { a.dataset.count = n; a.setAttribute('aria-label', n ? `Bag, ${n} item${n > 1 ? 's' : ''}` : 'Bag, empty'); const b = a.querySelector('b'); if (b) b.textContent = n || ''; });
  const list = ui.$('#bagList');
  list.innerHTML = bag.map((i, k) => { const note = sizeNote(i.slug, i.size), n = left(i.slug, i.size), over = n !== null && i.qty > n;
    return `<li class="${over ? 'over' : ''}"><img src="assets/shirts/${esc(i.slug)}.webp" alt="" loading="lazy">
      <div class="bi"><b>${esc(i.name)} // ${esc(i.car)}</b><span>${i.cw === 'white' ? 'White ☀' : 'Black ☾'} · ${esc(i.size)}${note ? ` · <em>${esc(over ? (n ? `Only ${n} left` : 'Sold out') : note)}</em>` : ''}</span>
        <div class="qty"><button data-act="dec" data-i="${k}" aria-label="One fewer">−</button><output>${i.qty}</output><button data-act="inc" data-i="${k}" aria-label="One more">+</button><button class="rm" data-act="rm" data-i="${k}">Remove</button></div></div>
      <span class="bp">${ghs(PRICE * i.qty)}</span></li>`; }).join('');
  ui.$('#bagEmpty').hidden = n > 0; ui.$('#bagTotal').textContent = ghs(PRICE * n);
  ui.$('#bagFoot').hidden = ui.step === 'done' || (n === 0 && ui.step === 'items');
  ui.$('#bagGo').disabled = n === 0 || bag.some(i => { const s = left(i.slug, i.size); return s !== null && i.qty > s; });
}
function go(step) {
  ui.step = step; ui.root.querySelectorAll('.bag-step').forEach(s => s.hidden = s.dataset.step !== step);
  ui.$('#bagBack').hidden = step !== 'details';
  ui.$('#bagGo').innerHTML = step === 'details' ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z"/></svg><span>Send order on WhatsApp</span>` : '<span>Checkout</span>';
  ui.$('#bagErr').textContent = ''; render();
  const first = ui.root.querySelector(`[data-step=${step}] input, [data-step=${step}] button, [data-step=${step}] a`); first && setTimeout(() => first.focus(), 30);
}
function submit() {
  const f = ui.$('#bagForm'), v = k => (f.elements[k].value || '').trim(), method = f.querySelector('[name=method]:checked').value, pay = f.querySelector('[name=pay]:checked').value;
  const phone = v('phone').replace(/[^\d+]/g, '');
  const miss = !v('name') ? 'your name' : phone.replace(/\D/g, '').length < 9 ? 'a phone number we can reach' : method !== 'Pick up' && !v('area') ? 'your town or area' : '';
  if (miss) { ui.$('#bagErr').textContent = `Please add ${miss}.`; return; }
  if (bag.some(i => !canAddOrHas(i))) { ui.$('#bagErr').textContent = 'Some sizes just sold out. Check your bag.'; go('items'); return; }
  store.set(CUST, { name: v('name'), phone: v('phone'), area: v('area'), addr: v('addr'), method });
  const ref = 'WL-' + Date.now().toString(36).slice(-5).toUpperCase();
  const lines = [`Hi White Line! I'd like to order (${ref}):`, '',
    ...bag.map((i, k) => `${k + 1}. ${i.name} // ${i.car} — ${i.cw === 'white' ? 'White' : 'Black'}, size ${i.size} × ${i.qty} — ${ghs(PRICE * i.qty)}`),
    '', `Subtotal: ${ghs(PRICE * count())} (+ delivery)`, '', '*Delivery*', `Name: ${v('name')}`, `Phone: ${v('phone')}`, `Method: ${method}`,
    ...(method === 'Pick up' ? [] : [`Area: ${v('area')}`, ...(v('addr') ? [`Address: ${v('addr')}`] : [])]),
    `Payment: ${pay}`, ...(v('note') ? [`Note: ${v('note')}`] : [])];
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  ui.$('#bagWaAgain').href = url;
  window.open(url, '_blank', 'noopener');
  go('done');
}
const canAddOrHas = i => { const n = left(i.slug, i.size); return n === null || i.qty <= n; };
let lastFocus = null;
export function open() { if (!ui) return; lastFocus = document.activeElement; opts.onOpen && opts.onOpen();
  if (ui.step === 'done') go('items'); ui.root.hidden = false; requestAnimationFrame(() => ui.root.classList.add('open')); render(); loadStock();
  setTimeout(() => (ui.root.querySelector('.bag-step:not([hidden]) button, .bag-step:not([hidden]) input') || ui.$('.bag-x')).focus(), 60); }
export function close() { if (!ui || ui.root.hidden) return; ui.root.classList.remove('open'); opts.onClose && opts.onClose();
  setTimeout(() => { ui.root.hidden = true; }, 350); lastFocus && lastFocus.focus && lastFocus.focus(); }
function trap(e) { const f = [...ui.root.querySelectorAll('button,a[href],input,textarea')].filter(x => x.offsetParent && !x.disabled); const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }

/* ───────── WhatsApp for a one-off custom build ───────── */
export const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
