
(function () {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function plot(o) {
    const W = o.w || 380, H = o.h || 290;
    const L = o.padL || 46, R = o.padR || 74, T = o.padT || 16, B = o.padB || 40;
    const xmax = o.xmax, ymax = o.ymax, xmin = o.xmin || 0, ymin = o.ymin || 0;
    const X = (v) => L + ((v - xmin) / (xmax - xmin)) * (W - L - R);
    const Y = (v) => H - B - ((v - ymin) / (ymax - ymin)) * (H - T - B);
    const out = [];
    out.push(`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'graph')}">`);
    // grid
    if (o.grid !== false) {
      (o.xt || []).forEach((t) => out.push(`<line class="gridl" x1="${X(t)}" x2="${X(t)}" y1="${Y(ymin)}" y2="${Y(ymax)}"/>`));
      (o.yt || []).forEach((t) => out.push(`<line class="gridl" x1="${X(xmin)}" x2="${X(xmax)}" y1="${Y(t)}" y2="${Y(t)}"/>`));
    }
    // areas first so lines sit on top
    (o.items || []).filter((i) => i.t === 'poly').forEach((i) => {
      const pts = i.p.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ');
      out.push(`<polygon class="f-${i.c || 'hl'}${i.cls ? ' ' + i.cls : ''}" points="${pts}"/>`);
      if (i.label) {
        const cx = i.p.reduce((s, q) => s + q[0], 0) / i.p.length;
        const cy = i.p.reduce((s, q) => s + q[1], 0) / i.p.length;
        const lp = i.lp || [cx, cy];
        out.push(`<text class="arealbl" x="${X(lp[0])}" y="${Y(lp[1]) + 4}" text-anchor="middle">${esc(i.label)}</text>`);
      }
    });
    // axes
    out.push(`<line class="axis" x1="${X(xmin)}" y1="${Y(ymin)}" x2="${X(xmax)}" y2="${Y(ymin)}"/>`);
    out.push(`<line class="axis" x1="${X(xmin)}" y1="${Y(ymin)}" x2="${X(xmin)}" y2="${Y(ymax)}"/>`);
    (o.xt || []).forEach((t) => out.push(`<text class="tick" x="${X(t)}" y="${Y(ymin) + 15}" text-anchor="middle">${esc(o.xf ? o.xf(t) : t)}</text>`));
    (o.yt || []).forEach((t) => out.push(`<text class="tick" x="${X(xmin) - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(o.yf ? o.yf(t) : t)}</text>`));
    if (o.xl) out.push(`<text class="axlbl" x="${X(xmax)}" y="${H - 6}" text-anchor="end">${esc(o.xl)}</text>`);
    if (o.yl) out.push(`<text class="axlbl" x="${X(xmin) + 4}" y="${T - 4 < 10 ? 10 : T - 4}" text-anchor="start">${esc(o.yl)}</text>`);

    (o.items || []).forEach((i) => {
      const c = i.c || 'n';
      if (i.t === 'line') {
        const pts = i.p.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ');
        out.push(`<polyline class="ln k-${c}${i.dash ? ' dash' : ''}${i.cls ? ' ' + i.cls : ''}" points="${pts}" style="stroke-width:${i.w || 2.6}"/>`);
        if (i.label) {
          const end = i.lpos === 'start' ? i.p[0] : i.p[i.p.length - 1];
          const dx = i.ldx || 5, dy = i.ldy || 4;
          out.push(`<text class="lbl t-${c}" x="${X(end[0]) + dx}" y="${Y(end[1]) + dy}">${esc(i.label)}</text>`);
        }
      } else if (i.t === 'guide') {
        const [a, b] = i.p;
        out.push(`<polyline class="guide" points="${X(xmin)},${Y(b)} ${X(a)},${Y(b)} ${X(a)},${Y(ymin)}"/>`);
        if (i.xl !== undefined) out.push(`<text class="gl" x="${X(a)}" y="${Y(ymin) + 28}" text-anchor="middle">${esc(i.xl)}</text>`);
        if (i.yl !== undefined) out.push(`<text class="gl" x="${X(xmin) - 6}" y="${Y(b) + 4}" text-anchor="end">${esc(i.yl)}</text>`);
      } else if (i.t === 'hline') {
        out.push(`<line class="ln k-${c}${i.dash ? ' dash' : ''}" x1="${X(i.x1 ?? xmin)}" x2="${X(i.x2 ?? xmax)}" y1="${Y(i.y)}" y2="${Y(i.y)}" style="stroke-width:${i.w || 2}"/>`);
        if (i.label) out.push(`<text class="lbl t-${c}" x="${X(i.x2 ?? xmax) + 4}" y="${Y(i.y) + 4}">${esc(i.label)}</text>`);
      } else if (i.t === 'vline') {
        out.push(`<line class="ln k-${c}${i.dash ? ' dash' : ''}" y1="${Y(i.y1 ?? ymin)}" y2="${Y(i.y2 ?? ymax)}" x1="${X(i.x)}" x2="${X(i.x)}" style="stroke-width:${i.w || 2}"/>`);
        if (i.label) out.push(`<text class="lbl t-${c}" x="${X(i.x)}" y="${Y(i.y2 ?? ymax) - 4}" text-anchor="middle">${esc(i.label)}</text>`);
      } else if (i.t === 'pt') {
        out.push(`<circle class="pt k-${c}" cx="${X(i.p[0])}" cy="${Y(i.p[1])}" r="${i.r || 4.5}"/>`);
        if (i.label) out.push(`<text class="ptl" x="${X(i.p[0]) + (i.dx ?? 7)}" y="${Y(i.p[1]) + (i.dy ?? -7)}" text-anchor="${i.anchor || 'start'}">${esc(i.label)}</text>`);
      } else if (i.t === 'text') {
        out.push(`<text class="${i.cls || 'note'} t-${c}" x="${X(i.p[0])}" y="${Y(i.p[1])}" text-anchor="${i.anchor || 'middle'}">${esc(i.s)}</text>`);
      } else if (i.t === 'arrow') {
        const x1 = X(i.from[0]), y1 = Y(i.from[1]), x2 = X(i.to[0]), y2 = Y(i.to[1]);
        const a = Math.atan2(y2 - y1, x2 - x1), hl = 8;
        const p1 = [x2 - hl * Math.cos(a - 0.45), y2 - hl * Math.sin(a - 0.45)];
        const p2 = [x2 - hl * Math.cos(a + 0.45), y2 - hl * Math.sin(a + 0.45)];
        out.push(`<line class="arw k-${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
        out.push(`<polygon class="arwh k-${c}" points="${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}"/>`);
      } else if (i.t === 'brace') {
        // vertical bracket on the y-axis side showing a price gap
        const xx = X(i.x), ya = Y(i.y1), yb = Y(i.y2);
        out.push(`<polyline class="brace k-${c}" points="${xx + 6},${ya} ${xx},${ya} ${xx},${yb} ${xx + 6},${yb}"/>`);
        if (i.label) out.push(`<text class="lbl t-${c}" x="${xx - 4}" y="${(ya + yb) / 2 + 4}" text-anchor="end">${esc(i.label)}</text>`);
      }
    });
    out.push('</svg>');
    return out.join('');
  }

  // Linear helpers: a line through intercept a and slope b: P = a + bQ
  const lin = (a, b) => ({ a, b, P: (q) => a + b * q, Q: (p) => (p - a) / b });
  const cross = (d, s) => { const q = (s.a - d.a) / (d.b - s.b); return [q, d.P(q)]; };
  const seg = (L, q0, q1) => [[q0, L.P(q0)], [q1, L.P(q1)]];
  // clip a line to the visible box [0,xmax]x[0,ymax]
  function clip(L, xmax, ymax) {
    const pts = [];
    const tryPt = (q, p) => { if (q >= -1e-9 && q <= xmax + 1e-9 && p >= -1e-9 && p <= ymax + 1e-9) pts.push([q, p]); };
    tryPt(0, L.P(0)); tryPt(xmax, L.P(xmax));
    if (L.b !== 0) { tryPt(L.Q(0), 0); tryPt(L.Q(ymax), ymax); }
    pts.sort((u, v) => u[0] - v[0]);
    return [pts[0], pts[pts.length - 1]];
  }

  // Smooth tween helper for animations
  function tween(ms, fn, done) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { fn(1); done && done(); return; }
    const t0 = performance.now();
    const step = (now) => {
      let k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      try { fn(e); } catch (err) { return; } // the page moved on mid-animation
      if (k < 1) requestAnimationFrame(step); else done && done();
    };
    requestAnimationFrame(step);
  }
  const mix = (a, b, k) => a + (b - a) * k;
  const r2 = (v) => Math.round(v * 100) / 100;
  const money = (v) => (v < 0 ? '−$' : '$') + Math.abs(r2(v)).toLocaleString(undefined, { maximumFractionDigits: 2 });

  window.CH = { plot, lin, cross, seg, clip, tween, mix, r2, money, esc };
})();
