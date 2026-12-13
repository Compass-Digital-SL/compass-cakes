# Project handover: Bramble & Tier

A showcase concept by Compass Digital. Bramble & Tier is not a real bakery.

## Replace before a real launch

- Brand name and mark "B&T": `index.html` header pill and footer, `CONFIG.brand` in `script.js`.
- Contact details (now Compass Digital's): `CONFIG` at the top of `script.js`.
- Address "Colombo, Sri Lanka": `CONFIG.address` in `script.js`.
- Hero photo (stock display case): `index.html`, section `#window`.
- Chapter photos (stock): `index.html`, sections `#sponge`, `#filling`, `#icing`, `#decoration`.
- Past cakes gallery (stock, not the bakery's own work): `index.html`, section `#cakes`.
- Flavours, fillings, finishes, toppings and colours (sample): `OPTIONS` in `script.js`.
- Sizes and slice counts (sample): `index.html`, wizard step 0.
- Three-day notice for orders (sample rule): `minDate()` in `script.js` and its error text.
- Social image (Unsplash crop): `og:image` in `index.html`.
- Canonical URL and sitemap if a custom domain is added: `index.html`, `robots.txt`, `sitemap.xml`.

## How orders work

The wizard writes an order note and opens WhatsApp or the mail app with it. Nothing is sent,
booked or paid by the page itself.
