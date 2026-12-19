/* AP1: the die. Drawn procedurally on a 2D canvas, so it works with or without WebGL.
   Every block is a real project or role. u, v run 0..1 across the die (v downward). */
(function () {
  "use strict";

  var GOLD = "#E5B42B", PURPLE = "#8B67E0", WHITE = "#EDEDEF";

  var BLOCKS = [
    { id: "engine", side: "cs", u: 0.045, v: 0.045, w: 0.385, h: 0.47, name: "ENGINE.GPU", label: "LLM inference engine", kind: "cores" },
    { id: "cube", side: "cs", u: 0.045, v: 0.545, w: 0.18, h: 0.41, name: "CUBE.IMU", label: "Balancing cube", kind: "gyro" },
    { id: "unimate", side: "cs", u: 0.25, v: 0.545, w: 0.18, h: 0.41, name: "UNIMATE.NPU", label: "UniMate", kind: "neural" },
    { id: "tracker", side: "both", u: 0.46, v: 0.045, w: 0.105, h: 0.57, name: "DC.TRACKER", label: "Data centre deal tracker", kind: "sram" },
    { id: "sidecall", side: "both", u: 0.46, v: 0.645, w: 0.105, h: 0.31, name: "SIDECALL.SEC", label: "Sidecall", kind: "secure" },
    { id: "frc", side: "bba", u: 0.595, v: 0.045, w: 0.36, h: 0.29, name: "FRC.FUND", label: "FRC sponsorship", kind: "ledger" },
    { id: "policy", side: "bba", u: 0.595, v: 0.365, w: 0.36, h: 0.25, name: "POLICY.BUDGET", label: "Federal budget request", kind: "ledger2" },
    { id: "zebra", side: "bba", u: 0.595, v: 0.645, w: 0.17, h: 0.31, name: "ZEBRA.MKT", label: "Zebra Canada", kind: "bars" },
    { id: "sbafa", side: "bba", u: 0.785, v: 0.645, w: 0.17, h: 0.31, name: "SBAFA.ORG", label: "Business association", kind: "tree" }
  ];

  /* Traces data travels along, in die coordinates */
  var TRACES = [
    { side: "cs", pts: [[0.24, 0.515], [0.24, 0.53], [0.135, 0.53], [0.135, 0.545]] },
    { side: "cs", pts: [[0.24, 0.515], [0.24, 0.53], [0.34, 0.53], [0.34, 0.545]] },
    { side: "both", pts: [[0.43, 0.2], [0.445, 0.2], [0.445, 0.25], [0.46, 0.25]] },
    { side: "both", pts: [[0.43, 0.4], [0.445, 0.4], [0.445, 0.33], [0.46, 0.33]] },
    { side: "both", pts: [[0.565, 0.15], [0.58, 0.15], [0.58, 0.19], [0.595, 0.19]] },
    { side: "both", pts: [[0.565, 0.47], [0.58, 0.47], [0.58, 0.49], [0.595, 0.49]] },
    { side: "both", pts: [[0.5125, 0.615], [0.5125, 0.645]] },
    { side: "cs", pts: [[0.43, 0.75], [0.46, 0.75]] },
    { side: "bba", pts: [[0.565, 0.8], [0.595, 0.8]] },
    { side: "bba", pts: [[0.775, 0.615], [0.775, 0.63], [0.68, 0.63], [0.68, 0.645]] },
    { side: "bba", pts: [[0.775, 0.615], [0.775, 0.63], [0.87, 0.63], [0.87, 0.645]] },
    { side: "bba", pts: [[0.775, 0.335], [0.775, 0.365]] },
    { side: "cs", pts: [[0.02, 0.3], [0.045, 0.3]] },
    { side: "bba", pts: [[0.955, 0.5], [0.98, 0.5]] }
  ];

  function rnd(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }

  function tint(side, a) {
    var c = side === "cs" ? [229, 180, 43] : side === "bba" ? [139, 103, 224] : [237, 237, 239];
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  }

  function drawBlock(g, b, S, R) {
    var x = b.u * S, y = b.v * S, w = b.w * S, h = b.h * S;
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = "#101116"; g.fillRect(x, y, w, h);
    var i, j, k;
    if (b.kind === "cores") {
      var cols = 4, rows = 4, pad = S * 0.008, cw = (w - pad * (cols + 1)) / cols, ch = (h - pad * (rows + 1)) / rows;
      for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
        var cx = x + pad + i * (cw + pad), cy = y + pad + j * (ch + pad);
        g.fillStyle = "#17181F"; g.fillRect(cx, cy, cw, ch);
        for (k = 0; k < 26; k++) {
          g.fillStyle = tint("cs", 0.05 + R() * 0.22);
          g.fillRect(cx + R() * cw * 0.9, cy + R() * ch * 0.9, cw * (0.05 + R() * 0.3), ch * (0.02 + R() * 0.08));
        }
        g.strokeStyle = tint("cs", 0.35); g.lineWidth = S * 0.0012; g.strokeRect(cx, cy, cw, ch);
        g.fillStyle = tint("cs", 0.55); g.fillRect(cx + cw * 0.08, cy + ch * 0.08, cw * 0.18, ch * 0.18);
      }
    } else if (b.kind === "gyro") {
      var gx = x + w / 2, gy = y + h * 0.5;
      for (i = 1; i <= 9; i++) {
        g.strokeStyle = tint("cs", 0.12 + (i % 3 === 0 ? 0.3 : 0.05)); g.lineWidth = S * 0.0016;
        g.beginPath(); g.arc(gx, gy, Math.min(w, h) * 0.05 * i, 0, Math.PI * 2); g.stroke();
      }
      for (i = 0; i < 3; i++) {
        g.strokeStyle = tint("cs", 0.5); g.beginPath();
        g.ellipse(gx, gy, w * 0.44, w * 0.12, i * Math.PI / 3, 0, Math.PI * 2); g.stroke();
      }
    } else if (b.kind === "neural") {
      var nx = 6, ny = 12;
      for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) {
        var px = x + w * (i + 0.5) / nx, py = y + h * (j + 0.5) / ny;
        if (i < nx - 1) { g.strokeStyle = tint("cs", 0.06 + R() * 0.12); g.lineWidth = S * 0.0008; g.beginPath(); g.moveTo(px, py); g.lineTo(x + w * (i + 1.5) / nx, y + h * (Math.floor(R() * ny) + 0.5) / ny); g.stroke(); }
        g.fillStyle = tint("cs", 0.3 + R() * 0.5); g.beginPath(); g.arc(px, py, S * 0.0035, 0, Math.PI * 2); g.fill();
      }
    } else if (b.kind === "sram") {
      var cell = S * 0.0065;
      for (i = 0; i * cell < w; i++) for (j = 0; j * cell < h; j++) {
        g.fillStyle = (i + j) % 2 ? "rgba(237,237,239,0.07)" : "rgba(237,237,239,0.13)";
        if (R() < 0.04) g.fillStyle = "rgba(229,180,43,0.5)";
        else if (R() < 0.04) g.fillStyle = "rgba(139,103,224,0.55)";
        g.fillRect(x + i * cell + 1, y + j * cell + 1, cell - 2, cell - 2);
      }
    } else if (b.kind === "secure") {
      for (i = 0; i < 14; i++) {
        g.strokeStyle = "rgba(237,237,239," + (0.08 + (i % 4 === 0 ? 0.25 : 0)) + ")"; g.lineWidth = S * 0.0012;
        g.strokeRect(x + i * w * 0.033, y + i * h * 0.033, w - i * w * 0.066, h - i * h * 0.066);
      }
    } else if (b.kind === "ledger" || b.kind === "ledger2") {
      var rowsN = b.kind === "ledger" ? 22 : 18;
      for (j = 0; j < rowsN; j++) {
        var ly = y + h * (j + 0.5) / rowsN;
        g.fillStyle = tint("bba", 0.08); g.fillRect(x + w * 0.04, ly - 0.5, w * 0.92, 1.2);
        var segs = 2 + Math.floor(R() * 4), off = x + w * 0.06;
        for (k = 0; k < segs; k++) {
          var sw = w * (0.05 + R() * 0.18);
          g.fillStyle = tint("bba", 0.15 + R() * 0.4); g.fillRect(off, ly - h * 0.012, sw, h * 0.022);
          off += sw + w * 0.03;
        }
        g.fillStyle = tint("bba", 0.5); g.fillRect(x + w * 0.82, ly - h * 0.012, w * (0.04 + R() * 0.08), h * 0.022);
      }
    } else if (b.kind === "bars") {
      for (i = 0; i < 9; i++) {
        var bh = h * (0.2 + R() * 0.65);
        g.fillStyle = tint("bba", 0.2 + i * 0.05); g.fillRect(x + w * (0.08 + i * 0.095), y + h * 0.92 - bh, w * 0.06, bh);
      }
    } else if (b.kind === "tree") {
      function branch(bx, by, len, ang, d) {
        if (d > 5) return;
        var ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
        g.strokeStyle = tint("bba", 0.55 - d * 0.07); g.lineWidth = S * 0.0016; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
        g.fillStyle = tint("bba", 0.7); g.beginPath(); g.arc(ex, ey, S * 0.0026, 0, Math.PI * 2); g.fill();
        branch(ex, ey, len * 0.72, ang - 0.45, d + 1); branch(ex, ey, len * 0.72, ang + 0.45, d + 1);
      }
      branch(x + w / 2, y + h * 0.93, h * 0.26, -Math.PI / 2, 0);
    }
    g.restore();
    g.strokeStyle = tint(b.side, 0.55); g.lineWidth = S * 0.0018; g.strokeRect(x, y, w, h);
    g.fillStyle = tint(b.side, 0.85);
    g.font = "500 " + Math.round(S * 0.0125) + "px 'Geist Mono', ui-monospace, Menlo, monospace";
    g.textBaseline = "top";
    g.fillText(b.name, x + S * 0.006, y + h - S * 0.019);
  }

  /* Draws the die into a square canvas of side S */
  function drawDie(S, opts) {
    opts = opts || {};
    var c = document.createElement("canvas");
    c.width = c.height = S;
    var g = c.getContext("2d");
    var R = rnd(7);
    var grd = g.createLinearGradient(0, 0, S, S);
    grd.addColorStop(0, "#0C0D12"); grd.addColorStop(0.5, "#14151C"); grd.addColorStop(1, "#0A0B0F");
    g.fillStyle = grd; g.fillRect(0, 0, S, S);
    /* Fine background logic: thousands of tiny cells */
    for (var i = 0; i < 9000; i++) {
      g.fillStyle = "rgba(255,255,255," + (0.012 + R() * 0.03) + ")";
      g.fillRect(R() * S, R() * S, S * (0.002 + R() * 0.008), S * 0.0016);
    }
    /* Seal ring */
    g.strokeStyle = "rgba(237,237,239,0.22)"; g.lineWidth = S * 0.004; g.strokeRect(S * 0.012, S * 0.012, S * 0.976, S * 0.976);
    g.strokeStyle = "rgba(237,237,239,0.08)"; g.lineWidth = S * 0.002; g.strokeRect(S * 0.022, S * 0.022, S * 0.956, S * 0.956);
    /* Traces */
    TRACES.forEach(function (t) {
      g.strokeStyle = tint(t.side, 0.45); g.lineWidth = S * 0.0035; g.lineJoin = "round";
      g.beginPath();
      t.pts.forEach(function (p, k) { if (k) g.lineTo(p[0] * S, p[1] * S); else g.moveTo(p[0] * S, p[1] * S); });
      g.stroke();
    });
    BLOCKS.forEach(function (b) { drawBlock(g, b, S, R); });
    /* Die markings */
    g.fillStyle = "rgba(237,237,239,0.45)";
    g.font = "500 " + Math.round(S * 0.012) + "px 'Geist Mono', ui-monospace, Menlo, monospace";
    g.fillText("AP1  ·  CS × BBA  ·  WATERLOO / LAURIER", S * 0.045, S * 0.975);
    if (opts.labels) {
      var names = (window.SITE && window.SITE.chip && window.SITE.chip.blocks) || {};
      BLOCKS.forEach(function (b) {
        if (names[b.id]) b.label = names[b.id];
        var size = S * 0.022, maxW = b.w * S * 0.9;
        g.font = "600 " + Math.round(size) + "px Geist, Arial, sans-serif";
        while (g.measureText(b.label).width > maxW && size > S * 0.009) { size *= 0.92; g.font = "600 " + Math.round(size) + "px Geist, Arial, sans-serif"; }
        var tw = g.measureText(b.label).width;
        g.fillStyle = "rgba(0,0,0,0.72)"; g.fillRect(b.u * S + S * 0.006, b.v * S + S * 0.008, tw + S * 0.01, size * 1.35);
        g.fillStyle = b.side === "cs" ? GOLD : b.side === "bba" ? PURPLE : WHITE;
        g.fillText(b.label, b.u * S + S * 0.011, b.v * S + S * 0.012);
      });
    }
    return c;
  }

  window.AP1 = { BLOCKS: BLOCKS, TRACES: TRACES, drawDie: drawDie };
})();
