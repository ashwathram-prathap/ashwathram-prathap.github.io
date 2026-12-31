/* Blueprint figures: one technical drawing per project, showing how it works.
   Plain Canvas 2D line work; animates only while on screen, and holds still for reduced motion. */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("simple");
  var INK = "rgba(196,214,245,", GOLD = "rgba(229,180,43,", PURP = "rgba(160,128,240,";

  function setup(c) {
    var w = c.clientWidth || 400, h = c.clientHeight || 320, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    var g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.lineJoin = "round"; g.lineCap = "round";
    return { g: g, w: w, h: h, s: Math.min(w / 480, h / 384) };
  }
  function ink(g, a, wd) { g.strokeStyle = INK + a + ")"; g.lineWidth = wd || 1; }
  function text(g, s, x, y, o) {
    o = o || {};
    g.font = (o.weight || 500) + " " + (o.size || 11) + "px 'Geist Mono', ui-monospace, Menlo, monospace";
    g.fillStyle = o.color || INK + (o.a || 0.9) + ")";
    g.textAlign = o.align || "left"; g.textBaseline = o.base || "middle";
    g.fillText(s, x, y);
  }
  function line(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function arrow(g, x1, y1, x2, y2, col) {
    g.strokeStyle = col; line(g, x1, y1, x2, y2);
    var a = Math.atan2(y2 - y1, x2 - x1), k = 6;
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - k * Math.cos(a - 0.45), y2 - k * Math.sin(a - 0.45));
    g.moveTo(x2, y2); g.lineTo(x2 - k * Math.cos(a + 0.45), y2 - k * Math.sin(a + 0.45)); g.stroke();
  }
  function box(g, x, y, w, h, label, o) {
    o = o || {};
    if (label) {
      g.font = "500 " + (o.size || 10.5) + "px 'Geist Mono', ui-monospace, Menlo, monospace";
      var need = Math.max.apply(null, label.split("\n").map(function (l) { return g.measureText(l).width; })) + 14;
      if (need > w && o.grow !== false) { x -= o.anchor === "right" ? need - w : 0; w = need; }
    }
    g.strokeStyle = o.stroke || INK + "0.8)"; g.lineWidth = o.lw || 1; g.strokeRect(x, y, w, h);
    if (o.fill) { g.fillStyle = o.fill; g.fillRect(x, y, w, h); }
    if (label) {
      var lines = label.split("\n");
      lines.forEach(function (l, i) { text(g, l, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 13, { align: "center", size: o.size || 10.5, color: o.color }); });
    }
  }
  function leader(g, x1, y1, x2, y2, label, side, col) {
    g.font = "500 10.5px 'Geist Mono', ui-monospace, Menlo, monospace";
    var tw = g.measureText(label).width, W = g.canvas.width / (g.getTransform ? g.getTransform().a : 1);
    if (side !== "left" && x2 + 19 + tw > W - 8) x2 = W - 8 - 19 - tw;
    g.strokeStyle = col || INK + "0.55)"; g.lineWidth = 1;
    g.beginPath(); g.arc(x1, y1, 2, 0, Math.PI * 2); g.fillStyle = col || INK + "0.9)"; g.fill();
    line(g, x1, y1, x2, y2);
    var x3 = x2 + (side === "left" ? -14 : 14); line(g, x2, y2, x3, y2);
    text(g, label, x3 + (side === "left" ? -5 : 5), y2, { align: side === "left" ? "right" : "left", size: 10.5, color: col });
  }
  /* a dot travelling along a polyline, t in 0..1 */
  function travel(pts, t) {
    var L = 0, seg = [];
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    var r = t * L;
    for (i = 0; i < seg.length; i++) {
      if (r <= seg[i]) { var k = r / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
      r -= seg[i];
    }
    return pts[pts.length - 1];
  }
  function packet(g, p, col) { g.fillStyle = col; g.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5); }

  /* 3D helpers */
  function rot(p, ax, ay, az) {
    var x = p[0], y = p[1], z = p[2], c, s, t;
    c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t;
    c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t;
    c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; y = t;
    return [x, y, z];
  }
  function proj(p, cx, cy, sc) { var k = 5 / (5 - p[2]); return [cx + p[0] * sc * k, cy - p[1] * sc * k, p[2]]; }

  var BIZ = {};
  var DRAW = {
    /* LLM engine: the inference path as an exploded stack, tokens rising through it */
    engine: function (c, t) {
      var o = setup(c), g = o.g, w = o.w, h = o.h, sc = Math.min(w * 0.62, h) * 0.3;
      var cx = w * 0.3, cy = h * 0.53, ay = -0.55 + Math.sin(t * 0.25) * 0.18, ax = 0.52;
      var layers = [
        { y: -1.05, label: "BPE tokenizer", col: INK },
        { y: -0.35, label: "Grouped-query attention", col: INK },
        { y: 0.35, label: "KV cache", col: INK },
        { y: 1.05, label: "4-bit kernels · Apple Metal", col: GOLD }
      ];
      var anchors = [];
      layers.forEach(function (L, li) {
        var s = 0.78, corners = [[-s, L.y, -s], [s, L.y, -s], [s, L.y, s], [-s, L.y, s]].map(function (p) { return proj(rot(p, ax, ay, 0), cx, cy, sc); });
        g.beginPath(); corners.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
        g.fillStyle = li === 3 ? "rgba(229,180,43,0.06)" : "rgba(196,214,245,0.035)"; g.fill();
        g.strokeStyle = L.col + (li === 3 ? "0.95)" : "0.8)"); g.lineWidth = 1.2; g.stroke();
        ink(g, 0.16);
        for (var k = 1; k < 6; k++) {
          var f = -s + k * (2 * s / 6);
          var a = proj(rot([f, L.y, -s], ax, ay, 0), cx, cy, sc), b = proj(rot([f, L.y, s], ax, ay, 0), cx, cy, sc); line(g, a[0], a[1], b[0], b[1]);
          a = proj(rot([-s, L.y, f], ax, ay, 0), cx, cy, sc); b = proj(rot([s, L.y, f], ax, ay, 0), cx, cy, sc); line(g, a[0], a[1], b[0], b[1]);
        }
        var right = corners.reduce(function (m, p) { return p[0] > m[0] ? p : m; }, corners[0]);
        anchors.push([right[0], right[1], L.label, L.col]);
      });
      /* vertical guide and rising tokens */
      g.setLineDash([3, 4]); ink(g, 0.35);
      var bot = proj(rot([0, -1.4, 0], ax, ay, 0), cx, cy, sc), top = proj(rot([0, 1.5, 0], ax, ay, 0), cx, cy, sc);
      line(g, bot[0], bot[1], top[0], top[1]); g.setLineDash([]);
      for (var i = 0; i < 5; i++) {
        var f = ((t * 0.22 + i / 5) % 1), p = proj(rot([0, -1.5 + f * 3.05, 0], ax, ay, 0), cx, cy, sc);
        packet(g, p, f > 0.82 ? GOLD + "1)" : INK + "0.95)");
      }
      text(g, "tokens in", bot[0] + 8, bot[1] + 4, { size: 10, a: 0.6 });
      text(g, "logits out · match Hugging Face", Math.max(14, top[0] - 40), Math.max(16, top[1] - 12), { size: 10, color: GOLD + "1)" });
      var lx = w - 18;
      anchors.forEach(function (A, k) {
        var ty = h * 0.72 - k * (h * 0.15);
        leader(g, A[0], A[1], Math.max(A[0] + 20, w * 0.58), ty, A[2], "right", A[3] + "0.9)");
      });
      text(g, "Qwen2.5-7B · 4-bit · 22.3 tok/s · 4.10 GiB", 14, h - 16, { size: 10, a: 0.55 });
    },

    /* Data centre tracker: sources become evidence, pass the gate, ship three outputs */
    pipeline: function (c, t) {
      var o = setup(c), g = o.g, w = o.w, h = o.h;
      if (w < 460) return pipelineTall(g, w, h, t);
      var y = h * 0.5, bw = w * 0.17, bh = h * 0.3;
      var x1 = w * 0.04, x2 = w * 0.27, x3 = w * 0.5, x4 = w * 0.74;
      /* source pages */
      for (var i = 4; i >= 0; i--) box(g, x1 + i * 4, y - bh / 2 - i * 4, bw * 0.8, bh, i === 0 ? "53\nsource pages" : "", { fill: "rgba(6,9,16,1)", stroke: INK + (0.35 + (4 - i) * 0.12) + ")" });
      /* evidence rows */
      box(g, x2, y - bh / 2, bw, bh, "", {});
      var rows = 9, filled = Math.floor(((t * 0.35) % 1) * (rows + 3));
      for (i = 0; i < rows; i++) {
        g.fillStyle = i < filled ? INK + "0.55)" : INK + "0.12)";
        g.fillRect(x2 + 8, y - bh / 2 + 10 + i * (bh - 24) / rows, bw - 16, Math.max(2, (bh - 24) / rows - 4));
      }
      text(g, "567 evidence rows", x2 + bw / 2, y + bh / 2 + 14, { align: "center", size: 10.5 });
      /* the gate */
      box(g, x3, y - bh / 2, bw, bh, "schema\nvalidator\n+ 166 tests", { stroke: GOLD + "0.95)", color: GOLD + "1)", grow: false, size: 10 });
      /* outputs */
      var outs = ["offline map site", "Excel workbook", "brief"], oy = [y - bh * 0.85, y, y + bh * 0.85];
      outs.forEach(function (s, k) { box(g, x4, oy[k] - 16, w * 0.15, 32, s, { size: 10 }); });
      ink(g, 0.6);
      arrow(g, x1 + bw * 0.8 + 18, y, x2 - 4, y, INK + "0.6)");
      arrow(g, x2 + bw + 4, y, x3 - 4, y, INK + "0.6)");
      var paths = [];
      outs.forEach(function (s, k) {
        var pts = [[x3 + bw + 4, y], [x3 + bw + 16, y], [x3 + bw + 16, oy[k]], [x4 - 4, oy[k]]];
        g.strokeStyle = INK + "0.6)"; g.beginPath(); pts.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
        arrow(g, x4 - 14, oy[k], x4 - 4, oy[k], INK + "0.6)");
        paths.push(pts);
      });
      var main = [[x1 + bw * 0.8 + 18, y], [x3 + bw + 16, y]];
      for (i = 0; i < 3; i++) {
        var f = (t * 0.3 + i / 3) % 1;
        if (f < 0.6) packet(g, travel(main, f / 0.6), INK + "0.95)");
        else packet(g, travel(paths[i], (f - 0.6) / 0.4), GOLD + "1)");
      }
      text(g, "40 projects · 17 deals · 5 provinces", 14, 18, { size: 10, a: 0.55 });
      text(g, "every fact tied to a verbatim source quote", 14, h - 16, { size: 10, a: 0.55 });
    },

    /* (pipelineTall is defined below, for narrow screens) */

    /* UniMate: talk through your day, get one thing to do now */
    voice: function (c, t) {
      var o = setup(c), g = o.g, w = o.w, h = o.h;
      var x0 = w * 0.05, wy = h * 0.3, ww = w * 0.38;
      ink(g, 0.9, 1.3); g.beginPath();
      for (var x = 0; x <= ww; x += 2) {
        var u = x / ww, env = Math.sin(u * Math.PI) * (0.55 + 0.45 * Math.sin(t * 1.7 + u * 5));
        var yy = wy + Math.sin(u * 46 + t * 6) * env * h * 0.11;
        if (x) g.lineTo(x0 + x, yy); else g.moveTo(x0 + x, yy);
      }
      g.stroke();
      text(g, "voice: talk through your day", x0, 16, { size: w < 460 ? 9.5 : 10.5, a: 0.7 });
      /* extracted tasks */
      var tx = w * 0.08, ty = h * 0.52, tw = w * 0.3;
      text(g, "tasks + constraints", tx, ty - 14, { size: 10.5, a: 0.7 });
      var widths = [0.9, 0.62, 0.78, 0.5, 0.7];
      widths.forEach(function (k, i) { g.fillStyle = INK + (0.18 + 0.1 * ((Math.sin(t * 2 + i) + 1) / 2)) + ")"; g.fillRect(tx, ty + i * 16, tw * k, 8); });
      arrow(g, x0 + ww / 2, wy + h * 0.13, x0 + ww / 2, ty - 26, INK + "0.6)");
      /* ranked lanes */
      var lx = w * 0.56, lw = w * 0.38, lanes = [["Now", GOLD], ["Next", INK], ["Can wait", INK]];
      arrow(g, tx + tw + 12, ty + 30, lx - 8, h * 0.3, INK + "0.6)");
      text(g, w < 460 ? "ranked · 6+ constraints" : "ranked across 6+ constraints", lx + lw, h * 0.2 - 12, { size: w < 460 ? 9.5 : 10.5, a: 0.7, align: "right" });
      lanes.forEach(function (L, i) {
        var ly = h * 0.2 + i * h * 0.22, hot = i === 0;
        box(g, lx, ly, lw, h * 0.17, "", { stroke: L[1] + (hot ? "0.95)" : "0.5)"), lw: hot ? 1.4 : 1 });
        text(g, L[0], lx + 10, ly + 14, { size: 11, weight: 600, color: L[1] + (hot ? "1)" : "0.85)") });
        g.fillStyle = L[1] + (hot ? "0.5)" : "0.22)");
        g.fillRect(lx + 10, ly + h * 0.17 - 16, lw * (hot ? 0.6 : 0.45 - i * 0.08), 6);
      });
      text(g, "plan time 28 s → 4 s (team)", 14, h - 16, { size: 10, a: 0.55 });
    },

    /* Sidecall: one breached vendor login, the sister companies it touches, payments held */
    graph: function (c, t) {
      var o = setup(c), g = o.g, w = o.w, h = o.h, cx = w * 0.42, cy = h * 0.52, R = Math.min(w, h) * 0.34;
      var N = 10, flagged = [0, 3, 7];
      var nodes = [];
      for (var i = 0; i < N; i++) { var a = -Math.PI / 2 + i / N * Math.PI * 2; nodes.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
      nodes.forEach(function (p, i) {
        var f = flagged.indexOf(i) > -1;
        g.strokeStyle = f ? PURP + "0.85)" : INK + "0.16)"; g.lineWidth = f ? 1.3 : 1;
        g.setLineDash(f ? [] : [2, 4]); line(g, cx, cy, p[0], p[1]); g.setLineDash([]);
        if (f) { var q = (t * 0.45 + i * 0.13) % 1; packet(g, [cx + (p[0] - cx) * q, cy + (p[1] - cy) * q], PURP + "1)"); }
        g.beginPath(); g.arc(p[0], p[1], 7, 0, Math.PI * 2); g.fillStyle = "rgba(6,9,16,1)"; g.fill();
        g.strokeStyle = f ? GOLD + "1)" : INK + "0.6)"; g.lineWidth = f ? 1.5 : 1; g.stroke();
        if (f) text(g, "HOLD", p[0] + (p[0] > cx ? 12 : -12), p[1] - 10, { size: 9, weight: 600, align: p[0] > cx ? "left" : "right", color: GOLD + "1)" });
      });
      var pulse = (Math.sin(t * 3) + 1) / 2;
      g.beginPath(); g.arc(cx, cy, 16 + pulse * 6, 0, Math.PI * 2); g.strokeStyle = PURP + (0.25 + 0.3 * (1 - pulse)) + ")"; g.stroke();
      g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.fillStyle = "rgba(160,128,240,0.25)"; g.fill(); g.strokeStyle = PURP + "1)"; g.lineWidth = 1.5; g.stroke();
      leader(g, cx + 8, cy + 8, cx + R * 0.55, cy + R * 0.95 + 8, "breached vendor login", "right", PURP + "1)");
      var bx = w * 0.8, by = h * 0.2;
      box(g, bx - w * 0.09, by, w * 0.18, 44, "controller\nverifies", { stroke: GOLD + "0.95)", color: GOLD + "1)" });
      g.setLineDash([3, 4]); arrow(g, nodes[3][0] + 10, nodes[3][1], bx - w * 0.09 - 4, by + 30, GOLD + "0.6)"); g.setLineDash([]);
      text(g, "portfolio companies · sister cos. flagged", 14, 18, { size: 10, a: 0.55 });
      text(g, "18 scenarios · 0 misses · 0 false holds", 14, h - 16, { size: 10, a: 0.55 });
    },

    /* Balancing cube: on its corner, three reaction wheels */
    cube: function (c, t) {
      var o = setup(c), g = o.g, w = o.w, h = o.h, sc = Math.min(w, h) * 0.2, cx = w * 0.34, cy = h * 0.5;
      /* stand the cube on a corner: tilt the (1,1,1) diagonal upright, then spin slowly and wobble */
      var spin = t * 0.35, wob = Math.sin(t * 1.3) * 0.05;
      function P(v) {
        var p = rot(v, 0, Math.PI / 4, 0); p = rot(p, -Math.atan(1 / Math.SQRT2), 0, 0);
        p = rot(p, 0.28 + wob, spin, wob * 0.6);
        return proj(p, cx, cy, sc);
      }
      var V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(P);
      var E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      E.forEach(function (e) { var a = V[e[0]], b = V[e[1]], back = (a[2] + b[2]) / 2 < -0.4; ink(g, back ? 0.25 : 0.9, back ? 1 : 1.3); if (back) g.setLineDash([3, 4]); line(g, a[0], a[1], b[0], b[1]); g.setLineDash([]); });
      /* wheels on the three faces that meet at the top corner (+x, +y, +z) */
      var faces = [[0, [1, 0, 0]], [1, [0, 1, 0]], [2, [0, 0, 1]]];
      var anchors = [];
      faces.forEach(function (F, fi) {
        var axis = F[1], pts = [];
        for (var k = 0; k <= 48; k++) {
          var a = k / 48 * Math.PI * 2, r = 0.62, u = Math.cos(a) * r, v = Math.sin(a) * r;
          var p = axis[0] ? [1.001, u, v] : axis[1] ? [u, 1.001, v] : [u, v, 1.001];
          pts.push(P(p));
        }
        g.strokeStyle = GOLD + "0.9)"; g.lineWidth = 1.3; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
        for (var s = 0; s < 3; s++) {
          var a2 = t * (3 + fi) + s * Math.PI * 2 / 3, u2 = Math.cos(a2) * 0.62, v2 = Math.sin(a2) * 0.62;
          var q = axis[0] ? [1.001, u2, v2] : axis[1] ? [u2, 1.001, v2] : [u2, v2, 1.001];
          var c0 = P(axis[0] ? [1.001, 0, 0] : axis[1] ? [0, 1.001, 0] : [0, 0, 1.001]), q1 = P(q);
          g.strokeStyle = GOLD + "0.6)"; g.lineWidth = 1; line(g, c0[0], c0[1], q1[0], q1[1]);
        }
        anchors.push(pts[12]);
      });
      /* contact point and ground */
      var bottom = V.reduce(function (m, p) { return p[1] > m[1] ? p : m; }, V[0]);
      ink(g, 0.5); line(g, w * 0.08, bottom[1] + 1, w * 0.72, bottom[1] + 1);
      for (var i = 0; i < 14; i++) line(g, w * 0.08 + i * (w * 0.64 / 14), bottom[1] + 1, w * 0.08 + i * (w * 0.64 / 14) - 6, bottom[1] + 8);
      g.beginPath(); g.arc(bottom[0], bottom[1], 3, 0, Math.PI * 2); g.fillStyle = GOLD + "1)"; g.fill();
      var center = P([0, 0, 0]);
      var lx = w * 0.66;
      leader(g, anchors[0][0], anchors[0][1], lx, h * 0.2, "reaction wheel ×3", "right", GOLD + "1)");
      leader(g, center[0], center[1], lx, h * 0.38, "IMU · quaternion attitude", "right");
      leader(g, center[0] + 6, center[1] + 14, lx, h * 0.56, "STM32F411", "right");
      leader(g, bottom[0], bottom[1], lx, h * 0.74, "goal: balance on one corner", "right");
      text(g, "target: 500 Hz attitude filter · 200 Hz feedback", 14, 18, { size: 10, a: 0.55 });
      text(g, "step toward a scratch-built UAV", 14, h - 16, { size: 10, a: 0.55 });
    }
  };

  /* ---------- BBA terminal charts (amber on black) ---------- */
  var AMB = "rgba(241,236,226,", GRN = "rgba(95,212,154,", LAV = "rgba(185,162,238,";
  function term(g, s, x, y, o) { o = o || {}; o.color = o.color || AMB + (o.a || 1) + ")"; text(g, s, x, y, o); }

  /* Data centre tracker as deal flow: sources narrow down to deals */
  BIZ.funnel = function (c, t) {
    var o = setup(c), g = o.g, w = o.w, h = o.h;
    var stages = [["Source pages", 53], ["Evidence rows", 567], ["Projects", 40], ["Deals", 17]];
    var top = 40, rowH = (h - 90) / stages.length, max = 567;
    term(g, "Deal flow · Canadian data centres", 14, 18, { size: 10, a: 0.7 });
    stages.forEach(function (s, i) {
      var y = top + i * rowH, bw = Math.max(10, (Math.log(s[1] + 1) / Math.log(max + 1)) * (w - 190));
      var grow = Math.min(1, Math.max(0, (t * 0.5 - i * 0.15) % 2.2));
      g.fillStyle = AMB + "0.06)"; g.fillRect(150, y + 6, w - 190, rowH - 16);
      g.fillStyle = i === 3 ? LAV + "1)" : LAV + (0.3 + i * 0.12) + ")"; g.fillRect(150, y + 6, bw * (calm ? 1 : grow), rowH - 16);
      term(g, s[0], 14, y + rowH / 2 - 2, { size: 10, a: 0.85 });
      term(g, String(s[1]), 150 + bw * (calm ? 1 : grow) + 8, y + rowH / 2 - 2, { size: 12, weight: 600 });
    });
    term(g, "Log scale · 5 provinces · 166 tests pass", 14, h - 18, { size: 10, a: 0.6 });
    term(g, "All sourced", w - 14, 18, { size: 10, align: "right", color: GRN + "1)" });
  };

  /* Sidecall as a risk screen */
  BIZ.screen = function (c, t) {
    var o = setup(c), g = o.g, w = o.w, h = o.h;
    term(g, "Sample review screen · illustrative", 14, 18, { size: 10, a: 0.7 });
    var cols = Math.floor((w - 28) / 14), rows = Math.floor((h - 120) / 14), n = 0, total = Math.min(303, cols * rows);
    var scan = (t * 60) % (total + 40);
    for (var r = 0; r < rows; r++) for (var cI = 0; cI < cols; cI++) {
      if (n >= total) break;
      var x = 14 + cI * 14, y = 38 + r * 14, seen = calm || n < scan;
      g.fillStyle = seen ? LAV + "0.75)" : AMB + "0.08)";
      g.fillRect(x, y, 10, 10);
      n++;
    }
    var y0 = h - 70;
    g.strokeStyle = AMB + "0.3)"; g.beginPath(); g.moveTo(14, y0); g.lineTo(w - 14, y0); g.stroke();
    var stats = [["Companies", "303"], ["Payments screened", "304"], ["Time", "~1.4 s"], ["Misses*", "0"], ["False holds*", "0"]];
    var cw = (w - 28) / stats.length;
    stats.forEach(function (s, i) {
      term(g, s[0], 14 + i * cw, y0 + 18, { size: 9, a: 0.6 });
      term(g, s[1], 14 + i * cw, y0 + 38, { size: 14, weight: 600, color: (/\*$/.test(s[0])) ? GRN + "1)" : undefined });
    });
    term(g, "\u25A0 = one company screened in the stress test · *across 18 test scenarios", 14, h - 14, { size: 9, a: 0.55 });
  };

  /* claude-career-os: chats -> update files -> daily merge -> state -> dashboard -> chats */
  DRAW.os = function (c, t) {
    var o = setup(c), g = o.g, w = o.w, h = o.h;
    var chats = ["Applications", "Outreach", "Resume", "Interview prep"];
    var lx = 14, cw = Math.min(118, w * 0.27), ch = 22, gap = (h - 40 - chats.length * ch) / (chats.length - 1);
    var ux = w * 0.40, uy = h / 2, sx = w * 0.62, dx = w * 0.84;
    chats.forEach(function (n, i) {
      var y = 18 + i * (ch + gap);
      ink(g, 0.6); g.strokeRect(lx, y, cw, ch);
      text(g, n, lx + 8, y + ch / 2, { size: 9.5, a: 0.85 });
      g.strokeStyle = INK + "0.3)"; line(g, lx + cw, y + ch / 2, ux - 26, uy);
      var f = (t * 0.35 + i * 0.25) % 1;
      packet(g, [lx + cw + (ux - 26 - lx - cw) * f, y + ch / 2 + (uy - y - ch / 2) * f], GOLD + "0.95)");
    });
    /* stacked update files */
    for (var k = 2; k >= 0; k--) { g.fillStyle = "rgba(6,9,16,1)"; g.fillRect(ux - 24 + k * 4, uy - 18 - k * 4, 40, 36); ink(g, 0.7); g.strokeRect(ux - 24 + k * 4, uy - 18 - k * 4, 40, 36); }
    text(g, "updates/", ux, uy + 32, { align: "center", size: 9, a: 0.7 });
    arrow(g, ux + 26, uy, sx - 24, uy, INK + "0.6)");
    text(g, "daily merge", (ux + sx) / 2, uy - 10, { align: "center", size: 8.5, color: GOLD + "1)" });
    g.strokeStyle = PURP + "0.95)"; g.lineWidth = 1.3; g.strokeRect(sx - 22, uy - 22, 44, 44); g.lineWidth = 1;
    text(g, "01", sx, uy, { align: "center", size: 12, color: PURP + "1)" });
    text(g, "state", sx, uy + 32, { align: "center", size: 9, a: 0.7 });
    arrow(g, sx + 24, uy, dx - 26, uy, INK + "0.6)");
    ink(g, 0.85); g.strokeRect(dx - 24, uy - 22, 48, 44);
    for (var r = 0; r < 4; r++) { g.fillStyle = (r === 0 ? GOLD + "0.8)" : INK + "0.35)"); g.fillRect(dx - 17, uy - 14 + r * 8, r === 0 ? 34 : 22 + ((r * 7) % 12), 3); }
    text(g, "00 dashboard", dx, uy + 32, { align: "center", size: 9, a: 0.7 });
    /* read-first loop back to the chats */
    g.strokeStyle = INK + "0.35)"; g.setLineDash([3, 4]);
    g.beginPath(); g.moveTo(dx, uy + 42); g.lineTo(dx, h - 8); g.lineTo(lx + cw / 2, h - 8); g.lineTo(lx + cw / 2, h - 16); g.stroke(); g.setLineDash([]);
    text(g, "read first", (dx + lx + cw) / 2, h - 16, { align: "center", size: 8.5, a: 0.6 });
    var q = (t * 0.25) % 1; packet(g, [dx + (lx + cw / 2 - dx) * q, h - 8], PURP + "1)");
  };

  /* ---------- Now building ---------- */

  /* market-sim: a limit order book, bids and asks around the mid, orders arriving and filling (illustrative) */
  DRAW.orderbook = function (c, t) {
    var o = setup(c), g = o.g, w = o.w, h = o.h, levels = 4, rowH = (h - 44) / (levels * 2), mid = 22 + levels * rowH, cx = w / 2;
    function depth(i, side) { return 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7 + side * 2.3 + t * 0.6 + Math.sin(t * 0.37 + i) * 0.8)); }
    for (var i = 0; i < levels; i++) {
      var ya = mid - (i + 1) * rowH, yb = mid + i * rowH;
      var da = depth(i, 1) * (w / 2 - 54), db = depth(i, 0) * (w / 2 - 54);
      g.fillStyle = PURP + (0.55 - i * 0.06) + ")"; g.fillRect(cx + 26, ya + 2, da, rowH - 4);
      g.fillStyle = GOLD + (0.6 - i * 0.07) + ")"; g.fillRect(cx - 26 - db, yb + 2, db, rowH - 4);
      text(g, (100.05 + i * 0.05).toFixed(2), cx, ya + rowH / 2, { align: "center", size: 9.5, color: PURP + "0.95)" });
      text(g, (99.95 - i * 0.05).toFixed(2), cx, yb + rowH / 2, { align: "center", size: 9.5, color: GOLD + "1)" });
    }
    ink(g, 0.5); g.setLineDash([3, 4]); line(g, 12, mid, w - 12, mid); g.setLineDash([]);
    text(g, "BID", 12, 12, { size: 9.5, color: GOLD + "1)" }); text(g, "ASK", w - 12, 12, { size: 9.5, align: "right", color: PURP + "1)" });
    var k = (t * 0.7) % 1, side = Math.floor(t * 0.7) % 2;
    var hitY = side ? mid + 2 : mid - rowH + 2;
    if (k > 0.92) { g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(side ? cx - 26 - 30 : cx + 26, hitY, 30, rowH - 4); }
    var sx = side ? w - 12 : 12, ex = side ? cx - 26 - 15 : cx + 26 + 15;
    packet(g, [sx + (ex - sx) * k, side ? mid + rowH / 2 : mid - rowH / 2], "rgba(255,255,255,0.95)");
    text(g, "illustrative order flow", w / 2, h - 10, { align: "center", size: 9, a: 0.45 });
  };

  /* Dibs: one category drops at 9 PM; each answer can be claimed by one person */
  DRAW.drop = function (c, t) {
    var o = setup(c), g = o.g, w = o.w, h = o.h, cols = 6, rows = 3, gap = 6, top = 34;
    var cw = (w - 24 - gap * (cols - 1)) / cols, ch = (h - top - 26 - gap * (rows - 1)) / rows;
    var n = cols * rows, cycle = (t * 1.6) % (n + 6), claimed = Math.floor(cycle);
    text(g, "9:00 PM ET · today's category drops", 12, 14, { size: 9.5, color: GOLD + "1)" });
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols), cI = i % cols, x = 12 + cI * (cw + gap), y = top + r * (ch + gap);
      var order = (i * 7) % n, got = order < claimed;
      g.strokeStyle = got ? GOLD + "0.95)" : INK + "0.35)"; g.lineWidth = 1; g.strokeRect(x, y, cw, ch);
      if (got) { g.fillStyle = GOLD + "0.16)"; g.fillRect(x, y, cw, ch); text(g, "\u2713", x + cw / 2, y + ch / 2, { align: "center", size: 11, color: GOLD + "1)" }); }
      else { g.fillStyle = INK + "0.12)"; g.fillRect(x + cw * 0.2, y + ch / 2 - 2, cw * 0.6, 4); }
    }
    text(g, "each answer: one owner, first come first served", 12, h - 10, { size: 9, a: 0.5 });
  };

  /* ashwa.builds: capture, prep, edit (Claude <-> Resolve over a Lua bridge), review, post; plus the research loop */
  DRAW.channel = function (c, t) {
    var o = setup(c), g = o.g, w = o.w, h = o.h, y = h * 0.46;
    var st = [["capture", "DSLR · mic"], ["prep", "Whisper · FFmpeg"], ["edit", "Claude ⇄ Resolve"], ["review", "me · Canva"], ["post", "Instagram"]];
    var n = st.length, pad = 14, bw = Math.min(78, (w - pad * 2) / n - 10), gap = (w - pad * 2 - bw * n) / (n - 1), bh = 30;
    var xs = st.map(function (_, i) { return pad + i * (bw + gap); });
    var active = Math.floor(t * 0.6) % n;
    st.forEach(function (s, i) {
      var x = xs[i], col = i === 2 ? GOLD : (i === 4 ? PURP : INK);
      g.strokeStyle = col + (i === active ? "1)" : "0.6)"); g.lineWidth = i === active ? 1.6 : 1; g.strokeRect(x, y - bh / 2, bw, bh); g.lineWidth = 1;
      if (i === active) { g.fillStyle = col + "0.12)"; g.fillRect(x, y - bh / 2, bw, bh); }
      text(g, s[0], x + bw / 2, y, { align: "center", size: 9.5, color: col + "1)" });
      if (i < n - 1) arrow(g, x + bw + 2, y, xs[i + 1] - 2, y, INK + "0.45)");
    });
    /* the active stage's tools, one at a time so nothing collides */
    var ax = Math.max(pad + 50, Math.min(w - pad - 50, xs[active] + bw / 2));
    text(g, st[active][1], ax, y - bh / 2 - 12, { align: "center", size: 9, color: (active === 2 ? GOLD : active === 4 ? PURP : INK) + "1)" });
    /* the bridge: packets bounce between Claude and Resolve inside the edit box */
    var ex = xs[2], q = (Math.sin(t * 3) + 1) / 2;
    packet(g, [ex + 8 + q * (bw - 16), y - bh / 2 + 5], GOLD + "1)");
    /* moving footage */
    var f = (t * 0.6) % 1, seg = Math.floor(f * (n - 1)), k = f * (n - 1) - seg;
    packet(g, [xs[seg] + bw + 2 + (xs[seg + 1] - xs[seg] - bw - 4) * k, y], "rgba(255,255,255,0.95)");
    /* research loop (testing): reference reels -> breakdown -> script and shot list -> capture */
    var ly = h - 22;
    g.strokeStyle = PURP + "0.55)"; g.setLineDash([3, 4]);
    g.beginPath(); g.moveTo(xs[4] + bw / 2, y + bh / 2 + 4); g.lineTo(xs[4] + bw / 2, ly); g.lineTo(xs[0] + bw / 2, ly); g.lineTo(xs[0] + bw / 2, y + bh / 2 + 4); g.stroke(); g.setLineDash([]);
    g.fillStyle = "rgba(6,9,16,1)"; var lab = "research loop · reference reels → breakdown → script + shot list";
    g.font = "8.5px " + (window.getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace");
    var tw = Math.min(g.measureText(lab).width + 10, w - 40); g.fillRect(w / 2 - tw / 2, ly - 6, tw, 12);
    text(g, w < 420 ? "research loop (testing)" : lab, w / 2, ly, { align: "center", size: 8.5, color: PURP + "1)" });
    var r = (t * 0.2) % 1; packet(g, [xs[4] + bw / 2 + (xs[0] - xs[4]) * r, ly], PURP + "1)");
  };

  /* Narrow screens: the same evidence pipeline, top to bottom */
  function pipelineTall(g, w, h, t) {
    var cx = w / 2, bw = w * 0.5, bh = h * 0.13;
    var ys = [h * 0.12, h * 0.34, h * 0.56];
    box(g, cx - bw / 2, ys[0], bw, bh, "53 source pages", { size: 10 });
    box(g, cx - bw / 2, ys[1], bw, bh, "567 evidence rows", { size: 10 });
    box(g, cx - bw / 2, ys[2], bw, bh, "validator + 166 tests", { size: 10, stroke: GOLD + "0.95)", color: GOLD + "1)" });
    arrow(g, cx, ys[0] + bh + 3, cx, ys[1] - 3, INK + "0.6)");
    arrow(g, cx, ys[1] + bh + 3, cx, ys[2] - 3, INK + "0.6)");
    var outs = ["map site", "Excel", "brief"], ow = (w - 40) / 3, oy = h * 0.8;
    outs.forEach(function (s, k) {
      var ox = 14 + k * (ow + 6);
      box(g, ox, oy, ow, 30, s, { size: 10, grow: false });
      g.strokeStyle = INK + "0.6)"; g.beginPath(); g.moveTo(cx, ys[2] + bh + 3); g.lineTo(cx, oy - 12); g.lineTo(ox + ow / 2, oy - 12); g.stroke();
      arrow(g, ox + ow / 2, oy - 12, ox + ow / 2, oy - 3, INK + "0.6)");
    });
    var f = (t * 0.3) % 1;
    packet(g, [cx, ys[0] + bh + (oy - ys[0] - bh) * f], f > 0.8 ? GOLD + "1)" : INK + "0.95)");
    text(g, "40 projects · 17 deals", 14, 16, { size: 10, a: 0.55 });
  }

  var figs = [];
  function boot() {
    document.querySelectorAll("canvas.bp").forEach(function (c) {
      var base = DRAW[c.dataset.fig] || BIZ[c.dataset.fig];
      if (!base) return;
      figs.push({ c: c, on: false, since: 0, hover: false, fn: function (cv, t) { base(cv, t); } });
    });
    if (!figs.length) return;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (items) {
        items.forEach(function (it) { figs.forEach(function (f) {
          if (f.c !== it.target) return;
          if (it.isIntersecting && !f.on) f.since = performance.now();
          f.on = it.isIntersecting;
          if (f.on) { drawOne(f, performance.now()); kick(); }
        }); });
      }, { rootMargin: "80px" });
      figs.forEach(function (f) { io.observe(f.c); });
    } else figs.forEach(function (f) { f.on = true; });
    /* Each drawing animates for a while after it comes into view (or while pointed at), then holds a still
       frame. Nothing loops forever, and nothing draws while off screen or in a hidden tab. */
    var RUN = 14000, running = false, last = 0;
    function drawOne(f, now) { if (f.c.offsetParent !== null) f.fn(f.c, calm ? 2 : now / 1000); }
    function drawAll(now) { figs.forEach(function (f) { if (f.on || calm) drawOne(f, now); }); }
    function live(f, now) { return f.on && (f.hover || now - f.since < RUN); }
    function loop(now) {
      if (document.hidden) { running = false; return; }
      var any = false;
      if (now - last > 33) { last = now; figs.forEach(function (f) { if (live(f, now)) { any = true; drawOne(f, now); } }); }
      else any = figs.some(function (f) { return live(f, now); });
      if (any) requestAnimationFrame(loop); else running = false;
    }
    function kick() { if (!calm && !running) { running = true; requestAnimationFrame(loop); } }
    figs.forEach(function (f) {
      var host = f.c.closest("figure, article") || f.c;
      host.addEventListener("pointerenter", function () { f.hover = true; kick(); });
      host.addEventListener("pointerleave", function () { f.hover = false; });
    });
    window.addEventListener("resize", function () { drawAll(performance.now()); });
    window.addEventListener("ap1:view", function () { setTimeout(function () { drawAll(performance.now()); }, 30); });
    window.addEventListener("ap1:figs", function () { drawAll(performance.now()); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });
    window.AP1Figs = { redraw: function () { drawAll(performance.now()); } };
    if (calm) { drawAll(0); return; }
    drawAll(performance.now());
    kick();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
