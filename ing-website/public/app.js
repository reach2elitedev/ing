(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CATS = [['all', 'All'], ['lace', 'Lace'], ['clothing', 'Clothing'], ['active', 'Swim and yoga'], ['bags', 'Bags and hats'], ['beauty', 'Beauty and jewelry'], ['souvenirs', 'Souvenirs']];

  let products = [];
  let cat = 'all';
  let cur = localStorage.getItem('ing-cur') || 'LKR';
  let cart = JSON.parse(localStorage.getItem('ing-cart') || '{}');

  /* ---------- graphics ---------- */
  function lace(stroke, w) {
    let s = '<svg viewBox="0 0 200 200" fill="none" stroke="' + stroke + '" stroke-width="' + (w || 1.4) + '">';
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      s += '<circle cx="' + (100 + 90 * Math.cos(a)).toFixed(1) + '" cy="' + (100 + 90 * Math.sin(a)).toFixed(1) + '" r="7.5"/>';
    }
    s += '<circle cx="100" cy="100" r="82"/><circle cx="100" cy="100" r="66"/>';
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      s += '<circle cx="' + (100 + 74 * Math.cos(a)).toFixed(1) + '" cy="' + (100 + 74 * Math.sin(a)).toFixed(1) + '" r="2" fill="' + stroke + '"/>';
    }
    for (let i = 0; i < 14; i++) s += '<ellipse cx="100" cy="64" rx="9" ry="22" transform="rotate(' + (i * 360 / 14) + ' 100 100)"/>';
    s += '<circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="14"/><circle cx="100" cy="100" r="4" fill="' + stroke + '"/></svg>';
    return s;
  }
  const E = '#0E5A47', C = '#E6D3A8', R = '#F26B5B';
  const ART = {
    lace: () => lace(E),
    runner: () => '<svg viewBox="0 0 200 200"><rect x="10" y="70" width="180" height="60" rx="8" fill="#fff" stroke="' + E + '" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => '<circle cx="' + (22 + i * 19) + '" cy="130" r="9" fill="#fff" stroke="' + E + '" stroke-width="2"/>').join('') + [0, 1, 2, 3].map(i => '<circle cx="' + (46 + i * 36) + '" cy="100" r="11" fill="none" stroke="' + R + '" stroke-width="2"/>').join('') + '</svg>',
    coasters: () => '<svg viewBox="0 0 200 200"><g transform="translate(-12 -10) scale(.5)">' + lace(E).replace('<svg', '<svg x="40" y="40" width="200" height="200"') + '</g><g transform="translate(78 6) scale(.5)">' + lace(R).replace('<svg', '<svg x="40" y="40" width="200" height="200"') + '</g><g transform="translate(-12 88) scale(.5)">' + lace(R).replace('<svg', '<svg x="40" y="40" width="200" height="200"') + '</g><g transform="translate(78 88) scale(.5)">' + lace(E).replace('<svg', '<svg x="40" y="40" width="200" height="200"') + '</g></svg>',
    dress: () => '<svg viewBox="0 0 200 200"><path d="M78 20l-10 40 -28 120h120l-28-120-10-40-14 14-14-14z" fill="#fff" stroke="' + E + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M52 150h96" stroke="' + R + '" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/><path d="M72 62h56" stroke="' + E + '" stroke-width="2"/></svg>',
    top: () => '<svg viewBox="0 0 200 200"><path d="M70 30l-45 30 18 28 22-12v94h70V76l22 12 18-28-45-30c-6 16-16 22-30 22s-24-6-30-22z" fill="#fff" stroke="' + E + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M65 168h70" stroke="' + R + '" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/></svg>',
    swim: () => '<svg viewBox="0 0 200 200"><path d="M60 30v50c0 24 18 36 40 36s40-12 40-36V30" fill="none" stroke="' + E + '" stroke-width="3" stroke-linecap="round"/><path d="M60 80h80l-10 55c-6 14-20 24-30 24s-24-10-30-24z" fill="#fff" stroke="' + E + '" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="108" r="7" fill="' + R + '"/></svg>',
    pants: () => '<svg viewBox="0 0 200 200"><path d="M55 25h90l12 150h-34l-23-100-23 100H43z" fill="#fff" stroke="' + E + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M55 45h90" stroke="' + R + '" stroke-width="4"/></svg>',
    tote: () => '<svg viewBox="0 0 200 200"><path d="M70 78V60a30 30 0 0160 0v18" fill="none" stroke="' + E + '" stroke-width="3"/><path d="M40 78h120l-8 100H48z" fill="#fff" stroke="' + E + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M100 108c-16-14-30 2-16 16l16 14 16-14c14-14 0-30-16-16z" fill="' + R + '" transform="translate(0 -4) scale(.9) translate(11 8)"/></svg>',
    hat: () => '<svg viewBox="0 0 200 200"><ellipse cx="100" cy="128" rx="88" ry="26" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><path d="M52 128c0-60 22-84 48-84s48 24 48 84" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><path d="M54 112c30 12 62 12 92 0" fill="none" stroke="' + R + '" stroke-width="7"/></svg>',
    belt: () => '<svg viewBox="0 0 200 200"><path d="M10 92c40 12 140 12 180 0v16c-40 12-140 12-180 0z" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><rect x="58" y="66" width="84" height="66" rx="22" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><path d="M58 90h84" stroke="' + E + '" stroke-width="2"/><circle cx="100" cy="90" r="6" fill="' + R + '"/></svg>',
    balm: () => '<svg viewBox="0 0 200 200"><rect x="48" y="60" width="104" height="26" rx="8" fill="' + E + '"/><rect x="42" y="86" width="116" height="80" rx="14" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><circle cx="100" cy="126" r="22" fill="none" stroke="' + R + '" stroke-width="2.5"/><path d="M100 110v32M86 126h28" stroke="' + R + '" stroke-width="2.5"/></svg>',
    earrings: () => '<svg viewBox="0 0 200 200">' + [58, 142].map(x => '<path d="M' + x + ' 24v26" stroke="' + E + '" stroke-width="3"/><circle cx="' + x + '" cy="88" r="36" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><circle cx="' + x + '" cy="88" r="22" fill="none" stroke="' + R + '" stroke-width="2"/><circle cx="' + x + '" cy="88" r="7" fill="' + E + '"/>').join('') + '</svg>',
    gift: () => '<svg viewBox="0 0 200 200"><rect x="34" y="80" width="132" height="90" rx="8" fill="#fff" stroke="' + E + '" stroke-width="2.5"/><rect x="26" y="58" width="148" height="30" rx="8" fill="' + E + '"/><path d="M100 58v112" stroke="' + R + '" stroke-width="10"/><path d="M100 58c-30-34-56-4-30 4zM100 58c30-34 56-4 30 4z" fill="none" stroke="' + R + '" stroke-width="5"/></svg>'
  };

  /* ---------- helpers ---------- */
  const price = (p) => cur === 'USD' ? '$' + p.usd.toFixed(2) : 'Rs ' + p.lkr.toLocaleString('en-LK');
  const money = (n) => cur === 'USD' ? '$' + n.toFixed(2) : 'Rs ' + n.toLocaleString('en-LK');
  const save = () => localStorage.setItem('ing-cart', JSON.stringify(cart));
  const find = (id) => products.find(p => p.id === id);
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- shop ---------- */
  function renderChips() {
    $('#chips').innerHTML = CATS.map(([k, l]) => '<button class="chip" role="tab" aria-selected="' + (k === cat) + '" data-cat="' + k + '">' + l + '</button>').join('');
  }
  function renderGrid() {
    const list = products.filter(p => cat === 'all' || p.cat === cat);
    $('#grid').innerHTML = list.map(p => '<article class="card"><div class="art" style="background:' + p.bg + '">' + ART[p.art]() + '</div><h3>' + esc(p.name) + '</h3><p class="note">' + esc(p.note) + '</p><div class="buy"><span class="price">' + price(p) + '</span><button class="add" data-id="' + p.id + '">Add to bag</button></div></article>').join('');
  }

  /* ---------- bag ---------- */
  function totals() {
    let sub = 0;
    Object.entries(cart).forEach(([id, q]) => { const p = find(id); if (p) sub += (cur === 'USD' ? p.usd : p.lkr) * q; });
    const free = cur === 'USD' ? 50 : 15000, flat = cur === 'USD' ? 3 : 450;
    const ship = sub === 0 || sub >= free ? 0 : flat;
    return { sub, ship, total: sub + ship, free };
  }
  function totalsHtml() {
    const t = totals();
    return '<div><span>Subtotal</span><span>' + money(t.sub) + '</span></div><div><span>Delivery in Sri Lanka</span><span>' + (t.ship ? money(t.ship) : 'Free') + '</span></div><div class="grand"><span>Total</span><span>' + money(t.total) + '</span></div>';
  }
  function renderBag() {
    const ids = Object.keys(cart).filter(id => find(id));
    $('#count').textContent = ids.reduce((n, id) => n + cart[id], 0);
    $('#lines').innerHTML = ids.length ? ids.map(id => {
      const p = find(id);
      return '<div class="line"><div class="th" style="background:' + p.bg + '">' + ART[p.art]() + '</div><div><b>' + esc(p.name) + '</b><span>' + price(p) + '</span><div class="qty"><button data-dec="' + id + '" aria-label="Remove one">&minus;</button><span>' + cart[id] + '</span><button data-inc="' + id + '" aria-label="Add one">+</button></div></div><button class="x" data-rm="' + id + '" aria-label="Remove ' + esc(p.name) + '">&times;</button></div>';
    }).join('') : '<p class="empty">Your bag is empty. Pick something lovely.</p>';
    $('#totals').innerHTML = totalsHtml();
    $('#toCheckout').disabled = !ids.length;
    save();
  }
  function openBag(o) {
    $('#drawer').classList.toggle('open', o);
    $('#drawer').setAttribute('aria-hidden', String(!o));
    $('#scrim').hidden = !o;
    if (o) $('#closeBag').focus();
  }

  /* ---------- checkout ---------- */
  function syncWhere() {
    const abroad = $('input[name=where]:checked').value === 'abroad';
    $('#lkFields').hidden = abroad;
    $('#abroadNote').hidden = !abroad;
    $('#coGo').textContent = abroad ? 'Ask about shipping' : ($('input[name=method]:checked').value === 'cod' ? 'Place order' : 'Pay now');
  }
  async function post(url, body) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Something went wrong. Please try again.');
    return j;
  }
  function bagText() { return Object.entries(cart).map(([id, q]) => { const p = find(id); return p ? q + ' x ' + p.name : ''; }).filter(Boolean).join(', '); }

  async function submitCheckout(e) {
    e.preventDefault();
    const f = e.target, msg = $('#coMsg'), btn = $('#coGo');
    msg.className = 'msg'; msg.textContent = '';
    if (f.where.value === 'abroad') {
      $('#checkout').hidden = true;
      const m = $('#enqForm');
      m.message.value = 'I would like: ' + bagText();
      openBag(false);
      m.scrollIntoView({ behavior: 'smooth' });
      m.name.focus({ preventScroll: true });
      return;
    }
    const customer = { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), address: f.address.value.trim(), city: f.city.value.trim() };
    if (Object.values(customer).some(v => !v)) { msg.className = 'msg err'; msg.textContent = 'Please fill in all delivery details.'; return; }
    btn.disabled = true;
    try {
      const items = Object.entries(cart).map(([id, qty]) => ({ id, qty }));
      const res = await post('/api/checkout', { items, customer, method: f.method.value, currency: cur });
      if (res.type === 'payhere') {
        const form = document.createElement('form');
        form.method = 'POST'; form.action = res.action;
        Object.entries(res.fields).forEach(([k, v]) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; form.appendChild(i); });
        document.body.appendChild(form); form.submit();
      } else if (res.type === 'redirect') {
        location.href = res.url;
      } else {
        cart = {}; renderBag(); $('#checkout').hidden = true; openBag(false);
        toast('Order ' + res.orderId + ' placed. Thank you!');
      }
    } catch (err) {
      msg.className = 'msg err'; msg.textContent = err.message;
    } finally { btn.disabled = false; }
  }

  async function submitEnquiry(e) {
    e.preventDefault();
    const f = e.target, msg = $('#enqMsg');
    msg.className = 'msg'; msg.textContent = 'Sending...';
    try {
      await post('/api/enquiry', { name: f.name.value, email: f.email.value, country: f.country.value, message: f.message.value, items: bagText() });
      msg.className = 'msg ok'; msg.textContent = 'Thank you! We will email you about shipping soon.';
      f.reset();
    } catch (err) { msg.className = 'msg err'; msg.textContent = err.message; }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.cat) { cat = t.dataset.cat; renderChips(); renderGrid(); }
    if (t.classList.contains('add')) {
      cart[t.dataset.id] = (cart[t.dataset.id] || 0) + 1; renderBag();
      const b = $('#openBag'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      toast('Added to your bag');
    }
    if (t.dataset.inc) { cart[t.dataset.inc]++; renderBag(); }
    if (t.dataset.dec) { if (--cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; renderBag(); }
    if (t.dataset.rm) { delete cart[t.dataset.rm]; renderBag(); }
  });
  $('#openBag').onclick = () => openBag(true);
  $('#closeBag').onclick = $('#scrim').onclick = () => openBag(false);
  $('#toCheckout').onclick = () => { $('#coTotal').innerHTML = totalsHtml(); $('#checkout').hidden = false; syncWhere(); };
  $('#closeCo').onclick = () => { $('#checkout').hidden = true; };
  $('#coForm').addEventListener('change', syncWhere);
  $('#coForm').addEventListener('submit', submitCheckout);
  $('#enqForm').addEventListener('submit', submitEnquiry);
  $('#cur').onclick = () => { cur = cur === 'LKR' ? 'USD' : 'LKR'; localStorage.setItem('ing-cur', cur); $('#cur').textContent = cur; renderGrid(); renderBag(); };
  $('#menu').onclick = (e) => { const o = $('#nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
  $('#nav').onclick = () => { $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { openBag(false); $('#checkout').hidden = true; } });

  /* ---------- start ---------- */
  $('#yr').textContent = new Date().getFullYear();
  $('#cur').textContent = cur;
  $('#heroDoily').innerHTML = lace(E, 1.6);
  $('#laceArt').innerHTML = lace(C, 1.4);
  fetch('products.json').then(r => r.json()).then(list => {
    products = list; renderChips(); renderGrid(); renderBag();
    const q = new URLSearchParams(location.search);
    if (q.get('paid')) { cart = {}; renderBag(); toast('Payment received. Thank you!'); }
    if (q.get('cancelled')) toast('Payment cancelled. Your bag is saved.');
  }).catch(() => { $('#grid').innerHTML = '<p>We could not load the collection. Please refresh.</p>'; });
})();
