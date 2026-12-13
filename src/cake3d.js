// Bramble & Tier: the 3D layer cake.
// Source for assets/js/cake3d.bundle.js (bundled with esbuild, see README).
// The page drives it through a small API: build(), setStory(), setMode(), setLayout().
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Object3D, Vector3, Color,
  CylinderGeometry, CapsuleGeometry, IcosahedronGeometry, SphereGeometry, LatheGeometry,
  TorusGeometry, PlaneGeometry, Vector2, InstancedMesh,
  MeshPhysicalMaterial, MeshStandardMaterial, ShadowMaterial,
  CanvasTexture, RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping,
  PMREMGenerator, DirectionalLight, HemisphereLight, PCFSoftShadowMap,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const TIER_SPECS = [
  { r: 1.0, sponge: 0.27, fill: 0.065, layers: 3 },
  { r: 0.7, sponge: 0.22, fill: 0.055, layers: 3 },
  { r: 0.46, sponge: 0.19, fill: 0.05, layers: 2 },
];
const STAND_TOP = 0.62;
const ICING_PAD = 0.035;

function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function crumbCanvas(hex, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const base = new Color(hex);
  g.fillStyle = '#' + base.getHexString();
  g.fillRect(0, 0, 256, 256);
  const r = rand(seed);
  for (let i = 0; i < 5200; i++) {
    const light = r() > 0.5;
    const tone = base.clone().offsetHSL(0, 0, light ? 0.06 + r() * 0.05 : -0.05 - r() * 0.08);
    g.fillStyle = '#' + tone.getHexString();
    g.globalAlpha = 0.25 + r() * 0.5;
    const s = 0.6 + r() * 1.8;
    g.fillRect(r() * 256, r() * 256, s, s);
  }
  g.globalAlpha = 0.5;
  for (let i = 0; i < 140; i++) {
    g.fillStyle = '#' + base.clone().offsetHSL(0, 0.05, -0.16).getHexString();
    g.beginPath();
    g.ellipse(r() * 256, r() * 256, 0.8 + r() * 2.2, 0.6 + r() * 1.4, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
}

function strokeCanvas() {
  // Palette-knife marks for the buttercream, used as a bump map.
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 512, 128);
  const r = rand(7);
  for (let i = 0; i < 70; i++) {
    const y = r() * 128;
    const v = 110 + Math.floor(r() * 50);
    g.strokeStyle = `rgb(${v},${v},${v})`;
    g.lineWidth = 1 + r() * 4;
    g.globalAlpha = 0.35;
    g.beginPath();
    g.moveTo(-10, y);
    for (let x = 0; x <= 530; x += 40) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 1.5);
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

function raspberryGeometry() {
  const geo = new IcosahedronGeometry(0.065, 4);
  const p = geo.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const theta = Math.atan2(n.z, n.x);
    const phi = Math.acos(n.y);
    const bump = Math.pow(Math.abs(Math.sin(theta * 7) * Math.sin(phi * 8)), 0.6);
    const shape = 1 + 0.28 * (1 - n.y) * 0.5; // a touch taller than wide
    v.copy(n).multiplyScalar(0.065 * (0.9 + bump * 0.16)).multiply(new Vector3(1, shape, 1));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function standGeometry() {
  const pts = [
    [0.0, 0.0], [0.62, 0.0], [0.64, 0.02], [0.6, 0.05], [0.3, 0.09], [0.16, 0.16],
    [0.12, 0.3], [0.11, 0.46], [0.16, 0.54], [0.3, 0.58], [1.34, 0.58], [1.38, 0.6],
    [1.36, STAND_TOP], [0.0, STAND_TOP],
  ].map(([x, y]) => new Vector2(x, y));
  return new LatheGeometry(pts, 96);
}

export function createCakeScene(canvas, { onFrame } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const key = new DirectionalLight(0xfff4ec, 2.3);
  key.position.set(3.2, 6.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  key.shadow.camera.left = -3;
  key.shadow.camera.right = 3;
  key.shadow.camera.top = 3;
  key.shadow.camera.bottom = -3;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  scene.add(new HemisphereLight(0xfff0f6, 0xd9c6d4, 0.55));

  const floor = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const turntable = new Group();
  scene.add(turntable);
  const stand = new Mesh(standGeometry(), new MeshPhysicalMaterial({
    color: 0xfbf8fa, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08,
  }));
  stand.castShadow = true;
  stand.receiveShadow = true;
  turntable.add(stand);

  const cake = new Group();
  cake.position.y = STAND_TOP;
  turntable.add(cake);

  const bump = strokeCanvas();
  const berryGeo = raspberryGeometry();
  const berryMat = new MeshPhysicalMaterial({
    color: 0xa8113c, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.4, sheenColor: new Color(0xff8fb0),
  });
  const leafMat = new MeshStandardMaterial({ color: 0x4f7d3f, roughness: 0.55 });

  let parts = { tiers: [] };
  let built = null;

  function disposeGroup(g) {
    g.traverse((o) => {
      if (o.isMesh || o.isInstancedMesh) {
        if (o.geometry !== berryGeo) o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m === berryMat || m === leafMat) return;
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }

  function build(v) {
    const key = JSON.stringify(v);
    if (key === built) return;
    built = key;
    disposeGroup(cake);
    cake.clear();
    parts = { tiers: [] };

    const spongeMap = crumbCanvas(v.sponge, 11);
    const spongeMat = new MeshStandardMaterial({ map: spongeMap, bumpMap: spongeMap, bumpScale: 1.4, roughness: 0.92 });
    const fillMat = new MeshPhysicalMaterial({ color: v.filling, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    const naked = v.finish === 'naked';
    const iceMat = new MeshPhysicalMaterial({
      color: v.icing, roughness: naked ? 0.7 : 0.48, sheen: 0.5, sheenColor: new Color(0xffffff),
      bumpMap: bump, bumpScale: 0.6, transparent: naked, opacity: naked ? 0.42 : 1,
    });
    const dripMat = new MeshPhysicalMaterial({
      color: v.drip || v.icing, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06,
    });

    let y = 0;
    for (let t = 0; t < v.tiers; t++) {
      const spec = TIER_SPECS[t];
      const tier = { sponges: [], fills: [], base: y, shell: null, glaze: null, drips: [], deco: [] };
      const layerTargets = [];
      let ly = 0;
      for (let l = 0; l < spec.layers; l++) {
        const s = new Mesh(new CylinderGeometry(spec.r, spec.r, spec.sponge, 96, 1), spongeMat);
        s.castShadow = true;
        s.receiveShadow = true;
        cake.add(s);
        tier.sponges.push({ mesh: s, y: y + ly + spec.sponge / 2, index: l });
        ly += spec.sponge;
        if (l < spec.layers - 1) {
          const f = new Mesh(new CylinderGeometry(spec.r * 0.97, spec.r * 0.97, spec.fill, 96, 1), fillMat);
          f.castShadow = true;
          cake.add(f);
          tier.fills.push({ mesh: f, y: y + ly + spec.fill / 2, index: l });
          ly += spec.fill;
        }
        layerTargets.push(ly);
      }
      tier.height = ly;
      const shellGeo = new CylinderGeometry(spec.r + ICING_PAD, spec.r + ICING_PAD, ly + 0.03, 128, 1);
      shellGeo.translate(0, (ly + 0.03) / 2, 0);
      const shell = new Mesh(shellGeo, iceMat);
      shell.position.y = y;
      shell.castShadow = true;
      shell.receiveShadow = true;
      cake.add(shell);
      tier.shell = shell;

      if (v.drip) {
        const glaze = new Mesh(new CylinderGeometry(spec.r + ICING_PAD + 0.008, spec.r + ICING_PAD + 0.008, 0.035, 128, 1), dripMat);
        glaze.position.y = y + ly + 0.03;
        cake.add(glaze);
        tier.glaze = glaze;
        const r = rand(31 + t);
        const n = Math.round(18 + spec.r * 10);
        for (let i = 0; i < n; i++) {
          const len = 0.06 + r() * (ly * 0.55);
          const geo = new CapsuleGeometry(0.03 + r() * 0.012, len, 6, 12);
          geo.translate(0, -len / 2, 0);
          const d = new Mesh(geo, dripMat);
          const a = (i / n) * Math.PI * 2 + r() * 0.12;
          const rr = spec.r + ICING_PAD + 0.012;
          d.position.set(Math.cos(a) * rr, y + ly + 0.035, Math.sin(a) * rr);
          d.castShadow = true;
          cake.add(d);
          tier.drips.push(d);
        }
      }
      y += ly + 0.03;
      parts.tiers.push(tier);
    }
    parts.topY = y;

    // Toppings sit on the top tier.
    const top = parts.tiers[parts.tiers.length - 1];
    const topR = TIER_SPECS[v.tiers - 1].r;
    const r = rand(77);
    const dummy = new Object3D();
    const place = (list, mk) => list.forEach((p) => { const m = mk(p); top.deco.push(m); cake.add(m); });

    if (v.topping === 'berries') {
      const spots = [];
      const ring = Math.round(9 + topR * 6);
      for (let i = 0; i < ring; i++) {
        const a = (i / ring) * Math.PI * 2;
        spots.push([Math.cos(a) * topR * 0.72, Math.sin(a) * topR * 0.72]);
      }
      for (let i = 0; i < 5; i++) spots.push([(r() - 0.5) * topR * 0.5, (r() - 0.5) * topR * 0.5]);
      const inst = new InstancedMesh(berryGeo, berryMat, spots.length);
      inst.castShadow = true;
      spots.forEach(([x, z], i) => {
        dummy.position.set(x, y + 0.06, z);
        dummy.rotation.set(r() * 0.6, r() * 6, r() * 0.6);
        dummy.scale.setScalar(0.9 + r() * 0.3);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.userData.fall = true;
      cake.add(inst);
      top.deco.push(inst);
      place([0, 1, 2, 3], (i) => {
        const leaf = new Mesh(new SphereGeometry(1, 16, 10), leafMat);
        leaf.scale.set(0.075, 0.012, 0.035);
        const a = i * 1.7 + 0.4;
        leaf.position.set(Math.cos(a) * topR * 0.3, y + 0.04, Math.sin(a) * topR * 0.3);
        leaf.rotation.y = a;
        return leaf;
      });
    } else if (v.topping === 'rosettes') {
      const n = Math.round(10 + topR * 8);
      place([...Array(n).keys()], (i) => {
        const g = new Group();
        const ring = new Mesh(new TorusGeometry(0.045, 0.026, 12, 28), iceMat);
        ring.rotation.x = Math.PI / 2;
        const tip = new Mesh(new SphereGeometry(0.032, 16, 12), iceMat);
        tip.position.y = 0.03;
        g.add(ring, tip);
        const a = (i / n) * Math.PI * 2;
        g.position.set(Math.cos(a) * topR * 0.8, y + 0.03, Math.sin(a) * topR * 0.8);
        g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        return g;
      });
    } else if (v.topping === 'flowers') {
      const petalMat = new MeshPhysicalMaterial({ color: 0xfff6f9, roughness: 0.5, sheen: 0.8, sheenColor: new Color(0xffc9da) });
      const heartMat = new MeshStandardMaterial({ color: 0xe8b84a, roughness: 0.5 });
      place([0, 1, 2], (i) => {
        const g = new Group();
        for (let p = 0; p < 6; p++) {
          const petal = new Mesh(new SphereGeometry(1, 16, 10), petalMat);
          petal.scale.set(0.11, 0.02, 0.055);
          const a = (p / 6) * Math.PI * 2;
          petal.position.set(Math.cos(a) * 0.09, 0.015 + (p % 2) * 0.008, Math.sin(a) * 0.09);
          petal.rotation.y = -a;
          petal.rotation.z = 0.25;
          g.add(petal);
        }
        const heart = new Mesh(new SphereGeometry(0.035, 16, 12), heartMat);
        heart.position.y = 0.03;
        g.add(heart);
        const a = i * 2.2 + 0.6;
        g.position.set(Math.cos(a) * topR * (i ? 0.45 : 0.05), y + 0.02, Math.sin(a) * topR * (i ? 0.45 : 0.05));
        g.scale.setScalar(i ? 0.8 : 1.1);
        g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        return g;
      });
    }
    cake.children.forEach((o) => { o.userData.baseY = o.position.y; });
    apply(true);
  }

  // Story state, 0..1 each: sponge drops in, filling closes the gaps, icing grows, decoration falls.
  const story = { sponge: 1, fill: 1, ice: 1, deco: 1 };
  const shown = { sponge: 1, fill: 1, ice: 1, deco: 1 };
  const layout = { x: 0, y: 0, dist: 1, tx: 0, ty: 0, tdist: 1 };
  let mode = 'story';
  let opacity = 1;
  let spin = 0;
  let spinVel = 0;
  let dragging = false;

  const ease = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
  const win = (x, a, b) => ease((x - a) / (b - a));

  function apply() {
    const gapScale = 1 - ease(shown.fill);
    const tierLift = 0;
    parts.tiers.forEach((tier, ti) => {
      const nLayers = tier.sponges.length;
      tier.sponges.forEach(({ mesh, y, index }) => {
        const k = (ti * nLayers + index) / Math.max(1, parts.tiers.length * nLayers - 1);
        const drop = win(shown.sponge, k * 0.6, k * 0.6 + 0.4);
        const gap = (index + ti * 2) * 0.22 * gapScale;
        mesh.position.y = y + gap + tierLift + (1 - drop) * 2.6;
        mesh.visible = drop > 0.001;
      });
      tier.fills.forEach(({ mesh, y, index }) => {
        const k = (ti * 2 + index) / Math.max(1, parts.tiers.length * 2);
        const s = win(shown.fill, k * 0.55, k * 0.55 + 0.45);
        mesh.scale.set(Math.max(s, 0.001), 1, Math.max(s, 0.001));
        mesh.position.y = y + (index + 0.5 + ti * 2) * 0.22 * gapScale + tierLift;
        mesh.visible = s > 0.001;
      });
      const ice = win(shown.ice, ti * 0.25, ti * 0.25 + 0.75);
      tier.shell.scale.y = Math.max(ice, 0.001);
      tier.shell.visible = ice > 0.001;
      tier.shell.position.y = tier.base + ti * 2 * 0.22 * gapScale;
      if (tier.glaze) {
        const g = win(shown.deco, ti * 0.1, ti * 0.1 + 0.3);
        tier.glaze.visible = g > 0.001;
        tier.glaze.scale.set(Math.max(g, 0.001), 1, Math.max(g, 0.001));
      }
      tier.drips.forEach((d, i) => {
        const g = win(shown.deco, 0.1 + ti * 0.08 + (i % 5) * 0.03, 0.6 + ti * 0.08);
        d.scale.set(1, Math.max(g, 0.001), 1);
        d.visible = g > 0.001;
      });
      tier.deco.forEach((m, i) => {
        const g = win(shown.deco, 0.35 + i * 0.05, 0.85 + i * 0.03);
        m.visible = g > 0.001;
        m.position.y = (m.userData.baseY || 0) + (1 - g) * 1.6;
      });
    });
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const target = new Vector3();
  let raf = 0;
  let last = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const k = 1 - Math.pow(0.0008, dt);
    for (const key of Object.keys(shown)) shown[key] += (story[key] - shown[key]) * k;
    layout.x += (layout.tx - layout.x) * k;
    layout.y += (layout.ty - layout.y) * k;
    layout.dist += (layout.tdist - layout.dist) * k;
    if (!dragging) {
      spinVel *= Math.pow(0.12, dt);
      const idle = mode === 'config' || story.deco > 0.98 ? 0.18 : 0.05;
      spin += (spinVel + idle) * dt;
    }
    turntable.rotation.y = spin;
    apply();

    const topY = STAND_TOP + (parts.topY || 1);
    const lookY = STAND_TOP * 0.6 + topY * 0.45;
    const radius = (5.2 + (parts.tiers.length - 1) * 0.9) * layout.dist;
    camera.position.set(0, lookY + radius * 0.34, radius);
    target.set(layout.x * radius * 0.2, lookY + layout.y * radius * 0.16, 0);
    camera.lookAt(target);
    renderer.render(scene, camera);
    if (onFrame) onFrame();
  }

  function start() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  // Drag to turn.
  let lastX = 0;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    spin += dx * 0.01;
    spinVel = dx * 0.6;
  });
  const end = () => { dragging = false; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  resize();
  addEventListener('resize', resize);

  return {
    build,
    start,
    stop,
    resize,
    setStory(s) { Object.assign(story, s); },
    snapStory() { Object.assign(shown, story); apply(); },
    setLayout(l) { layout.tx = l.x; layout.ty = l.y; layout.tdist = l.dist; },
    setMode(m) { mode = m; },
    nudge(v) { spinVel += v; },
    get running() { return raf !== 0; },
    get opacity() { return opacity; },
    dispose() {
      stop();
      disposeGroup(scene);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
