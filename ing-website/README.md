# InG website

Responsive shop for InG (HTML, CSS, JavaScript + a small Node/Express backend).

## Run it
1. Install Node.js 18 or newer.
2. In this folder: `npm install`
3. Copy `.env.example` to `.env` and fill in your keys.
4. `npm start`, then open http://localhost:3000

## What you must change before going live
- **Products, prices, notes:** edit `public/products.json`. The prices there are placeholders.
- **Payments:** PayHere is the main option for Sri Lanka (LKR and USD cards). Stripe does not currently onboard Sri Lankan businesses directly, so use it only if you have a Stripe account through another route. Cash on delivery works without any keys. Start with PayHere sandbox (`PAYHERE_SANDBOX=true`), test, then switch to `false`.
- **Photos:** the site uses drawn graphics. To use real photos, add images to `public/` and replace the `ART[...]()` call in `renderGrid()` in `app.js` with an `<img>`.
- **Hosting:** needs a Node host (Render, Railway, a VPS). It will not work on static-only hosting, because payments and enquiries run on the server. HTTPS is required for payments.
- **Orders and enquiries** are saved in `data/*.json` and emailed to NOTIFY_EMAIL if SMTP is set. For real volume, move to a database.
- **Legal pages:** add privacy, returns and shipping policies. PayHere and customers will expect them.
