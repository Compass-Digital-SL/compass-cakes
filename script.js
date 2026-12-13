// Bramble & Tier: page behaviour. The 3D cake lives in assets/js/cake3d.bundle.js
// (source in src/cake3d.js) and is started by the last line of this file.

const CONFIG = {
  brand: 'Bramble & Tier',
  whatsapp: '94763651998',
  whatsappDisplay: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

// Sample options for the concept. Colours feed both the 3D cake and the CSS cake.
const OPTIONS = {
  sponge: [
    { id: 'vanilla', label: 'Vanilla bean', color: '#E8C98E' },
    { id: 'chocolate', label: 'Dark chocolate', color: '#5B3424' },
    { id: 'redvelvet', label: 'Red velvet', color: '#9C2A36' },
    { id: 'butter', label: 'Butter cake', color: '#EFCF6E' },
    { id: 'coffee', label: 'Coffee', color: '#A2724F' },
  ],
  filling: [
    { id: 'raspberry', label: 'Raspberry jam', color: '#B0153F' },
    { id: 'caramel', label: 'Salted caramel', color: '#C27C2E' },
    { id: 'lemon', label: 'Lemon curd', color: '#F0CF3F' },
    { id: 'ganache', label: 'Chocolate ganache', color: '#3E2016' },
    { id: 'passion', label: 'Passion fruit', color: '#E9A21F' },
  ],
  finish: [
    { id: 'smooth', label: 'Smooth buttercream', color: '#F6D4E0' },
    { id: 'naked', label: 'Semi-naked', color: '#EADBC6' },
    { id: 'drip', label: 'Raspberry drip', color: '#C2245A' },
    { id: 'ganache', label: 'Chocolate drip', color: '#4A271A' },
  ],
  colour: [
    { id: 'blush', label: 'Blush', color: '#F4C9D8' },
    { id: 'pistachio', label: 'Pistachio', color: '#D3E3C2' },
    { id: 'lavender', label: 'Lavender', color: '#DCCDF0' },
    { id: 'ivory', label: 'Ivory', color: '#FAF3E6' },
    { id: 'lemon', label: 'Lemon', color: '#F8E7A6' },
  ],
  topping: [
    { id: 'berries', label: 'Fresh berries and mint', color: '#A8113C' },
    { id: 'rosettes', label: 'Piped rosettes', color: '#F4C9D8' },
    { id: 'flowers', label: 'Sugar flowers', color: '#FFF6F9' },
    { id: 'none', label: 'Keep it plain', color: '#EDE4EC' },
  ],
};

const STORY_CAKE = { tiers: 2, sponge: 'vanilla', filling: 'raspberry', finish: 'drip', colour: 'blush', topping: 'berries' };

const CHAPTERS = [
  { id: 'window', label: 'The window' },
  { id: 'sponge', label: 'Tier 1 of 5: Sponge', short: 'Sponge', tier: 1 },
  { id: 'filling', label: 'Tier 2 of 5: Filling', short: 'Filling', tier: 2 },
  { id: 'icing', label: 'Tier 3 of 5: Icing', short: 'Icing', tier: 3 },
  { id: 'decoration', label: 'Tier 4 of 5: Decoration', short: 'Decoration', tier: 4 },
  { id: 'ready', label: 'Tier 5 of 5: Ready', short: 'Ready', tier: 5 },
  { id: 'cakes', label: 'Past cakes' },
  { id: 'build', label: 'Build your cake' },
  { id: 'visit', label: 'Ask a question' },
];

const STEP_NAMES = ['size', 'sponge', 'filling', 'finish', 'topping', 'details'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const find = (list, id) => list.find((o) => o.id === id) || list[0];

const order = { ...STORY_CAKE };
const story = { t: -1, mode: 'story' };
let scene3d = null;

// Turn a choice set into the colours the cakes draw with.
function cakeLook(c) {
  const finish = find(OPTIONS.finish, c.finish).id;
  const icing = find(OPTIONS.colour, c.colour).color;
  const drip = finish === 'drip' ? '#B0153F' : finish === 'ganache' ? '#3B1E14' : null;
  return {
    tiers: Number(c.tiers),
    sponge: find(OPTIONS.sponge, c.sponge).color,
    filling: find(OPTIONS.filling, c.filling).color,
    icing: finish === 'naked' ? '#FBF4EC' : icing,
    finish,
    drip,
    topping: c.topping,
  };
}

/* ---------- CSS cake ---------- */
const TIER_WIDTH = [1, 0.72, 0.48];

function renderCssCake(host, look) {
  host.innerHTML = '';
  const cake = document.createElement('div');
  cake.className = 'css-cake';
  cake.style.setProperty('--sponge', look.sponge);
  cake.style.setProperty('--filling', look.filling);
  cake.style.setProperty('--icing', look.icing);
  cake.style.setProperty('--drip', look.drip || look.icing);
  cake.style.setProperty('--ice-a', look.finish === 'naked' ? '0.55' : '1');
  const stand = document.createElement('div');
  stand.className = 'css-stand';
  cake.append(stand);
  for (let t = 0; t < look.tiers; t++) {
    const tier = document.createElement('div');
    tier.className = 'css-tier';
    const layers = t === 2 ? 2 : 3;
    tier.style.setProperty('--tw', TIER_WIDTH[t]);
    tier.style.setProperty('--th', t === 0 ? 1 : t === 1 ? 0.86 : 0.7);
    tier.style.setProperty('--lh', (100 / layers).toFixed(2) + '%');
    tier.style.setProperty('--fh', '7%');
    tier.innerHTML = '<div class="css-side"></div><div class="css-icing"></div><div class="css-drips"></div><div class="css-top"></div>';
    if (look.drip) {
      const drips = tier.querySelector('.css-drips');
      for (let i = 0; i < 11; i++) {
        const d = document.createElement('i');
        d.style.left = (i * 9 + 1) + '%';
        d.style.height = (22 + ((i * 37) % 50)) + '%';
        drips.append(d);
      }
    }
    if (t === look.tiers - 1 && look.topping !== 'none') {
      const top = document.createElement('div');
      top.className = 'css-berries' + (look.topping === 'rosettes' ? ' rosettes' : look.topping === 'flowers' ? ' flowers' : '');
      const n = look.topping === 'flowers' ? 3 : 7;
      for (let i = 0; i < n; i++) {
        const b = document.createElement('i');
        b.style.left = (n === 3 ? 18 + i * 30 : i * 14) + '%';
        b.style.top = ((i % 2) * 18) + '%';
        top.append(b);
      }
      tier.append(top);
    }
    cake.append(tier);
  }
  host.append(cake);
  setCssState(cake, { sponge: 1, fill: 1, ice: 1, deco: 1 }, look);
  return cake;
}

function setCssState(cake, s, look) {
  if (!cake) return;
  const tiers = $$('.css-tier', cake);
  tiers.forEach((tier, i) => {
    const k = tiers.length > 1 ? i / (tiers.length - 1) : 0;
    const drop = clamp((s.sponge - k * 0.5) / 0.5);
    tier.style.opacity = drop;
    tier.style.transform = `translateY(${(1 - drop) * -140 - (1 - s.fill) * (12 + i * 22)}px)`;
    tier.style.setProperty('--fh', (s.fill * 7).toFixed(2) + '%');
    tier.style.setProperty('--ice', clamp((s.ice - k * 0.3) / 0.7).toFixed(3));
    tier.style.setProperty('--deco', clamp(s.deco).toFixed(3));
    tier.style.setProperty('--top', s.ice > 0.6 ? look.icing : look.sponge);
  });
}

/* ---------- Pill nav ---------- */
function initNav() {
  const pill = $('.pill');
  const menu = $('#pill-menu');
  const close = () => {
    pill.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  };
  pill.addEventListener('click', () => {
    const open = pill.getAttribute('aria-expanded') !== 'true';
    pill.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (open) $('a', menu).focus();
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { close(); pill.focus(); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !e.target.closest('.pill-nav')) close();
  });
}

let currentChapter = '';
function setChapter(id) {
  if (id === currentChapter) return;
  currentChapter = id;
  const ch = CHAPTERS.find((c) => c.id === id) || CHAPTERS[0];
  $('.pill-now').textContent = ch.tier ? `Tier ${ch.tier} of 5 · ${ch.short}` : ch.label;
  const tier = ch.tier || (['cakes', 'build', 'visit'].includes(id) ? 5 : 0);
  $$('.pill-stack i').forEach((bar, i) => bar.classList.toggle('on', i < tier));
  $$('.pill-list a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.chapter === id)));
}

/* ---------- Scroll story ---------- */
let stageCake = null;
const stageLook = cakeLook(STORY_CAKE);

function storyState(t) {
  return {
    sponge: clamp(t + 1),
    fill: clamp(t),
    ice: clamp(t - 1),
    deco: clamp(t - 2),
  };
}

function readScroll() {
  const vh = innerHeight;
  const y = scrollY;
  const hero = $('#window');
  const sponge = $('#sponge');
  const cakes = $('#cakes');
  const build = $('#build');
  const visit = $('#visit');

  const heroRun = Math.max(1, hero.offsetHeight - vh);
  const hz = reduceMotion ? 0 : clamp(y / heroRun);
  document.documentElement.style.setProperty('--hz', hz.toFixed(4));

  // t runs -1 (top of page) .. 0 (sponge chapter) .. 4 (ready).
  // Measured per chapter, so taller chapters on phones keep the stages in step.
  const spongeTop = sponge.getBoundingClientRect().top + y;
  let t = -1 + y / Math.max(1, spongeTop);
  $$('.tier-chapter').forEach((sec, i) => {
    const r = sec.getBoundingClientRect();
    if (r.top <= 0) t = i + Math.min(1, -r.top / Math.max(1, r.height));
  });
  t = Math.min(4.6, t);
  story.t = t;

  // Each card eases in as its chapter arrives.
  $$('.tier-chapter').forEach((sec) => {
    const d = sec.getBoundingClientRect().top / vh;
    sec.style.setProperty('--in', reduceMotion ? 1 : clamp(1 - Math.abs(d) * 1.4).toFixed(3));
  });

  const inBuild = build.getBoundingClientRect();
  const buildOn = inBuild.top < vh * 0.55 && inBuild.bottom > vh * 0.45;
  const cakesRect = cakes.getBoundingClientRect();
  const storyOn = y > heroRun * 0.35 && cakesRect.top > vh * 0.35;
  story.mode = buildOn ? 'config' : storyOn ? 'story' : 'off';

  // Chapter for the pill.
  const probe = y + vh * 0.45;
  let id = 'window';
  for (const ch of CHAPTERS) {
    const sec = document.getElementById(ch.id);
    if (sec && sec.getBoundingClientRect().top + y <= probe) id = ch.id;
  }
  if (visit.getBoundingClientRect().top < vh * 0.5) id = 'visit';
  setChapter(id);
  syncSceneCake();

  const stage = $('.stage');
  const showStage = story.mode === 'config' ? !!scene3d : story.mode !== 'off' || hz > 0.35;
  stage.classList.toggle('is-on', showStage);
  $('.drag-hint').classList.toggle('is-on', story.mode === 'story' && t > 3.5 && t < 4.5);

  const s = story.mode === 'config' ? stepState() : storyState(reduceMotion ? 4 : t);
  if (scene3d) {
    scene3d.setStory(s);
    scene3d.setMode(story.mode === 'config' ? 'config' : 'story');
    layout3d();
  } else {
    setCssState(stageCake, s, story.mode === 'config' ? cakeLook(order) : stageLook);
  }
  dealCards();
}

function layout3d() {
  if (!scene3d) return;
  const wide = innerWidth > 900;
  if (story.mode === 'config') {
    if (wide) scene3d.setLayout({ x: 1.55, y: 0.05, dist: 1.05 });
    else scene3d.setLayout({ x: 0, y: -1.8, dist: 1.2 });
  } else if (wide) {
    scene3d.setLayout({ x: story.t > 3.5 ? 0.55 : 0.95, y: 0, dist: story.t > 3.5 ? 0.9 : 1 });
  } else {
    scene3d.setLayout({ x: 0, y: -1.45, dist: 1.15 });
  }
}

function initScroll() {
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; readScroll(); });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  if (!reduceMotion) {
    const pin = $('.hero-pin');
    pin.addEventListener('pointermove', (e) => {
      const r = pin.getBoundingClientRect();
      pin.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      pin.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }
  readScroll();
}

/* ---------- Past cakes deck ---------- */
let dealing = false;
function initDeck() {
  if (reduceMotion) return;
  dealing = true;
  $('#cakes').classList.add('is-dealing');
  $$('.deck-card').forEach((btn) => {
    btn.addEventListener('click', () => openViewer(btn));
  });
  dealCards();
}

function dealCards() {
  const deck = $('.deck');
  if (!dealing || !deck) return;
  const sec = $('#cakes');
  const r = sec.getBoundingClientRect();
  const run = Math.max(1, sec.offsetHeight - innerHeight);
  const p = clamp(-r.top / run);
  const w = deck.clientWidth;
  const h = deck.clientHeight;
  const cols = w > 720 ? 3 : 2;
  const rows = Math.ceil(6 / cols);
  const cardW = Math.min((w - (cols - 1) * 16) / cols, ((h - 24) / rows) * 0.8 - 8, 300);
  deck.style.setProperty('--card-w', cardW + 'px');
  const cardH = cardW * 1.25;
  $$('.deck li').forEach((li, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const fx = (col - (cols - 1) / 2) * (cardW + 18);
    const fy = (row - (rows - 1) / 2) * (cardH + 16);
    const local = clamp((p * 1.5 - i * 0.09) / 0.55);
    const e = 1 - Math.pow(1 - local, 3);
    const x = fx * e;
    const y = fy * e + (1 - e) * (h * 0.25 - i * 3);
    const z = (1 - e) * (-i * 26) + Math.sin(e * Math.PI) * 120;
    const rz = (1 - e) * ((i - 2.5) * 5);
    const rx = (1 - e) * 55;
    const ry = Math.sin(e * Math.PI) * (col - (cols - 1) / 2) * -18;
    li.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
    li.style.zIndex = String(10 - i);
  });
}

function openViewer(btn) {
  const dlg = $('#viewer');
  const img = $('.viewer-img', dlg);
  img.src = btn.dataset.full;
  img.alt = $('img', btn).alt;
  $('.viewer-title', dlg).textContent = $('.deck-name', btn).textContent;
  $('.viewer-credit', dlg).textContent = `Photo: ${btn.dataset.credit}, Unsplash. Sample image.`;
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else window.open(btn.dataset.full, '_blank', 'noopener');
}

/* ---------- Build-your-cake wizard ---------- */
let step = 0;
let previewCake = null;

function optionMarkup(group, o, name) {
  return `<label class="choice"><input type="radio" name="${name}" value="${o.id}"${order[name] === o.id ? ' checked' : ''}><span class="choice-art ${group === 'finish' ? '' : 'art-swatch'}" style="--c:${o.color}"></span><span class="choice-name">${o.label}</span></label>`;
}

function buildOptions() {
  $$('[data-options]').forEach((box) => {
    const group = box.dataset.options;
    if (group === 'colour') {
      box.innerHTML = OPTIONS.colour.map((o) => `<label class="dot" style="--c:${o.color}"><input type="radio" name="colour" value="${o.id}" aria-label="${o.label}"${order.colour === o.id ? ' checked' : ''}></label>`).join('');
    } else {
      box.innerHTML = OPTIONS[group].map((o) => optionMarkup(group, o, group)).join('');
    }
  });
  $$('.art-tiers').forEach((el) => {
    const n = Number(el.dataset.n);
    el.innerHTML = [...Array(n)].map((_, i) => `<i style="display:block;height:${12 - i * 2}px;width:${44 - i * 12}px;border-radius:4px 4px 2px 2px;background:${i % 2 ? '#F4C9D8' : '#E8C98E'};box-shadow:inset 0 -2px 0 #B0153F"></i>`).join('');
  });
}

// While the visitor picks sponge and filling the cake stays uniced, so each pick shows.
function stepState() {
  return { sponge: 1, fill: 1, ice: step >= 3 ? 1 : 0, deco: step >= 4 ? 1 : 0 };
}

function applyStepState() {
  const look = cakeLook(order);
  setCssState(previewCake, stepState(), look);
  if (scene3d && story.mode === 'config') scene3d.setStory(stepState());
}

function refreshPreview() {
  const look = cakeLook(order);
  previewCake = renderCssCake($('.preview'), look);
  if (scene3d && story.mode === 'config') scene3d.build(look);
  applyStepState();
  $('.dots').setAttribute('aria-disabled', String(order.finish === 'naked' || order.finish === 'ganache'));
}

let lastMode = 'story';
function syncSceneCake() {
  if (story.mode === lastMode) return;
  lastMode = story.mode;
  const look = story.mode === 'config' ? cakeLook(order) : stageLook;
  if (scene3d) scene3d.build(look);
  else stageCake = renderCssCake($('.stage-css'), look);
}

function showStep(n, focus = true) {
  step = n;
  applyStepState();
  $$('.step').forEach((f, i) => { f.hidden = i !== n; });
  $$('.rail-step').forEach((b, i) => {
    if (i === n) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
    b.classList.toggle('done', i < n);
  });
  $('[data-back]').disabled = n === 0;
  $('[data-next]').textContent = n === STEP_NAMES.length - 1 ? 'Make my order note' : `Next: ${STEP_NAMES[n + 1]}`;
  $('.wizard-count').textContent = `Step ${n + 1} of ${STEP_NAMES.length}`;
  if (focus) $('legend', $$('.step')[n]).scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
}

function minDate() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().slice(0, 10);
}

function fieldError(id, msg) {
  const input = $('#f-' + id);
  const err = $('#e-' + id);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (msg) input.setAttribute('aria-describedby', 'e-' + id);
  else input.removeAttribute('aria-describedby');
  err.textContent = msg || '';
  err.hidden = !msg;
  return !msg;
}

function validateDetails() {
  const name = $('#f-name').value.trim();
  const date = $('#f-date').value;
  const okName = fieldError('name', name ? '' : 'Add your name so we know who the cake is for.');
  const okDate = fieldError('date', !date ? 'Pick the day you need the cake.' : date < minDate() ? 'Give us at least three days: pick a later date.' : '');
  if (!okName) $('#f-name').focus();
  else if (!okDate) $('#f-date').focus();
  return okName && okDate;
}

function orderLines() {
  const f = $('#wizard');
  const fd = new FormData(f);
  const date = fd.get('date') ? new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(fd.get('date') + 'T12:00:00')) : '';
  const finish = find(OPTIONS.finish, order.finish);
  const coloured = order.finish === 'smooth' || order.finish === 'drip';
  const lines = [
    ['Size', `${order.tiers} tier${order.tiers > 1 ? 's' : ''}`],
    ['Sponge', find(OPTIONS.sponge, order.sponge).label],
    ['Filling', find(OPTIONS.filling, order.filling).label],
    ['Finish', coloured ? `${finish.label}, ${find(OPTIONS.colour, order.colour).label.toLowerCase()} buttercream` : finish.label],
    ['Topping', find(OPTIONS.topping, order.topping).label],
  ];
  if (fd.get('message')) lines.push(['Plaque', `“${fd.get('message').trim()}”`]);
  lines.push(['Date', date]);
  lines.push([fd.get('handover') === 'Deliver' ? 'Deliver to' : 'Handover', fd.get('handover') === 'Deliver' ? (fd.get('area') || 'area to confirm') : 'Collect']);
  lines.push(['Name', fd.get('name').trim()]);
  if (fd.get('phone')) lines.push(['Phone', fd.get('phone').trim()]);
  if (fd.get('notes')) lines.push(['Notes', fd.get('notes').trim()]);
  return lines;
}

function showTicket() {
  const lines = orderLines();
  const dl = $('.ticket-list');
  dl.innerHTML = '';
  lines.forEach(([k, v]) => {
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    dl.append(dt, dd);
  });
  const text = `Hello, I would like to request a cake from ${CONFIG.brand} (Compass Digital concept site).\n\n` +
    lines.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n\nPlease confirm the price and the date.';
  const wa = $('[data-send="whatsapp"]');
  const em = $('[data-send="email"]');
  if (CONFIG.whatsapp) wa.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  else wa.hidden = true;
  if (CONFIG.email) em.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Cake request: ' + CONFIG.brand)}&body=${encodeURIComponent(text)}`;
  else em.hidden = true;
  $('#wizard').classList.add('is-done');
  $$('.rail-step').forEach((b) => { b.classList.add('done'); b.removeAttribute('aria-current'); });
  const ticket = $('#ticket');
  ticket.hidden = false;
  ticket.focus();
  $('.wizard-status').textContent = 'Your order note is ready to send.';
}

function initWizard() {
  buildOptions();
  const form = $('#wizard');
  $('#f-date').min = minDate();
  form.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name in order) {
      order[name] = name === 'tiers' ? Number(value) : value;
      refreshPreview();
    }
    if (name === 'handover') $('.field-area').hidden = value !== 'Deliver';
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  ['name', 'date'].forEach((id) => {
    $('#f-' + id).addEventListener('input', () => {
      if ($('#f-' + id).getAttribute('aria-invalid') === 'true') fieldError(id, '');
    });
  });
  $('[data-next]').addEventListener('click', () => {
    if (step < STEP_NAMES.length - 1) showStep(step + 1);
    else if (validateDetails()) showTicket();
  });
  $('[data-back]').addEventListener('click', () => step > 0 && showStep(step - 1));
  $$('.rail-step').forEach((b) => b.addEventListener('click', () => {
    form.classList.remove('is-done');
    $('#ticket').hidden = true;
    showStep(Number(b.dataset.go));
  }));
  $('[data-edit]').addEventListener('click', () => {
    form.classList.remove('is-done');
    $('#ticket').hidden = true;
    showStep(0);
  });
  refreshPreview();
  showStep(0, false);
}

/* ---------- Contacts ---------- */
function fillContacts() {
  const set = (key, text, href) => {
    const el = $(`[data-contact="${key}"]`);
    if (!el) return;
    if (!text) { el.classList.add('is-missing'); return; }
    el.textContent = text;
    if (href) el.href = href;
  };
  set('whatsapp', CONFIG.whatsappDisplay, CONFIG.whatsapp && `https://wa.me/${CONFIG.whatsapp}`);
  set('email', CONFIG.email, CONFIG.email && `mailto:${CONFIG.email}`);
  set('phone', CONFIG.phone, CONFIG.phone && `tel:${CONFIG.phone.replace(/\s/g, '')}`);
  set('address', CONFIG.address);
}

/* ---------- 3D ---------- */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function useCssStage() {
  document.documentElement.classList.add('no-webgl');
  stageCake = renderCssCake($('.stage-css'), stageLook);
  readScroll();
}

async function start3D() {
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 && Math.min(innerWidth, innerHeight) < 500;
  if (reduceMotion || lowPower || !hasWebGL()) return useCssStage();
  try {
    const { createCakeScene } = await import('./assets/js/cake3d.bundle.js');
    scene3d = createCakeScene($('#cake-canvas'));
    scene3d.build(stageLook);
    document.documentElement.classList.add('webgl');
    readScroll();
    scene3d.snapStory();
    const loop = () => {
      const on = $('.stage').classList.contains('is-on') && document.visibilityState === 'visible';
      if (on && !scene3d.running) scene3d.start();
      if (!on && scene3d.running) scene3d.stop();
    };
    addEventListener('scroll', loop, { passive: true });
    document.addEventListener('visibilitychange', loop);
    loop();
  } catch (err) {
    console.error('3D cake could not start, showing the CSS cake instead.', err);
    scene3d = null;
    useCssStage();
  }
}

function boot() {
  initNav();
  fillContacts();
  initWizard();
  initDeck();
  initScroll();
  start3D();
}

boot();
