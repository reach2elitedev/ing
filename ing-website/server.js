require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

const PUB = path.join(__dirname, 'public');
const DATA = path.join(__dirname, 'data');
app.use(express.static(PUB));

const SITE_URL = process.env.SITE_URL || 'http://localhost:3000';
const md5 = (s) => crypto.createHash('md5').update(s).digest('hex').toUpperCase();
const loadProducts = () => JSON.parse(fs.readFileSync(path.join(PUB, 'products.json'), 'utf8'));

function appendJson(file, record) {
  const p = path.join(DATA, file);
  let list = [];
  try { list = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) {}
  list.push(record);
  fs.writeFileSync(p, JSON.stringify(list, null, 2));
}

// Simple in-memory rate limit: 20 requests per 10 minutes per IP on /api/*
const hits = new Map();
app.use('/api', (req, res, next) => {
  const now = Date.now();
  const arr = (hits.get(req.ip) || []).filter((t) => now - t < 600000);
  arr.push(now);
  hits.set(req.ip, arr);
  if (arr.length > 20) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  next();
});

async function notify(subject, text) {
  if (!process.env.SMTP_HOST || !process.env.NOTIFY_EMAIL) return;
  try {
    const nodemailer = require('nodemailer');
    const t = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await t.sendMail({ from: process.env.SMTP_USER, to: process.env.NOTIFY_EMAIL, subject, text });
  } catch (e) { console.error('Email failed:', e.message); }
}

// Prices are always calculated on the server so customers cannot change them.
function priceCart(items, currency) {
  const catalog = loadProducts();
  const key = currency === 'USD' ? 'usd' : 'lkr';
  let subtotal = 0;
  const lines = [];
  for (const it of items || []) {
    const p = catalog.find((x) => x.id === it.id);
    const qty = Math.min(Math.max(parseInt(it.qty, 10) || 0, 0), 20);
    if (!p || !qty) continue;
    subtotal += p[key] * qty;
    lines.push({ id: p.id, name: p.name, qty, unit: p[key] });
  }
  const freeOver = key === 'usd' ? 50 : 15000;
  const flat = key === 'usd' ? 3 : 450;
  const shipping = subtotal === 0 || subtotal >= freeOver ? 0 : flat;
  return { lines, subtotal, shipping, total: subtotal + shipping };
}

app.post('/api/checkout', async (req, res) => {
  const { items, customer = {}, method, currency } = req.body || {};
  const cur = currency === 'USD' ? 'USD' : 'LKR';
  const cart = priceCart(items, cur);
  if (!cart.lines.length) return res.status(400).json({ error: 'Your bag is empty.' });
  for (const f of ['name', 'email', 'phone', 'address', 'city']) {
    if (!customer[f] || String(customer[f]).length > 200) return res.status(400).json({ error: 'Please fill in all delivery details.' });
  }
  const orderId = 'ING-' + Date.now().toString(36).toUpperCase();
  const order = { orderId, createdAt: new Date().toISOString(), method, currency: cur, ...cart, customer, status: 'pending' };

  if (method === 'payhere') {
    const id = process.env.PAYHERE_MERCHANT_ID, secret = process.env.PAYHERE_MERCHANT_SECRET;
    if (!id || !secret) return res.status(503).json({ error: 'Card payments are not set up yet.' });
    const amount = cart.total.toFixed(2);
    const hash = md5(id + orderId + amount + cur + md5(secret));
    appendJson('orders.json', order);
    const [first, ...rest] = String(customer.name).split(' ');
    return res.json({
      type: 'payhere',
      action: process.env.PAYHERE_SANDBOX === 'false' ? 'https://www.payhere.lk/pay/checkout' : 'https://sandbox.payhere.lk/pay/checkout',
      fields: {
        merchant_id: id, return_url: SITE_URL + '/?paid=' + orderId, cancel_url: SITE_URL + '/?cancelled=1',
        notify_url: SITE_URL + '/api/payhere/notify', order_id: orderId, items: 'InG order ' + orderId,
        currency: cur, amount, first_name: first, last_name: rest.join(' ') || '-', email: customer.email,
        phone: customer.phone, address: customer.address, city: customer.city, country: 'Sri Lanka', hash,
      },
    });
  }

  if (method === 'stripe') {
    if (!process.env.STRIPE_SECRET_KEY) return res.status(503).json({ error: 'Stripe is not set up yet.' });
    try {
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
      const line_items = cart.lines.map((l) => ({
        quantity: l.qty,
        price_data: { currency: cur.toLowerCase(), unit_amount: Math.round(l.unit * 100), product_data: { name: l.name } },
      }));
      if (cart.shipping > 0) line_items.push({ quantity: 1, price_data: { currency: cur.toLowerCase(), unit_amount: Math.round(cart.shipping * 100), product_data: { name: 'Delivery' } } });
      const session = await stripe.checkout.sessions.create({
        mode: 'payment', line_items, customer_email: customer.email, client_reference_id: orderId,
        success_url: SITE_URL + '/?paid=' + orderId, cancel_url: SITE_URL + '/?cancelled=1',
      });
      appendJson('orders.json', order);
      return res.json({ type: 'redirect', url: session.url });
    } catch (e) { return res.status(502).json({ error: 'Could not start card payment. Please try again.' }); }
  }

  if (method === 'cod') {
    appendJson('orders.json', { ...order, status: 'pay-on-delivery' });
    await notify('New InG order ' + orderId, JSON.stringify(order, null, 2));
    return res.json({ type: 'done', orderId });
  }
  res.status(400).json({ error: 'Choose a payment method.' });
});

// PayHere calls this after a payment. We verify the signature before trusting it.
app.post('/api/payhere/notify', async (req, res) => {
  const b = req.body || {};
  const secret = process.env.PAYHERE_MERCHANT_SECRET || '';
  const local = md5(b.merchant_id + b.order_id + b.payhere_amount + b.payhere_currency + b.status_code + md5(secret));
  if (local !== b.md5sig) return res.sendStatus(400);
  if (String(b.status_code) === '2') {
    const p = path.join(DATA, 'orders.json');
    try {
      const list = JSON.parse(fs.readFileSync(p, 'utf8'));
      const o = list.find((x) => x.orderId === b.order_id);
      if (o) { o.status = 'paid'; fs.writeFileSync(p, JSON.stringify(list, null, 2)); await notify('Paid order ' + o.orderId, JSON.stringify(o, null, 2)); }
    } catch (e) {}
  }
  res.sendStatus(200);
});

app.post('/api/enquiry', async (req, res) => {
  const { name, email, country, message, items } = req.body || {};
  if (!name || !email || !country || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please add your name, email and country.' });
  const rec = { at: new Date().toISOString(), name: String(name).slice(0, 120), email: String(email).slice(0, 160), country: String(country).slice(0, 80), message: String(message || '').slice(0, 2000), items: String(items || '').slice(0, 1000) };
  appendJson('enquiries.json', rec);
  await notify('Overseas shipping enquiry from ' + rec.country, JSON.stringify(rec, null, 2));
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3000, () => console.log('InG site running at ' + SITE_URL));
