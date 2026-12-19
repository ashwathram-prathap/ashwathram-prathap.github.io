/* Cursors, one per view.
   Engineer: a CAD reticle with live coordinates; corner brackets snap around anything clickable.
   Business: a trailing ivory ring that grows over links and says what they do.
   Both: a split gold/purple dot chased by two cursors at different speeds; over links, both behaviours at once.
   Mouse and trackpad only; touch keeps the system behaviour. */
(function () {
  "use strict";
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  var el = document.createElement("div");
  el.className = "cur";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML =
    '<i class="cur-dot"></i><i class="cur-cross cur-h"></i><i class="cur-cross cur-v"></i>' +
    '<i class="cur-a"></i><i class="cur-b"></i>' +
    '<span class="cur-box"><b></b><b></b><b></b><b></b></span>' +
    '<span class="cur-xy"></span><span class="cur-label"></span>';
  document.body.appendChild(el);
  root.classList.add("cur-on");

  var dot = el.querySelector(".cur-dot"), h = el.querySelector(".cur-h"), v = el.querySelector(".cur-v");
  var a = el.querySelector(".cur-a"), b = el.querySelector(".cur-b"), box = el.querySelector(".cur-box");
  var xy = el.querySelector(".cur-xy"), label = el.querySelector(".cur-label");

  var mx = -100, my = -100, ax = mx, ay = my, bx = mx, by = my;
  var target = null, rect = null, bxR = { x: 0, y: 0, w: 0, h: 0 }, visible = false, down = false;
  var SEL = "a, button, [role='button'], .lens-btn, .dock-btn, summary, label, select";

  function describe(t) {
    if (!t) return "";
    if (t.dataset && t.dataset.cursor) return t.dataset.cursor;
    if (t.tagName === "A") {
      var href = t.getAttribute("href") || "";
      if (href.indexOf("mailto:") === 0) return "Email";
      if (/\.pdf$/i.test(href)) return "Resume";
      if (href.charAt(0) === "#") return "Jump";
      if (/dibs\.here/.test(href)) return "Play ↗";
      return "Open ↗";
    }
    if (t.classList.contains("lens-btn") || t.classList.contains("dock-btn")) return "Switch view";
    return "Select";
  }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    mx = e.clientX; my = e.clientY;
    if (!visible) { visible = true; el.classList.add("show"); ax = bx = mx; ay = by = my; }
  }, { passive: true });
  document.addEventListener("pointerover", function (e) {
    var t = e.target.closest ? e.target.closest(SEL) : null;
    if (t !== target) { target = t; label.textContent = describe(t); el.classList.toggle("hot", !!t); }
  });
  document.addEventListener("pointerdown", function () { down = true; el.classList.add("down"); });
  document.addEventListener("pointerup", function () { down = false; el.classList.remove("down"); });
  document.addEventListener("mouseleave", function () { visible = false; el.classList.remove("show"); });
  document.documentElement.addEventListener("mouseleave", function () { visible = false; el.classList.remove("show"); });

  function lerp(p, q, k) { return p + (q - p) * k; }
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    var lens = root.dataset.lens || "all";
    el.dataset.mode = lens;
    var fa = calm ? 1 : 1 - Math.exp(-dt * 26), fb = calm ? 1 : 1 - Math.exp(-dt * 9);
    ax = lerp(ax, mx, fa); ay = lerp(ay, my, fa);
    bx = lerp(bx, mx, fb); by = lerp(by, my, fb);

    dot.style.transform = "translate(" + mx + "px," + my + "px)";
    h.style.transform = "translate(" + mx + "px," + my + "px)";
    v.style.transform = "translate(" + mx + "px," + my + "px)";
    a.style.transform = "translate(" + ax + "px," + ay + "px)";
    b.style.transform = "translate(" + bx + "px," + by + "px)";
    xy.style.transform = "translate(" + (mx + 16) + "px," + (my + 14) + "px)";
    xy.textContent = "x " + Math.round(mx + window.scrollX) + "  y " + Math.round(my + window.scrollY);
    label.style.transform = lens === "biz" ? "translate(" + bx + "px," + by + "px) translate(-50%,-50%)" : "translate(" + mx + "px," + my + "px)";

    /* selection brackets ease onto the hovered element */
    if (target && document.contains(target)) {
      rect = target.getBoundingClientRect();
      var pad = 6, k = calm ? 1 : 1 - Math.exp(-dt * 20);
      bxR.x = lerp(bxR.x, rect.left - pad, k); bxR.y = lerp(bxR.y, rect.top - pad, k);
      bxR.w = lerp(bxR.w, rect.width + pad * 2, k); bxR.h = lerp(bxR.h, rect.height + pad * 2, k);
    } else {
      bxR.x = lerp(bxR.x, mx - 10, 0.35); bxR.y = lerp(bxR.y, my - 10, 0.35); bxR.w = lerp(bxR.w, 20, 0.35); bxR.h = lerp(bxR.h, 20, 0.35);
    }
    box.style.transform = "translate(" + bxR.x + "px," + bxR.y + "px)";
    box.style.width = bxR.w + "px"; box.style.height = bxR.h + "px";
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
