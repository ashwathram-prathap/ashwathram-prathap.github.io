/* The original HTML stays readable if a script fails. No build step on Pages. */
(() => {
  "use strict";
  const S = window.SITE;
  if (!S) return;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const escape = (text) => String(text ?? "").replace(/[&"<>'`]/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const link = ([name, url]) =>
    /^(https:\/\/|mailto:|#)/.test(url)
      ? `<a href="${escape(url)}">${escape(name)}${url.startsWith("https:") ? ' <span aria-hidden="true">↗</span>' : ""}</a>`
      : "";
  const links = (items) => (items?.length ? `<div class="links">${items.map(link).join("")}</div>` : "");
  function disclosure([summary, ...paragraphs]) {
    return `<details><summary>${escape(summary)}</summary>${paragraphs.map((p) => `<p>${escape(p)}</p>`).join("")}</details>`;
  }

  const figures = {
    tracker() {
      const t = S.tracker;
      return `<figure class="sample">
        <div class="record"><b>${escape(t.record)}</b> <span>${escape(t.operator)}</span><time>${escape(t.date)}</time></div>
        <p>${escape(t.location)}</p>
        <div class="capacity">
          <div><strong>${t.computing} MW</strong><span>Computing allocation</span></div>
          <div><strong>${t.design} MW</strong><span>Facility design rating</span></div>
        </div>
        <div class="ruler" aria-hidden="true"><i style="width:${(100 * t.computing) / t.design}%"></i></div>
        <details><summary>Why two figures?</summary>
          <p>The ${t.computing} MW for computing equipment is part of the ${t.design} MW facility design. Adding them would count that capacity twice. Both figures describe the design. Actual usage can vary.</p>
          <p>${escape(t.evidence)} · ${link(["Alberta project record", t.source])}</p>
        </details>
      </figure>`;
    },
    engine() {
      const m = S.engine;
      return `<figure class="bench">
        <figcaption>Weight bandwidth <span>GB/s</span></figcaption>
        ${[
          ["Before", m.before],
          ["After", m.after],
        ]
          .map(
            ([label, value]) =>
              `<div class="bar"><span>${label}</span><i aria-hidden="true" style="width:${(100 * value) / Math.max(m.before, m.after)}%"></i><strong>${value}</strong></div>`
          )
          .join("")}
        <p>After a 4-bit GPU kernel fix, decode ran <strong>${m.speedup}× faster</strong>.</p>
      </figure>`;
    },
    cube() {
      return `<figure class="drawing">
        <img src="assets/cube.svg" width="412" height="210" alt="Schematic showing three reaction wheels on perpendicular faces of a cube on one corner." loading="lazy">
        <figcaption>Control loop · IMU → orientation → PID → wheels</figcaption>
      </figure>`;
    },
  };
  function project(p, view) {
    const figure = Object.prototype.hasOwnProperty.call(figures, p.visual) ? figures[p.visual]() : "";
    const detail = p.details?.length ? [...p.details] : [];
    if (p.id === "tracker" && view === "biz") detail.pop();
    return `<article class="${figure ? "feature" : "compact"}" id="${escape(p.id)}">
      <div>
        <p class="meta">${escape(p.kind)}${p.tools ? `<span>${escape(p.tools)}</span>` : ""}</p>
        <h3>${escape(p.title)}</h3>
        <p>${escape(p[view] || p.intro)}</p>
        ${p.role ? `<p>${escape(p.role)}</p>` : ""}
        ${links(p.links)}
        ${detail.length ? disclosure(detail) : ""}
      </div>
      ${figure}
    </article>`;
  }
  function entry(item, view) {
    const { id, date, title, role, text } = item;
    return `<article class="entry"${id ? ` id="${escape(id)}"` : ""}>
      <div class="row-title"><h3>${escape(title)}</h3>${date ? `<span>${escape(date)}</span>` : ""}</div>
      ${role ? `<p class="role">${escape(role)}</p>` : ""}
      <p>${escape(item[view] || text)}</p>${links(item.links)}
    </article>`;
  }
  function order(list, first) {
    return [
      ...new Set([...first.map((id) => list.find((item) => item.id === id)).filter(Boolean), ...list]),
    ];
  }
  const lens = () => {
    const value = new URLSearchParams(location.search).get("view");
    return value === "engineering" ? "tech" : value === "business" ? "biz" : "all";
  };
  const getTarget = () => document.getElementById(location.hash.slice(1));
  const views = $("#views");
  let current;
  function render(view) {
    if (view === current) return;
    const open = $$("article[id]").map((article) => [
      article.id,
      [...article.querySelectorAll("details")].map((d) => d.open),
    ]);
    const projects = order(S.projects, S.first[view])
      .map((p) => project(p, view))
      .join("");
    const roles = order(S.experience, view === "biz" ? ["frc", "policy"] : [])
      .map((r) => entry(r, view))
      .join("");
    $("#work-list").innerHTML = projects;
    $("#roles").innerHTML = roles;
    for (const [id, states] of open) {
      document
        .getElementById(id)
        ?.querySelectorAll("details")
        .forEach((d, i) => (d.open = !!states[i]));
    }
    current = view;
    document.documentElement.dataset.view = view;
    $$("#views button[data-view]").forEach((b) =>
      b.setAttribute("aria-pressed", String(view === b.dataset.view))
    );
    $$("[data-resume]").forEach((a) => {
      a.href = S.resumes[view];
      a.title = view === "biz" ? "Business resume (PDF)" : "Software engineering resume (PDF)";
    });
    $("#view-note").textContent =
      view === "biz"
        ? "Business projects first. Business resume selected."
        : view === "tech"
          ? "Engineering projects first. Software resume selected."
          : "Default order. Software resume selected.";
  }
  // Keep shared fragments valid even in a different audience. All projects remain in the DOM.
  function goTo(target) {
    if (!target) return;
    const detail = target.closest("details");
    if (detail) detail.open = true;
    if (!target.matches("button, a, input")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function navigate(hash) {
    if (location.hash !== hash) history.pushState(null, "", hash);
    goTo(getTarget());
  }
  function changeView(view, commit) {
    if (view === current) return;
    const target = getTarget();
    const key = target?.id;
    const top = target?.getBoundingClientRect().top;
    const keepTarget = target && top >= 0 && top < window.innerHeight;
    const before = views.getBoundingClientRect().top;
    if (commit) {
      const url = new URL(location.href);
      if (view === "all") url.searchParams.delete("view");
      else url.searchParams.set("view", view === "biz" ? "business" : "engineering");
      history.pushState(null, "", url);
    }
    render(view);
    const shift = keepTarget
      ? document.getElementById(key).getBoundingClientRect().top - top
      : views.getBoundingClientRect().top - before;
    if (commit && Math.abs(shift) > 1) window.scrollBy(0, shift);
  }

  $("#leaders").innerHTML = S.leadership.map((r) => entry(r, current)).join("");
  $("#build-list").innerHTML = S.building.map((r) => entry(r, current)).join("");
  const today = new Date().toISOString().slice(0, 10);
  $("#events").innerHTML = S.competitions
    .filter((r) => !r.until || today <= r.until)
    .map((r) => entry(r, current))
    .join("");
  $("#activity").innerHTML =
    '<a data-resume href="resume.pdf">Resume (PDF)</a>' + S.socials.map(link).join("");
  $$("[data-email]").forEach((a) => (a.href = "mailto:" + S.email));
  $("#address").textContent = S.email;
  $("[data-availability]").textContent = "Open to " + S.term + " co-op";
  $("#looking").textContent = `I’m looking for ${S.term} co-op roles in software, AI, product or finance.`;
  render(lens());
  views.hidden = false;
  views.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-view]");
    if (button) changeView(button.dataset.view, true);
  });
  window.addEventListener("popstate", () => changeView(lens(), false));
  window.addEventListener("hashchange", () => goTo(getTarget()));
  if (location.hash && !window.scrollY) goTo(getTarget());

  const copy = $("#copy");
  copy.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(S.email);
      $("#copy-status").textContent = "Email copied.";
    } catch {
      window.getSelection()?.selectAllChildren($("#address"));
      $("#copy-status").textContent = "Email selected. Use your device’s Copy command.";
    }
  };

  const dialog = $("#menu");
  const opener = $("#open-menu");
  const search = $("#query");
  const commands = $("#commands");
  // Native dialog keeps focus inside. Normal links still work without the palette.
  function fillMenu() {
    const sections = [
      "projects",
      "experience",
      "leadership",
      "building",
      "competitions",
      "education",
      "skills",
      "contact",
    ];
    const list = [
      ...sections.map((id) => [document.getElementById(id).querySelector("h2").innerText, "#" + id]),
      [current === "biz" ? "Business resume (PDF)" : "Software resume (PDF)", S.resumes[current]],
      ["Email Ashwathram", "mailto:" + S.email],
      ...order(S.projects, S.first[current])
        .concat(S.building)
        .map((p) => [p.title, "#" + p.id]),
      ...S.socials,
      ["Back to top", "#top"],
    ];
    const q = search.value.trim().toLowerCase();
    const matches = list.filter(([label]) => label.toLowerCase().includes(q));
    commands.replaceChildren(
      ...matches.map(([label, href]) => {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = label;
        return a;
      })
    );
    if (!matches.length) commands.textContent = "No matching links.";
    commands.scrollTop = 0;
  }
  function showMenu() {
    search.value = "";
    fillMenu();
    dialog.showModal();
    search.focus();
  }
  if (typeof dialog.showModal === "function") {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
      opener.querySelector("span").textContent = "Ctrl K";
      opener.setAttribute("aria-label", "Ctrl K Open menu");
    }
    opener.hidden = false;
    opener.onclick = showMenu;
    $("#close-menu").onclick = () => dialog.close();
    search.addEventListener("input", fillMenu);
    // Some WebKit configurations only tab to text fields by default.
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const controls = [...dialog.querySelectorAll("a, button, input:not(:disabled)")];
      const next = controls.indexOf(document.activeElement) + (event.shiftKey ? -1 : 1);
      event.preventDefault();
      controls[(next + controls.length) % controls.length].focus();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (
          event.clientY < r.top ||
          event.clientY > r.bottom ||
          event.clientX < r.left ||
          event.clientX > r.right
        )
          dialog.close();
      }
      if (event.target.closest("a")) dialog.close();
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) dialog.close();
        else showMenu();
      }
      if (!dialog.open || !(event.target === search || commands.contains(event.target))) return;
      const items = [...commands.querySelectorAll("a")];
      if (!items.length) return;
      if (event.key === "Enter" && event.target === search) {
        event.preventDefault();
        items[0].click();
      }
      if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        const index = items.indexOf(document.activeElement);
        if (index === 0 && event.key === "ArrowUp") search.focus();
        else if (event.key === "ArrowDown") items[(index + 1) % items.length].focus();
        else items[index < 0 ? items.length - 1 : index - 1].focus();
      }
    });
  }
  document.addEventListener("click", (event) => {
    const a = event.target.closest('a[href^="#"]');
    if (
      !a ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button
    )
      return;
    if (!document.getElementById(a.hash.slice(1))) return;
    event.preventDefault();
    navigate(a.hash);
  });
})();
