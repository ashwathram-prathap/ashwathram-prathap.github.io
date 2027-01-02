/* AP1 page behaviour. One file, in order:
   storage · offsets · résumé · lenses · links and hashes · figures · reading meters · achievements ·
   keyboard · menu · tour · stage · datasheet details · Full-only extras (3D, cursors, effects). */
(function () {
  "use strict";
  var root = document.documentElement;
  var S = window.SITE || {};
  var F = S.facts || {};
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var simple = root.classList.contains("simple");
  var MAC = root.dataset.os === "mac";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); }

  /* ---------- Storage: validated, and an in-memory session if the browser refuses ---------- */
  var mem = {};
  var store = {
    get: function (k) { try { var v = localStorage.getItem(k); return v === null ? (k in mem ? mem[k] : null) : v; } catch (e) { return k in mem ? mem[k] : null; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} },
    json: function (k, fallback, check) {
      var raw = store.get(k);
      if (!raw) return fallback;
      try { var v = JSON.parse(raw); return check(v) ? v : fallback; } catch (e) { return fallback; }
    }
  };
  var isObj = function (v) { return v && typeof v === "object" && !Array.isArray(v); };

  /* ---------- Offsets: one measured value for everything that scrolls to a target ---------- */
  var nav = $(".nav");
  function navH() { return nav ? Math.round(nav.getBoundingClientRect().height) : 0; }
  function setOffset() { root.style.setProperty("--nav-h", navH() + "px"); }
  setOffset();
  on(window, "resize", setOffset);
  function scrollToEl(el, smooth) {
    var y = el.getBoundingClientRect().top + window.scrollY - navH() - 14;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !calm ? "smooth" : "auto" });
  }

  /* ---------- Résumé: one resolver for every entry point ---------- */
  function resumeFor(lens) { return (F.resumes && F.resumes[lens]) || (lens === "biz" ? "resume-business.pdf" : "resume.pdf"); }
  function syncResumes() {
    var href = resumeFor(root.dataset.lens);
    $$('a[data-resume], a[href="resume.pdf"], a[href="resume-business.pdf"]').forEach(function (a) { a.setAttribute("href", href); });
  }

  /* ---------- Résumé chooser: every résumé link offers both, so nobody wonders which one they'll get ---------- */
  var pick = (function () {
    var box = document.createElement("div"), anchor = null;
    box.className = "resume-pick"; box.id = "resume-pick"; box.setAttribute("role", "menu"); box.hidden = true;
    var R = [["tech", "Engineering résumé", "Software, AI, systems", "resume.pdf"], ["biz", "Business résumé", "Finance, strategy, product", "resume-business.pdf"]];
    function build() {
      var cur = root.dataset.lens === "biz" ? "biz" : "tech";
      box.innerHTML = "";
      R.forEach(function (r) {
        var a = document.createElement("a");
        a.href = (F.resumes && F.resumes[r[0]]) || r[3]; a.setAttribute("role", "menuitem"); a.className = "rp-item" + (r[0] === cur ? " rp-cur" : "");
        a.innerHTML = "<b></b><span></span>";
        a.firstChild.textContent = r[1] + " (PDF)";
        a.lastChild.textContent = r[2] + (r[0] === cur ? " · suggested for this view" : "");
        on(a, "click", function () { close(false); });
        box.appendChild(a);
      });
    }
    function place() {
      if (!anchor) return;
      var r = anchor.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
      var x = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      var y = r.bottom + 8; if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 8);
      box.style.left = x + "px"; box.style.top = y + "px";
    }
    function open(a) {
      anchor = a; build(); box.hidden = false; place();
      a.setAttribute("aria-expanded", "true");
      var first = box.querySelector(".rp-cur") || box.firstChild; if (first) first.focus({ preventScroll: true });
    }
    function close(restore) {
      if (box.hidden) return;
      box.hidden = true;
      if (anchor) { anchor.setAttribute("aria-expanded", "false"); if (restore) anchor.focus({ preventScroll: true }); }
      anchor = null;
    }
    document.body.appendChild(box);
    on(document, "click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-resume]");
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
        e.preventDefault();
        if (!box.hidden && anchor === a) close(false); else open(a);
        return;
      }
      if (!box.hidden && !box.contains(e.target)) close(false);
    });
    on(box, "keydown", function (e) {
      var items = [].slice.call(box.querySelectorAll("a")), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === "Tab") close(false);
    });
    on(window, "resize", place);
    on(window, "scroll", function () { if (!box.hidden) place(); }, { passive: true });
    $$("a[data-resume]").forEach(function (a) { a.setAttribute("aria-haspopup", "menu"); a.setAttribute("aria-expanded", "false"); });
    return { isOpen: function () { return !box.hidden; }, close: close };
  })();

  /* ---------- Lenses: Both, Engineer, Business ---------- */
  var ORDER = {
    all: ["projects", "experience", "building", "competitions", "leadership", "skills", "activity", "education"],
    tech: ["projects", "building", "competitions", "activity", "skills", "experience", "education"],
    biz: ["experience", "projects", "competitions", "leadership", "building", "skills", "education"]
  };
  var NAMES = { all: "Both", tech: "Engineer", biz: "Business" };
  var contact = $(".sheet .contact");
  function visibleIn(el, lens) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var s = n.getAttribute && n.getAttribute("data-show");
      if (s && s.split(/\s+/).indexOf(lens) < 0) return false;
    }
    return true;
  }
  function arrange(lens) {
    (ORDER[lens] || ORDER.all).forEach(function (key) {
      var sec = $('.sheet .block[data-key="' + key + '"]');
      if (sec && contact) contact.parentNode.insertBefore(sec, contact);
    });
    /* projects reorder per view, by the order field in content.js */
    var host = $('[data-render="projects"]');
    if (host) $$(".project", host).sort(function (a, b) { return (+a.dataset["order" + lens[0].toUpperCase() + lens.slice(1)] || 9) - (+b.dataset["order" + lens[0].toUpperCase() + lens.slice(1)] || 9); })
      .forEach(function (el) { host.appendChild(el); });
    /* section numbers are derived from what is actually visible, once, after ordering */
    var n = 0;
    $$(".sheet .ds-sec").forEach(function (sec) {
      if (!visibleIn(sec, lens)) return;
      n += 1;
      var ix = $(".index", sec);
      if (ix) ix.textContent = String(n);
    });
    /* figure panes: Engineer sees the drawing, Business the business figure, Both can switch */
    $$(".figs.has-alt").forEach(function (f) { setPane(f, lens === "biz" ? "alt" : "main"); });
  }
  function setPane(figs, pane) {
    $$("[data-figpane]", figs).forEach(function (p) { p.hidden = p.dataset.figpane !== pane; });
    $$(".fig-switch button", figs).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.pane === pane)); });
    window.dispatchEvent(new Event("ap1:figs"));
  }
  on(document, "click", function (e) {
    var b = e.target.closest && e.target.closest(".fig-switch button");
    if (b) setPane(b.closest(".figs"), b.dataset.pane);
  });

  /* Keep the reader's place across a lens change: the element nearest the top stays put */
  function anchorNow() {
    var best = null, bestY = Infinity, top = navH();
    $$(".sheet [data-read], .sheet .block-head").forEach(function (el) {
      if (el.offsetParent === null) return;
      var r = el.getBoundingClientRect();
      if (r.bottom > top && Math.abs(r.top - top) < bestY) { bestY = Math.abs(r.top - top); best = el; }
    });
    return best ? { el: best, y: best.getBoundingClientRect().top } : null;
  }
  function moveIndicator() {
    var g = $(".lens-nav"), ind = $(".lens-ind"), cur = g && $('.lens-btn[aria-pressed="true"]', g);
    if (!ind || !cur) return;
    ind.style.width = cur.offsetWidth + "px";
    ind.style.transform = "translateX(" + cur.offsetLeft + "px)";
  }
  function apply(lens, user, toTop) {
    if (!ORDER[lens]) lens = "all";
    var keep = user && root.contains(document.activeElement) ? document.activeElement : null;
    var a = user && !toTop && window.scrollY > (($(".sheet") || {}).offsetTop || 0) - 200 ? anchorNow() : null;
    var prev = root.dataset.lens;
    root.dataset.lens = lens;
    $$(".lens-btn, .dock-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lens === lens)); });
    arrange(lens);
    syncResumes();
    moveIndicator();
    if (window.AP1Scene) window.AP1Scene.setView(lens);
    if (toTop) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    else if (a && a.el.offsetParent !== null) window.scrollBy(0, a.el.getBoundingClientRect().top - a.y);
    else if (a) { /* the entry left this view: land on its section instead */
      var sec = a.el.closest(".ds-sec"); if (sec && sec.offsetParent !== null) scrollToEl(sec);
    }
    if (keep && keep.offsetParent !== null && document.activeElement !== keep) keep.focus({ preventScroll: true });
    if (user) {
      var url = new URL(location.href);
      if (lens === "all") url.searchParams.delete("view");
      else url.searchParams.set("view", lens === "tech" ? "engineering" : "business");
      history.replaceState(history.state, "", url);
      var st = $("#lens-status"); if (st) st.textContent = "Reading as " + NAMES[lens] + ".";
    }
    if (prev !== lens || !user) window.dispatchEvent(new Event("ap1:view"));
  }
  $$(".lens-btn, .dock-btn").forEach(function (b) { on(b, "click", function () { if (b.dataset.lens !== root.dataset.lens) apply(b.dataset.lens, true, true); }); });
  apply(root.dataset.lens || "all", false);
  on(window, "resize", moveIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);

  /* ---------- Links and hashes: never land on something this view hides ---------- */
  function go(id, opts) {
    opts = opts || {};
    var el = document.getElementById(id);
    if (!el) return false;
    if (!visibleIn(el, root.dataset.lens)) apply("all", true);
    /* finish any rise-in animation first so the measured position is the final one */
    var sec = el.closest(".ds-sec") || el;
    [sec].concat($$(".rise", sec)).forEach(function (r) { r.classList.add("in"); r.style.transitionDuration = "0s"; });
    if (el.closest(".rise")) el.closest(".rise").style.transitionDuration = "0s";
    void sec.offsetHeight;
    scrollToEl(el, opts.smooth);
    /* re-check once the smooth scroll settles, in case anything above changed height meanwhile */
    if (opts.smooth && !calm) {
      var lastY = -1, still = 0;
      (function settle() {
        if (window.scrollY === lastY) still++; else still = 0;
        lastY = window.scrollY;
        if (still < 3) return setTimeout(settle, 120);
        var d = el.getBoundingClientRect().top - navH() - 14;
        if (Math.abs(d) > 4) window.scrollBy(0, d);
      })();
    }
    if (opts.focus !== false) {
      if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
    return true;
  }
  on(document, "click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = decodeURIComponent(a.getAttribute("href").slice(1));
    if (!id) return;
    if (id === "top") { e.preventDefault(); window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); history.pushState(null, "", "#top"); $("#name").setAttribute("tabindex", "-1"); $("#name").focus({ preventScroll: true }); return; }
    if (document.getElementById(id)) { e.preventDefault(); history.pushState(null, "", "#" + id); go(id, { smooth: true }); }
  });
  on(window, "popstate", function () { var id = location.hash.slice(1); if (id) go(id, { focus: false }); });
  if (location.hash.length > 1) {
    var first = decodeURIComponent(location.hash.slice(1));
    /* after layout settles (fonts, rendered sections) */
    setTimeout(function () { go(first, { focus: true }); }, 60);
  }

  /* ---------- Copy email: only say "Copied" when the clipboard actually took it ---------- */
  var copy = $(".copy");
  if (copy && navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    on(copy, "click", function () {
      navigator.clipboard.writeText(copy.dataset.copy).then(function () {
        copy.textContent = "Copied"; ach("handshake");
        setTimeout(function () { copy.textContent = "Copy"; }, 1800);
      }, function () {
        copy.textContent = "Select it above";
        var sel = window.getSelection(), r = document.createRange(), t = $(".email-btn");
        if (t && sel) { r.selectNodeContents(t); sel.removeAllRanges(); sel.addRange(r); }
      });
    });
  }

  /* ---------- Section you're reading, in the nav ---------- */
  if ("IntersectionObserver" in window) {
    var navLinks = $$(".sections a[href^='#']");
    var spy = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        var h = $("h2", it.target); if (!h) return;
        navLinks.forEach(function (a) { if (a.getAttribute("href") === "#" + h.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$(".block").forEach(function (s) { spy.observe(s); });
  }

  /* ---------- One notification at a time ---------- */
  var toast = $("#ach-toast"), queue = [], showing = false, toastTimer = null;
  function notify(title, text, extra) {
    queue.push([title, text, extra]);
    if (!showing) nextToast();
  }
  function nextToast() {
    var n = queue.shift();
    if (!n) { showing = false; toast.hidden = true; return; }
    showing = true;
    toast.innerHTML = "";
    var i = document.createElement("i"); i.textContent = "◆"; i.setAttribute("aria-hidden", "true");
    var b = document.createElement("b"); b.textContent = n[0];
    var sp = document.createElement("span"); sp.textContent = n[1];
    var x = document.createElement("button"); x.type = "button"; x.className = "toast-x"; x.textContent = "×"; x.setAttribute("aria-label", "Dismiss");
    on(x, "click", function () { clearTimeout(toastTimer); nextToast(); });
    toast.appendChild(i); toast.appendChild(b); toast.appendChild(sp);
    if (n[2]) { var e2 = document.createElement("span"); e2.className = "toast-extra"; e2.innerHTML = n[2]; toast.appendChild(e2); }
    toast.appendChild(x);
    toast.hidden = false; toast.classList.remove("in"); void toast.offsetWidth; toast.classList.add("in");
    clearTimeout(toastTimer); toastTimer = setTimeout(nextToast, n[2] ? 9000 : 4200);
  }

  /* ---------- Reading meters: stable entries across the whole portfolio ---------- */
  var readItems = $$("[data-read]");
  var totals = { cs: 0, bba: 0 };
  readItems.forEach(function (el) { var s = el.dataset.side; if (s === "cs" || s === "both") totals.cs++; if (s === "bba" || s === "both") totals.bba++; });
  var read = store.json("ap1-read", [], Array.isArray).filter(function (id) { return typeof id === "string"; });
  var readSet = new Set(read);
  var bothDone = store.get("both-worlds") === "1";
  function drawMeter() {
    var c = 0, b = 0;
    readItems.forEach(function (el) {
      if (!readSet.has(el.dataset.read)) return;
      var s = el.dataset.side;
      if (s === "cs" || s === "both") c++;
      if (s === "bba" || s === "both") b++;
    });
    var mc = $(".meter-cs"), mb = $(".meter-bba");
    if (mc) mc.style.transform = "scaleX(" + (totals.cs ? c / totals.cs : 1) + ")";
    if (mb) mb.style.transform = "scaleX(" + (totals.bba ? b / totals.bba : 1) + ")";
    var box = $("#meter-count");
    if (box) {
      $('[data-n="cs"]', box).textContent = c; $('[data-t="cs"]', box).textContent = totals.cs;
      $('[data-n="bba"]', box).textContent = b; $('[data-t="bba"]', box).textContent = totals.bba;
    }
    var full = c >= totals.cs && b >= totals.bba;
    var m = $(".meter"); if (m) m.classList.toggle("full", full);
    if (full) {
      ach("full");
      if (!bothDone) { bothDone = true; store.set("both-worlds", "1"); }
    }
  }
  if ("IntersectionObserver" in window) {
    /* read = at least half of it on screen, or for a tall entry, a third of the screen's height of it */
    var rio = new IntersectionObserver(function (entries) {
      var changed = false;
      entries.forEach(function (en) {
        if (!en.isIntersecting || en.target.offsetParent === null) return;
        var need = Math.min(en.boundingClientRect.height * 0.5, window.innerHeight * 0.33);
        if (en.intersectionRect.height + 1 < need) return;
        var id = en.target.dataset.read;
        if (!readSet.has(id)) { readSet.add(id); changed = true; }
      });
      if (changed) { store.set("ap1-read", JSON.stringify([].concat(Array.from(readSet)))); drawMeter(); }
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    readItems.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- Achievements ---------- */
  var ACH = [
    ["booted", "Booted", "Rode the whole chip, start to finish"],
    ["dual", "Dual core", "Read the page as Engineer and as Business"],
    ["root", "Root access", "Opened the menu"],
    ["full", "Both worlds", "Read every engineering and business entry"],
    ["handshake", "Handshake", "Reached for my email"],
    ["overclock", "Overclocked", "Found the secret"]
  ];
  var got = store.json("ap1-ach", {}, isObj);
  var btn = $("#ach-btn"), panel = $("#ach-panel");
  function paintAch() {
    var n = ACH.filter(function (a) { return got[a[0]]; }).length;
    $("#ach-count").textContent = n + "/" + ACH.length;
    $("#ach-count-2").textContent = n + " of " + ACH.length;
    var list = $("#ach-list"); list.innerHTML = "";
    ACH.forEach(function (a) {
      var li = document.createElement("li"), have = !!got[a[0]];
      li.className = have ? "have" : "";
      var b = document.createElement("b"); b.textContent = have ? a[1] : (a[0] === "overclock" ? "Locked" : a[1]);
      var sp = document.createElement("span"); sp.textContent = have || a[0] !== "overclock" ? a[2] : "Something is engraved on the chip.";
      li.appendChild(b); li.appendChild(sp); list.appendChild(li);
    });
    btn.classList.toggle("all", n === ACH.length);
    var rp = $("#ach-replay"); rp.innerHTML = "";
    [["complete", "Replay: every block lit"], ["overclock", "Replay: overclock"]].forEach(function (r) {
      if (!got[r[0]]) return;
      var bt = document.createElement("button"); bt.type = "button"; bt.className = "mono"; bt.textContent = r[1];
      on(bt, "click", function () { closePanel(); if (r[0] === "overclock") overclock(true); else if (window.AP1FX) window.AP1FX.complete(!!got.overclock); });
      rp.appendChild(bt);
    });
  }
  function save() { store.set("ap1-ach", JSON.stringify(got)); }
  function ach(id) {
    if (got[id]) return;
    var a = ACH.find(function (x) { return x[0] === id; }); if (!a) return;
    got[id] = Date.now(); save(); paintAch();
    var extra = id === "full" ? 'That\u2019s the double degree. If one of them is what you\u2019re hiring for, <a href="mailto:' + (F.email || "prathapashwathram@gmail.com") + '">email me</a>.' : "";
    notify(a[1], a[2], extra);
    btn.classList.remove("ping"); void btn.offsetWidth; btn.classList.add("ping");
    var core = ACH.filter(function (x) { return x[0] !== "overclock"; }).every(function (x) { return got[x[0]]; });
    if (core && !got.complete) {
      got.complete = Date.now(); save(); paintAch();
      finale();
    }
  }
  window.ap1Unlock = ach;
  /* The finale waits for a quiet moment: never over an open menu, panel or tour */
  function finale() {
    if (!window.AP1FX || simple || calm) { notify("Every block lit", "All five found. The finale is in the achievements panel."); return; }
    var tries = 0;
    (function wait() {
      var busy = !$("#palette").hidden || !panel.hidden || tour.active() || document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (busy && tries++ < 40) return setTimeout(wait, 1500);
      if (busy) return notify("Every block lit", "Replay the finale from the achievements panel.");
      window.AP1FX.complete(!!got.overclock);
    })();
  }
  function openPanel() { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); var f = $("button, a", panel); if (f) f.focus(); }
  function closePanel(restore) { if (panel.hidden) return; panel.hidden = true; btn.setAttribute("aria-expanded", "false"); if (restore) btn.focus(); }
  on(btn, "click", function () { if (panel.hidden) openPanel(); else closePanel(); });
  on(document, "click", function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) closePanel(); });
  paintAch(); drawMeter();
  /* Booted: the journey itself, chapter by chapter, by hand or by the tour; jumps don't count */
  var journey = new Set();
  on(window, "ap1:chapter", function (e) {
    journey.add(e.detail);
    if (["reveal", "cs", "both", "bba", "end"].every(function (k) { return journey.has(k); })) ach("booted");
  });
  /* Dual core: both single views, chosen on purpose */
  var seenLens = store.json("ap1-seen", {}, isObj);
  on(window, "ap1:view", function () {
    seenLens[root.dataset.lens] = 1; store.set("ap1-seen", JSON.stringify(seenLens));
    if (seenLens.tech && seenLens.biz) ach("dual");
  });
  on(document, "click", function (e) { if (e.target.closest && e.target.closest('a[href^="mailto:prathapashwathram"]')) ach("handshake"); });

  /* The secret. Typed: a-p-1 anywhere. Touch: tap the AP1 engraving in this panel three times. */
  function overclock(replay) {
    tour.pause();
    if (simple || calm || !window.AP1FX) {
      notify("6.40 GHz", replay ? "Overclocked, quietly." : "Overclocked. The chip is running hot.");
    } else {
      if (window.AP1Scene && window.AP1Scene.overclock) window.AP1Scene.overclock();
      window.AP1FX.overclock();
    }
    if (!replay) setTimeout(function () { ach("overclock"); }, simple || calm ? 200 : 2700);
  }
  var taps = 0, tapT = null;
  on($("#ach-chip"), "click", function () {
    taps++; clearTimeout(tapT); tapT = setTimeout(function () { taps = 0; }, 1400);
    $("#ach-chip").classList.remove("tap"); void $("#ach-chip").offsetWidth; $("#ach-chip").classList.add("tap");
    if (taps >= 3) { taps = 0; closePanel(); overclock(false); }
  });

  /* ---------- Keyboard: one dispatcher ----------
     A / E / B switch views. "ap1" is the secret. A lone A waits a moment in case it is the start of
     "ap1", so typing the secret never flips the view. Menu: Ctrl+K, or Command K on a Mac. ? opens it too.
     Escape closes the topmost thing. Single-key shortcuts can be turned off in the menu. */
  var keysOff = store.get("ap1-keys") === "off";
  var seq = "", seqT = null, pendingA = null;
  function editable(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function flushA() { if (pendingA) { clearTimeout(pendingA); pendingA = null; if (!keysOff) apply("all", true, true); } }
  on(document, "keydown", function (e) {
    if (e.isComposing || e.keyCode === 229) return;
    var k = (e.key || "").toLowerCase();
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && k === "k") { e.preventDefault(); if (menu.isOpen()) menu.close(); else menu.open(); return; }
    if (e.key === "Escape") {
      if (pick.isOpen()) { e.preventDefault(); pick.close(true); return; }
      if (menu.isOpen()) { e.preventDefault(); menu.close(); return; }
      if (!panel.hidden) { e.preventDefault(); closePanel(true); return; }
      if (tour.active()) { e.preventDefault(); tour.stop(); return; }
      if (window.AP1FX && window.AP1FX.dismiss) window.AP1FX.dismiss();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || editable(e.target) || menu.isOpen()) return;
    if (e.key === "?") { e.preventDefault(); menu.open(); return; }
    if (k.length !== 1) return;
    /* the secret, as a sequence */
    clearTimeout(seqT); seqT = setTimeout(function () { seq = ""; }, 1200);
    seq = (seq + k).slice(-3);
    if (seq === "ap1") { seq = ""; if (pendingA) { clearTimeout(pendingA); pendingA = null; } overclock(false); return; }
    if (seq.slice(-2) === "ap" && pendingA) return;
    if (pendingA && k !== "p") flushA();
    if (keysOff) return;
    if (k === "a") { pendingA = setTimeout(function () { pendingA = null; apply("all", true, true); }, 450); return; }
    if (k === "e") apply("tech", true, true);
    else if (k === "b") apply("biz", true, true);
  });
  on(window, "blur", function () { seq = ""; if (pendingA) { clearTimeout(pendingA); pendingA = null; } });

  /* ---------- Menu (the command menu) ---------- */
  var menu = (function () {
    var box = $("#palette"), input = $("#palette-in"), list = $("#palette-list"), foot = $("#palette-foot");
    var opener = $("#open-palette");
    var keyName = MAC ? "Command K" : "Control K", keyCap = MAC ? "⌘K" : "Ctrl+K";
    opener.setAttribute("aria-label", "Menu (" + keyName + ")");
    opener.title = "Menu · " + keyCap;
    foot.textContent = "↑↓ move · Enter open · Esc close · " + keyCap + " or ? to open · A / E / B switch views";
    function goto(id) { return function () { history.pushState(null, "", "#" + id); go(id, { smooth: true }); }; }
    function openUrl(u) { return function () { location.href = u; }; }
    function stageTo(beat) { return function () { tour.jumpTo(beat); }; }
    function items() {
      var L = [];
      ($$(".sheet .ds-h[id]")).forEach(function (h) {
        var sec = h.closest(".ds-sec"); if (sec && !visibleIn(sec, root.dataset.lens)) return;
        var t = $(".t-" + (root.dataset.lens === "tech" ? "cs" : root.dataset.lens === "biz" ? "biz" : "all"), h);
        L.push(["Section", t ? t.textContent : h.textContent, goto(h.id)]);
      });
      (S.projects || []).forEach(function (p) { L.push(["Project", p.title + " · " + (p.caption || "").split(" · ")[0], goto(p.id)]); });
      (S.experience || []).concat(S.leadership || []).forEach(function (r) { if (r.id) L.push(["Role", r.title, goto(r.id)]); });
      (S.building || []).forEach(function (b) { (b.links || []).slice(0, 1).forEach(function (l) { L.push(["Now building", b.title + " · " + l[0], openUrl(l[1])]); }); });
      if (!simple) (window.AP1T ? AP1T.chapters : []).forEach(function (c) { L.push(["Chip", "Chapter: " + c.label, stageTo(c.id)]); });
      L.push(["Link", "Engineering résumé (PDF)", openUrl(resumeFor("tech"))]);
      L.push(["Link", "Business résumé (PDF)", openUrl(resumeFor("biz"))]);
      L.push(["Link", "Email Ashwathram", openUrl("mailto:" + (F.email || "prathapashwathram@gmail.com"))]);
      (S.socials || []).forEach(function (s) { L.push(["Link", s[0], openUrl(s[1])]); });
      L.push(["Link", "Data centre tracker (live demo)", openUrl(F.tracker ? F.tracker.url : "https://ashwathram.ca/dc-deal-tracker/site/")]);
      L.push(["Link", "Way-back machine (older versions of this site)", openUrl("wayback/")]);
      [["all", "Both"], ["tech", "Engineer (Waterloo CS)"], ["biz", "Business (Laurier BBA)"]].forEach(function (v) { L.push(["View", "Read as " + v[1] + (root.dataset.lens === v[0] ? " · current" : ""), function () { apply(v[0], true, true); }]); });
      L.push(["Setting", simple ? "Switch to the Full view" : "Switch to the Simple view", function () { modeSwitch(simple ? "full" : "simple"); }]);
      if (!simple && window.matchMedia("(pointer: fine)").matches) L.push(["Setting", (store.get("ap1-cursor") === "system" ? "Use the AP1 cursor" : "Use my system cursor"), function () { var sys = store.get("ap1-cursor") !== "system"; store.set("ap1-cursor", sys ? "system" : "ap1"); if (window.AP1Cursor) window.AP1Cursor.enable(!sys); }]);
      L.push(["Setting", keysOff ? "Turn single-key shortcuts on" : "Turn single-key shortcuts off (A, E, B)", function () { keysOff = !keysOff; store.set("ap1-keys", keysOff ? "off" : "on"); }]);
      L.push(["Achievements", "Open the achievements panel", function () { openPanel(); }]);
      return L;
    }
    var all = [], shown = [], idx = 0, back = null, opened = false;
    function render() {
      var q = input.value.trim().toLowerCase();
      shown = all.filter(function (c) { return !q || (c[0] + " " + c[1]).toLowerCase().indexOf(q) > -1; });
      idx = Math.min(idx, Math.max(0, shown.length - 1));
      list.innerHTML = "";
      if (!shown.length) { var e = document.createElement("li"); e.className = "empty"; e.textContent = "Nothing matches. Try “projects”, “résumé” or “engine”."; list.appendChild(e); input.removeAttribute("aria-activedescendant"); return; }
      shown.forEach(function (c, i) {
        var li = document.createElement("li");
        li.id = "pal-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(i === idx));
        var t = document.createElement("b"); t.textContent = c[1];
        var k = document.createElement("span"); k.className = "mono"; k.textContent = c[0];
        li.appendChild(t); li.appendChild(k);
        on(li, "pointermove", function (ev) { if (ev.pointerType === "mouse" && idx !== i) { idx = i; mark(); } });
        on(li, "click", function () { run(i); });
        list.appendChild(li);
      });
      mark();
    }
    function mark() {
      $$("li[role=option]", list).forEach(function (li, i) { li.setAttribute("aria-selected", String(i === idx)); });
      var cur = $("#pal-" + idx); if (cur) { input.setAttribute("aria-activedescendant", cur.id); cur.scrollIntoView({ block: "nearest" }); }
    }
    function open() {
      if (opened) return;
      tour.pause();
      back = document.activeElement; opened = true; box.hidden = false; all = items(); input.value = ""; idx = 0; render();
      input.focus();
      if (!box.hidden && document.activeElement === input) ach("root");
    }
    function close(noRestore) { if (!opened) return; opened = false; box.hidden = true; if (!noRestore && back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); }
    function run(i) { var c = shown[i]; close(true); if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); if (c) c[2](); }
    on(opener, "click", open);
    on(input, "input", function () { idx = 0; render(); });
    on(input, "keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); idx = Math.min(shown.length - 1, idx + 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); idx = Math.max(0, idx - 1); mark(); }
      else if (e.key === "Enter") { e.preventDefault(); if (shown.length) run(idx); }
      else if (e.key === "Tab") { e.preventDefault(); input.focus(); }
    });
    on(box, "click", function (e) { if (e.target === box) close(); });
    return { open: open, close: close, isOpen: function () { return opened; } };
  })();

  /* ---------- Full or Simple ---------- */
  function modeSwitch(m) {
    store.set("ap1-mode", m);
    /* keep the choice in the URL too, so it holds even where storage is blocked */
    var u = new URL(location.href); u.searchParams.set("mode", m); u.hash = "";
    location.replace(u.toString());
  }
  (function () {
    var b = $("#mode-btn"); if (!b) return;
    $("span", b).textContent = simple ? "Full view" : "Simple view";
    b.setAttribute("aria-label", simple ? "Switch to the Full view, with the 3D chip and effects" : "Switch to the Simple view: lighter, no 3D or effects");
    b.title = simple ? "Turn the 3D chip and effects back on" : "A lighter, quieter page";
    on(b, "click", function () { modeSwitch(simple ? "full" : "simple"); });
    var s2 = $("#stage-simple");
    if (s2) { s2.hidden = false; s2.textContent = simple ? "Switch to the full 3D view" : "Too much? Simple view"; on(s2, "click", function () { modeSwitch(simple ? "full" : "simple"); }); }
    var offered = false;
    on(window, "ap1:slow", function () {
      if (offered || simple) return; offered = true;
      notify("Running slowly here?", "The Simple view has everything, without the 3D.", '<button type="button" class="toast-act" id="go-simple">Switch to Simple</button>');
      setTimeout(function () { on($("#go-simple"), "click", function () { modeSwitch("simple"); }); }, 0);
    });
  })();

  /* ---------- The Play tour: the same scroll path, driven by a clock ---------- */
  var tour = (function () {
    var noop = { active: function () { return false; }, pause: function () {}, stop: function () {}, jumpTo: function () {} };
    var stage = $(".reveal"), playB = $("#tour-btn"), endB = $("#tour-end"), label = $("#tour-label");
    if (!stage || !window.AP1T) return noop;
    var T = window.AP1T;
    function geom() {
      var top = stage.getBoundingClientRect().top + window.scrollY;
      var span = Math.max(1, stage.offsetHeight - window.innerHeight);
      var land = $("#work"); var landY = land ? land.getBoundingClientRect().top + window.scrollY - navH() - 12 : top + span;
      return { top: top, span: span, land: Math.max(top + span, landY) };
    }
    function progressNow() { var g = geom(); return Math.max(0, Math.min(1, (window.scrollY - g.top) / g.span)); }
    if (simple) {
      /* Simple: no automatic movement; chapters are reachable from the menu as page jumps */
      return { active: function () { return false; }, pause: function () {}, stop: function () {}, jumpTo: function () { go("work"); } };
    }
    playB.hidden = false;
    var state = "idle", raf = 0, t = 0, lastNow = 0, expectY = -1, lastLabel = "", resizeW = window.innerWidth;
    function yAt(s, g) {
      if (s <= T.tourLength) return g.top + T.tourP(s) * g.span;
      var k = Math.min(1, (s - T.tourLength) / T.tourLand); k = k * k * (3 - 2 * k);
      return g.top + g.span + (g.land - g.top - g.span) * k;
    }
    function setUI() {
      var txt = { idle: "Play tour", playing: "Pause", paused: "Resume", done: "Replay" }[state];
      $("span", playB).textContent = txt;
      playB.dataset.state = state;
      playB.setAttribute("aria-label", txt === "Play tour" ? "Play a 17-second tour of the chip" : txt + " the tour");
      endB.hidden = !(state === "playing" || state === "paused");
      root.classList.toggle("touring", state === "playing");
    }
    function say(P) {
      var c = T.at(P), txt = state === "idle" ? "" : c.label;
      if (txt !== lastLabel) { lastLabel = txt; label.textContent = txt; }
    }
    function tick(now) {
      if (state !== "playing") return;
      /* wall-clock time, so slow frames don't stretch the tour; long gaps (a stall) are ignored */
      var dt = lastNow ? (now - lastNow) / 1000 : 0; lastNow = now;
      if (dt > 0.5) dt = 0;
      t += dt;
      var g = geom(), end = T.tourLength + T.tourLand;
      var y = Math.round(yAt(Math.min(t, end), g));
      expectY = y;
      window.scrollTo(0, y);
      say(T.tourP(Math.min(t, T.tourLength)));
      if (t >= end) { state = "done"; expectY = -1; setUI(); label.textContent = "Tour finished"; return; }
      raf = requestAnimationFrame(tick);
    }
    function play() {
      var g = geom();
      if (state === "done" || state === "idle") {
        /* Play from wherever you are: halfway down the stage picks up there */
        var P = progressNow();
        t = (state === "done" || window.scrollY >= g.top + g.span) ? 0 : T.tourT(P);
      }
      state = "playing"; lastNow = 0; setUI();
      if (t === 0) window.scrollTo(0, Math.round(g.top));
      raf = requestAnimationFrame(tick);
    }
    function pause() { if (state !== "playing") return; cancelAnimationFrame(raf); state = "paused"; expectY = -1; setUI(); }
    function stop() { cancelAnimationFrame(raf); var was = state; state = progressNow() >= 1 ? "done" : "idle"; if (was === "idle") return; expectY = -1; lastLabel = ""; label.textContent = ""; setUI(); }
    on(playB, "click", function () { if (state === "playing") pause(); else play(); });
    on(endB, "click", function () { stop(); });
    /* Hand control back the moment a person does anything themselves */
    function manual() { if (state === "playing") pause(); }
    on(window, "wheel", manual, { passive: true });
    on(window, "touchstart", function (e) { if (!e.target.closest || !e.target.closest(".stage-ctl")) manual(); }, { passive: true });
    on(window, "keydown", function (e) { if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar|Tab)$/.test(e.key)) manual(); });
    on(window, "pointerdown", function (e) { if (e.target === root || e.target === document.body) manual(); });
    on(window, "scroll", function () { if (state === "playing" && expectY >= 0 && Math.abs(window.scrollY - expectY) > 3) pause(); }, { passive: true });
    on(document, "visibilitychange", function () { if (document.hidden) pause(); });
    on(window, "blur", pause);
    on(window, "resize", function () { if (Math.abs(window.innerWidth - resizeW) > 80) pause(); resizeW = window.innerWidth; });
    on(window, "ap1:view", function () { if (state === "playing") pause(); });
    on(document, "focusin", function (e) { if (state === "playing" && !stage.contains(e.target)) pause(); });
    on(document, "click", function (e) { if (state === "playing" && e.target.closest && e.target.closest("a")) pause(); });
    setUI();
    return {
      active: function () { return state === "playing"; },
      pause: pause, stop: stop,
      jumpTo: function (beat) {
        var c = T.chapter(beat); if (!c) return;
        pause();
        var g = geom(), P = beat === "hero" ? 0 : (c.a + Math.min(c.b, 1)) / 2;
        window.scrollTo({ top: Math.round(g.top + P * g.span), behavior: "auto" });
      }
    };
  })();

  /* ---------- Stage furniture: the cue fades once you start ---------- */
  (function () {
    var stage = $(".reveal"); if (!stage) return;
    function upd() { root.classList.toggle("scrolled", window.scrollY > 24); }
    on(window, "scroll", upd, { passive: true }); upd();
  })();

  /* ---------- Phones: the view switcher floats only while you're in the sheet, never over contact ---------- */
  (function () {
    var dock = $("#dock"), sheet = $(".sheet"), end = $(".contact");
    if (!dock || !sheet) return;
    var shown = false;
    function check() {
      var r = sheet.getBoundingClientRect(), c = end ? end.getBoundingClientRect() : { top: 1e9 };
      var onNow = r.top < window.innerHeight * 0.4 && c.top > window.innerHeight * 0.85;
      if (onNow !== shown) { shown = onNow; dock.classList.toggle("on", onNow); }
    }
    on(window, "scroll", check, { passive: true }); on(window, "resize", check); check();
  })();

  /* ---------- Datasheet details ---------- */
  (function () {
    var el = $("#sb-time"); if (!el || !window.Intl) return;
    var fmt = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" });
    function tickT() { el.textContent = fmt.format(new Date()) + " ET"; }
    tickT(); setInterval(tickT, 60000);
  })();
  (function () {
    var el = $("#last-updated"); if (!el || !window.fetch) return;
    fetch("https://api.github.com/repos/ashwathram-prathap/ashwathram-prathap.github.io/commits?per_page=1")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var when = d && d[0] && d[0].commit && d[0].commit.committer && d[0].commit.committer.date;
        if (!when) return;
        el.textContent = "Site last pushed " + new Date(when).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });
        el.hidden = false;
      }).catch(function () {});
  })();

  /* Business ticker: real figures only, stationary in calm modes, pauses on hover or focus */
  (function () {
    var tr = $("#ticker-track"); if (!tr) return;
    var t = F.tracker || {};
    var Q = [["FRC", "$100K+", "raised by our team"], ["BUDGET", "$4M/yr", "requested, 5 yrs"], ["DC.DEALS", String(t.deals || 17), "snapshot " + (t.build || "")], ["DC.PROJ", String(t.projects || 40), "sourced"],
      ["EVIDENCE", String(t.rows || 567), "rows"], ["TESTS", String(t.tests || 166), "gate the build"], ["PIVOT", "2", "sponsor awards (team)"], ["BIZ.TEAM", "12", "students I led"], ["SUMMER", "2027", "open to co-op"]];
    var html = Q.map(function (q) { return '<span class="tk"><b>' + q[0] + "</b> <i>" + q[1] + "</i> " + q[2] + "</span>"; }).join("");
    tr.innerHTML = html + (simple || calm ? "" : '<span aria-hidden="true">' + html + "</span>");
  })();

  /* GitHub contributions, one calendar year at a time. A real grid or nothing invented: on failure, just the profile link */
  (function () {
    var grid = $("#heat"); if (!grid || !window.fetch) return;
    var URL_ = "https://github-contributions-api.jogruber.de/v4/ashwathram-prathap?y=all", KEY = "heat-v2";
    /* "today" as YYYY-MM-DD in Toronto, so the year turns over at local midnight */
    var today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
    function fmt(n) { return Number(n).toLocaleString("en-CA"); }
    function draw(data) {
      var all = data && data.contributions; if (!all || !all.length) return;
      all = all.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      var years = [];
      all.forEach(function (d) { var y = d.date.slice(0, 4); if (y <= today.slice(0, 4) && years.indexOf(y) < 0) years.push(y); });
      if (!years.length) return;
      years.reverse();
      var wrap = $("#heat-scroll"), bar = $("#heat-years");
      function show(year) {
        var days = all.filter(function (d) { return d.date.slice(0, 4) === year; });
        grid.textContent = "";
        var first = new Date(days[0].date + "T00:00:00");
        for (var i = 0; i < first.getDay(); i++) { var pad = document.createElement("span"); pad.className = "heat-pad"; grid.appendChild(pad); }
        grid.style.setProperty("--weeks", Math.ceil((first.getDay() + days.length) / 7));
        var total = 0, now = null;
        days.forEach(function (d) {
          var cell = document.createElement("span"), lvl = Math.max(0, Math.min(4, Number(d.level) || 0));
          cell.className = "heat-cell l" + lvl;
          if (d.date <= today || Number(d.count) > 0) {
            cell.title = fmt(d.count) + (Number(d.count) === 1 ? " contribution" : " contributions") + " on " + d.date;
            now = cell;
          }
          total += Number(d.count) || 0; grid.appendChild(cell);
        });
        var label = fmt(total) + (total === 1 ? " contribution in " : " contributions in ") + year;
        grid.setAttribute("aria-label", "GitHub contribution grid: " + label);
        $("#heat-total").textContent = label + " on ";
        Array.prototype.forEach.call(bar.children, function (b) { b.setAttribute("aria-pressed", String(b.textContent === year)); });
        wrap.hidden = false;
        /* on narrow screens, keep the latest day in view */
        wrap.scrollLeft = now ? Math.max(0, now.getBoundingClientRect().right - grid.getBoundingClientRect().left + 40 - wrap.clientWidth) : 0;
      }
      bar.textContent = "";
      years.forEach(function (y) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = y;
        b.addEventListener("click", function () { show(y); });
        bar.appendChild(b);
      });
      bar.hidden = years.length < 2;
      show(years[0]);
      var lastDay = null; all.forEach(function (d) { if (Number(d.count) > 0) lastDay = d.date; });
      var sb = $("#sb-git");
      if (sb && lastDay) { sb.textContent = "Last commit " + new Date(lastDay + "T12:00:00").toLocaleDateString("en-CA", { month: "short", day: "numeric" }); sb.hidden = false; }
    }
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (cached && cached.data && Date.now() - cached.t < 600000) { draw(cached.data); return; }
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    /* no-cache: revalidate, so the browser never shows yesterday's count */
    fetch(URL_, { cache: "no-cache", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { clearTimeout(to); try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), data: data })); } catch (e) {} draw(data); })
      .catch(function () { clearTimeout(to); var n = $("#heat-total"); if (n) n.textContent = "Contribution history lives on "; });
  })();

  /* Pin configuration: skills drawn as the pins of the AP1 package. Narrow screens get a portrait package. */
  (function () {
    var svg = $("#pinout-svg"); if (!svg) return;
    var LINK = { "Apple Metal": "#engine", "STM32": "#cube", "C++ (Arduino)": "#cube", "Python": "#tracker", "Snowflake Cortex": "#unimate", "ElevenLabs": "#unimate", "TypeScript": "#unimate", "Claude Code": "#careeros", "Codex": "#engine" };
    var L = ["Python", "Java", "TypeScript", "Node.js", "C++ (Arduino)", "Apple Metal", "STM32"];
    var R = ["Claude Code", "Codex", "Snowflake Cortex", "ElevenLabs", "Power BI", "Excel modelling"];
    var Tp = ["Google AI Cert."], B = ["English", "Tamil"];
    function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function cls(label, kind) { return kind === "L" ? "pin-cs" : /Power BI|Excel/.test(label) ? "pin-bba" : kind === "R" ? "pin-ai" : "pin-o"; }
    function wrapLink(inner, label) { var h = LINK[label]; return h ? '<a href="' + h + '" class="pin-link" aria-label="' + esc(label) + ': open the project that uses it">' + inner + "</a>" : inner; }
    function draw() {
      var narrow = svg.parentNode.clientWidth < 560, out = [], n = 1;
      if (!narrow) {
        svg.setAttribute("viewBox", "0 0 900 520");
        var x0 = 330, y0 = 130, w = 240, h = 260;
        out.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" class="pk"/><circle cx="' + (x0 + 20) + '" cy="' + (y0 + 20) + '" r="6" class="pk-dot"/>');
        out.push('<text x="' + (x0 + w / 2) + '" y="' + (y0 + h / 2 - 6) + '" class="pk-name">AP1</text><text x="' + (x0 + w / 2) + '" y="' + (y0 + h / 2 + 22) + '" class="pk-sub">CS × BBA</text>');
        [[L, "L"], [B, "B"], [R.slice().reverse(), "R"], [Tp.slice().reverse(), "T"]].forEach(function (pair) {
          var list = pair[0], kind = pair[1];
          list.forEach(function (label, i) {
            var c = cls(label, kind), g = "";
            if (kind === "L" || kind === "R") {
              var y = y0 + (h / (list.length + 1)) * (i + 1), xa = kind === "L" ? x0 : x0 + w, xb = kind === "L" ? x0 - 46 : x0 + w + 46;
              g += '<line x1="' + xa + '" y1="' + y + '" x2="' + xb + '" y2="' + y + '" class="pl ' + c + '"/><rect x="' + (kind === "L" ? xb - 8 : xb) + '" y="' + (y - 4) + '" width="8" height="8" class="pp ' + c + '"/>';
              g += '<text x="' + (kind === "L" ? xa + 10 : xa - 10) + '" y="' + (y + 4) + '" class="pn" text-anchor="' + (kind === "L" ? "start" : "end") + '">' + n + "</text>";
              g += '<text x="' + (kind === "L" ? xb - 16 : xb + 16) + '" y="' + (y + 5) + '" class="pt ' + c + '" text-anchor="' + (kind === "L" ? "end" : "start") + '">' + esc(label) + (LINK[label] ? " ●" : "") + "</text>";
            } else {
              var x = x0 + (w / (list.length + 1)) * (i + 1), ya = kind === "T" ? y0 : y0 + h, yb = kind === "T" ? y0 - 40 : y0 + h + 40;
              var anchor = list.length > 1 ? (i === 0 ? "end" : "start") : "middle", dx = anchor === "end" ? 6 : anchor === "start" ? -6 : 0;
              g += '<line x1="' + x + '" y1="' + ya + '" x2="' + x + '" y2="' + yb + '" class="pl ' + c + '"/><rect x="' + (x - 4) + '" y="' + (kind === "T" ? yb - 8 : yb) + '" width="8" height="8" class="pp ' + c + '"/>';
              g += '<text x="' + (x + dx) + '" y="' + (kind === "T" ? yb - 16 : yb + 26) + '" class="pt ' + c + '" text-anchor="' + anchor + '">' + esc(label) + "</text>";
            }
            out.push(wrapLink(g, label)); n++;
          });
        });
      } else {
        /* Portrait package: pins stacked in two banks, labels on the outside, readable at 320px */
        var all = L.map(function (l) { return [l, "L"]; }).concat(R.map(function (l) { return [l, "R"]; }));
        var rows = Math.ceil(all.length / 2), W = 360, top = 60, gap = 34, H = top + rows * gap + 120;
        svg.setAttribute("viewBox", "0 0 " + W + " " + H);
        var px = 152, pw = 40;
        out.push('<rect x="' + px + '" y="' + (top - 20) + '" width="' + pw + '" height="' + (rows * gap + 10) + '" class="pk"/>');
        out.push('<text x="' + (px + pw / 2) + '" y="' + (top - 30) + '" class="pk-name pk-name-s">AP1</text>');
        all.forEach(function (it, i) {
          var left = i < rows, r = left ? i : i - rows, y = top + r * gap, label = it[0], c = cls(label, it[1]);
          var xa = left ? px : px + pw, xb = left ? px - 24 : px + pw + 24, g = "";
          g += '<line x1="' + xa + '" y1="' + y + '" x2="' + xb + '" y2="' + y + '" class="pl ' + c + '"/><rect x="' + (left ? xb - 7 : xb) + '" y="' + (y - 3.5) + '" width="7" height="7" class="pp ' + c + '"/>';
          g += '<text x="' + (left ? xb - 12 : xb + 12) + '" y="' + (y + 4.5) + '" class="pt pt-s ' + c + '" text-anchor="' + (left ? "end" : "start") + '">' + esc(label) + (LINK[label] ? " ●" : "") + "</text>";
          out.push(wrapLink(g, label));
        });
        var by = top + rows * gap + 40;
        out.push('<text x="' + W / 2 + '" y="' + by + '" class="pt pt-s pin-o" text-anchor="middle">' + Tp.join(" · ") + "</text>");
        out.push('<text x="' + W / 2 + '" y="' + (by + 20) + '" class="pt pt-s pin-o" text-anchor="middle">' + B.join(" · ") + "</text>");
      }
      svg.innerHTML = out.join("");
    }
    draw();
    var lastNarrow = null;
    on(window, "resize", function () { var n = svg.parentNode.clientWidth < 560; if (n !== lastNarrow) { lastNarrow = n; draw(); } });
    lastNarrow = svg.parentNode.clientWidth < 560;
  })();

  /* Content rises in once. If anything goes wrong, it is visible anyway after a moment. */
  if (!calm && !simple && "IntersectionObserver" in window) {
    var rise = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { $$(".rise", it.target).forEach(function (el) { el.classList.add("in"); }); rise.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".block, .contact").forEach(function (group) {
      $$(".block-head, .fb, .revs, .pinout, .skills, .heat-scroll, .heat-note, .pkg, .order, .nb, .comps", group).forEach(function (el, i) {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add("rise"); el.style.transitionDelay = Math.min(i, 4) * 60 + "ms";
      });
      rise.observe(group);
    });
    setTimeout(function () { $$(".rise").forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 1.2) el.classList.add("in"); }); }, 2500);
  }

  /* ---------- Full only: the 3D chip, the cursors, the effects, the side pins ---------- */
  if (!simple) {
    var m = document.createElement("script"); m.type = "module"; m.src = "chip.js?v=20261230a";
    m.onerror = function () { root.classList.remove("ap1-loading"); root.classList.add("ap1-static"); };
    document.body.appendChild(m);
    ["fx.js?v=20261220a", "cursor.js?v=20261220a"].forEach(function (src) { var s = document.createElement("script"); s.src = src; s.async = false; document.body.appendChild(s); });
    if (!calm) {
      var rails = $$(".rail"), tickR = false;
      var updR = function () { tickR = false; var y = (-window.scrollY * 0.18).toFixed(1) + "px"; rails.forEach(function (r) { r.style.setProperty("--ry", y); }); };
      on(window, "scroll", function () { if (!tickR) { tickR = true; requestAnimationFrame(updR); } }, { passive: true });
      updR();
    }
  }
  on(window, "ap1:overclock", function () { tour.pause(); });
})();
