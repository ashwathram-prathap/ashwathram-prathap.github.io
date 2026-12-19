/* AP1 is an optional index. The only automatic motion is an explicitly started tour.
   The scene is imported on demand. There is one clock for poses and playback. */
(() => {
  "use strict";
  const stops = window.SITE?.tour;
  if (!stops?.length || !window.AP1) return;
  const root = document.querySelector("#ap1");
  const scene = root.querySelector(".scene");
  const canvas = scene.querySelector("canvas");
  const flat = scene.querySelector("#flat");
  const play = root.querySelector("#play");
  const end = root.querySelector("#end");
  const labels = root.querySelector("#stops");
  const copy = root.querySelector(".tour-copy");
  const simple = document.querySelector("#simple");
  const note = document.querySelector("#motion-note");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const step = 6000,
    duration = stops.length * step;
  const rest = { x: -0.88, z: 0.55, zoom: 0, weights: {}, lift: 1, sweep: 0 };
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const ease = (n) => (1 - Math.cos(Math.PI * clamp(n))) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const limited =
    navigator.connection?.saveData || navigator.hardwareConcurrency < 4 || navigator.deviceMemory < 4;
  let pref = new URLSearchParams(location.search).get("mode");
  if (!["simple", "full"].includes(pref)) {
    try {
      pref = localStorage.getItem("ap1-mode");
    } catch {}
  }
  let minimal,
    unavailable = false,
    model,
    loading;
  let state = "idle",
    selected = -1,
    elapsed = 0,
    started = 0,
    startY = 0;
  let frame = 0,
    transition,
    pose = rest,
    drag,
    visible = true;

  function keyframe(i) {
    return {
      x: -0.34,
      z: [0.13, -0.02, -0.14][i] ?? 0,
      zoom: 1,
      weights: { [stops[i].id]: 1 },
      lift: 1,
      sweep: 0,
    };
  }
  function blend(a, b, t) {
    const out = { weights: {} };
    for (const key of ["x", "z", "zoom", "lift", "sweep"]) out[key] = lerp(a[key], b[key], t);
    for (const { id } of stops) out.weights[id] = lerp(a.weights[id] || 0, b.weights[id] || 0, t);
    return out;
  }
  function tourPose(ms, index) {
    const time = ms - index * step;
    if (index > 0) return blend(keyframe(index - 1), keyframe(index), ease(time / 1050));
    // A short reverse assembly on entry shows the AP1 engraving before the lid rises.
    const lift = time < 410 ? 1 - ease(time / 410) : ease((time - 1090) / 840);
    const next = blend(rest, keyframe(0), ease((time - 1140) / 1030));
    next.lift = lift;
    next.sweep = clamp((time - 1420) / 680);
    return next;
  }

  labels.replaceChildren();
  copy.setAttribute("aria-live", "polite");
  const buttons = stops.map((item, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = item.label;
    button.dataset.id = item.id;
    button.onclick = () => select(i);
    labels.append(button);
    const line = document.createElement("p");
    const link = document.createElement("a");
    link.href = "#" + item.id;
    link.textContent = item.link + " ↓";
    line.append(item.caption + " ", link);
    copy.append(line);
    return button;
  });
  copy.hidden = false;
  const paths = {
    idle: "M4 2.5 17.5 10 4 17.5Z",
    running: "M4 3h4v14H4zm8 0h4v14h-4z",
  };
  function update() {
    const name = {
      running: "Pause",
      paused: "Resume",
      done: "Replay",
      idle: "Play 18s tour",
      manual: "Play 18s tour",
    };
    play.querySelector("span").textContent = name[state];
    play.querySelector("path").setAttribute("d", paths[state] || paths.idle);
    play.hidden = minimal;
    end.hidden = selected < 0;
    end.textContent = state === "manual" || state === "done" ? "Reset" : "End";
    root.dataset.state = state;
    buttons.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === selected));
      copy.children[i].hidden = i !== selected;
    });
  }
  function showFlat() {
    canvas.hidden = true;
    flat.hidden = selected < 0;
    if (selected < 0) return;
    if (!flat.childElementCount) flat.append(window.AP1.drawDie(768));
    const block = window.AP1.BLOCKS.find((b) => b.id === stops[selected].id);
    if (!block) return;
    for (const key of ["u", "v", "w", "h"]) flat.style.setProperty("--" + key, block[key] * 100 + "%");
    flat.dataset.id = block.id;
  }
  function draw(next) {
    pose = next;
    if (!model || minimal) return showFlat();
    try {
      model.draw(next);
    } catch {
      return fallBack();
    }
    flat.hidden = true;
    canvas.hidden = false;
  }
  function resize() {
    if (!model || !scene.clientWidth || !scene.clientHeight) return;
    model.size(scene.clientWidth, scene.clientHeight, Math.min(2, Math.max(1.5, devicePixelRatio || 1)));
    draw(pose);
  }
  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    transition = null;
    drag = null;
  }
  function reset() {
    cancel();
    elapsed = 0;
    state = "idle";
    selected = -1;
    animate(rest);
    update();
  }
  function configure() {
    minimal = !!(unavailable || reduce.matches || pref === "simple" || (limited && pref !== "full"));
    simple.checked = minimal;
    simple.disabled = unavailable || reduce.matches;
    note.textContent = unavailable
      ? "3D unavailable"
      : reduce.matches
        ? "Reduced motion is on"
        : "Still chip, manual controls";
    if (minimal) {
      model?.dispose();
      model = null;
    }
    reset();
  }
  function fallBack() {
    const active = selected;
    unavailable = true;
    configure();
    if (active >= 0) select(active);
  }
  async function prepare() {
    if (minimal || model) return;
    if (loading) return loading;
    try {
      if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" }))
        return fallBack();
    } catch {
      return fallBack();
    }
    loading = import("./chip.js?v=work1")
      .then(({ buildChip }) => {
        if (minimal) return;
        model = buildChip(canvas);
        resize();
      })
      .catch(fallBack)
      .finally(() => {
        loading = null;
      });
    return loading;
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick() {
    frame = 0;
    const now = performance.now();
    if (state === "running") {
      if (!model) {
        started = now - elapsed;
        schedule();
        return;
      }
      elapsed = Math.min(duration, now - started);
      const index = Math.min(stops.length - 1, Math.floor(elapsed / step));
      const moving = elapsed - index * step <= (index === 0 ? 2220 : 1120);
      if (index !== selected) {
        selected = index;
        update();
      }
      // Hold the GPU still while someone reads the caption.
      if (moving || pose.weights[stops[index].id] !== 1) draw(tourPose(elapsed, index));
      if (elapsed >= duration) {
        state = "done";
        update();
      } else schedule();
    } else if (transition) {
      const t = clamp((now - transition.start) / transition.ms);
      draw(blend(transition.from, transition.to, ease(t)));
      if (t < 1) schedule();
      else transition = null;
    }
  }
  function animate(to) {
    if (!model || minimal || !visible || document.hidden) {
      draw(to);
      return;
    }
    transition = { from: pose, to, start: performance.now(), ms: 650 };
    schedule();
  }
  function select(index) {
    cancel();
    selected = index;
    state = "manual";
    elapsed = 0;
    update();
    animate(keyframe(index));
    prepare();
  }
  function pause() {
    if (state !== "running") return;
    elapsed = Math.min(duration, performance.now() - started);
    cancel();
    state = "paused";
    update();
  }
  function finish() {
    if (end === document.activeElement || copy.contains(document.activeElement)) {
      (minimal ? buttons[selected] : play)?.focus({ preventScroll: true });
    }
    reset();
  }
  play.onclick = () => {
    if (minimal) return;
    if (state === "running") return pause();
    cancel();
    if (state !== "paused") {
      elapsed = 0;
      selected = 0;
      pose = rest;
    }
    state = "running";
    startY = window.scrollY;
    started = performance.now() - elapsed;
    update();
    // Async imports never take over playback if a visitor already paused or left.
    prepare();
    schedule();
  };
  end.onclick = finish;
  copy.addEventListener("click", (e) => {
    if (e.target.closest("a")) finish();
  });
  simple.onchange = () => {
    pref = simple.checked ? "simple" : "full";
    try {
      localStorage.setItem("ap1-mode", pref);
    } catch {}
    const url = new URL(location.href);
    url.searchParams.delete("mode");
    history.replaceState(history.state, "", url);
    configure();
  };
  reduce.addEventListener("change", configure);
  canvas.addEventListener("webglcontextlost", fallBack);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(scene);
  else window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([item]) => {
      visible = item.isIntersecting;
      if (!visible) {
        pause();
        if (transition) {
          pose = transition.to;
          cancel();
        }
      } else if (state === "running") schedule();
      else if (model) draw(pose);
    }).observe(root);
  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") prepare();
  });
  root.addEventListener("focusin", (event) => {
    if (copy.contains(event.target)) pause();
    prepare();
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) pause();
  });
  document.addEventListener("click", (e) => {
    if (state !== "idle" && !root.contains(e.target) && e.target.closest("a")) finish();
  });
  // Drag the package to inspect it. Touch scrolling remains native.
  scene.addEventListener("pointerdown", (event) => {
    if (minimal || event.pointerType !== "mouse" || event.button !== 0 || state !== "idle") return;
    cancel();
    prepare();
    scene.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY };
  });
  scene.addEventListener("pointermove", (event) => {
    if (!drag || !model) return;
    const dx = event.clientX - drag.x,
      dy = event.clientY - drag.y;
    const z = rest.z + Math.min(1.4, Math.max(-1.4, dx / 180));
    const x = rest.x + Math.min(0.4, Math.max(-0.36, dy / 190));
    draw({ ...rest, x, z, zoom: -Math.min(0.42, Math.hypot(dx, dy) / 150) });
  });
  scene.addEventListener("lostpointercapture", () => {
    if (drag) {
      drag = null;
      animate(rest);
    }
  });
  window.addEventListener("wheel", pause, { passive: true });
  window.addEventListener("touchmove", pause, { passive: true });
  window.addEventListener(
    "scroll",
    () => {
      if (Math.abs(window.scrollY - startY) > 1) pause();
    },
    { passive: true }
  );
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else if (transition) schedule();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state !== "idle") finish();
    if (
      ["PageUp", "PageDown", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key) ||
      (e.code === "Space" && !e.target.closest("button"))
    )
      pause();
  });
  configure();
})();
