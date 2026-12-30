/* AP1 reveal: a processor that is two degrees on one die, scrubbed by scroll.
   Needs WebGL; if anything fails the page falls back to the static die (see die.js and the .ap1-static styles). */
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const root = document.documentElement;
const stage = document.querySelector(".reveal");
const pin = stage && stage.querySelector(".reveal-pin");
const canvas = stage && stage.querySelector(".reveal-gl");

function fail(e) {
  if (e) console.warn("AP1 fell back to the static die:", e);
  root.classList.add("ap1-static");
  root.classList.remove("ap1-loading");
}

try {
  if (!stage || root.classList.contains("ap1-static")) throw null;
  await (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve());
  build();
} catch (e) {
  fail(e);
}

function build() {
  const AP1 = window.AP1;
  const D = 7.2;                 /* die size in world units */
  const SUB = 12, SUB_T = 0.5;   /* substrate */
  const DIE_T = 0.14, DIE_Z = SUB_T / 2 + DIE_T / 2;
  const DIE_TOP = DIE_Z + DIE_T / 2;
  const LID_W = 9.6, LID_T = 0.34, LID_Z = DIE_TOP + 0.06;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!renderer.getContext()) throw new Error("no webgl");
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  /* Rim lights: gold from one side, purple from the other */
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-6, 8, 10); scene.add(key);
  const rimGold = new THREE.PointLight(0xE5B42B, 60, 40, 1.6); rimGold.position.set(-9, -4, 3); scene.add(rimGold);
  const rimPurple = new THREE.PointLight(0x8B67E0, 70, 40, 1.6); rimPurple.position.set(9, 5, 3); scene.add(rimPurple);

  const chip = new THREE.Group();
  scene.add(chip);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  function canvasTex(c, srgb = true) {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  /* Substrate: dark laminate with a ring of gold pads and fine routing */
  const subC = document.createElement("canvas"); subC.width = subC.height = 1024;
  {
    const g = subC.getContext("2d");
    g.fillStyle = "#08090B"; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(229,180,43,0.08)"; g.lineWidth = 1;
    for (let i = 0; i < 160; i++) {
      g.beginPath();
      const a = Math.random() * Math.PI * 2, r0 = 330, r1 = 470 + Math.random() * 30;
      g.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0); g.lineTo(512 + Math.cos(a) * r1, 512 + Math.sin(a) * r1); g.stroke();
    }
    g.fillStyle = "rgba(229,180,43,0.55)";
    for (let i = 0; i < 38; i++) for (const s of [0, 1, 2, 3]) {
      const t = 60 + i * 24.5, e = 18;
      const [x, y] = s === 0 ? [t, e] : s === 1 ? [t, 1024 - e - 8] : s === 2 ? [e, t] : [1024 - e - 8, t];
      g.fillRect(x, y, 8, 8);
    }
  }
  const subTex = canvasTex(subC);
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0x0C0D0F, roughness: 0.7, metalness: 0.1, envMapIntensity: 0.25 });
  const subTop = new THREE.MeshPhysicalMaterial({ map: subTex, roughness: 0.62, metalness: 0.05, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.2 });
  const substrate = new THREE.Mesh(new THREE.BoxGeometry(SUB, SUB, SUB_T), [edgeMat, edgeMat, edgeMat, edgeMat, subTop, edgeMat]);
  chip.add(substrate);

  /* The die */
  const dieCanvas = AP1.drawDie(2048);
  const dieTex = canvasTex(dieCanvas);
  const dieTop = new THREE.MeshPhysicalMaterial({
    map: dieTex, emissiveMap: dieTex, emissive: 0xffffff, emissiveIntensity: 0.32,
    roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.35, iridescenceIOR: 1.6
  });
  const dieSide = new THREE.MeshPhysicalMaterial({ color: 0x2A2C33, roughness: 0.3, metalness: 0.7 });
  const die = new THREE.Mesh(new THREE.BoxGeometry(D, D, DIE_T), [dieSide, dieSide, dieSide, dieSide, dieTop, dieSide]);
  die.position.z = DIE_Z;
  chip.add(die);

  /* Surface-mount capacitors around the die */
  {
    const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.42, 0.16), new THREE.MeshStandardMaterial({ color: 0x3A3027, roughness: 0.5 }), 72);
    const ends = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.1, 0.17), new THREE.MeshStandardMaterial({ color: 0xD9D9DF, metalness: 1, roughness: 0.25 }), 144);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    let n = 0, e = 0;
    for (let side = 0; side < 4; side++) for (let i = 0; i < 18; i++) {
      const t = -4.6 + i * 0.54, off = 5.2;
      const pos = side === 0 ? [t, off] : side === 1 ? [t, -off] : side === 2 ? [off, t] : [-off, t];
      const rot = side > 1 ? Math.PI / 2 : 0;
      q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot);
      m.compose(new THREE.Vector3(pos[0], pos[1], SUB_T / 2 + 0.08), q, s); body.setMatrixAt(n++, m);
      for (const k of [-0.19, 0.19]) {
        const dx = side > 1 ? k : 0, dy = side > 1 ? 0 : k;
        m.compose(new THREE.Vector3(pos[0] + dx, pos[1] + dy, SUB_T / 2 + 0.085), q, s); ends.setMatrixAt(e++, m);
      }
    }
    chip.add(body, ends);
  }

  /* Solder balls underneath */
  {
    const N = 23, sp = 0.5;
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 12, 8), new THREE.MeshStandardMaterial({ color: 0xCFCFD6, metalness: 1, roughness: 0.18 }), N * N);
    const m = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      m.makeTranslation((i - (N - 1) / 2) * sp, (j - (N - 1) / 2) * sp, -SUB_T / 2 - 0.09); balls.setMatrixAt(k++, m);
    }
    chip.add(balls);
  }

  /* The lid: brushed metal, engraved */
  const lidC = document.createElement("canvas"); lidC.width = lidC.height = 1024;
  {
    const g = lidC.getContext("2d");
    g.fillStyle = "#9A9AA2"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) {
      const y = Math.random() * 1024, a = Math.random() * 0.12;
      g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      g.fillRect(0, y, 1024, 1);
    }
    g.fillStyle = "rgba(20,20,26,0.82)";
    g.font = "700 220px Geist, Arial, sans-serif"; g.textBaseline = "middle";
    g.fillText("AP1", 96, 430);
    g.font = "500 34px 'Geist Mono', Menlo, monospace";
    g.fillText("ASHWATHRAM PRATHAP", 104, 600);
    g.fillStyle = "rgba(20,20,26,0.55)";
    g.fillText("WATERLOO CS  ×  LAURIER BBA", 104, 652);
    g.fillText("CS·BBA  2026", 104, 704);
  }
  const lidTex = canvasTex(lidC);
  lidTex.repeat.set(1 / LID_W, 1 / LID_W); lidTex.offset.set(0.5, 0.5);
  const lidMat = new THREE.MeshPhysicalMaterial({ map: lidTex, color: 0xffffff, metalness: 1, roughness: 0.34, clearcoat: 0.3, transparent: true });
  const lidShape = new THREE.Shape();
  {
    const h = LID_W / 2, r = 0.5;
    lidShape.moveTo(-h + r, -h); lidShape.lineTo(h - r, -h); lidShape.quadraticCurveTo(h, -h, h, -h + r);
    lidShape.lineTo(h, h - r); lidShape.quadraticCurveTo(h, h, h - r, h); lidShape.lineTo(-h + r, h);
    lidShape.quadraticCurveTo(-h, h, -h, h - r); lidShape.lineTo(-h, -h + r); lidShape.quadraticCurveTo(-h, -h, -h + r, -h);
  }
  /* The bevelled edges get plain brushed metal: reusing the engraved texture smeared a ghost of "AP1" along the front edge */
  const lidSideMat = new THREE.MeshPhysicalMaterial({ color: 0xA9AAB2, metalness: 1, roughness: 0.26, clearcoat: 0.4, transparent: true });
  const lid = new THREE.Mesh(new THREE.ExtrudeGeometry(lidShape, { depth: LID_T, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 8 }), [lidMat, lidSideMat]);
  lid.position.z = LID_Z;
  chip.add(lid);

  /* Glowing outline over each block */
  const glowVS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  const glowFS = `
    uniform vec2 uSize; uniform vec3 uColor; uniform float uI; uniform float uTime; varying vec2 vUv;
    void main(){
      vec2 p = (vUv - 0.5) * uSize; vec2 d = abs(p) - (uSize * 0.5 - 0.12);
      float e = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
      float edge = exp(-abs(e) * 34.0);
      float halo = exp(-max(e, 0.0) * 9.0) * step(0.0, e) * 0.35;
      float fill = (1.0 - smoothstep(-0.05, 0.0, e)) * (0.07 + 0.05 * sin(uTime * 2.0 + p.x * 3.0));
      float a = (edge + halo + fill) * uI;
      gl_FragColor = vec4(uColor * a, a);
    }`;
  const COLORS = { cs: new THREE.Color(0xE5B42B), bba: new THREE.Color(0x8B67E0), both: new THREE.Color(0xF2F2F5) };
  const toWorld = (u, v) => new THREE.Vector3((u - 0.5) * D, (0.5 - v) * D, DIE_TOP + 0.006);
  const glows = AP1.BLOCKS.map((b) => {
    const size = new THREE.Vector2(b.w * D + 0.24, b.h * D + 0.24);
    const mat = new THREE.ShaderMaterial({
      vertexShader: glowVS, fragmentShader: glowFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uSize: { value: size }, uColor: { value: COLORS[b.side] }, uI: { value: 0 }, uTime: { value: 0 } }
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size.x, size.y), mat);
    mesh.position.copy(toWorld(b.u + b.w / 2, b.v + b.h / 2));
    mesh.renderOrder = 2;
    chip.add(mesh);
    return { b, mat, center: mesh.position.clone() };
  });

  /* A light sweep across the die when the lid comes off */
  const sweepMat = new THREE.ShaderMaterial({
    vertexShader: glowVS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uY: { value: -1 }, uI: { value: 0 } },
    fragmentShader: `uniform float uY; uniform float uI; varying vec2 vUv;
      void main(){ float d = vUv.y - uY; float a = exp(-d*d*900.0) * 0.9 + exp(-d*d*60.0) * 0.18; a *= uI;
        vec3 c = mix(vec3(0.9,0.71,0.17), vec3(0.55,0.4,0.88), vUv.x);
        gl_FragColor = vec4(c * a, a); }`
  });
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(D, D), sweepMat);
  sweep.position.z = DIE_TOP + 0.01; sweep.renderOrder = 3;
  chip.add(sweep);

  /* Data moving along the traces */
  const dot = document.createElement("canvas"); dot.width = dot.height = 64;
  {
    const g = dot.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  const paths = AP1.TRACES.map((t) => {
    const pts = t.pts.map((p) => toWorld(p[0], p[1]));
    const lens = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); lens.push(l); total += l; }
    return { side: t.side, pts, lens, total };
  });
  const PER = 7, NP = paths.length * PER;
  const pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.16, map: canvasTex(dot, false), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  particles.renderOrder = 4;
  chip.add(particles);

  function pointOn(path, f) {
    let d = f * path.total;
    for (let i = 0; i < path.lens.length; i++) {
      if (d <= path.lens[i]) return path.pts[i].clone().lerp(path.pts[i + 1], d / path.lens[i]);
      d -= path.lens[i];
    }
    return path.pts[path.pts.length - 1].clone();
  }

  /* ---------- Timeline ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const win = (p, a, b, f = 0.025) => smooth(a - f, a, p) * (1 - smooth(b, b + f, p));
  function track(keys, p) {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (p <= keys[i][0]) {
        const [p0, v0] = keys[i - 1], [p1, v1] = keys[i];
        const t = smooth(p0, p1, p);
        return Array.isArray(v0) ? v0.map((v, k) => v + (v1[k] - v) * t) : v0 + (v1 - v0) * t;
      }
    }
    return keys[keys.length - 1][1];
  }
  const center = (ids) => {
    const bs = AP1.BLOCKS.filter((b) => ids.includes(b.id));
    const u0 = Math.min(...bs.map((b) => b.u)), v0 = Math.min(...bs.map((b) => b.v));
    const u1 = Math.max(...bs.map((b) => b.u + b.w)), v1 = Math.max(...bs.map((b) => b.v + b.h));
    const c = toWorld((u0 + u1) / 2, (v0 + v1) / 2);
    return [c.x, c.y, Math.max(u1 - u0, v1 - v0) * D];
  };
  const ENG = center(["engine", "cube", "unimate"]), FAB = center(["tracker", "sidecall"]), BIZ = center(["frc", "policy", "zebra", "sbafa"]);
  /* [p, [targetX, targetY, extent, side]]: side -1 puts the object left of the text, +1 right, 0 centred */
  /* [p, [targetX, targetY, extent, side, lift]]: side -1 puts the object left of the text, +1 right;
     lift moves the object up (+) or down (-) by that share of the screen height */
  const SHOTS = [
    [0.0, [0, 0, 19, 0, -0.15]], [0.07, [0, 0, 19, 0, -0.15]],
    [0.14, [0, 0, 17, 0, 0.1]],
    [0.22, [0, 0, 9.8, 0, 0.04]], [0.33, [0, 0, 9.8, 0, 0.04]],
    [0.4, [ENG[0], ENG[1], ENG[2] * 1.15, -1, 0]], [0.52, [ENG[0], ENG[1], ENG[2] * 1.15, -1, 0]],
    [0.58, [FAB[0], FAB[1], FAB[2] * 1.2, -1, 0]], [0.66, [FAB[0], FAB[1], FAB[2] * 1.2, -1, 0]],
    [0.72, [BIZ[0], BIZ[1], BIZ[2] * 1.15, 1, 0]], [0.81, [BIZ[0], BIZ[1], BIZ[2] * 1.15, 1, 0]],
    [0.9, [0, 0, 18, 0, 0.12]], [1.0, [0, 0, 18, 0, 0.12]]
  ];
  const TILT_X = [[0, -0.98], [0.07, -0.92], [0.19, 0], [0.84, 0], [0.95, -0.82], [1, -0.82]];
  const TILT_Z = [[0, 0.62], [0.07, 0.5], [0.19, 0], [0.84, 0], [0.95, -0.55], [1, -0.55]];
  const LIFT = [[0, 0], [0.08, 0], [0.17, 4.5], [0.87, 4.5], [0.95, 0], [1, 0]];
  /* On the way back the lid turns solid while it is still lifted out of frame, then slides down as metal (no ghostly half-lid over the die) */
  const LID_A = [[0, 1], [0.1, 1], [0.165, 0], [0.866, 0], [0.872, 1], [1, 1]];
  const LID_Y = [[0, 0], [0.08, 0], [0.17, 7], [0.87, 7], [0.95, 0], [1, 0]];

  /* Chapter text and pinned labels */
  /* Caption and label windows come from the shared timeline (timeline.js), in story progress */
  const T = window.AP1T;
  const beat = (id) => T.chapter(id) || { a: -1, b: -1 };
  const chaps = [...stage.querySelectorAll(".chap")].map((el) => ({ el, a: beat(el.dataset.beat).a, b: beat(el.dataset.beat).b, live: false }));
  const pins = [...stage.querySelectorAll(".pin")].map((el, i) => {
    const b = AP1.BLOCKS.find((x) => x.id === el.dataset.block);
    return { el, a: beat(el.dataset.beat).a, b: beat(el.dataset.beat).b, pos: toWorld(b.u, b.v), pos2: toWorld(b.u + b.w, b.v), tag: el.firstElementChild, rank: i };
  });

  /* At the end of the scroll the chip strips down to its own blueprint linework */
  const bpGrid = document.createElement("div");
  bpGrid.className = "bp-grid"; bpGrid.setAttribute("aria-hidden", "true");
  pin.insertBefore(bpGrid, canvas);
  const BP = 0xC4D6F5;
  const bpMat = new THREE.LineBasicMaterial({ color: BP, transparent: true, opacity: 0, toneMapped: false, depthTest: false });
  const bpGold = new THREE.LineBasicMaterial({ color: 0xE5B42B, transparent: true, opacity: 0, toneMapped: false, depthTest: false });
  const bpPurple = new THREE.LineBasicMaterial({ color: 0xA080F0, transparent: true, opacity: 0, toneMapped: false, depthTest: false });
  const bp = new THREE.Group();
  bp.renderOrder = 10;
  function edges(geo, mat, pos) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), mat); if (pos) l.position.copy(pos); l.renderOrder = 10; bp.add(l); return l; }
  edges(substrate.geometry, bpMat);
  edges(die.geometry, bpMat, die.position);
  const bpLid = edges(lid.geometry, bpMat, lid.position);
  AP1.BLOCKS.forEach((b) => {
    const geo = new THREE.PlaneGeometry(b.w * D, b.h * D);
    const l = edges(geo, b.side === "cs" ? bpGold : b.side === "bba" ? bpPurple : bpMat, toWorld(b.u + b.w / 2, b.v + b.h / 2));
    l.position.z += 0.01;
  });
  /* pad outlines around the substrate edge */
  for (let side = 0; side < 4; side++) for (let i = 0; i < 18; i++) {
    const t = -4.6 + i * 0.54, off = 5.2;
    const pos = side === 0 ? [t, off] : side === 1 ? [t, -off] : side === 2 ? [off, t] : [-off, t];
    edges(new THREE.PlaneGeometry(side > 1 ? 0.42 : 0.22, side > 1 ? 0.22 : 0.42), bpMat, new THREE.Vector3(pos[0], pos[1], SUB_T / 2 + 0.17));
  }
  chip.add(bp);
  bp.visible = false;

  let view = root.dataset.lens || "all";
  let boost = 0, clock = 0, slowSent = false;
  let pulse = 0;
  window.AP1Scene = {
    setView: (v) => { view = v; pulse = 1; wake(); },
    overclock: () => { boost = 1; wake(); },
    /* story progress, for the tour and the Booted achievement */
    progress: () => prog
  };

  /* ---------- Loop ---------- */
  const hero = stage.querySelector(".chap-hero");
  let W = 1, H = 1, target = 0, prog = 0, visible = true, last = 0, dprCap = 2;
  const ro = new ResizeObserver(() => {
    W = pin.clientWidth; H = pin.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  });
  ro.observe(pin);
  /* The loop runs only while the stage is on screen and the tab is visible */
  let running = false, idleSince = performance.now();
  function wake() { idleSince = performance.now(); if (!running && visible && !document.hidden) { running = true; last = 0; requestAnimationFrame(frame); } }
  const io = new IntersectionObserver((items) => {
    visible = items[0].isIntersecting;
    if (visible) { readScroll(); prog = target; wake(); }
  });
  io.observe(stage);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { readScroll(); prog = target; wake(); } });
  function readScroll() {
    const r = stage.getBoundingClientRect();
    target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
  }
  window.addEventListener("scroll", () => { readScroll(); wake(); }, { passive: true });
  readScroll(); prog = target;
  /* A lost GPU context drops to the composed still image at the same point in the page */
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; visible = false; fail(new Error("WebGL context lost")); });

  const tmp = new THREE.Vector3();
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  let slowFrames = 0;

  const visited = new Set();
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    boost *= Math.exp(-dt * 0.7);
    pulse *= Math.exp(-dt * 2.2);
    clock += dt * (1 + boost * 6);
    const t = clock;
    /* One light ease toward the scroll position; a big jump (fast fling, End key, link) resolves at once */
    /* Always glide: a fast scroll catches up faster, but never cuts. Only a true jump (End key, a link,
       more than half the stage at once) resolves instantly; coming back on screen is handled by the observer. */
    const gap = Math.abs(target - prog);
    if (gap > 0.5) prog = target;
    else prog += (target - prog) * (1 - Math.exp(-dt * (6 + 22 * Math.min(gap, 0.3))));
    const P = prog, p = T.warp(P);
    /* chapters actually passed through (not jumped over) count toward Booted */
    T.chapters.forEach((ch) => {
      if (ch.b < 1.1 && P > ch.a + 0.02 && P < ch.b - 0.02 && !visited.has(ch.id)) { visited.add(ch.id); window.dispatchEvent(new CustomEvent("ap1:chapter", { detail: ch.id })); }
    });
    if (P > 0.985 && !visited.has("end") && visited.size >= 5) { visited.add("end"); window.dispatchEvent(new CustomEvent("ap1:chapter", { detail: "end" })); }

    /* Camera framing */
    const [tx, ty, ext, side, lift] = track(SHOTS, p);
    const aspect = W / H, portrait = aspect < 0.85;
    const fitH = ext / (2 * tanHalf * 0.9);
    const fitW = ext / (2 * tanHalf * aspect * (portrait ? 0.92 : side ? 0.5 : 0.8));
    /* Short, wide windows: the headline reaches down into the opening shot, so shrink and lower the chip to clear it */
    const open = portrait ? 0 : 1 - smooth(0.07, 0.14, p);
    const need = open && hero ? clamp((hero.offsetTop + hero.offsetHeight) / H - 0.41, 0, 0.16) * open : 0;
    const dist = Math.max(fitH, fitW) * (1 + need * 3.5);
    const visH = 2 * dist * tanHalf, visW = visH * aspect;
    let ox = 0, oy = -(lift - need * 0.4) * visH;
    if (portrait) oy -= Math.abs(side) * visH * 0.2;
    else ox = -side * visW * 0.25;
    camera.position.set(tx + ox, ty + oy, dist);
    camera.lookAt(tx + ox, ty + oy, 0);

    /* The package */
    /* Idle sway settles a few seconds after the last scroll, so the engraving can be read */
    const still = clamp((now - idleSince - 5000) / 4000);
    const idle = ((1 - smooth(0.05, 0.14, p)) + smooth(0.88, 0.96, p)) * (1 - 0.75 * still);
    /* The first scroll gives instant feedback: the package tips toward you and the lid cracks open */
    const nudge = smooth(0, 0.1, P) * (1 - smooth(0.1, 0.16, P));
    chip.rotation.x = track(TILT_X, p) + Math.sin(t * 0.5) * 0.03 * idle + nudge * 0.12;
    chip.rotation.z = track(TILT_Z, p) + Math.sin(t * 0.35) * 0.08 * idle;
    lid.position.z = LID_Z + track(LIFT, p) + nudge * 0.45;
    lid.position.y = track(LID_Y, p);
    lidMat.opacity = lidSideMat.opacity = track(LID_A, p);
    lid.visible = lidMat.opacity > 0.01;
    lidMat.depthWrite = lidSideMat.depthWrite = lidMat.opacity > 0.99;
    sweepMat.uniforms.uY.value = 1.1 - smooth(0.17, 0.29, p) * 1.25;
    sweepMat.uniforms.uI.value = win(p, 0.17, 0.29, 0.02);

    /* Which parts of the die are lit */
    const revealed = smooth(0.18, 0.26, p);
    const dimFor = (s) => (view === "tech" && s === "bba") || (view === "biz" && s === "cs") ? 0.25 : 1;
    const lit = {};
    glows.forEach((gl) => {
      const b = gl.b;
      let v = 0.1 * revealed;
      v += 0.75 * win(p, 0.24, 0.34);
      v += win(p, 0.37, 0.53) * (b.id === "engine" ? 1 : b.side === "cs" ? 0.55 : 0);
      v += win(p, 0.56, 0.67) * (b.side === "both" ? 1 : 0);
      v += win(p, 0.7, 0.82) * (b.side === "bba" ? 1 : 0);
      v += win(p, 0.86, 1.1) * 0.45;
      v += nudge * 0.35 * (b.side === "both" ? 1 : 0.6);
      v += pulse * 0.6 * (view === "tech" ? (b.side === "cs" ? 1 : 0) : view === "biz" ? (b.side === "bba" ? 1 : 0) : (b.side === "both" ? 1 : 0.3));
      v *= dimFor(b.side);
      v = v * (1 + boost * 1.6) + boost * 0.5;
      gl.mat.uniforms.uI.value = v;
      gl.mat.uniforms.uTime.value = t;
      lit[b.side] = Math.max(lit[b.side] || 0, v);
    });
    dieTop.emissiveIntensity = 0.12 + 0.28 * revealed;

    /* Particles */
    let k = 0;
    paths.forEach((path, pi) => {
      const c = COLORS[path.side];
      const bright = clamp(0.15 + (lit[path.side] || 0) * 1.1) * revealed;
      for (let j = 0; j < PER; j++, k++) {
        const f = (t * (0.12 + (pi % 3) * 0.03) + j / PER + pi * 0.17) % 1;
        const pt = pointOn(path, f);
        pPos[k * 3] = pt.x; pPos[k * 3 + 1] = pt.y; pPos[k * 3 + 2] = pt.z + 0.01;
        const fade = Math.sin(f * Math.PI) * bright;
        pCol[k * 3] = c.r * fade; pCol[k * 3 + 1] = c.g * fade; pCol[k * 3 + 2] = c.b * fade;
      }
    });
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;

    /* Blueprint ending: solids fade to black, linework and grid come up */
    const bz = smooth(0.92, 0.985, p);
    renderer.toneMappingExposure = 1.05 * (1 - bz);
    bp.visible = bz > 0.001;
    bpMat.opacity = bz * 0.9; bpGold.opacity = bz; bpPurple.opacity = bz;
    bpLid.position.copy(lid.position);
    particles.visible = bz < 0.5;
    bpGrid.style.opacity = bz.toFixed(3);
    renderer.render(scene, camera);

    /* DOM text */
    chaps.forEach((c) => {
      const o = win(P, c.a, c.b, 0.025);
      c.el.style.opacity = o.toFixed(3);
      c.el.style.transform = `translateY(${((1 - o) * (P < c.a ? 18 : -18)).toFixed(1)}px)`;
      const live = o > 0.6;
      c.el.style.visibility = o > 0.01 ? "visible" : "hidden";
      if (live !== c.live) {
        c.live = live;
        /* only the caption on screen can be clicked or tabbed to; never pull focus while scrolling */
        c.el.toggleAttribute("inert", !live);
        if (!live && c.el.contains(document.activeElement)) document.activeElement.blur();
      }
    });
    /* Labels stay attached to their block; if two collide, the later one steps down below the first */
    const placed = [];
    pins.forEach((pn) => {
      const o = win(P, pn.a, pn.b, 0.02);
      pn.el.style.opacity = o.toFixed(3);
      if (o > 0.01) {
        tmp.copy(pn.pos); chip.localToWorld(tmp); tmp.project(camera);
        const x1 = (tmp.x + 1) / 2 * W;
        let y1 = (1 - tmp.y) / 2 * H;
        tmp.copy(pn.pos2); chip.localToWorld(tmp); tmp.project(camera);
        const x2 = (tmp.x + 1) / 2 * W;
        const maxW = Math.max(72, x2 - x1 - 12);
        pn.tag.style.maxWidth = maxW.toFixed(0) + "px";
        const w = Math.min(maxW, pn.tag.offsetWidth || 80) + 6, h = (pn.tag.offsetHeight || 20) + 6;
        for (let guard = 0; guard < 6; guard++) {
          const hit = placed.find((r) => x1 < r.x + r.w && x1 + w > r.x && y1 < r.y + r.h && y1 + h > r.y);
          if (!hit) break;
          y1 = hit.y + hit.h + 2;
        }
        placed.push({ x: x1, y: y1, w, h });
        pn.el.style.transform = `translate(${x1.toFixed(1)}px, ${y1.toFixed(1)}px)`;
      }
    });
    const shadeR = win(p, 0.37, 0.53) + win(p, 0.56, 0.67), shadeL = win(p, 0.7, 0.82);
    pin.style.setProperty("--shade-r", shadeR.toFixed(3));
    pin.style.setProperty("--shade-l", shadeL.toFixed(3));
    const bar = stage.querySelector(".reveal-progress i");
    if (bar) bar.style.transform = `scaleX(${P.toFixed(4)})`;

    /* Keep it smooth on slower machines by rendering fewer pixels */
    if (dt > 0.028) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 90 && dprCap <= 1 && !slowSent) { slowSent = true; window.dispatchEvent(new Event("ap1:slow")); }
    if (slowFrames > 40 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.5); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap)); renderer.setSize(W, H, false); slowFrames = 0; }

    if (root.classList.contains("ap1-loading")) { root.classList.remove("ap1-loading"); root.classList.add("ap1-ready"); }
    /* Settle: once the camera has caught up and nothing is moving, stop drawing until the next scroll */
    const settled = Math.abs(target - prog) < 0.0005 && boost < 0.01 && pulse < 0.01 && still >= 1 && (P > 0.995 || P < 0.002);
    if (settled && now - idleSince > 12000) { running = false; return; }
    requestAnimationFrame(frame);
  }
  wake();
}
