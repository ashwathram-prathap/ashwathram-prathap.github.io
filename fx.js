/* Full-screen moments for the achievements.
   overclock(): a clock signal races across the screen and the frequency readout climbs.
   complete():  gold traces from the left and purple from the right route into one die
                that lights up, when every achievement except the secret is unlocked. */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var cv = null, g = null, W = 0, H = 0, running = null;
  var MONO = (getComputedStyle(root).getPropertyValue("--mono") || "ui-monospace, monospace").trim();

  function canvas() {
    if (!cv) {
      cv = document.createElement("canvas"); cv.className = "fx-cv"; cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv); g = cv.getContext("2d");
    }
    var d = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    cv.classList.add("on");
  }
  function play(dur, draw) {
    if (calm) return;
    canvas();
    var t0 = performance.now(), id = {};
    running = id;
    function f(now) {
      if (running !== id) return;
      var t = (now - t0) / 1000;
      g.clearRect(0, 0, W, H);
      if (t > dur) { cv.classList.remove("on"); return; }
      draw(t, dur);
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function env(t, a, b, fi, fo) { return Math.max(0, Math.min(1, (t - a) / fi, (b - t) / fo)); }

  function overclock() {
    root.classList.remove("oc"); void root.offsetWidth; root.classList.add("oc");
    setTimeout(function () { root.classList.remove("oc"); }, 2600);
    if (window.AP1Cursor) setTimeout(function () { window.AP1Cursor.burst(); }, 900);
    play(2.8, function (t, dur) {
      var a = env(t, 0, dur, 0.12, 0.5);
      /* dim and tint */
      g.fillStyle = "rgba(3,4,8," + (0.86 * a) + ")"; g.fillRect(0, 0, W, H);
      /* scan line */
      var sy = ease(t / 0.55) * H;
      if (t < 0.6) {
        var gr = g.createLinearGradient(0, sy - 80, 0, sy);
        gr.addColorStop(0, "rgba(229,180,43,0)"); gr.addColorStop(1, "rgba(229,180,43,0.35)");
        g.fillStyle = gr; g.fillRect(0, sy - 80, W, 80);
        g.fillStyle = "#E5B42B"; g.fillRect(0, sy, W, 2);
      }
      /* clock signal: period shrinks as it overclocks */
      var cy = H * 0.62, amp = Math.min(34, H * 0.05), head = ease((t - 0.2) / 1.4) * W;
      g.lineWidth = 2; g.beginPath();
      var x = 0, hi = true, per = 120;
      g.moveTo(0, cy + amp);
      while (x < head) {
        var nx = Math.min(head, x + per / 2), y = hi ? cy - amp : cy + amp;
        g.lineTo(x, y); g.lineTo(nx, y);
        x = nx; hi = !hi; per = Math.max(6, per * 0.93);
      }
      var lg = g.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, "rgba(229,180,43," + a + ")"); lg.addColorStop(1, "rgba(160,128,240," + a + ")");
      g.strokeStyle = lg; g.stroke(); g.lineWidth = 1;
      if (head > 0 && head < W) { g.fillStyle = "#fff"; g.beginPath(); g.arc(head, cy, 3, 0, Math.PI * 2); g.fill(); }
      /* readout */
      var ghz = 3.2 + 3.2 * ease((t - 0.3) / 1.5);
      var jit = t < 1.9 ? (Math.random() - 0.5) * 3 : 0;
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "600 11px " + MONO; g.fillStyle = "rgba(229,180,43," + a + ")";
      g.fillText("AP1 · OVERCLOCK", W / 2, H * 0.36);
      g.font = "700 " + Math.min(84, W * 0.11) + "px " + MONO; g.fillStyle = "rgba(255,255,255," + a + ")";
      g.fillText(ghz.toFixed(2) + " GHz", W / 2 + jit, H * 0.46);
      g.font = "11px " + MONO; g.fillStyle = "rgba(196,214,245," + (0.7 * a) + ")";
      g.fillText(t < 1.9 ? "raising the clock" : "stable", W / 2, H * 0.53);
    });
  }

  function complete(secretFound) {
    var paths = [];
    function route(side, i, n) {
      var y0 = H * (0.18 + 0.64 * (i + 0.5) / n), x0 = side < 0 ? 0 : W;
      var cx = W / 2 + side * 64, cy = H / 2 - 40 + (i - (n - 1) / 2) * (80 / n);
      var mid = W / 2 + side * (120 + (i % 3) * 50 + Math.random() * 60);
      return [[x0, y0], [mid, y0], [mid, cy], [cx, cy]];
    }
    for (var i = 0; i < 6; i++) { paths.push({ p: route(-1, i, 6), c: "229,180,43", d: i * 0.08 }); paths.push({ p: route(1, i, 6), c: "160,128,240", d: 0.04 + i * 0.08 }); }
    paths.forEach(function (q) { var L = 0; for (var k = 1; k < q.p.length; k++) L += Math.abs(q.p[k][0] - q.p[k - 1][0]) + Math.abs(q.p[k][1] - q.p[k - 1][1]); q.L = L; });
    if (window.AP1Cursor) setTimeout(function () { window.AP1Cursor.burst(W / 2, H / 2); }, 1500);
    play(4.4, function (t, dur) {
      var a = env(t, 0, dur, 0.2, 0.7);
      g.fillStyle = "rgba(3,4,8," + (0.88 * a) + ")"; g.fillRect(0, 0, W, H);
      paths.forEach(function (q) {
        var k = ease((t - q.d) / 1.2), want = k * q.L, run = 0;
        g.strokeStyle = "rgba(" + q.c + "," + a + ")"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(q.p[0][0], q.p[0][1]);
        var hx = q.p[0][0], hy = q.p[0][1];
        for (var s = 1; s < q.p.length; s++) {
          var A = q.p[s - 1], B = q.p[s], seg = Math.abs(B[0] - A[0]) + Math.abs(B[1] - A[1]);
          if (run + seg >= want) { var f = seg ? (want - run) / seg : 0; hx = A[0] + (B[0] - A[0]) * f; hy = A[1] + (B[1] - A[1]) * f; g.lineTo(hx, hy); break; }
          g.lineTo(B[0], B[1]); hx = B[0]; hy = B[1]; run += seg;
        }
        g.stroke(); g.lineWidth = 1;
        g.fillStyle = "rgba(255,255,255," + a + ")"; g.fillRect(hx - 2, hy - 2, 4, 4);
      });
      /* the die */
      var lit = ease((t - 1.3) / 0.5), s = 128;
      g.strokeStyle = "rgba(196,214,245," + a + ")"; g.lineWidth = 1.5;
      g.strokeRect(W / 2 - s / 2, H / 2 - 40 - s / 2, s, s); g.lineWidth = 1;
      if (lit > 0) {
        g.save(); g.beginPath(); g.rect(W / 2 - s / 2, H / 2 - 40 - s / 2, s, s); g.clip();
        g.fillStyle = "rgba(229,180,43," + (0.85 * lit * a) + ")";
        g.beginPath(); g.moveTo(W / 2 - s / 2, H / 2 - 40 - s / 2); g.lineTo(W / 2 + s / 2, H / 2 - 40 - s / 2); g.lineTo(W / 2 - s / 2, H / 2 - 40 + s / 2); g.fill();
        g.fillStyle = "rgba(139,103,224," + (0.85 * lit * a) + ")";
        g.beginPath(); g.moveTo(W / 2 + s / 2, H / 2 - 40 - s / 2); g.lineTo(W / 2 + s / 2, H / 2 - 40 + s / 2); g.lineTo(W / 2 - s / 2, H / 2 - 40 + s / 2); g.fill();
        g.restore();
        g.shadowColor = "rgba(229,180,43,0.8)"; g.shadowBlur = 40 * lit;
        g.strokeStyle = "rgba(255,255,255," + (lit * a) + ")"; g.strokeRect(W / 2 - s / 2, H / 2 - 40 - s / 2, s, s); g.shadowBlur = 0;
      }
      var ta = env(t, 1.6, dur, 0.4, 0.7);
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "600 " + Math.min(38, W * 0.07) + "px " + (getComputedStyle(document.body).fontFamily);
      g.fillStyle = "rgba(255,255,255," + ta + ")"; g.fillText("Every block lit.", W / 2, H / 2 + 70);
      g.font = "12px " + MONO; g.fillStyle = "rgba(196,214,245," + (0.8 * ta) + ")";
      g.fillText(secretFound ? "You've seen the whole site, secret included." : "You've seen the whole site. One secret left.", W / 2, H / 2 + 104);
    });
  }

  window.AP1FX = { overclock: overclock, complete: complete };
})();
