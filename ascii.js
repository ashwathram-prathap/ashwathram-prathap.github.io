/* Figures drawn in numbers: each project's 3D shape is rasterised into a character grid,
   and every lit cell is one of that project's own figures (22.3, 82, 567 ...). Brighter = darker ink. */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Point clouds with normals, sampled once per shape */
  function add(pts, x, y, z, nx, ny, nz) { pts.push([x, y, z, nx, ny, nz]); }

  function box(pts, cx, cy, cz, sx, sy, sz, step) {
    var faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    faces.forEach(function (n) {
      for (var a = -1; a <= 1.0001; a += step) for (var b = -1; b <= 1.0001; b += step) {
        var p = n[0] ? [n[0], a, b] : n[1] ? [a, n[1], b] : [a, b, n[2]];
        add(pts, cx + p[0] * sx, cy + p[1] * sy, cz + p[2] * sz, n[0], n[1], n[2]);
      }
    });
  }
  function torus(pts, R, r, nu, nv, axis) {
    for (var i = 0; i < nu; i++) for (var j = 0; j < nv; j++) {
      var u = i / nu * Math.PI * 2, v = j / nv * Math.PI * 2;
      var x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
      var nx = Math.cos(v) * Math.cos(u), ny = Math.cos(v) * Math.sin(u), nz = Math.sin(v);
      if (axis === "x") add(pts, z, x, y, nz, nx, ny);
      else if (axis === "y") add(pts, x, z, y, nx, nz, ny);
      else add(pts, x, y, z, nx, ny, nz);
    }
  }

  var SHAPES = {
    chip: function () {
      var p = [];
      box(p, 0, 0, 0, 1, 1, 0.12, 0.035);           /* package */
      box(p, 0, 0, 0.17, 0.55, 0.55, 0.05, 0.04);   /* die */
      for (var i = -0.85; i <= 0.86; i += 0.17) {    /* pins */
        box(p, i, 1.12, -0.05, 0.035, 0.1, 0.025, 0.5);
        box(p, i, -1.12, -0.05, 0.035, 0.1, 0.025, 0.5);
        box(p, 1.12, i, -0.05, 0.1, 0.035, 0.025, 0.5);
        box(p, -1.12, i, -0.05, 0.1, 0.035, 0.025, 0.5);
      }
      return p;
    },
    globe: function () {
      var p = [];
      for (var i = 0; i < 2600; i++) {
        var y = 1 - (i / 2599) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996323;
        add(p, Math.cos(th) * r, y, Math.sin(th) * r, Math.cos(th) * r, y, Math.sin(th) * r);
      }
      torus(p, 1.35, 0.012, 260, 3, "z");          /* orbit ring */
      return p;
    },
    wave: null, /* animated, built each frame */
    ring: function () { var p = []; torus(p, 0.85, 0.32, 120, 40, "z"); return p; },
    gyro: function () {
      var p = [];
      torus(p, 1, 0.06, 160, 10, "z");
      torus(p, 0.82, 0.06, 140, 10, "x");
      torus(p, 0.64, 0.06, 120, 10, "y");
      for (var i = 0; i < 500; i++) {
        var y = 1 - (i / 499) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996323;
        add(p, Math.cos(th) * r * 0.22, y * 0.22, Math.sin(th) * r * 0.22, Math.cos(th) * r, y, Math.sin(th) * r);
      }
      return p;
    }
  };

  function wave(t) {
    var p = [], n = 54;
    for (var i = 0; i <= n; i++) for (var j = 0; j <= n; j++) {
      var x = i / n * 2 - 1, y = j / n * 2 - 1;
      var env = Math.exp(-x * x * 2.2);
      var z = Math.sin(x * 9 - t * 3) * 0.32 * env * Math.cos(y * 1.6);
      var dzx = (Math.cos(x * 9 - t * 3) * 9 * 0.32 * env * Math.cos(y * 1.6)) + z * (-4.4 * x);
      var dzy = -Math.sin(x * 9 - t * 3) * 0.32 * env * Math.sin(y * 1.6) * 1.6;
      var l = Math.hypot(dzx, dzy, 1);
      add(p, x * 1.2, y * 0.8, z, -dzx / l, -dzy / l, 1 / l);
    }
    return p;
  }

  function Fig(canvas) {
    this.c = canvas;
    this.g = canvas.getContext("2d");
    this.shape = canvas.dataset.shape;
    this.glyphs = (canvas.dataset.glyphs || "0123456789").replace(/\s+/g, "  ");
    this.pts = this.shape === "wave" ? null : SHAPES[this.shape]();
    this.side = canvas.closest("[data-side]") ? canvas.closest("[data-side]").dataset.side : "cs";
    this.visible = false;
    this.t0 = Math.random() * 10;
    this.size();
  }
  Fig.prototype.size = function () {
    var w = this.c.clientWidth || 300, h = this.c.clientHeight || 240;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr);
    this.fs = Math.max(8, Math.round(Math.min(w, 520) / 46)) * dpr;
    this.cw = this.fs * 0.62; this.ch = this.fs * 1.08;
    this.cols = Math.floor(this.c.width / this.cw); this.rows = Math.floor(this.c.height / this.ch);
  };
  Fig.prototype.draw = function (time) {
    var t = calm ? 0.8 : time / 1000 + this.t0;
    var pts = this.shape === "wave" ? wave(t) : this.pts;
    var cols = this.cols, rows = this.rows, N = cols * rows;
    var zb = new Float32Array(N).fill(-1e9), lum = new Float32Array(N);
    var ay = t * 0.5, ax = -0.62 + Math.sin(t * 0.3) * 0.12, az = 0;
    if (this.shape === "gyro") { ay = t * 0.9; az = t * 0.4; }
    if (this.shape === "wave") { ay = -0.35 + Math.sin(t * 0.25) * 0.25; ax = -0.9; }
    if (this.shape === "chip") { ax = -0.95; az = t * 0.35; ay = 0; }
    var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az);
    var scale = Math.min(cols * 0.62, rows * 1.08) * 0.36;
    var L = [-0.45, 0.6, 0.66];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var x = p[0] * cz - p[1] * sz, y = p[0] * sz + p[1] * cz, z = p[2];
      var nx = p[3] * cz - p[4] * sz, ny = p[3] * sz + p[4] * cz, nz = p[5];
      var x2 = x * cy + z * sy, z2 = -x * sy + z * cy; x = x2; z = z2;
      x2 = nx * cy + nz * sy; z2 = -nx * sy + nz * cy; nx = x2; nz = z2;
      var y2 = y * cx - z * sx; z2 = y * sx + z * cx; y = y2; z = z2;
      y2 = ny * cx - nz * sx; z2 = ny * sx + nz * cx; ny = y2; nz = z2;
      var persp = 3.2 / (3.2 - z);
      var col = Math.round(cols / 2 + x * scale * persp / 0.62), row = Math.round(rows / 2 - y * scale * persp / 1.08);
      if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
      var k = row * cols + col;
      if (z > zb[k]) { zb[k] = z; lum[k] = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]); }
    }
    var g = this.g;
    g.clearRect(0, 0, this.c.width, this.c.height);
    g.font = "500 " + this.fs + "px 'Geist Mono', ui-monospace, Menlo, monospace";
    g.textBaseline = "top";
    var accent = this.side === "bba" ? "74,42,134" : this.side === "both" ? null : "138,101,0";
    var gl = this.glyphs, gi = 0;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var j = r * cols + c;
      if (zb[j] < -1e8) continue;
      var v = lum[j], ch;
      if (v < 0.12) ch = "."; else if (v < 0.28) ch = ":"; else { ch = gl[(gi++ + r * 3) % gl.length]; if (ch === " ") ch = "·"; }
      var a = 0.22 + v * 0.78;
      var hot = v > 0.86;
      var tint = accent || (c < cols / 2 ? "138,101,0" : "74,42,134");
      g.fillStyle = hot ? "rgba(" + tint + "," + a.toFixed(2) + ")" : "rgba(17,17,20," + a.toFixed(2) + ")";
      g.fillText(ch, c * this.cw, r * this.ch);
    }
  };

  var figs = [];
  function boot() {
    document.querySelectorAll("canvas.ascii").forEach(function (c) { figs.push(new Fig(c)); });
    if (!figs.length) return;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (items) {
        items.forEach(function (it) { var f = figs.find(function (x) { return x.c === it.target; }); if (f) f.visible = it.isIntersecting; });
      }, { rootMargin: "100px" });
      figs.forEach(function (f) { io.observe(f.c); });
    } else figs.forEach(function (f) { f.visible = true; });
    window.addEventListener("resize", function () { figs.forEach(function (f) { f.size(); }); });
    var last = 0;
    function loop(now) {
      if (now - last > 40) { /* 25 frames a second is plenty for type */
        last = now;
        figs.forEach(function (f) { if (f.visible && f.c.offsetParent !== null) f.draw(now); });
      }
      if (!calm) requestAnimationFrame(loop);
    }
    if (calm) { figs.forEach(function (f) { f.draw(0); }); } else requestAnimationFrame(loop);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
