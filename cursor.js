/* Cursors, one per view, drawn on one canvas.
   Engineer: full-screen CAD crosshair with edge rulers; over anything clickable it
             dimensions the element (width and height lines) like a drawing.
   Business: a live sparkline trails the cursor, charting your own vertical movement,
             with a running change readout; over links it becomes a labelled disc.
   Both:     two cores, gold and purple, orbit the pointer and spread with speed;
             over links they split to opposite corners and bracket the target.
   Mouse and trackpad only; touch keeps the system behaviour. */
(function () {
  "use strict";
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (document.documentElement.classList.contains("simple")) return;
  var pref = null; try { pref = localStorage.getItem("ap1-cursor"); } catch (e) {}
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  var cv = document.createElement("canvas");
  cv.className = "cur-cv"; cv.setAttribute("aria-hidden", "true");
  var tag = document.createElement("span");
  tag.className = "cur-tag"; tag.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv); document.body.appendChild(tag);
  var enabled = pref !== "system" && !calm;
  function setOn(v) { root.classList.toggle("cur-on", !!v); if (!v) { cv.classList.remove("show"); tag.classList.remove("show"); } }
  setOn(enabled);
  var g = cv.getContext("2d"), W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener("resize", size);

  var GOLD = "229,180,43", PURP = "160,128,240", INK = "196,214,245", IVORY = "241,236,226";
  var mx = -200, my = -200, px = mx, py = my, vx = 0, vy = 0, speed = 0, seen = false;
  var target = null, hot = 0, R = { x: 0, y: 0, w: 0, h: 0 };
  var hist = [], ang = 0, coreA = [], coreB = [], fx = [], label = "";
  var SEL = "a, button, [role='button'], .lens-btn, .dock-btn, summary, label, select";

  /* A label only where it adds something the link text doesn't say: where it goes */
  function describe(t) {
    if (!t) return "";
    if (t.dataset && t.dataset.cursor) return t.dataset.cursor;
    if (t.tagName === "A") {
      var href = t.getAttribute("href") || "";
      if (href.indexOf("mailto:") === 0) return "Email";
      if (/\.pdf$/i.test(href)) return "PDF";
      if (href.charAt(0) === "#") return "";
      if (/github\.com/.test(href)) return "Code ↗";
      return "Opens ↗";
    }
    return "";
  }
  function rectOf(t) {
    /* multi-line links: bracket from the first line's start to the last line's end */
    var rs = t.getClientRects(), a = rs[0], b = rs[rs.length - 1];
    if (!a) { var r = t.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }
    return { left: Math.min(a.left, b.left), top: a.top, right: Math.max(a.right, b.right), bottom: b.bottom };
  }

  var moved = false;
  addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") { if (seen) { seen = false; setOn(false); } return; }
    if (!enabled) return;
    if (!root.classList.contains("cur-on")) setOn(true);
    mx = e.clientX; my = e.clientY; moved = true;
    if (!seen) { seen = true; px = mx; py = my; cv.classList.add("show"); }
  }, { passive: true });
  /* a touch on a hybrid device hands control back to the system pointer until the mouse moves again */
  addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") { seen = false; setOn(false); } }, { passive: true });
  addEventListener("blur", function () { seen = false; setOn(false); });
  document.addEventListener("pointerover", function (e) {
    var t = e.target.closest ? e.target.closest(SEL) : null;
    if (t !== target) { target = t; label = describe(t); tag.textContent = label; }
  });
  document.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" || e.pointerType === "pen") click(mx, my, 1); });
  root.addEventListener("mouseleave", function () { seen = false; cv.classList.remove("show"); tag.classList.remove("show"); });

  function click(x, y, power) {
    var lens = root.dataset.lens || "all";
    if (lens === "tech") fx.push({ k: "sq", x: x, y: y, t: 0 });
    else if (lens === "biz") fx.push({ k: "ring", x: x, y: y, t: 0 });
    var n = lens === "all" ? 14 * power : 6 * power;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = (60 + Math.random() * 160) * (power > 1 ? 2 : 1);
      fx.push({ k: "spark", x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, c: lens === "tech" ? INK : (i % 2 ? GOLD : PURP), life: 0.5 + Math.random() * 0.5 });
    }
  }
  window.AP1Cursor = {
    burst: function (x, y) { if (enabled) click(x == null ? (seen ? mx : W / 2) : x, y == null ? (seen ? my : H / 2) : y, 4); },
    enable: function (v) { enabled = !!v && !calm; seen = false; setOn(enabled); }
  };

  function lerp(a, b, k) { return a + (b - a) * k; }
  function dash(x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

  function drawTech(dt) {
    var fade = 1 - hot * 0.75;
    /* full-screen hairlines with a gap around the pointer */
    g.strokeStyle = "rgba(" + INK + "," + (0.16 * fade) + ")"; g.lineWidth = 1; g.setLineDash([2, 5]);
    dash(0, my + 0.5, mx - 14, my + 0.5); dash(mx + 14, my + 0.5, W, my + 0.5);
    dash(mx + 0.5, 0, mx + 0.5, my - 14); dash(mx + 0.5, my + 14, mx + 0.5, H);
    g.setLineDash([]);
    /* edge rulers near the pointer */
    g.strokeStyle = "rgba(" + INK + "," + (0.55 * fade) + ")";
    var ox = Math.round(mx / 10) * 10, oy = Math.round(my / 10) * 10;
    for (var i = -8; i <= 8; i++) {
      var a = 1 - Math.abs(i) / 9, L = (i % 5 === 0 ? 9 : 5);
      g.globalAlpha = a; dash(ox + i * 10 + 0.5, H, ox + i * 10 + 0.5, H - L); dash(W, oy + i * 10 + 0.5, W - L, oy + i * 10 + 0.5);
    }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(" + GOLD + "," + fade + ")"; g.fillRect(mx - 3, H - 14, 6, 3); g.fillRect(W - 14, my - 3, 3, 6);
    /* pointer */
    g.strokeStyle = "rgba(" + INK + ",0.95)"; g.strokeRect(mx - 4.5, my - 4.5, 9, 9);
    g.fillStyle = "#E5B42B"; g.fillRect(mx - 1, my - 1, 2, 2);
    g.font = "10px " + mono; g.fillStyle = "rgba(143,166,204," + (0.9 * fade) + ")"; g.textAlign = "left"; g.textBaseline = "top";
    g.fillText("x " + Math.round(mx + scrollX) + "  y " + Math.round(my + scrollY), mx + 12, my + 10);
    /* dimensions on the hovered element */
    if (hot > 0.02) {
      g.globalAlpha = hot;
      g.strokeStyle = "#E5B42B"; g.lineWidth = 1.5;
      var b = 9, x = R.x, y = R.y, w = R.w, h = R.h;
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (c) {
        g.beginPath(); g.moveTo(c[0] + c[2] * b, c[1]); g.lineTo(c[0], c[1]); g.lineTo(c[0], c[1] + c[3] * b); g.stroke();
      });
      g.lineWidth = 1; g.strokeStyle = "rgba(" + INK + ",0.8)"; g.fillStyle = "rgba(" + INK + ",0.95)";
      var dy = y > 40 ? y - 12 : y + h + 12;
      dash(x, dy, x + w, dy); dash(x, dy - 4, x, dy + 4); dash(x + w, dy - 4, x + w, dy + 4);
      var wt = Math.round(w - 12) + " px", tw = g.measureText(wt).width + 8;
      var wx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, x + w / 2));
      g.fillStyle = "rgba(6,9,16,0.95)"; g.fillRect(wx - tw / 2, dy - 6, tw, 12);
      g.fillStyle = "#C4D6F5"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(wt, wx, dy);
      var dx = x > 40 ? x - 12 : x + w + 12;
      dash(dx, y, dx, y + h); dash(dx - 4, y, dx + 4, y); dash(dx - 4, y + h, dx + 4, y + h);
      g.save(); g.translate(dx, y + h / 2); g.rotate(-Math.PI / 2);
      var ht = Math.round(h - 12) + " px", hw = g.measureText(ht).width + 6;
      g.fillStyle = "rgba(6,9,16,0.95)"; g.fillRect(-hw / 2, -6, hw, 12); g.fillStyle = "#C4D6F5"; g.fillText(ht, 0, 0); g.restore();
      g.globalAlpha = 1;
    }
  }

  function drawBiz(dt) {
    var N = hist.length, chartW = 86, step = chartW / 40;
    var calmK = 1 - hot;
    if (N > 2 && calmK > 0.02) {
      g.globalAlpha = calmK;
      /* sparkline: newest point at the cursor, older points to the left */
      var pts = [];
      for (var i = N - 1, j = 0; i >= 0 && j < 40; i--, j++) {
        var yy = Math.max(-24, Math.min(24, (hist[i] - my) * 0.35));
        pts.push([mx - j * step, my + yy]);
      }
      var grd = g.createLinearGradient(mx - chartW, 0, mx, 0);
      grd.addColorStop(0, "rgba(" + PURP + ",0)"); grd.addColorStop(1, "rgba(" + PURP + ",0.22)");
      g.beginPath(); g.moveTo(pts[0][0], my + 26);
      pts.forEach(function (p) { g.lineTo(p[0], p[1]); });
      g.lineTo(pts[pts.length - 1][0], my + 26); g.closePath(); g.fillStyle = grd; g.fill();
      var lg = g.createLinearGradient(mx - chartW, 0, mx, 0);
      lg.addColorStop(0, "rgba(" + PURP + ",0)"); lg.addColorStop(1, "rgba(185,162,238,1)");
      g.beginPath(); pts.forEach(function (p, k) { if (k) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.strokeStyle = lg; g.lineWidth = 1.4; g.stroke(); g.lineWidth = 1;
      /* baseline and readout */
      g.strokeStyle = "rgba(" + IVORY + ",0.15)"; g.setLineDash([2, 3]); dash(mx - chartW, my + 26.5, mx, my + 26.5); g.setLineDash([]);
      var chg = N > 39 ? (hist[N - 40] - hist[N - 1]) / 10 : 0;
      g.font = "600 10px " + mono; g.textAlign = "left"; g.textBaseline = "middle";
      g.fillStyle = chg >= 0 ? "#7FD6A4" : "#F08A8A";
      g.fillText("you " + (chg >= 0 ? "▲ " : "▼ ") + Math.abs(chg).toFixed(1), mx + 10, my - 10);
      g.globalAlpha = 1;
    }
    /* head */
    var r = lerp(3.5, 9, hot);
    var hx = mx, hy = my;
    if (hot > 0.02) { var ox = mx + 60 > W - 24 ? -44 : 44, oy = my + 34 > H - 24 ? -22 : 22; hx = lerp(mx, mx + ox, hot); hy = lerp(my, my + oy, hot); bizDisc.x = hx; bizDisc.y = hy; }
    g.beginPath(); g.arc(mx, my, r, 0, Math.PI * 2);
    if (hot > 0.05) { g.strokeStyle = "rgba(185,162,238," + hot + ")"; g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1; }
    else { g.fillStyle = "rgba(" + IVORY + ",1)"; g.fill(); }
    if (hot > 0.05) { g.beginPath(); g.arc(mx, my, 2.5, 0, Math.PI * 2); g.fillStyle = "#F1ECE2"; g.fill(); }
    if (hot < 0.95) { g.beginPath(); g.arc(mx, my, 14 * (1 - hot) + r, 0, Math.PI * 2); g.strokeStyle = "rgba(" + PURP + "," + (0.6 * (1 - hot)) + ")"; g.stroke(); }
  }

  function drawAll(dt) {
    ang += dt * (2.4 + speed * 0.012);
    var rad = Math.min(30, 9 + speed * 0.035);
    var ax = mx + Math.cos(ang) * rad, ay = my + Math.sin(ang) * rad * 0.8;
    var bx = mx - Math.cos(ang) * rad, by = my - Math.sin(ang) * rad * 0.8;
    if (hot > 0.02) {
      ax = lerp(ax, R.x, hot); ay = lerp(ay, R.y, hot);
      bx = lerp(bx, R.x + R.w, hot); by = lerp(by, R.y + R.h, hot);
    }
    coreA.push([ax, ay]); coreB.push([bx, by]);
    if (coreA.length > 16) { coreA.shift(); coreB.shift(); }
    [[coreA, GOLD], [coreB, PURP]].forEach(function (c) {
      var tr = c[0];
      for (var i = 1; i < tr.length; i++) {
        g.strokeStyle = "rgba(" + c[1] + "," + (i / tr.length * 0.7) + ")"; g.lineWidth = 1 + i / tr.length * 1.5;
        dash(tr[i - 1][0], tr[i - 1][1], tr[i][0], tr[i][1]);
      }
      var hd = tr[tr.length - 1];
      g.beginPath(); g.arc(hd[0], hd[1], 3.2, 0, Math.PI * 2); g.fillStyle = "rgb(" + c[1] + ")"; g.fill();
      g.beginPath(); g.arc(hd[0], hd[1], 7, 0, Math.PI * 2); g.fillStyle = "rgba(" + c[1] + ",0.18)"; g.fill();
    });
    g.lineWidth = 1;
    if (hot > 0.02) {
      g.globalAlpha = hot; g.lineWidth = 1.6; var b = 10;
      g.strokeStyle = "#E5B42B"; g.beginPath(); g.moveTo(R.x + b, R.y); g.lineTo(R.x, R.y); g.lineTo(R.x, R.y + b); g.stroke();
      g.strokeStyle = "#A080F0"; g.beginPath(); g.moveTo(R.x + R.w - b, R.y + R.h); g.lineTo(R.x + R.w, R.y + R.h); g.lineTo(R.x + R.w, R.y + R.h - b); g.stroke();
      g.globalAlpha = 1; g.lineWidth = 1;
    }
    g.beginPath(); g.arc(mx, my, 2, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
  }

  function drawFx(dt) {
    for (var i = fx.length - 1; i >= 0; i--) {
      var f = fx[i]; f.t += dt;
      if (f.k === "spark") {
        if (f.t > f.life) { fx.splice(i, 1); continue; }
        f.vx *= Math.exp(-dt * 4); f.vy = f.vy * Math.exp(-dt * 4) + 160 * dt;
        var ox = f.x, oy = f.y; f.x += f.vx * dt; f.y += f.vy * dt;
        g.strokeStyle = "rgba(" + f.c + "," + (1 - f.t / f.life) + ")"; g.lineWidth = 1.5; dash(ox, oy, f.x, f.y); g.lineWidth = 1;
      } else {
        var k = f.t / 0.45; if (k > 1) { fx.splice(i, 1); continue; }
        var s = 6 + k * 34;
        g.strokeStyle = f.k === "sq" ? "rgba(" + GOLD + "," + (1 - k) + ")" : "rgba(" + IVORY + "," + (1 - k) + ")";
        if (f.k === "sq") g.strokeRect(f.x - s / 2, f.y - s / 2, s, s); else { g.beginPath(); g.arc(f.x, f.y, s / 2, 0, Math.PI * 2); g.stroke(); }
      }
    }
  }

  var mono = getComputedStyle(root).getPropertyValue("--mono") || "ui-monospace, monospace";
  var bizDisc = { x: 0, y: 0 };
  var last = 0;
  function frame(now) {
    if (!enabled) { g.clearRect(0, 0, W, H); setTimeout(function () { requestAnimationFrame(frame); }, 400); return; }
    try { step(now); } catch (err) { enabled = false; setOn(false); return; }
    requestAnimationFrame(frame);
  }
  function step(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    var lens = root.dataset.lens || "all";
    g.clearRect(0, 0, W, H);
    var k = calm ? 1 : 1 - Math.exp(-dt * 14);
    var nx = lerp(px, mx, k), ny = lerp(py, my, k);
    vx = (nx - px) / dt; vy = (ny - py) / dt; px = nx; py = ny;
    speed = lerp(speed, Math.hypot(mx - px, my - py) * 30, 0.2);
    if (moved) { hist.push(my); if (hist.length > 60) hist.shift(); moved = false; }
    var on = !!(target && document.contains(target));
    hot = lerp(hot, on ? 1 : 0, calm ? 1 : 1 - Math.exp(-dt * 16));
    if (on) {
      var r = rectOf(target), pad = 6, q = calm ? 1 : 1 - Math.exp(-dt * 24);
      r = { left: r.left, top: r.top, width: r.right - r.left, height: r.bottom - r.top };
      R.x = lerp(R.x, r.left - pad, q); R.y = lerp(R.y, r.top - pad, q); R.w = lerp(R.w, r.width + pad * 2, q); R.h = lerp(R.h, r.height + pad * 2, q);
    } else { R.x = lerp(R.x, mx - 10, 0.3); R.y = lerp(R.y, my - 10, 0.3); R.w = lerp(R.w, 20, 0.3); R.h = lerp(R.h, 20, 0.3); }
    if (seen) {
      if (lens === "tech") drawTech(dt); else if (lens === "biz") drawBiz(dt); else drawAll(dt);
    }
    drawFx(dt);
    /* label pill */
    tag.dataset.mode = lens;
    tag.classList.toggle("show", seen && hot > 0.5 && lens !== "tech" && !!label);
    if (lens === "biz") tag.style.transform = "translate(" + bizDisc.x + "px," + bizDisc.y + "px) translate(-50%,-50%)";
    else tag.style.transform = "translate(" + Math.min(W - 90, mx + 14) + "px," + Math.min(H - 30, my + 16) + "px)";
  }
  requestAnimationFrame(frame);
})();
