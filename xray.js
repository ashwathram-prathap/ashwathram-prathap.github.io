/* X-ray lens: one living contour map, read two ways.
   The top layer is one degree; the cursor is a lens that shows the other degree underneath.
   Light theme: Laurier (paper, ink contours) on top, Waterloo (night, wireframe terrain) underneath.
   Dark theme: the other way round. Falls back to a plain CSS lens when WebGL is unavailable. */
(function () {
  "use strict";

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var VS = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";

  var FS = [
    "#extension GL_OES_standard_derivatives : enable",
    "precision highp float;",
    "uniform vec2 uRes; uniform float uDpr, uTime, uR, uTop, uBumpAmt, uScale;",
    "uniform vec2 uLens, uBump;",
    "vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }",
    "vec2 mod289(vec2 x){ return x - floor(x * (1.0/289.0)) * 289.0; }",
    "vec3 permute(vec3 x){ return mod289(((x*34.0)+1.0)*x); }",
    "float snoise(vec2 v){",
    "  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);",
    "  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx);",
    "  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);",
    "  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;",
    "  i = mod289(i);",
    "  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));",
    "  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);",
    "  m = m*m; m = m*m;",
    "  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;",
    "  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);",
    "  vec3 g; g.x = a0.x*x0.x + h.x*x0.y; g.yz = a0.yz*x12.xz + h.yz*x12.yw;",
    "  return 130.0 * dot(m, g);",
    "}",
    /* The terrain: slow-drifting noise, plus a hill that rises under the lens */
    "float field(vec2 p){",
    "  vec2 q = p / uScale; float t = uTime * 0.035;",
    "  float h = 0.0, a = 0.5; vec2 s = q + vec2(t, -0.6*t);",
    "  for (int i = 0; i < 3; i++){ h += a * snoise(s); s = mat2(1.6, 1.2, -1.2, 1.6) * s + vec2(3.1, 1.7); a *= 0.5; }",
    "  vec2 d = (p - uBump) / max(uR * 1.5, 60.0);",
    "  return h + uBumpAmt * 0.6 * exp(-dot(d, d));",
    "}",
    "float lines(float v, float w){ float fw = max(fwidth(v), 1e-4); float d = abs(fract(v - 0.5) - 0.5); return 1.0 - smoothstep(0.0, fw * w, d); }",
    /* Laurier: a paper survey map, ink contours with purple index lines every fifth */
    "vec3 paper(vec2 p, float h, float grain){",
    "  vec3 c = vec3(0.949, 0.933, 0.902) - grain * 0.022;",
    "  float v = h * 8.0; float k = floor(v + 0.5); float major = 1.0 - step(0.5, abs(mod(k, 5.0)));",
    "  c = mix(c, vec3(0.10, 0.09, 0.07), lines(v, 1.1) * 0.17 * (1.0 - major));",
    "  c = mix(c, vec3(0.29, 0.165, 0.525), lines(v, 1.8) * 0.34 * major);",
    "  return c;",
    "}",
    /* Waterloo: the same terrain as a lifted wireframe, gold where it peaks */
    "vec3 night(vec2 p, float h, float grain){",
    "  vec3 c = vec3(0.02, 0.02, 0.024) + grain * 0.012;",
    "  float hh = clamp(h * 0.75 + 0.5, 0.0, 1.0);",
    "  vec2 w = vec2(p.x, p.y + h * 70.0) / 28.0;",
    "  vec2 fw = max(fwidth(w), vec2(1e-4)); vec2 gd = abs(fract(w - 0.5) - 0.5) / fw;",
    "  float g = 1.0 - clamp(min(gd.x, gd.y), 0.0, 1.0);",
    "  vec3 lc = mix(vec3(0.30, 0.30, 0.34), vec3(0.898, 0.706, 0.169), smoothstep(0.82, 1.0, hh));",
    "  c += lc * g * (0.06 + 0.34 * hh * hh * hh);",
    "  vec2 cd = abs(fract(w - 0.5) - 0.5) * 28.0;",
    "  c += vec3(0.95, 0.76, 0.22) * (1.0 - smoothstep(0.6, 1.7, length(cd))) * smoothstep(0.86, 1.02, hh);",
    "  c += vec3(1.0) * lines(h * 8.0, 1.0) * 0.05;",
    "  c *= 0.955 + 0.045 * sin(p.y * 2.0944);",
    "  return c;",
    "}",
    "void main(){",
    "  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;",
    "  float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);",
    "  vec2 dv = p - uLens; float dist = length(dv); float R = uR; float aa = 1.0 / uDpr;",
    "  float inside = 1.0 - smoothstep(R - aa, R + aa, dist);",
    "  float k = clamp(dist / max(R, 1.0), 0.0, 1.0);",
    "  vec2 pin = uLens + dv * (0.84 + 0.16 * k * k);", /* the lens magnifies a little toward its centre */
    "  float hO = field(p); float hI = field(pin);",
    "  vec3 top = mix(paper(p, hO, grain), night(p, hO, grain), uTop);",
    "  vec3 under = mix(night(pin, hI, grain), paper(pin, hI, grain), uTop);",
    "  float show = smoothstep(2.0, 24.0, R);",
    "  top *= 1.0 - (1.0 - inside) * exp(-pow(max(dist - R, 0.0) / 22.0, 2.0)) * 0.11 * show;",
    "  vec3 col = mix(top, under, inside);",
    "  vec3 gold = vec3(0.898, 0.706, 0.169);",
    "  col = mix(col, gold, inside * exp(-pow((R - dist) / 6.0, 2.0)) * 0.14 * show);",
    "  col = mix(col, gold, exp(-pow((dist - R) / (0.9 * aa + 0.6), 2.0)) * 0.95 * show);",
    "  float seg = mod(atan(dv.y, dv.x) + 0.785398, 1.570796) - 0.785398;",
    "  float tick = (1.0 - smoothstep(0.6, 1.6, abs(seg) * dist)) * (1.0 - smoothstep(3.5, 4.5, abs(dist - R - 9.0)));",
    "  col = mix(col, gold, tick * 0.9 * smoothstep(10.0, 40.0, R));",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s)); }
    return s;
  }

  function XRay(el, opts) {
    this.el = el;
    this.opts = opts || {};
    this.canvas = el.querySelector(".xray-gl");
    this.biz = el.querySelector(".L-biz");
    this.cs = el.querySelector(".L-cs");
    this.view = "all";
    this.top = "biz";
    this.mode = "wander";
    this.hold = false;
    this.pinnedUntil = 0;
    this.quality = 1;
    this.w = 1; this.h = 1;
    this.x = this.tx = 0; this.y = this.ty = 0;
    this.r = 0; this.tr = 0;
    this.bx = 0; this.by = 0; this.bump = 0;
    this.t0 = performance.now();
    this.last = 0; this.frame = 0; this.slow = 0;
    this.visible = true;
    this.running = false;
    this.started = false;
    this.initGL();
    this.resize();
    this.x = this.tx = this.w * 0.66; this.y = this.ty = this.h * 0.42;
    this.bx = this.x; this.by = this.y;
    this.bind();
  }

  XRay.prototype.initGL = function () {
    var gl = null;
    try {
      gl = this.canvas && (this.canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) ||
        this.canvas.getContext("experimental-webgl"));
      if (!gl || !gl.getExtension("OES_standard_derivatives")) throw new Error("no gl");
      var prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      var u = {};
      ["uRes", "uDpr", "uTime", "uR", "uTop", "uBumpAmt", "uScale", "uLens", "uBump"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
      this.gl = gl; this.u = u;
      var self = this;
      this.canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); self.gl = null; self.el.classList.add("nogl"); });
    } catch (e) {
      this.gl = null;
      this.el.classList.add("nogl");
    }
  };

  XRay.prototype.resize = function () {
    var rect = this.el.getBoundingClientRect();
    this.w = Math.max(1, rect.width); this.h = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, this.opts.maxDpr || 1.5) * this.quality;
    if (this.gl) {
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
    var f = (this.opts.size || 0.22) * (this.w < 700 ? 1.3 : 1);
    this.baseR = Math.max(90, Math.min(200, Math.min(this.w, this.h) * f));
    this.dirty = true;
  };

  XRay.prototype.cover = function () {
    return Math.hypot(Math.max(this.x, this.w - this.x), Math.max(this.y, this.h - this.y)) + 40;
  };

  /* How much of the hidden world to show: the view filter can open the lens all the way, or shut it */
  XRay.prototype.targetR = function () {
    var under = this.top === "biz" ? "tech" : "biz";
    if (this.view === under) return this.cover();
    if (this.view !== "all") return 0;
    return this.hold ? this.cover() : this.baseR;
  };

  XRay.prototype.syncOpen = function () {
    var under = this.top === "biz" ? "tech" : "biz";
    this.el.dataset.shown = this.view === under ? (this.top === "biz" ? "cs" : "biz") : this.top;
  };
  XRay.prototype.setView = function (v) { this.view = v; this.syncOpen(); this.kick(); };
  XRay.prototype.setTop = function (t) {
    if (t === this.top) return;
    this.top = t;
    this.el.dataset.top = t;
    this.syncOpen();
    this.kick();
  };

  XRay.prototype.bind = function () {
    var self = this, el = this.el;
    function local(e) { var r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function onUI(e) { return e.target.closest && e.target.closest("a, button"); }
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var p = local(e);
      self.tx = p[0]; self.ty = p[1]; self.mode = "follow";
      self.kick();
    });
    el.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      self.mode = "wander"; self.hold = false; self.kick();
    });
    el.addEventListener("pointerdown", function (e) {
      var p = local(e);
      if (e.pointerType === "touch" || !finePointer) {
        if (onUI(e)) return;
        self.tx = p[0]; self.ty = p[1]; self.mode = "pinned"; self.pinnedUntil = performance.now() + 5000;
      } else if (e.button === 0 && !onUI(e)) {
        self.hold = true;
      }
      self.kick();
    });
    window.addEventListener("pointerup", function () { if (self.hold) { self.hold = false; self.kick(); } });
    window.addEventListener("blur", function () { self.hold = false; });

    if ("ResizeObserver" in window) new ResizeObserver(function () { self.resize(); self.kick(); }).observe(el);
    else window.addEventListener("resize", function () { self.resize(); self.kick(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (items) {
        self.visible = items[0].isIntersecting;
        if (self.visible) self.kick();
      }).observe(el);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) self.kick(); });
  };

  XRay.prototype.kick = function () {
    this.dirty = true;
    if (this.running || !this.started) return;
    this.running = true;
    var self = this;
    this.last = 0;
    requestAnimationFrame(function (t) { self.tick(t); });
  };

  XRay.prototype.start = function () {
    this.started = true;
    this.applyClip();
    this.draw(0);
    this.kick();
  };

  XRay.prototype.tick = function (now) {
    if (!this.visible || document.hidden) { this.running = false; return; }
    var dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    var t = (now - this.t0) / 1000;

    if (this.mode === "pinned" && now > this.pinnedUntil) this.mode = "wander";
    if (this.mode === "wander" && !calm) {
      this.tx = this.w * (0.5 + 0.3 * Math.sin(t * 0.23 + 0.6));
      this.ty = this.h * (0.48 + 0.24 * Math.sin(t * 0.31 + 2.1));
    }
    this.tr = this.targetR();

    var px = this.x, py = this.y, pr = this.r;
    if (calm) {
      this.x = this.tx; this.y = this.ty; this.r = this.tr; this.bx = this.x; this.by = this.y;
    } else {
      var follow = this.mode === "follow" ? 14 : 2.2;
      this.x += (this.tx - this.x) * (1 - Math.exp(-dt * follow));
      this.y += (this.ty - this.y) * (1 - Math.exp(-dt * follow));
      var grow = this.tr > this.r ? (this.tr > this.baseR * 1.5 ? 3.2 : 9) : 6;
      this.r += (this.tr - this.r) * (1 - Math.exp(-dt * grow));
      this.bx += (this.x - this.bx) * (1 - Math.exp(-dt * 3));
      this.by += (this.y - this.by) * (1 - Math.exp(-dt * 3));
    }
    var bt = this.mode === "follow" ? 1 : 0.55;
    this.bump += (bt - this.bump) * (1 - Math.exp(-dt * 2));

    var moving = Math.abs(this.x - px) + Math.abs(this.y - py) + Math.abs(this.r - pr) > 0.15 || this.dirty;
    this.dirty = false;

    /* Wandering on its own only needs 30 frames a second; following the cursor gets every frame */
    this.frame++;
    var skip = !calm && !moving && this.frame % 2 === 1;
    if (!skip) {
      this.applyClip();
      this.draw(calm ? 0 : t);
      this.watch(dt, moving);
    }

    var keepGoing = !calm || moving;
    if (keepGoing) {
      var self = this;
      requestAnimationFrame(function (n) { self.tick(n); });
    } else {
      this.running = false;
    }
  };

  /* If the device can't keep up, render fewer pixels rather than dropping frames */
  XRay.prototype.watch = function (dt, moving) {
    if (!this.gl || !moving) return;
    this.slow = this.slow * 0.95 + (dt > 0.026 ? 1 : 0) * 0.05;
    if (this.slow > 0.6 && this.quality > 0.55) {
      this.quality = Math.max(0.55, this.quality * 0.8);
      this.slow = 0;
      this.resize();
    }
  };

  XRay.prototype.applyClip = function () {
    var x = this.x, y = this.y, r = Math.max(0, this.r);
    var under = this.top === "biz" ? this.cs : this.biz;
    var over = this.top === "biz" ? this.biz : this.cs;
    under.style.clipPath = "circle(" + r.toFixed(1) + "px at " + x.toFixed(1) + "px " + y.toFixed(1) + "px)";
    if (r < 0.5) {
      over.style.clipPath = "none";
    } else {
      var w = this.w.toFixed(0), h = this.h.toFixed(0), rr = r.toFixed(1);
      over.style.clipPath = "path(evenodd, 'M0 0H" + w + "V" + h + "H0Z M" + (x - r).toFixed(1) + " " + y.toFixed(1) +
        "a" + rr + " " + rr + " 0 1 0 " + (2 * r).toFixed(1) + " 0a" + rr + " " + rr + " 0 1 0 " + (-2 * r).toFixed(1) + " 0Z')";
    }
    this.el.style.setProperty("--lx", x.toFixed(1) + "px");
    this.el.style.setProperty("--ly", y.toFixed(1) + "px");
    this.el.style.setProperty("--lr", r.toFixed(1) + "px");
  };

  XRay.prototype.draw = function (t) {
    var gl = this.gl;
    if (!gl) return;
    var u = this.u;
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uDpr, this.dpr);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uR, this.r);
    gl.uniform1f(u.uTop, this.top === "cs" ? 1 : 0);
    gl.uniform1f(u.uBumpAmt, this.bump);
    gl.uniform1f(u.uScale, this.opts.scale || 560);
    gl.uniform2f(u.uLens, this.x, this.y);
    gl.uniform2f(u.uBump, this.bx, this.by);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  window.XRay = XRay;
})();
