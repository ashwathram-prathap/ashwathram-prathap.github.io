/* Builds the page sections from content.js. You shouldn't need to edit this file to update the site. */
(function () {
  "use strict";
  var S = window.SITE;
  if (!S) return;
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function show(s) { return s ? ' data-show="' + esc(s) + '"' : ""; }
  function tagFor(side) { return side === "cs" ? "CS" : side === "bba" ? "BBA" : "CS × BBA"; }
  function links(list) { return (list || []).map(function (l) { return '<a class="text-link" href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join(""); }
  function chips(list) { return list && list.length ? '<ul class="chips" aria-label="Stack">' + list.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "<span></span>"; }
  function fill(sel, html) { var el = document.querySelector(sel); if (el) el.insertAdjacentHTML("beforeend", html); }

  /* The 3D chip's chapters and pins */
  if (S.chip) {
    document.querySelectorAll("[data-chapter]").forEach(function (el) {
      var c = S.chip.chapters && S.chip.chapters[el.dataset.chapter];
      if (!c) return;
      var g = el.dataset.chapter === "cs" ? "g-cs" : el.dataset.chapter === "bba" ? "g-bba" : "g-both";
      el.innerHTML = '<p class="chap-kicker ' + g + '">' + esc(c.kicker) + '</p>' +
        '<h2 class="chap-title' + (el.dataset.chapter === "bba" ? " serif" : "") + '">' + esc(c.title) + '</h2>' +
        '<dl class="chap-stats">' + (c.stats || []).map(function (st) { return "<div><dt>" + esc(st[0]) + (st[1] ? "<small>" + esc(st[1]) + "</small>" : "") + "</dt><dd>" + esc(st[2]) + "</dd></div>"; }).join("") + '</dl>' +
        (c.sub ? '<p class="chap-sub">' + esc(c.sub) + '</p>' : "");
    });
    document.querySelectorAll("[data-pin-label]").forEach(function (el) {
      var t = S.chip.blocks && S.chip.blocks[el.dataset.pinLabel];
      if (t) el.textContent = t;
    });
  }
  var now = document.querySelector('[data-render="now-line"]');
  if (now && S.building && S.building.length) now.textContent = "Now building: " + S.building.map(function (b) { return b.title; }).join(" · ");

  /* Now building */
  fill('[data-render="building"]', S.building.map(function (b) {
    var live = /live/i.test(b.status);
    return '<article class="nb" data-side="' + esc(b.side) + '"' + show(b.show) + '>' +
      (b.fig ? '<canvas class="bp nb-fig" data-fig="' + esc(b.fig) + '" data-fixed="1" aria-hidden="true"></canvas>' : "") +
      '<p class="nb-status mono"><i class="' + (live ? "dot-live" : "dot-wip") + '"></i>' + esc(b.status) + '</p>' +
      '<h3>' + esc(b.title) + '</h3>' +
      '<p class="nb-what">' + esc(b.what) + '</p>' +
      (b.mine ? '<p class="nb-mine">' + esc(b.mine) + '</p>' : "") +
      '<footer class="project-foot">' + chips(b.tags) + '<span class="nb-links">' + links(b.links) + '</span></footer>' +
      '</article>';
  }).join(""));

  /* Projects */
  fill('[data-render="projects"]', S.projects.map(function (p, i) {
    var n = "3." + (i + 1);
    var fig = p.fig ? '<figure class="fig"><canvas class="bp" data-fig="' + esc(p.fig) + '"' + (p.figBiz ? ' data-fig-biz="' + esc(p.figBiz) + '"' : "") + ' role="img" aria-label="' + esc(p.figAlt) + '"></canvas><figcaption class="mono">Fig. ' + n + ' · ' + esc(p.caption) + '</figcaption></figure>' : "";
    var alt = p.figBiz ? '<figure class="fig fig-alt"><canvas class="bp" data-fig="' + esc(p.figBiz) + '" data-fixed="1" aria-hidden="true"></canvas><figcaption class="mono">Fig. ' + n + 'b · the same project, by the numbers</figcaption></figure>' : "";
    var table = p.params && p.params.length ? '<table class="params"><thead><tr><th>Parameter</th><th>Value</th><th>Conditions</th></tr></thead><tbody>' +
      p.params.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>" : "";
    var facts = p.facts && p.facts.length ? '<dl class="facts">' + p.facts.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl>" : "";
    return '<article class="fb project" data-side="' + esc(p.side) + '"' + show(p.show) + ' id="' + esc(p.id) + '">' +
      '<div class="figs">' + fig + alt + '</div>' +
      '<div class="fb-body"><header class="project-head"><p class="mono fb-id"><span class="side-tag">' + tagFor(p.side) + '</span> ' + n + ' · ' + esc(p.meta) + (p.wip ? ' · <span class="wip">In progress</span>' : "") + '</p><h3>' + esc(p.title) + '</h3></header>' +
      (p.note ? '<p class="bridge-note">' + esc(p.note) + '</p>' : "") + table + facts +
      '<footer class="project-foot">' + chips(p.stack) + links(p.links) + '</footer></div></article>';
  }).join(""));

  /* Experience and leadership tables */
  function rows(list) {
    return '<table class="revs"><thead><tr><th>Revision</th><th>Role</th><th>Changes</th></tr></thead><tbody>' + list.map(function (r) {
      return '<tr class="row" data-side="' + esc(r.side) + '"' + show(r.show) + '><td class="mono">' + esc(r.when) + '</td>' +
        '<td><h3>' + esc(r.title) + '</h3><p class="org"><span class="side-tag">' + esc(r.tag || tagFor(r.side)) + '</span> ' + esc(r.org) + '</p></td>' +
        '<td><ul>' + r.bullets.map(function (b) { return "<li" + show(b[1]) + ">" + esc(b[0]) + "</li>"; }).join("") + '</ul></td></tr>';
    }).join("") + "</tbody></table>";
  }
  fill('[data-render="experience"]', rows(S.experience));
  fill('[data-render="leadership"]', rows(S.leadership));

  /* Competitions */
  if (S.competitions) fill('[data-render="competitions"]', '<ol class="comps">' + S.competitions.map(function (c) {
    var cls = /award/i.test(c.status) ? "st-award" : /going/i.test(c.status) ? "st-going" : "st-done";
    return '<li class="comp" data-side="' + esc(c.side) + '"' + show(c.show) + '>' +
      '<span class="comp-when mono">' + esc(c.when) + '</span>' +
      '<span class="comp-main"><b>' + esc(c.name) + '</b> <span class="comp-kind mono">' + esc(c.kind) + '</span>' +
      (c.note ? '<span class="comp-note">' + esc(c.note) + '</span>' : "") + '</span>' +
      '<span class="comp-side"><span class="comp-st ' + cls + ' mono">' + esc(c.status) + '</span>' + links(c.links) + '</span></li>';
  }).join("") + '</ol>');

  /* Links */
  var soc = S.socials.map(function (l) { return '<a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join("");
  var ch = S.channel.map(function (l) { return '<a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join("");
  document.querySelectorAll('[data-render="socials"]').forEach(function (el) { el.innerHTML = soc; });
  document.querySelectorAll('[data-render="channel"]').forEach(function (el) { el.innerHTML = '<span class="ch-label">ashwa.builds</span>' + ch; });
})();
