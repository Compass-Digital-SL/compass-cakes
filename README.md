# Bramble & Tier

A Compass Digital concept landing page for a fictional layer-cake studio. A 3D layer cake builds
tier by tier as you scroll, and a six-step cake builder turns the visitor's choices into an order
note sent on WhatsApp or by email. The business, flavours and gallery are sample content.

Live: https://compass-cakes.vercel.app/

## Files

- `index.html`, `style.css`, `script.js`: the page. No build step for these.
- `src/cake3d.js`: source of the three.js cake scene.
- `assets/js/cake3d.bundle.js`: the bundled scene the page loads (three.js included).
- `assets/fonts/`: Yeseva One and Mulish, self-hosted.
- `DESIGN.md`: tokens and design rules. `CREDITS.md`: photo and library credits.
- `PROJECT-HANDOVER.md`: what to replace before a real launch.

## Contact details

All contact details live in the `CONFIG` object at the top of `script.js`. They are Compass
Digital's own details for this showcase.

## Rebuilding the 3D bundle

Only needed after changing `src/cake3d.js`:

```bash
mkdir -p /tmp/cake-build && cp src/cake3d.js /tmp/cake-build/
cd /tmp/cake-build && npm init -y >/dev/null && npm install three@0.187.0 esbuild@0.28.2
./node_modules/.bin/esbuild ./cake3d.js --bundle --format=esm --minify --target=es2020 \
  --legal-comments=eof --outfile=<repo>/assets/js/cake3d.bundle.js
```

Then bump `?v=` on the `script.js` tag in `index.html`.

## Tests

```bash
npm test
```

CI runs the same tests on Node 20 and 22.
