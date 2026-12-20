/* Builds the page sections from content.js. You shouldn't need to edit this file to update the site. */
(function () {
  "use strict";
  var S = window.SITE;
  if (!S) return;
  var F = S.facts || {};
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function show(s) { return s ? ' data-show="' + esc(s) + '"' : ""; }
  function tagFor(side) { return side === "cs" ? "CS" : side === "bba" ? "BBA" : "CS × BBA"; }
  function ext(h) { return /^https?:/.test(h); }
  function link(l, cls) { return '<a class="' + (cls || "text-link") + '" href="' + esc(l[1]) + '"' + (l[1] === "resume.pdf" ? " data-resume" : "") + ">" + esc(l[0]) + "</a>"; }
  function links(list) { return (list || []).map(function (l) { return link(l); }).join(""); }
  function tags(list) { return list && list.length ? '<p class="stack mono"><span class="sr-only">Built with: </span>' + list.map(esc).join(" · ") + "</p>" : ""; }
  function fill(sel, html) { var el = document.querySelector(sel); if (el) el.insertAdjacentHTML("beforeend", html); }
  function figId(p) { return (p.caption || "").split(" · ")[0]; }

  /* ---------- The three stops on the die ---------- */
  function lead(l) { return l ? '<p class="cl-lead"><b>' + esc(l[0]) + '</b>' + (l[1] ? '<span class="cl-unit">' + esc(l[1]) + "</span>" : "") + '<span class="cl-ctx">' + esc(l[2]) + "</span></p>" : ""; }
  if (S.chip) {
    document.querySelectorAll("[data-chapter]").forEach(function (el) {
      var key = el.dataset.chapter, c = S.chip.chapters && S.chip.chapters[key];
      if (!c) return;
      var g = key === "cs" ? "g-cs" : key === "bba" ? "g-bba" : "g-both";
      var h = '<p class="chap-kicker mono ' + g + '">' + esc(c.kicker) + "</p>" +
        '<h2 class="chap-title' + (key === "bba" ? " serif" : "") + '">' + esc(c.title) + "</h2>";
      if (c.record && F.tracker) {
        var r = F.tracker.record;
        h += '<div class="cl-record"><p class="cl-rec-name">' + esc(r.name) + ' <span class="mono">' + esc(r.place) + "</span></p>" +
          '<dl class="cl-pair"><div><dt>Facility design rating</dt><dd>' + esc(r.design) + '</dd></div><div><dt>Available to computing equipment</dt><dd>' + esc(r.computing) + "</dd></div></dl>" +
          '<p class="cl-why">' + esc(r.why) + ' <a class="text-link" href="' + esc(r.source[1]) + '" rel="noopener">Source</a></p></div>' +
          '<p class="cl-scope mono">' + esc(c.scope) + "</p>";
      } else {
        h += lead(c.lead);
        if (c.more) h += '<dl class="cl-more">' + c.more.map(function (m) { return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>";
        if (c.note) h += '<p class="chap-sub">' + esc(c.note) + "</p>";
        if (c.aside) h += '<p class="cl-aside">' + esc(c.aside) + "</p>";
      }
      if (c.link) h += '<p class="cl-go"><a class="text-link" href="' + esc(c.link[1]) + '">' + esc(c.link[0]) + "</a></p>";
      el.innerHTML = h;
    });
    document.querySelectorAll("[data-pin-label]").forEach(function (el) {
      var t = S.chip.blocks && S.chip.blocks[el.dataset.pinLabel];
      if (t) el.textContent = t;
    });
  }
  var now = document.querySelector('[data-render="now-line"]');
  if (now && S.building && S.building.length) now.textContent = "Now building: " + S.building.map(function (b) { return b.title; }).join(" · ");

  /* ---------- Selected work index ---------- */
  fill('[data-render="index"]', '<ul>' + (S.index || []).map(function (x) {
    return '<li' + show(x[3]) + ' data-side="' + esc(x[4]) + '"><a href="' + esc(x[2]) + '"><span class="ix-id mono">' + esc(x[0]) + '</span><span class="ix-what">' + esc(x[1]) + "</span></a></li>";
  }).join("") + "</ul>");

  /* ---------- Now building ---------- */
  fill('[data-render="building"]', S.building.map(function (b, i) {
    var live = /live/i.test(b.status);
    return '<article class="nb' + (i === 0 ? " nb-main" : "") + '" data-side="' + esc(b.side) + '"' + show(b.show) + ' data-read="build-' + esc(b.title) + '">' +
      (b.fig ? '<canvas class="bp nb-fig" data-fig="' + esc(b.fig) + '" data-fixed="1" role="img" aria-label="' + esc(b.title) + ' illustration"></canvas>' : "") +
      '<p class="nb-status mono"><i class="' + (live ? "dot-live" : "dot-wip") + '" aria-hidden="true"></i>' + esc(b.status) + "</p>" +
      "<h3>" + esc(b.title) + "</h3>" +
      '<p class="nb-what">' + esc(b.what) + "</p>" +
      (b.mine ? '<p class="nb-mine">' + esc(b.mine) + "</p>" : "") +
      (b.more ? '<details class="more"><summary>How it works</summary><p>' + esc(b.more) + "</p></details>" : "") +
      '<footer class="project-foot">' + tags(b.tags) + '<span class="nb-links">' + links(b.links) + "</span></footer>" +
      "</article>";
  }).join(""));

  /* ---------- Projects ---------- */
  function bars(b) {
    if (!b) return "";
    var max = Math.max(b.before, b.after);
    return '<figure class="bars" aria-label="' + esc(b.label) + '"><figcaption>' + esc(b.label) + "</figcaption>" +
      [["Before", b.before], ["After", b.after]].map(function (r) {
        return '<div class="bar"><span class="bar-k mono">' + r[0] + '</span><span class="bar-track"><i style="width:' + (r[1] / max * 100).toFixed(1) + '%"></i></span><span class="bar-v mono">' + r[1] + " " + esc(b.unit) + "</span></div>";
      }).join("") + '<p class="bar-note">' + esc(b.note) + "</p></figure>";
  }
  function record() {
    var t = F.tracker; if (!t) return "";
    var r = t.record;
    return '<div class="record"><p class="rec-head mono">' + esc(r.id) + " · " + esc(r.name) + " · " + esc(r.place) + "</p>" +
      '<dl class="rec-pair"><div><dt>Facility design rating</dt><dd>' + esc(r.design) + '</dd></div><div><dt>Available to computing equipment</dt><dd>' + esc(r.computing) + "</dd></div></dl>" +
      '<p class="rec-why"><b>Why two figures?</b> ' + esc(r.why) + "</p>" +
      '<p class="rec-src mono">Source: <a class="text-link" href="' + esc(r.source[1]) + '" rel="noopener">' + esc(r.source[0]) + "</a> · checked " + esc(t.checked) + "</p></div>";
  }
  fill('[data-render="projects"]', S.projects.map(function (p) {
    var id = figId(p);
    var main = p.fig ? '<figure class="fig" data-figpane="main"><canvas class="bp" data-fig="' + esc(p.fig) + '"' + ' role="img" aria-label="' + esc(p.figAlt) + '"></canvas><figcaption class="mono">' + esc(p.caption) + "</figcaption></figure>" : "";
    var alt = "";
    if (p.figBiz === "record") alt = '<figure class="fig fig-rec" data-figpane="alt"><div class="fig-html">' + record() + '</div><figcaption class="mono">' + esc(id) + " · one record, as sourced</figcaption></figure>";
    else if (p.figBiz) alt = '<figure class="fig" data-figpane="alt"><canvas class="bp" data-fig="' + esc(p.figBiz) + '" data-fixed="1" role="img" aria-label="' + esc(p.figBizLabel || "Second figure") + ', illustrative sample"></canvas><figcaption class="mono">' + esc(id) + " · " + esc((p.figBizLabel || "").toLowerCase()) + ", illustrative</figcaption></figure>";
    var switcher = alt ? '<div class="fig-switch" role="group" aria-label="Choose a figure"><button type="button" aria-pressed="true" data-pane="main">' + esc(p.figLabel || "Drawing") + '</button><button type="button" aria-pressed="false" data-pane="alt">' + esc(p.figBizLabel || "Second figure") + "</button></div>" : "";
    var table = p.params && p.params.length ? '<table class="params"><thead><tr><th scope="col">Parameter</th><th scope="col">Value</th><th scope="col">Conditions</th></tr></thead><tbody>' +
      p.params.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="num">' + esc(r[1]) + '</td><td class="cond">' + esc(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>" : "";
    var facts = p.facts && p.facts.length ? '<dl class="facts">' + p.facts.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl>" : "";
    var ld = p.lead ? '<p class="p-lead"><b>' + esc(p.lead[0]) + '</b> <span class="p-unit">' + esc(p.lead[1]) + '</span><span class="p-ctx mono">' + esc(p.lead[2]) + "</span></p>" : "";
    var details = (table || facts) ? '<details class="more"' + (p.size === "feature" ? " open" : "") + "><summary>" + esc(p.detailsLabel || "Details") + "</summary>" + table + facts + (p.figBiz === "record" ? "" : "") + "</details>" : "";
    return '<article class="fb project' + (p.size === "feature" ? " fb-feature" : " fb-compact") + '" data-side="' + esc(p.side) + '"' + show(p.show) +
      ' id="' + esc(p.id) + '" data-read="' + esc(p.id) + '" data-order-all="' + ((p.order || {}).all || 9) + '" data-order-tech="' + ((p.order || {}).tech || 9) + '" data-order-biz="' + ((p.order || {}).biz || 9) + '" tabindex="-1">' +
      '<header class="project-head"><p class="mono fb-id"><span class="side-tag">' + tagFor(p.side) + '</span> <span class="fig-id" data-die="' + esc(p.id) + '">' + esc(id) + "</span> · " + esc(p.meta) + (p.wip ? ' · <span class="wip">In progress</span>' : "") + "</p><h3>" + esc(p.title) + "</h3>" +
      (p.summary ? '<p class="p-sum">' + esc(p.summary) + "</p>" : "") + "</header>" +
      '<div class="figs' + (alt ? " has-alt" : "") + '">' + switcher + main + alt + "</div>" +
      '<div class="fb-body">' + ld + bars(p.bars) + details +
      '<footer class="project-foot">' + tags(p.stack) + '<span class="p-links">' + links(p.links) + "</span></footer></div></article>";
  }).join(""));

  /* ---------- Experience and leadership ---------- */
  function rows(list) {
    return '<ol class="revs">' + list.map(function (r) {
      var lead = r.lead ? Object.keys(r.lead).map(function (k) { return '<p class="rev-lead" data-show="' + k + '">' + esc(r.lead[k]) + "</p>"; }).join("") : "";
      return '<li class="row" data-side="' + esc(r.side) + '"' + show(r.show) + (r.id ? ' id="' + esc(r.id) + '" data-read="' + esc(r.id) + '" tabindex="-1"' : "") + ">" +
        '<p class="rev-when mono">' + esc(r.when) + "</p>" +
        '<div class="rev-role"><h3>' + esc(r.title) + '</h3><p class="org"><span class="side-tag">' + esc(r.tag || tagFor(r.side)) + "</span> " + esc(r.org) + "</p></div>" +
        '<div class="rev-body">' + lead + "<ul>" + r.bullets.map(function (b) { return "<li" + show(b[1]) + ">" + esc(b[0]) + "</li>"; }).join("") + "</ul></div></li>";
    }).join("") + "</ol>";
  }
  fill('[data-render="experience"]', rows(S.experience));
  fill('[data-render="leadership"]', rows(S.leadership));

  /* ---------- Competitions: results first, plans after ---------- */
  function comp(c) {
    var cls = c.award ? "st-award" : c.upcoming ? "st-going" : "st-done";
    return '<li class="comp" data-side="' + esc(c.side) + '"' + show(c.show) + ' data-read="comp-' + esc(c.name) + '">' +
      '<span class="comp-when mono">' + esc(c.when) + "</span>" +
      '<span class="comp-main"><b>' + esc(c.name) + '</b> <span class="comp-kind mono">' + esc(c.kind) + "</span>" +
      (c.note ? '<span class="comp-note">' + esc(c.note) + "</span>" : "") + "</span>" +
      '<span class="comp-side"><span class="comp-st ' + cls + ' mono">' + esc(c.status) + "</span>" + links(c.links) + "</span></li>";
  }
  if (S.competitions) {
    var done = S.competitions.filter(function (c) { return !c.upcoming; }), next = S.competitions.filter(function (c) { return c.upcoming; });
    done.sort(function (a, b) { return (b.award ? 1 : 0) - (a.award ? 1 : 0); });
    fill('[data-render="competitions"]', '<h3 class="comp-h mono">Results</h3><ol class="comps">' + done.map(comp).join("") + "</ol>" +
      (next.length ? '<h3 class="comp-h mono">Coming up</h3><ol class="comps comps-next">' + next.map(comp).join("") + "</ol>" : ""));
  }

  /* ---------- Links: professional only; the channel keeps its own links in its entry ---------- */
  var soc = S.socials.map(function (l) { return '<a href="' + esc(l[1]) + '">' + esc(l[0]) + "</a>"; }).join("");
  document.querySelectorAll('[data-render="socials"]').forEach(function (el) { el.innerHTML = soc; });
})();
