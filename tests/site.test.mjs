import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const html = read('index.html');
const js = read('script.js');
const css = read('style.css');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');

test('exactly one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
  const desc = decode(html.match(/<meta name="description" content="([^"]+)"/)[1]);
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length} chars`);
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length} chars`);
});

test('canonical matches og:url', () => {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const og = html.match(/<meta property="og:url" content="([^"]+)"/)[1];
  assert.equal(canonical, og);
});

test('every img has alt, width and height', () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length >= 10);
  for (const img of imgs) {
    assert.match(img, /\balt="/, img);
    assert.match(img, /\bwidth="\d+"/, img);
    assert.match(img, /\bheight="\d+"/, img);
  }
});

test('every local asset path exists', () => {
  const paths = [...html.matchAll(/(?:src|href)="([^"#?]+)(?:\?[^"]*)?"/g)]
    .map((m) => m[1])
    .filter((p) => !/^(https?:|mailto:|tel:|data:)/.test(p) && p !== '/');
  const cssPaths = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]).filter((p) => !p.startsWith('data:'));
  const jsImports = [...js.matchAll(/import\(['"]\.\/([^'"]+)['"]\)/g)].map((m) => m[1]);
  for (const p of [...paths, ...cssPaths, ...jsImports]) {
    assert.ok(existsSync(join(root, p)), `missing ${p}`);
  }
});

test('no placeholder text', () => {
  for (const [name, text] of [['index.html', html], ['script.js', js], ['style.css', css]]) {
    assert.doesNotMatch(text, /\bTODO\b|lorem ipsum|\[X\]/i, name);
  }
});

test('contacts come only from CONFIG and match Compass Digital', () => {
  assert.match(js, /whatsapp: '94763651998'/);
  assert.match(js, /email: 'info@compassdigital\.space'/);
  assert.match(js, /phone: '\+94 76 365 1998'/);
  const strip = js.replace(/const CONFIG = \{[\s\S]*?\n\};/, '');
  assert.doesNotMatch(strip, /\+?94\s?7\d|@[a-z0-9-]+\.(com|lk|space)/i, 'contact outside CONFIG');
  assert.doesNotMatch(html, /wa\.me\/\d|mailto:[^"]|tel:\+?\d/, 'contact hard-coded in HTML');
});

test('page says it is a concept', () => {
  assert.match(html, /concept/i);
  assert.match(html.match(/<footer[\s\S]*<\/footer>/)[0], /concept/i);
});

test('JSON-LD parses', () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length >= 1);
  for (const b of blocks) JSON.parse(b[1]);
});

test('boot() runs after every top-level const', () => {
  const lines = js.split('\n');
  const lastConst = lines.reduce((acc, l, i) => (/^const /.test(l) ? i : acc), -1);
  const bootCall = lines.findIndex((l) => /^boot\(\);\s*$/.test(l));
  assert.ok(bootCall > lastConst, 'boot() must come after the last top-level const');
  assert.equal(lines.filter((l) => l.trim()).at(-1).trim(), 'boot();');
});

test('3D bundle is present and starts lazily', () => {
  assert.ok(existsSync(join(root, 'assets/js/cake3d.bundle.js')));
  assert.match(js, /import\('\.\/assets\/js\/cake3d\.bundle\.js'\)/);
  assert.match(js, /no-webgl/);
});
