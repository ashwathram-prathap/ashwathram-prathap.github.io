/* Full-screen moments for the achievements.
   overclock(): a clock signal races across the screen and the frequency readout climbs.
   complete():  gold traces from the left and purple from the right route into one die
                that lights up, when every achievement except the secret is unlocked. */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("simple");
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
    window.dispatchEvent(new Event("ap1:overclock"));
    var t0 = performance.now(), id = {};
    running = id;
    function f(now) {
      if (running !== id) return;
      var t = (now - t0) / 1000;
      g.clearRect(0, 0, W, H);
      if (t > dur) { cv.classList.remove("on"); cv.classList.remove("soft"); return; }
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

  function io(x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  function complete(secretFound) {
    if (calm) return;
    canvas();
    var S = Math.round(Math.min(150, Math.min(W, H) * 0.22));   /* die size */
    var cx = W / 2, cy = H / 2 - S * 0.35, L = cx - S / 2, T = cy - S / 2;
    var N = 5, paths = [];
    /* Non-crossing fan-in: entries are spread down the screen edge, pins evenly down the die edge,
       and the outer traces bend closer to the die than the inner ones, so no line crosses another. */
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 0; i < N; i++) {
        var ey = H * 0.16 + (H * 0.68) * (i / (N - 1));
        var py = T + S * (0.18 + 0.64 * (i / (N - 1)));
        var bend = Math.abs(i - (N - 1) / 2);
        var edgeX = side < 0 ? L : L + S;
        var bx = edgeX + side * (34 + ((N - 1) / 2 - bend) * 26);
        var x0 = side < 0 ? 0 : W;
        var pts = [[x0, ey], [bx, ey], [bx, py], [edgeX, py]];
        var len = 0;
        for (var k = 1; k < pts.length; k++) len += Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
        paths.push({ p: pts, len: len, c: side < 0 ? "229,180,43" : "160,128,240", d: bend * 0.12 });
      }
    }
    function head(q, want) {
      var run = 0, A, B, seg, f;
      g.beginPath(); g.moveTo(q.p[0][0], q.p[0][1]);
      for (var s = 1; s < q.p.length; s++) {
        A = q.p[s - 1]; B = q.p[s]; seg = Math.abs(B[0] - A[0]) + Math.abs(B[1] - A[1]);
        if (run + seg >= want) { f = seg ? (want - run) / seg : 0; var hx = A[0] + (B[0] - A[0]) * f, hy = A[1] + (B[1] - A[1]) * f; g.lineTo(hx, hy); return [hx, hy]; }
        g.lineTo(B[0], B[1]); run += seg;
      }
      return q.p[q.p.length - 1];
    }
    cv.classList.add("soft");
    var landed = false;
    play(4.6, function (t, dur) {
      var a = io(Math.min(t / 0.45, (dur - t) / 0.6));
      g.fillStyle = "rgba(3,4,8," + (0.82 * a) + ")"; g.fillRect(0, 0, W, H);
      if (dur - t < 0.65) cv.classList.remove("soft");
      /* traces */
      paths.forEach(function (q) {
        var k = io((t - 0.2 - q.d) / 1.15), hp;
        if (k <= 0) return;
        g.lineCap = "round"; g.lineJoin = "round";
        g.strokeStyle = "rgba(" + q.c + "," + (0.18 * a) + ")"; g.lineWidth = 5; hp = head(q, k * q.len); g.stroke();
        g.strokeStyle = "rgba(" + q.c + "," + (0.95 * a) + ")"; g.lineWidth = 1.5; head(q, k * q.len); g.stroke();
        if (k < 1) {
          var gl = g.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], 10);
          gl.addColorStop(0, "rgba(255,255,255," + a + ")"); gl.addColorStop(1, "rgba(" + q.c + ",0)");
          g.fillStyle = gl; g.fillRect(hp[0] - 10, hp[1] - 10, 20, 20);
        }
      });
      g.lineWidth = 1;
      /* die: outline draws in, then a diagonal wipe fills it, then one pulse */
      var o = io((t - 0.35) / 0.6);
      g.strokeStyle = "rgba(196,214,245," + (0.9 * a * o) + ")"; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect ? g.roundRect(L, T, S, S, 6) : g.rect(L, T, S, S); g.stroke(); g.lineWidth = 1;
      var fill = io((t - 1.25) / 0.55);
      if (fill > 0) {
        if (!landed) { landed = true; if (window.AP1Cursor) window.AP1Cursor.burst(cx, cy); }
        g.save(); g.beginPath(); g.roundRect ? g.roundRect(L, T, S, S, 6) : g.rect(L, T, S, S); g.clip();
        var reach = fill * 2 * S;
        g.beginPath(); g.moveTo(L, T); g.lineTo(L + Math.min(reach, S), T); g.lineTo(L, T + Math.min(reach, S)); g.closePath();
        g.fillStyle = "rgba(229,180,43," + (0.9 * a) + ")"; g.fill();
        g.beginPath(); g.moveTo(L + S, T + S); g.lineTo(L + S - Math.min(reach, S), T + S); g.lineTo(L + S, T + S - Math.min(reach, S)); g.closePath();
        g.fillStyle = "rgba(139,103,224," + (0.9 * a) + ")"; g.fill();
        g.fillStyle = "rgba(255,255,255," + (0.9 * a * fill) + ")"; g.font = "600 " + Math.round(S * 0.16) + "px " + MONO;
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AP1", cx, cy);
        g.restore();
        var pulse = Math.max(0, 1 - Math.abs(t - 1.85) / 0.45);
        if (pulse > 0) {
          g.strokeStyle = "rgba(255,255,255," + (0.5 * pulse * a) + ")";
          var grow = (1 - pulse) * 26;
          g.beginPath(); g.roundRect ? g.roundRect(L - grow, T - grow, S + grow * 2, S + grow * 2, 6 + grow) : g.rect(L - grow, T - grow, S + grow * 2, S + grow * 2); g.stroke();
        }
      }
      /* text rises in under the die */
      var ta = io((t - 1.75) / 0.5) * a, rise = (1 - io((t - 1.75) / 0.5)) * 14;
      if (ta > 0) {
        g.textAlign = "center"; g.textBaseline = "middle";
        g.font = "700 " + Math.round(Math.min(40, W * 0.075)) + "px " + getComputedStyle(document.body).fontFamily;
        g.fillStyle = "rgba(255,255,255," + ta + ")"; g.fillText("Every block lit.", cx, T + S + 56 + rise);
        g.font = "13px " + MONO; g.fillStyle = "rgba(196,214,245," + (0.8 * ta) + ")";
        g.fillText(secretFound ? "You've seen the whole site, secret included." : "You've seen the whole site. One secret left.", cx, T + S + 90 + rise);
      }
    });
  }

  function dismiss() { running = null; if (cv) { cv.classList.remove("on"); cv.classList.remove("soft"); } root.classList.remove("oc"); }
  window.AP1FX = { dismiss: dismiss, overclock: overclock, complete: complete };
})();
