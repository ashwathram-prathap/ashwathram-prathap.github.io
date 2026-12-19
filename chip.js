/* AP1. The controller supplies a pose. This module never drives document scroll
   or starts an animation loop. All camera positions use die.js block IDs. */
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

export function buildChip(canvas, capture = false) {
  const AP1 = window.AP1;
  const D = 8.55; /* die size in world units */
  const SUB = 12,
    SUB_T = 0.5; /* substrate */
  const DIE_T = 0.23,
    DIE_Z = SUB_T / 2 + DIE_T / 2;
  const DIE_TOP = DIE_Z + DIE_T / 2;
  const LID_W = 9.68,
    LID_T = 0.34,
    LID_Z = DIE_TOP + 0.19;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: capture,
    powerPreference: "low-power",
  });
  if (!renderer.getContext()) throw new Error("no webgl");
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment(renderer);
  const lighting = pmrem.fromScene(room, 0.04);
  scene.environment = lighting.texture;
  room.dispose();
  pmrem.dispose();
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);

  /* Rim lights: gold from one side, purple from the other */
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-6, 8, 10);
  scene.add(key);
  const rimGold = new THREE.PointLight(0xffbc42, 100, 40, 1.6);
  rimGold.position.set(-9, -4, 3);
  scene.add(rimGold);
  const rimPurple = new THREE.PointLight(0x9975ff, 120, 40, 1.6);
  rimPurple.position.set(9, 5, 3);
  scene.add(rimPurple);

  const chip = new THREE.Group();
  scene.add(chip);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  function canvasTex(c, srgb = true) {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  // Keep the still and the live model visually identical between renders.
  const random = THREE.MathUtils.seededRandom;
  random(27);
  /* Substrate: dark laminate with a ring of gold pads and fine routing */
  const subC = document.createElement("canvas");
  subC.width = subC.height = 1024;
  {
    const g = subC.getContext("2d");
    g.fillStyle = "#08090B";
    g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(229,180,43,0.08)";
    g.lineWidth = 1;
    for (let i = 0; i < 160; i++) {
      g.beginPath();
      const a = random() * Math.PI * 2,
        r0 = 330,
        r1 = 470 + random() * 30;
      g.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0);
      g.lineTo(512 + Math.cos(a) * r1, 512 + Math.sin(a) * r1);
      g.stroke();
    }
    g.fillStyle = "rgba(229,180,43,0.55)";
    for (let i = 0; i < 38; i++)
      for (const s of [0, 1, 2, 3]) {
        const t = 60 + i * 24.5,
          e = 18;
        const [x, y] =
          s === 0 ? [t, e] : s === 1 ? [t, 1024 - e - 8] : s === 2 ? [e, t] : [1024 - e - 8, t];
        g.fillRect(x, y, 8, 8);
      }
  }
  const subTex = canvasTex(subC);
  const edgeMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c0d0f,
    roughness: 0.7,
    metalness: 0.1,
    envMapIntensity: 0.25,
  });
  const subTop = new THREE.MeshPhysicalMaterial({
    map: subTex,
    roughness: 0.62,
    metalness: 0.05,
    clearcoat: 0.25,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.2,
  });
  const substrate = new THREE.Mesh(new THREE.BoxGeometry(SUB, SUB, SUB_T), [
    edgeMat,
    edgeMat,
    edgeMat,
    edgeMat,
    subTop,
    edgeMat,
  ]);
  chip.add(substrate);

  /* The die */
  const dieCanvas = AP1.drawDie(1536);
  const dieTex = canvasTex(dieCanvas);
  const dieTop = new THREE.MeshPhysicalMaterial({
    map: dieTex,
    emissiveMap: dieTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.44,
    metalness: 0.55,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.25,
  });
  const dieSide = new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, roughness: 0.3, metalness: 0.7 });
  const die = new THREE.Mesh(new THREE.BoxGeometry(D, D, DIE_T), [
    dieSide,
    dieSide,
    dieSide,
    dieSide,
    dieTop,
    dieSide,
  ]);
  die.position.z = DIE_Z;
  chip.add(die);

  /* Surface-mount capacitors around the die */
  {
    const body = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.25, 0.42, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x3a3027, roughness: 0.5 }),
      72
    );
    const ends = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.24, 0.1, 0.17),
      new THREE.MeshStandardMaterial({ color: 0xdacca7, metalness: 1, roughness: 0.25 }),
      144
    );
    const m = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      s = new THREE.Vector3(1, 1, 1);
    let n = 0,
      e = 0;
    for (let side = 0; side < 4; side++)
      for (let i = 0; i < 18; i++) {
        const t = -4.6 + i * 0.54,
          off = 5.2;
        const pos = side === 0 ? [t, off] : side === 1 ? [t, -off] : side === 2 ? [off, t] : [-off, t];
        const rot = side > 1 ? Math.PI / 2 : 0;
        q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot);
        m.compose(new THREE.Vector3(pos[0], pos[1], SUB_T / 2 + 0.08), q, s);
        body.setMatrixAt(n++, m);
        for (const k of [-0.19, 0.19]) {
          const dx = side > 1 ? k : 0,
            dy = side > 1 ? 0 : k;
          m.compose(new THREE.Vector3(pos[0] + dx, pos[1] + dy, SUB_T / 2 + 0.085), q, s);
          ends.setMatrixAt(e++, m);
        }
      }
    chip.add(body, ends);
  }

  /* Solder balls underneath */
  {
    const N = 23,
      sp = 0.5;
    const balls = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.15, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0xcfcfd6, metalness: 1, roughness: 0.18 }),
      N * N
    );
    const m = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        m.makeTranslation((i - (N - 1) / 2) * sp, (j - (N - 1) / 2) * sp, -SUB_T / 2 - 0.09);
        balls.setMatrixAt(k++, m);
      }
    chip.add(balls);
  }

  // Recessed brushed aluminium surround and a gold registration mark.
  function rim(outer, inner, z, depth, color, bevel) {
    const rect = (path, r) => {
      const c = 0.18;
      path.moveTo(-r + c, -r);
      for (const [x, y] of [
        [r - c, -r],
        [r, -r + c],
        [r, r - c],
        [r - c, r],
        [-r + c, r],
        [-r, r - c],
        [-r, -r + c],
      ])
        path.lineTo(x, y);
      path.closePath();
      return path;
    };
    const shape = rect(new THREE.Shape(), outer);
    shape.holes.push(rect(new THREE.Path(), inner));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
    });
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color, metalness: 0.82, roughness: 0.38 })
    );
    mesh.position.z = z;
    chip.add(mesh);
  }
  rim(5.97, 5.9, 0.245, 0.032, 0x887c63, 0.012);
  rim(4.82, 4.42, 0.28, 0.24, 0x727581, 0.055);
  rim(4.37, 4.325, 0.28, 0.17, 0xe5bf78, 0.009);
  const pin = new THREE.Mesh(
    new THREE.CircleGeometry(0.105, 24),
    new THREE.MeshBasicMaterial({ color: 0xffcc6b })
  );
  pin.position.set(-5.16, -5.16, 0.27);
  chip.add(pin);

  /* The lid: brushed metal, engraved */
  const lidC = document.createElement("canvas");
  lidC.width = lidC.height = 1024;
  {
    const g = lidC.getContext("2d");
    g.fillStyle = "#9A9AA2";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) {
      const y = random() * 1024,
        a = random() * 0.12;
      g.fillStyle = random() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      g.fillRect(0, y, 1024, 1);
    }
    g.fillStyle = "rgba(20,20,26,0.82)";
    g.font = "700 220px Geist, Arial, sans-serif";
    g.textBaseline = "middle";
    g.fillText("AP1", 96, 430);
    g.font = "500 34px 'Geist Mono', Menlo, monospace";
    g.fillText("ASHWATHRAM PRATHAP", 104, 600);
    g.fillStyle = "rgba(20,20,26,0.55)";
    g.fillText("WATERLOO CS  ×  LAURIER BBA", 104, 652);
    g.fillText("CS·BBA  2026", 104, 704);
  }
  // A small package inscription is visible even with the lid removed.
  const stamp = document.createElement("canvas");
  stamp.width = 768;
  stamp.height = 96;
  const pen = stamp.getContext("2d");
  pen.fillStyle = "#1b1c22";
  pen.font = "bold 82px Geist, sans-serif";
  pen.textBaseline = "middle";
  pen.textAlign = "center";
  pen.fillText("AP1    /    2026", 384, 46);
  const tag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 0.3),
    new THREE.MeshBasicMaterial({ map: canvasTex(stamp), transparent: true })
  );
  tag.position.set(-2.68, -4.62, 0.578);
  chip.add(tag);
  const lidTex = canvasTex(lidC);
  lidTex.repeat.set(1 / LID_W, 1 / LID_W);
  lidTex.offset.set(0.5, 0.5);
  const lidMat = new THREE.MeshPhysicalMaterial({
    map: lidTex,
    color: 0xffffff,
    metalness: 1,
    roughness: 0.34,
    clearcoat: 0.3,
    transparent: true,
  });
  const lidShape = new THREE.Shape();
  {
    const h = LID_W / 2,
      r = 0.5;
    lidShape.moveTo(-h + r, -h);
    lidShape.lineTo(h - r, -h);
    lidShape.quadraticCurveTo(h, -h, h, -h + r);
    lidShape.lineTo(h, h - r);
    lidShape.quadraticCurveTo(h, h, h - r, h);
    lidShape.lineTo(-h + r, h);
    lidShape.quadraticCurveTo(-h, h, -h, h - r);
    lidShape.lineTo(-h, -h + r);
    lidShape.quadraticCurveTo(-h, -h, -h + r, -h);
  }
  const lid = new THREE.Mesh(
    new THREE.ExtrudeGeometry(lidShape, {
      depth: LID_T,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 3,
      curveSegments: 8,
    }),
    lidMat
  );
  lid.position.z = LID_Z;
  chip.add(lid);

  /* Glowing outline over each block */
  const glowVS =
    "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  const glowFS = `
    uniform vec2 uSize; uniform vec3 uColor; uniform float uI; uniform float uTime; varying vec2 vUv;
    void main(){
      vec2 p = (vUv - 0.5) * uSize; vec2 d = abs(p) - (uSize * 0.5 - 0.12);
      float e = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
      float edge = exp(-abs(e) * 24.0);
      float halo = exp(-max(e, 0.0) * 9.0) * step(0.0, e) * 0.35;
      float fill = (1.0 - smoothstep(-0.05, 0.0, e)) * (0.07 + 0.05 * sin(uTime * 2.0 + p.x * 3.0));
      float a = (edge + halo + fill) * uI;
      gl_FragColor = vec4(uColor, a);
    }`;
  const COLORS = {
    cs: new THREE.Color(0xe5b42b),
    bba: new THREE.Color(0xaf8bff),
    both: new THREE.Color(0xf2f2f5),
  };
  const toWorld = (u, v) => new THREE.Vector3((u - 0.5) * D, (0.5 - v) * D, DIE_TOP + 0.006);
  const glows = AP1.BLOCKS.map((b) => {
    const size = new THREE.Vector2(b.w * D + 0.24, b.h * D + 0.24);
    const mat = new THREE.ShaderMaterial({
      vertexShader: glowVS,
      fragmentShader: glowFS,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSize: { value: size },
        uColor: { value: COLORS[b.side] },
        uI: { value: 0 },
        uTime: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size.x, size.y), mat);
    mesh.position.copy(toWorld(b.u + b.w / 2, b.v + b.h / 2));
    mesh.renderOrder = 2;
    chip.add(mesh);
    return { b, mat, center: mesh.position.clone() };
  });

  /* A light sweep across the die when the lid comes off */
  const sweepMat = new THREE.ShaderMaterial({
    vertexShader: glowVS,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uY: { value: -1 }, uI: { value: 0 } },
    fragmentShader: `uniform float uY; uniform float uI; varying vec2 vUv;
      void main(){ float d = vUv.y - uY; float a = exp(-d*d*900.0) * 0.9 + exp(-d*d*60.0) * 0.18; a *= uI;
        vec3 c = mix(vec3(0.9,0.71,0.17), vec3(0.55,0.4,0.88), vUv.x);
        gl_FragColor = vec4(c * a, a); }`,
  });
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(D, D), sweepMat);
  sweep.position.z = DIE_TOP + 0.01;
  sweep.renderOrder = 3;
  chip.add(sweep);

  let aspect = 1.4;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function size(width, height, ratio) {
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
  }

  // Slide over the actual die, changing magnification and tilt together.
  function draw({ x, z, zoom, weights, lift, sweep: scan }) {
    chip.rotation.set(x, 0, z);
    const target = new THREE.Vector3();
    for (const { b, mat, center } of glows) {
      const strength = weights[b.id] || 0;
      target.addScaledVector(center, strength);
      mat.uniforms.uI.value = 0.3 + strength * 1.55;
      mat.uniforms.uTime.value = 0;
    }
    target.applyEuler(chip.rotation);
    chip.position.copy(target).multiplyScalar(-0.72);
    chip.position.y += 1.04 * (1 - zoom);
    const span = (18.85 - 9.25 * zoom) / Math.min(aspect, 1.46);
    camera.position.set(0, 0, span / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))));
    lid.visible = lift < 1;
    lid.position.z = LID_Z + lift * 4.8;
    lid.position.y = lift * lift * 6;
    lidMat.opacity = 1 - clamp((lift - 0.3) / 0.66);
    lidMat.depthWrite = lidMat.opacity >= 0.99;
    sweep.visible = scan > 0 && scan < 1;
    sweepMat.uniforms.uY.value = 1.1 - scan * 1.2;
    sweepMat.uniforms.uI.value = Math.sin(Math.PI * scan) * 0.55;
    renderer.render(scene, camera);
  }

  function dispose() {
    const owned = new Set();
    scene.traverse((node) => {
      if (node.isInstancedMesh) owned.add(node);
      if (node.geometry) owned.add(node.geometry);
      if (node.material)
        for (const material of [node.material].flat()) {
          owned.add(material);
          if (material.map) owned.add(material.map);
        }
    });
    owned.forEach((item) => item.dispose());
    lighting.dispose();
    renderer.dispose();
  }
  return { size, draw, dispose };
}
