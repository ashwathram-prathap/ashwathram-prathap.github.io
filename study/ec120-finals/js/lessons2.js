
(function () {
  const { plot, lin, clip, tween, mix, r2, money } = CH, { pay } = window.EC, L = window.LESSONS;
  const rg = (id, label, min, max, step, val) => `<label for="${id}">${label} <output id="${id}O"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const W = (id, ctl, two) => `<div class="widget" id="${id}"><div class="wctl">${ctl}</div><div class="wrow${two ? ' two' : ''}"><div class="wfig"></div>${two ? '<div class="wfig2"></div></div><div class="wout"></div>' : '<div class="wout"></div></div>'}</div>`;
  const chips = (attr, o, sel) => `<div class="btnrow wrap">${o.map(([k, t]) => `<button class="chip${k === sel ? ' sel' : ''}" data-${attr}="${k}" type="button">${t}</button>`).join('')}</div>`;
  const IQ = (...a) => a.map((x) => `<div class="inq" data-q="${x}"></div>`).join('');
  const trap = (t) => `<div class="trap"><span class="hand">Trap</span> ${t}</div>`;
  const rule = (tag, t) => `<div class="rule"><span class="tag">${tag}</span>${t}</div>`;
  const card = (t, p) => `<div class="pcard"><span class="ptag">${t}</span><p>${p}</p></div>`;
  const sec = (h, b) => `<section class="sec"><h3>${h}</h3>${b}</section>`;
  const facts = (r, c) => `<table class="facts${c ? ' center' : ''}">${r.map((x, i) => '<tr>' + x.map((y) => (i ? `<td>${y}</td>` : `<th>${y}</th>`)).join('') + '</tr>').join('')}</table>`;
  const kv = (o) => `<dl class="kv">${o.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  const steps = (h, s) => `<div class="worked"><div class="wk-h">Worked: ${h}</div><ol class="steps">${s.map((x) => `<li>${x}</li>`).join('')}</ol><button class="btn ghost nextstep" type="button">Show next step</button></div>`;
  // wire(root, widgetId, {sliderId: formatter}, chipAttrs, draw)
  function wire(root, id, sl, at, draw) {
    const w = root.querySelector('#' + id), st = {}, ids = Object.keys(sl);
    const el = (k) => root.querySelector('#' + k);
    const go = () => { ids.forEach((k) => { st[k] = +el(k).value; el(k + 'O').textContent = sl[k](st[k]); }); const r = draw(st, w); if (!r) return; w.querySelector('.wfig').innerHTML = r.fig; if (r.fig2) w.querySelector('.wfig2').innerHTML = r.fig2; w.querySelector('.wout').innerHTML = r.out; };
    ids.forEach((k) => el(k).addEventListener('input', go));
    at.forEach((a) => { const bs = w.querySelectorAll(`[data-${a}]`); st[a] = (w.querySelector(`[data-${a}].sel`) || bs[0]).dataset[a]; bs.forEach((b) => b.addEventListener('click', () => { st[a] = b.dataset[a]; bs.forEach((x) => x.classList.toggle('sel', x === b)); go(); })); });
    go();
    return { go, set(k, v, ms = 900) { const e = el(k), a = +e.value; tween(ms, (t) => { e.value = mix(a, v, t); go(); }); } };
  }
  const D$ = (v) => '$' + r2(v).toLocaleString('en-CA');

  
  L[9] = { exam: 'Lecture 10. Expect graph questions: read imports or exports, find the surplus gain, label the tariff areas.', html:
    sec('Open the border: the world price takes over', `<p>Start with <b>autarky</b> (no trade): domestic supply meets domestic demand. Then let in the <b>world price P<sub>W</sub></b>. A small country can’t change it, so the domestic price moves to it. Drag the world price above and below $500.</p>
    ${W('w-trade', rg('tdP', 'World price of shoes', 200, 800, 10, 350) + rg('tdT', 'Tariff per pair (only bites when importing)', 0, 150, 10, 0))}
    ${facts([['', 'P<sub>W</sub> below P<sub>A</sub>: import', 'P<sub>W</sub> above P<sub>A</sub>: export'], ['Domestic price', '↓', '↑'], ['Domestic production', '↓', '↑'], ['Domestic consumption', '↑', '↓'], ['Consumer surplus', '<b>↑</b>', '↓'], ['Producer surplus', '↓', '<b>↑</b>'], ['Total surplus', '<b>↑</b>', '<b>↑</b>']], 1)}
    ${rule('Formula', '<b>Gain from trade = ½ × (imports or exports) × (price change)</b>. It’s the triangle between S and D at the world price.')}
    ${trap('Trade always raises <b>total</b> surplus, but it always creates <b>losers</b>: producers when importing, consumers when exporting.')}
    ${IQ('n9b', 'n9a', 'mt29', 'mt36', 'n9c')}`) +
    sec('Exports: when the world pays more', `<p>If the world price is <b>above</b> the no-trade price, sellers won’t sell at home for less than foreigners pay. So Canadians end up paying the <b>world price</b> too.</p>
    <p>At that higher price, domestic sellers make more and domestic buyers buy less. The leftover is sold abroad: <b>exports = Qs − Qd</b> at the world price.</p>
    ${steps('shoes when the world price is $650, then $800', ['No trade: price $500, quantity 50 (thousand).', 'World price $650. Demand P = 1,000 − 10Q gives Qd = 35. Supply P = 200 + 6Q gives Qs = 75. Exports = 75 − 35 = <b>40</b>.', 'Gain from trade = ½ × 40 × (650 − 500) = <b>3,000</b> ($3 million).', 'The world price rises to $800. Now Qd = 20 and Qs = 100, so exports = <b>80</b>. Buyers cut back and sellers expand, so the gap grows from both sides.'])}
    ${rule('Already trading, and the world price moves', 'The domestic price moves <b>with it</b>. World price ↑: an exporter exports <b>more</b>, and an importer imports <b>less</b>. World price ↓: the reverse.')}
    ${trap('Exporting helps domestic <b>sellers</b> and hurts domestic <b>buyers</b>, who now pay more. Total surplus still rises.')}
    ${IQ('r9a', 'mt34')}`) +
    sec('Where comparative advantage comes from', `<div class="grid4">${card('Factor endowments', 'Land, resources, labour, capital.')}${card('Climate & geography', 'Coffee in Brazil, canola on the Prairies.')}${card('Human capital', 'Education, skills, expertise.')}${card('Acquired advantages', 'Specialized knowledge, learning by doing, economies of scale.')}</div>${IQ('n9i')}`) +
    sec('Tariffs: two triangles of waste', `<p>A <b>tariff</b> is a tax on imports. The domestic price rises to <b>P<sub>W</sub> + t</b>. Set the world price above to $350, then drag the tariff and watch the areas appear.</p>
    ${facts([['Area', 'What it is'], ['C', 'moved from consumers to domestic producers'], ['E', '<b>government revenue</b> = t × imports after the tariff'], ['D', 'DWL: goods made at home that were cheaper abroad'], ['F', 'DWL: trades buyers no longer make'], ['C + D + E + F', 'total loss of consumer surplus']])}
    <div class="qfig">${window.EC.FIG.tariff()}</div>
    ${rule('Formula', '<b>DWL of a tariff = ½ × t × (drop in imports)</b>. That’s D and F together.')}
    ${steps('tariff on shoes (world price $350, tariff $60)', ['No tariff: demand P = 1,000 − 10Q gives Qd = 65. Supply P = 200 + 6Q gives Qs = 25. Imports = 40 (thousand).', 'Tariff moves the price to $410: Qd = 59, Qs = 35. Imports = 24.', 'Revenue = 60 × 24 = <b>1,440</b> ($1.44 million).', 'Imports fell by 16. DWL = ½ × 60 × 16 = <b>480</b> ($480,000).'])}
    ${IQ('n9d', 'mt21', 'n9h')}`) +
    sec('Quotas, other barriers and who sets the rules', `<p>An <b>import quota</b> caps the quantity. Set to the same import level, it raises the price exactly like a tariff. The difference is <b>who gets E</b>.</p>
    <div class="split2">${card('Tariff', 'E goes to the <b>government</b>. DWL = <b>D + F</b>.')}${card('Quota', 'E goes to whoever holds the import licences, often foreign firms. Your lectures (10 and 15) count it as lost: DWL = <b>D + E + F</b>.')}</div>
    ${trap('If a question says “rents to license holders”, that’s the quota. If it asks for quota DWL with the lettered graph, the lecture answer is D + E + F.')}
    <h4>Arguments for restricting trade</h4><p>National security · protecting infant industries · fair competition · labour and environmental standards · protecting jobs.</p>
    <h4>Institutions</h4>${facts([['Name', 'Idea'], ['GATT → WTO (1995)', 'negotiates rules and settles disputes'], ['Most-favoured-nation', 'don’t discriminate between trading partners'], ['National treatment', 'treat imports like domestic goods once inside'], ['Free-trade area', 'no barriers among members: CUSMA, CETA, CPTPP'], ['Customs union', '+ common external trade policy: Mercosur'], ['Common market', '+ free movement of labour and capital: EU']])}
    ${IQ('mt9', 'n9e', 'n9g', 'n9f')}`),
    init(r) {
      const D = lin(1000, -10), S = lin(200, 6), PA = 500;
      wire(r, 'w-trade', { tdP: D$, tdT: D$ }, [], (s) => {
        const imp = s.tdP < PA, t = imp ? Math.min(s.tdT, PA - s.tdP) : 0, p = s.tdP + t, qd = D.Q(p), qs = S.Q(p), qd0 = D.Q(s.tdP), qs0 = S.Q(s.tdP), v = Math.abs(qd - qs), gain = Math.abs(qd0 - qs0) * Math.abs(PA - s.tdP) / 2, dwl = t * ((qd0 - qs0) - (qd - qs)) / 2;
        const it = [{ t: 'poly', p: [[0, 1000], [qd, p], [0, p]], c: 'cs', label: 'CS', lp: [8, p + (1000 - p) * 0.35] }, { t: 'poly', p: [[0, p], [qs, p], [0, 200]], c: 'ps', label: p > 290 ? 'PS' : '', lp: [Math.max(4, qs * 0.25), p - (p - 200) * 0.3] }];
        if (t) it.push({ t: 'poly', p: [[qs, s.tdP], [qd, s.tdP], [qd, p], [qs, p]], c: 'tax', label: 'E' }, { t: 'poly', p: [[qs0, s.tdP], [qs, p], [qs, s.tdP]], c: 'dwl' }, { t: 'poly', p: [[qd0, s.tdP], [qd, p], [qd, s.tdP]], c: 'dwl' });
        if (!imp && s.tdP > PA) it.push({ t: 'poly', p: [[qd, p], [qs, p], [50, 500]], c: 'tr' });
        it.push({ t: 'line', p: [[0, 200], [100, 800]], c: 's', label: 'Supply' }, { t: 'line', p: [[0, 1000], [100, 0]], c: 'd', label: 'Demand', ldy: -8 }, { t: 'hline', y: s.tdP, c: 'a', dash: true, label: 'P_W' });
        if (t) it.push({ t: 'hline', y: p, c: 'a', label: '+ tariff' });
        if (v > 1) it.push({ t: 'arrow', from: [Math.min(qd, qs), p], to: [Math.max(qd, qs), p], c: imp ? 'd' : 's' });
        return { fig: plot({ xmax: 100, ymax: 1000, xt: [20, 40, 60, 80, 100], yt: [200, 350, 500, 650, 800, 1000], xl: 'Shoes (thousands)', yl: 'Price ($)', items: it }),
          out: `<p class="pill ${imp ? 'in' : s.tdP > PA ? 'out' : 'on'}">${s.tdP === PA ? 'No trade: same price' : imp ? 'Imports ' + r2(v) + ' thousand' : 'Exports ' + r2(v) + ' thousand'}</p>` + kv([['Domestic buyers', r2(qd) + 'k'], ['Domestic sellers', r2(qs) + 'k'], ['Gain vs. no trade', D$((gain - dwl) * 1000)], ...(t ? [['Tariff revenue (E)', D$(t * (qd - qs) * 1000)], ['Deadweight loss (D + F)', D$(dwl * 1000)]] : [])]) };
      });
    } };

  
  L[10] = { exam: 'Lecture 11. Find the private and social optimum on a graph, pick the right policy, sort goods into the 2 × 2 grid.', html:
    sec('When bystanders pay (or gain)', `<p>An <b>externality</b> is a side effect on people who aren’t buying or selling. The market only looks at <b>private</b> curves, so it gets the quantity wrong.</p>
    <div class="formula-pair"><div><span class="ptag">Negative: a cost</span><div class="formula">MSC = MPC + MEC</div></div><div><span class="ptag">Positive: a benefit</span><div class="formula">MSB = MPB + MEB</div></div></div>
    ${W('w-ext', chips('ek', [['neg', 'Negative (pollution)'], ['pos', 'Positive (vaccines)']], 'neg') + rg('exE', 'Size of the external effect per unit', 0, 6, 1, 4) + rg('exT', 'Corrective tax or subsidy', 0, 6, 1, 0))}
    ${facts([['', 'Market makes', 'Social optimum', 'Fix'], ['Negative', 'too <b>much</b>', 'MSC = demand', 'tax = MEC'], ['Positive', 'too <b>little</b>', 'MSB = supply', 'subsidy = MEB']])}
    ${rule('Formula', 'DWL = ½ × |Q<sub>market</sub> − Q*| × MEC (or MEB). Total surplus at the market quantity = surplus at Q* <b>minus</b> that DWL.')}
    ${IQ('n10a', 'n10b', 'n10c', 'mt3', 'mt13', 'mt16', 'mt18')}`) +
    sec('Four ways to fix it', `<div class="grid4">${card('Private bargaining', '<b>Coase theorem:</b> with clear property rights and cheap bargaining, people reach the efficient outcome themselves. The right decides who <b>pays</b>, not what happens.')}${card('Corrective tax / subsidy', 'Tax = <b>MEC</b>, subsidy = <b>MEB</b>. People now feel the full cost or benefit.')}${card('Cap and trade', 'Government caps total pollution and hands out permits. Firms trade them, so cuts happen <b>where they’re cheapest</b>.')}${card('Laws and rules', 'Simple, but blunt: can ban too much and kill the incentive to innovate.')}</div>
    ${trap('Coase fails when <b>many people</b> are affected, rights are unclear, or people refuse “unfair” deals (endowment effect, loss aversion).')}
    ${trap('The tax equals the <b>external</b> cost, not the social cost.')}
    ${IQ('n10d', 'n10e', 'n10f', 'mt14', 'mt28', 'n10j')}`) +
    sec('Two questions sort every good', `<p><b>Excludable?</b> Can you stop people who don’t pay? <b>Rival?</b> Does my use leave less for you?</p>
    ${facts([['', 'Rival', 'Nonrival'], ['<b>Excludable</b>', '<b>Private good</b><br>pizza, candy bar', '<b>Club good</b><br>software, online news, toll roads'], ['<b>Nonexcludable</b>', '<b>Common resource</b><br>fishing pond, town commons', '<b>Public good</b><br>national defence, justice system, street lights']])}
    <div class="split2">${card('Public good ⇒ free riders', 'People benefit without paying, so private markets provide <b>too little</b>. Government can fund it when social benefit exceeds cost.')}${card('Common resource ⇒ tragedy of the commons', 'You get the whole benefit and share the damage, so it’s <b>overused</b>. Fix with ownership or access rights.')}</div>
    ${IQ('n10g', 'n10h', 'n10i', 'mt32')}`),
    init(r) {
      wire(r, 'w-ext', { exE: D$, exT: D$ }, ['ek'], (s) => {
        const neg = s.ek === 'neg', S = lin(2 + (neg ? s.exT : 0), 1), D = lin(20 + (neg ? 0 : s.exT), -1), qm = (D.a - S.a) / 2, qo = neg ? (18 - s.exE) / 2 : (18 + s.exE) / 2, e = s.exE;
        const soc = neg ? lin(2 + e, 1) : lin(20 + e, -1), other = neg ? lin(20, -1) : lin(2, 1), it = [];
        if (Math.abs(qm - qo) > 0.01) it.push({ t: 'poly', p: [[qo, soc.P(qo)], [qm, soc.P(qm)], [qm, other.P(qm)]], c: 'dwl', label: 'DWL', lp: [qm + (qm > qo ? 1.2 : -1.4), (soc.P(qm) + other.P(qm)) / 2] });
        it.push({ t: 'line', p: clip(lin(2, 1), 20, 26), c: 's', label: 'MPC' }, { t: 'line', p: clip(lin(20, -1), 20, 26), c: 'd', label: 'MPB', ldy: -6 });
        if (e) it.push({ t: 'line', p: clip(soc, 20, 26), c: neg ? 'a' : 'g', label: neg ? 'MSC' : 'MSB', ldy: neg ? -2 : -10 });
        if (s.exT) it.push({ t: 'line', p: clip(neg ? S : D, 20, 26), c: 'n', dash: true, w: 1.6 });
        const pm = neg ? D.P(qm) : S.P(qm);
        it.push({ t: 'guide', p: [qm, pm] }, { t: 'pt', p: [qm, pm], c: 'n', label: 'market', dy: 16 }, { t: 'pt', p: [qo, soc.P(qo)], c: neg ? 'a' : 'g', r: 6, label: 'best', dy: -10 });
        const dwl = Math.abs(qm - qo) * Math.abs(soc.P(qm) - other.P(qm)) / 2;
        return { fig: plot({ xmax: 20, ymax: 26, xt: [5, 10, 15, 20], yt: [5, 10, 15, 20, 25], xl: 'Quantity', yl: '$', items: it }),
          out: `<p class="pill ${Math.abs(qm - qo) < 0.01 ? 'on' : 'out'}">${Math.abs(qm - qo) < 0.01 ? 'Efficient' : qm > qo ? 'Too much' : 'Too little'}</p>` + kv([['Market quantity', r2(qm)], ['Best for society', r2(qo)], ['Deadweight loss', D$(dwl)]]) + `<p class="muted">${s.exT === e && e ? `${neg ? 'Tax' : 'Subsidy'} = external ${neg ? 'cost' : 'benefit'}, so the market lands on the social optimum.` : `Set the ${neg ? 'tax' : 'subsidy'} to $${e} and watch the yellow triangle vanish.`}</p>` };
      });
    } };

  
  const jobs = [['10', 'Demand for the product ↑', 1, 0, 'derived demand: MRPL rises with the output price'], ['a', 'Worker productivity ↑', 1, 0, 'MPL rises, so MRPL rises'], ['b', 'Cheaper machines, scale effect wins', 1, 0, 'lower costs mean more output and more workers'], ['c', 'Cheaper machines, substitution wins', -1, 0, 'machines replace workers'], ['d', 'Payroll costs ↑', -1, 0, 'each hire costs more than the wage'], ['e', 'Wages ↑ in a rival occupation', 0, -1, 'workers leave for the better job'], ['f', 'Immigration ↑', 0, 1, 'more potential workers'], ['g', 'Cheaper childcare', 0, 1, 'working pays off for more parents'], ['h', 'Income tax ↑', 0, -1, 'the after-tax reward for work falls']];
  L[11] = { exam: 'Lecture 12. Hiring tables (MRPL vs. W), income vs. substitution effect, and which labour curve shifts.', html:
    sec('Labour demand = MRPL', `<p>Firms demand labour and workers supply it, so the roles flip. This is the same hiring rule as Chapter 1 with new names.</p>
    <div class="formula">MRPL = MPL × Price of output</div>${rule('Rational rule for employers', 'Hire one more worker if <b>MRPL ≥ W</b>. MPL falls with each hire (diminishing marginal product), so the labour demand curve slopes down.')}
    ${W('w-mrpl', rg('mlP', 'Coffee price per cup', 3, 10, 0.5, 5) + rg('mlW', 'Barista cost per day', 50, 350, 10, 150))}
    ${IQ('n11b', 'n11a')}`) +
    sec('What shifts labour demand', `${facts([['Change', 'Labour demand'], ['Demand for the firm’s product ↑ (<b>derived demand</b>)', '↑'], ['Worker productivity ↑', '↑'], ['Price of capital ↓', '<b>depends</b>: scale effect ↑, substitution effect ↓'], ['Non-wage costs or payroll taxes ↑', '↓'], ['Hiring subsidies ↑', '↑']])}<p>Cheaper machines pull both ways. <b>Substitution effect:</b> machines replace workers, so fewer are hired. <b>Scale effect:</b> lower costs let the firm make more, so more are hired. Whichever is bigger decides.</p>${IQ('n11c', 'n11d')}`) +
    sec('Labour supply: a tug of war', `<p>The price of an hour of <b>leisure</b> is the wage you give up. ${rule('Rational rule for workers', 'Work one more hour while <b>wage ≥ marginal benefit of leisure</b>.')}</p>
    <div class="split2">${card('Substitution effect', 'Higher wage ⇒ leisure costs more ⇒ <b>work MORE</b>.')}${card('Income effect', 'Higher wage ⇒ you’re richer and leisure is a normal good ⇒ <b>work LESS</b>.')}</div>
    ${W('w-bend', rg('bdW', 'Hourly wage', 10, 100, 2, 30))}
    ${trap('A raise that makes you work <b>fewer</b> hours means the <b>income</b> effect won. It doesn’t mean leisure is inferior.')}
    <p><b>Intensive margin</b>: how many hours. <b>Extensive margin</b>: whether to work at all. <b>Market</b> labour supply still slopes up because higher pay brings in new people and draws workers from other jobs.</p>
    ${IQ('n11e', 'n11f', 'n11g')}`) +
    sec('Put both sides together', `<p>Pick an event, then name the curve before you look.</p>
    ${W('w-jobs', chips('jb', jobs.map((j) => [j[0], j[1]]), '10'))}
    ${rule('Supply shifters', 'wages in other occupations · number of potential workers · benefits of not working · taxes, subsidies and non-wage benefits. Ask: <b>at the same wage, will more or fewer people work HERE?</b>')}
    ${trap('Pay rising in a <b>rival</b> job shifts supply <b>here</b> left. Pay rising here is only a movement along the curve.')}
    ${rule('Both curves shift', 'Write what each shift does to the wage (W) and employment (L). Where they <b>agree</b>, you know the answer. Where they <b>disagree</b>, it’s ambiguous.')}${IQ('n11h', 'n11i', 'n11j')}`),
    init(r) {
      const M = [50, 40, 30, 20, 10];
      wire(r, 'w-mrpl', { mlP: D$, mlW: D$ }, [], (s) => {
        const v = M.map((m) => m * s.mlP), n = v.filter((x) => x >= s.mlW).length, it = v.map((x, i) => ({ t: 'poly', p: [[i + 0.12, 0], [i + 0.88, 0], [i + 0.88, x], [i + 0.12, x]], c: i < n ? 'cs' : 'faint' }));
        it.push({ t: 'hline', y: s.mlW, c: 's', label: 'Wage' }, ...v.map((x, i) => ({ t: 'text', p: [i + 0.5, x + 8], s: D$(x), cls: 'tick' })), ...v.map((x, i) => ({ t: 'text', p: [i + 0.5, -32], s: String(i + 1) })));
        return { fig: plot({ xmax: 5, ymax: 520, xt: [], yt: [100, 200, 300, 400, 500], xl: 'Barista', yl: '$ per day', items: it }), out: `<p class="big">Hire <b>${n}</b></p>` + kv([['Cups added (MPL)', M.join(', ')], ['Last hire brings', n ? D$(v[n - 1]) : '—'], ['Next would bring', n < 5 ? D$(v[n]) : '—']]) + '<p class="muted">Raise the coffee price: every bar grows. That’s derived demand.</p>' };
      });
      const H = (w) => 20 + 30 * Math.sin(Math.min(1, (w - 10) / 45) * Math.PI / 2) - Math.max(0, w - 55) * 0.28;
      wire(r, 'w-bend', { bdW: D$ }, [], (s) => {
        const p = []; for (let w = 10; w <= 100; w += 2) p.push([H(w), w]);
        const up = s.bdW < 55;
        return { fig: plot({ xmax: 60, ymax: 105, xt: [10, 20, 30, 40, 50], yt: [20, 40, 60, 80, 100], xl: 'Hours per week', yl: 'Wage ($)', items: [{ t: 'line', p, c: 's', label: 'Supply', ldx: -40, ldy: -8 }, { t: 'guide', p: [H(s.bdW), s.bdW] }, { t: 'pt', p: [H(s.bdW), s.bdW], c: 'a', r: 6 }] }), out: `<p class="pill ${up ? 'in' : 'out'}">${up ? 'Substitution effect wins' : 'Income effect wins'}</p>` + kv([['Hours worked', r2(H(s.bdW)).toFixed(0)]]) + `<p class="muted">${up ? 'A raise leads to more hours.' : 'Already well paid: a raise buys more time off, so the curve bends back.'}</p>` };
      });
      let cur = [0, 0];
      wire(r, 'w-jobs', {}, ['jb'], (s, w) => {
        const j = jobs.find((x) => x[0] === s.jb), from = cur, to = [j[2] * 1.8, j[3] * 1.8]; cur = to;
        const draw = (k) => {
          const d = mix(from[0], to[0], k), u = mix(from[1], to[1], k), D = lin(9 + d, -0.8), S = lin(1 - u, 0.8), q0 = 5, q = (D.a - S.a) / 1.6, p = D.P(q);
          w.querySelector('.wfig').innerHTML = plot({ xmax: 10, ymax: 10, xt: [], yt: [], grid: false, xl: 'Workers', yl: 'Wage', items: [{ t: 'line', p: clip(lin(9, -0.8), 10, 10), c: 'd', dash: true, w: 1.4 }, { t: 'line', p: clip(lin(1, 0.8), 10, 10), c: 's', dash: true, w: 1.4 }, { t: 'line', p: clip(D, 10, 10), c: 'd', label: 'D = MRPL', ldx: -50, ldy: -10 }, { t: 'line', p: clip(S, 10, 10), c: 's', label: 'Supply' }, { t: 'pt', p: [q0, 5], c: 'n', r: 3 }, { t: 'guide', p: [q, p] }, { t: 'pt', p: [q, p], c: 'a', r: 6 }] });
        };
        tween(700, draw); const d = j[2], u = j[3];
        w.querySelector('.wout').innerHTML = `<p class="pill ${d + u > 0 ? 'on' : 'out'}">Labour ${d ? 'demand' : 'supply'} shifts ${d + u > 0 ? 'right' : 'left'}</p><p>Why: ${j[4]}.</p>` + kv([['Wage', d > 0 || u < 0 ? '↑' : '↓'], ['Employment', d + u > 0 ? '↑' : '↓']]);
        return null;
      });
    } };

  
  L[12] = { exam: 'Lecture 13. Mostly “which concept is this?” questions. Learn the one-line test for each term.', html:
    sec('Demand-side reasons pay differs', `<div class="grid4">${card('Human capital', 'School makes you <b>more productive</b>. Test: do they <b>use</b> the skills on the job?')}${card('Signalling', 'School <b>proves</b> you’re able and persistent. A signal is credible only if it’s <b>costly</b>. Test: the field has nothing to do with the job.')}${card('Efficiency wage', 'Pay <b>above market</b> to get more effort and less turnover. Best when effort is hard to monitor.')}${card('Superstars', 'Small talent gap, huge pay gap. Needs a strong taste for the <b>best</b> + technology that reaches <b>everyone</b> cheaply.')}</div>${IQ('n12a', 'r12a', 'r12b', 'n12b', 'n12c', 'n12e')}`) +
    sec('Supply-side: compensating differentials', `<p>Bad working conditions shrink labour supply, so the wage must rise to compensate. Great conditions attract workers, so pay can be lower.</p>
    ${W('w-comp', rg('cpB', 'How unpleasant or risky the job is', -3, 3, 0.5, 0))}${IQ('r12c', 'n12d')}`) +
    sec('Institutions: who has the power?', `<p>In a <b>competitive</b> labour market, a binding minimum wage is a price floor, so it creates unemployment. With one big employer (<b>monopsony</b>), the result can flip. Switch between the two.</p>
    ${W('w-mono', chips('mk', [['comp', 'Competitive market'], ['mono', 'Monopsony (one employer)']], 'comp') + rg('mnW', 'Minimum wage', 4, 20, 0.5, 4))}
    ${rule('Monopsony', 'A single big <b>buyer</b> of labour. It pays less than MRPL and hires too few. A <b>moderate</b> minimum wage can raise <b>both</b> wages and employment. Unions help by raising workers’ bargaining power.')}
    ${IQ('n12f', 'n12g')}`) +
    sec('Discrimination: four types', `${facts([['Type', 'One-line test'], ['Prejudice (taste-based)', 'rejects people for belonging to a group'], ['Implicit bias', 'unconscious associations'], ['Statistical', 'uses <b>group averages</b> to judge an individual'], ['Institutional', 'the <b>rules</b> or systems create unequal chances']])}
    <p>A résumé experiment in Toronto changed only the applicant’s <b>name</b> and measured callbacks. That isolates discrimination better than comparing average wages.</p>
    ${trap('A raw pay gap doesn’t prove discrimination. But controlling for education and job can also <b>hide</b> some, since people may avoid fields where they expect unfair treatment (<b>anticipated discrimination</b>).')}
    <p>Competition makes <b>taste-based</b> discrimination costly, so it tends to shrink that type only.</p>${IQ('n12h', 'n12i', 'n12j')}`),
    init(r) {
      wire(r, 'w-comp', { cpB: (v) => (v > 0 ? 'unpleasant' : v < 0 ? 'desirable' : 'average') }, [], (s) => {
        const S = lin(1 + s.cpB, 0.8), q = (9 - S.a) / 1.6, p = 9 - 0.8 * q;
        return { fig: plot({ xmax: 10, ymax: 10, xt: [], yt: [], grid: false, xl: 'Workers', yl: 'Wage', items: [{ t: 'line', p: clip(lin(1, 0.8), 10, 10), c: 's', dash: true, w: 1.4 }, { t: 'line', p: clip(lin(9, -0.8), 10, 10), c: 'd', label: 'Demand', ldx: -44, ldy: -10 }, { t: 'line', p: clip(S, 10, 10), c: 's', label: 'Supply' }, { t: 'guide', p: [q, p] }, { t: 'pt', p: [q, p], c: 'a', r: 6 }] }), out: `<p class="pill ${s.cpB > 0 ? 'out' : s.cpB < 0 ? 'on' : 'in'}">Wage ${s.cpB > 0 ? 'higher: compensating differential' : s.cpB < 0 ? 'lower: people want this job' : 'at the normal level'}</p><p class="muted">Labour supply shifts ${s.cpB > 0 ? 'left' : s.cpB < 0 ? 'right' : 'nowhere'}. Skills haven’t changed at all.</p>` };
      });
      // supply W = 4 + Q, MRPL = 20 − Q. Competitive: 8, 12. Monopsony: MC = 4 + 2Q ⇒ Q = 5.33, W = 9.33
      wire(r, 'w-mono', { mnW: D$ }, ['mk'], (s) => {
        const m = s.mk === 'mono', q0 = m ? 16 / 3 : 8, w0 = 4 + q0, b = s.mnW > w0, qs = s.mnW - 4, qd = 20 - s.mnW, q = b ? Math.min(qs, qd) : q0, w = b ? s.mnW : w0, u = b ? Math.max(0, qs - q) : 0;
        const it = [{ t: 'line', p: [[0, 20], [16, 4]], c: 'd', label: 'MRPL', ldy: -6 }, { t: 'line', p: [[0, 4], [16, 20]], c: 's', label: 'Supply' }]; if (m) it.push({ t: 'line', p: [[0, 4], [9, 22]], c: 'a', w: 1.8, label: 'MC of labour' });
        if (b) it.push({ t: 'hline', y: s.mnW, c: 'n', dash: true, label: 'Minimum' }); if (u > 0.05) it.push({ t: 'arrow', from: [q, w], to: [qs, w], c: 's' });
        it.push({ t: 'guide', p: [q, w] }, { t: 'pt', p: [q, w], c: 'a', r: 6 });
        return { fig: plot({ xmax: 16, ymax: 22, xt: [4, 8, 12, 16], yt: [4, 8, 12, 16, 20], xl: 'Workers', yl: 'Wage ($)', items: it }), out: kv([['Wage', D$(w)], ['Employed', r2(q)], ['Unemployed', r2(u)]]) + `<p class="pill ${!b ? 'in' : q > q0 + 0.01 ? 'on' : 'out'}">${!b ? 'Minimum wage not binding' : q > q0 + 0.01 ? 'Wages AND employment up' : 'Employment down'}</p><p class="muted">${m ? 'Try $12: the monopsony hires the competitive number of workers.' : 'Anything above $12 creates unemployment.'}</p>` };
      });
    } };

  
  L[13] = { exam: 'Lecture 14. Definitions plus one calculation to know cold: the marginal effective tax rate.', html:
    sec('Inequality of what?', `<p><b>Quantiles</b> cut people into equal groups: quartiles 4, <b>quintiles 5</b>, deciles 10, ventiles 20, percentiles 100. The first quintile cut-off is the 20th percentile. The median is the 50th.</p>
    ${facts([['Measure', 'What it is', 'How unequal'], ['<b>Wealth</b>', 'a <b>stock</b>: what you own right now', 'most (top 20% hold 63%, bottom 60% hold 14%)'], ['<b>Annual income</b>', 'a <b>flow</b>: money per year', 'high (top quintile about 12 × bottom)'], ['<b>Permanent income</b>', 'average over a lifetime', 'less than annual'], ['<b>Consumption</b>', 'what people actually spend', 'lower (about 4 ×): saving and borrowing smooth it'], ['<b>Opportunity</b>', '<b>intergenerational mobility</b>', 'in Canada about 25% of parents’ advantage passes on']])}
    ${trap('If everyone’s income doubles, <b>ratios</b> don’t change. Dollar gaps do.')}${IQ('n13a', 'n13b', 'n13c', 'n13e')}`) +
    sec('Poverty: absolute vs. relative', `<div class="split2">${card('Absolute', 'Can you afford basic needs? Growth at the bottom reduces it.')}${card('Relative', 'How far behind the rest of society are you? It can rise even when nobody gets poorer.')}</div>
    <p>Canada’s official line is the <b>Market Basket Measure (MBM)</b>: the cost of a basic basket for a family of four, adjusted by region. It mixes both ideas. The global extreme-poverty line is <b>US$2.15 a day</b>. About 1 in 4 Canadians experience poverty at least once over six years, often temporarily.</p>${IQ('n13d')}`) +
    sec('Why redistribute, and what it costs', `<p><b>For:</b> <b>diminishing marginal utility</b>. A dollar helps a poor person more than it hurts a rich one. Slide the transfer.</p>
    ${W('w-util', rg('utT', 'Transfer from rich ($90k) to poor ($10k)', 0, 40, 2, 0) + rg('utL', 'Leak in the bucket', 0, 80, 5, 20))}
    <p><b>Against:</b> the <b>leaky bucket</b>. Administration, weaker work incentives, and tax avoidance or fraud mean less arrives than was taken. Some policies (such as child health and education) can improve both equality and efficiency.</p>
    ${facts([['Tool', 'How it works', 'Examples'], ['<b>Means-tested</b> (safety net)', 'based on low income', 'OAS, CCB, GST/HST credit, CWB, social assistance'], ['<b>Social insurance</b>', 'pays after an insured <b>event</b>, linked to contributions', 'EI, CPP, workers’ compensation'], ['Cash transfer', 'recipient chooses', ''], ['In-kind transfer', 'government provides specific goods', 'housing, school lunches'], ['Income tax', '<b>progressive</b>: takes a bigger <b>share</b> from higher incomes', ''], ['Sales tax (GST/HST)', '<b>regressive</b>: takes a bigger <b>share</b> from lower incomes, who spend most of what they earn', '']])}${IQ('n13h', 'n13g', 'n13j')}`) +
    sec('Marginal effective tax rate and the poverty trap', `<div class="formula">METR = (extra taxes + lost benefits) ÷ extra income</div>
    ${W('w-metr', rg('mtE', 'Extra income', 1000, 20000, 1000, 10000) + rg('mtT', 'Income tax + CPP/EI on it', 0, 50, 1, 32) + rg('mtB', 'Benefits and rent support lost', 0, 80, 1, 45))}
    ${rule('Poverty trap', 'When the METR is near or above <b>100%</b>, earning more leaves you no better off. In the lecture example, $10,000 more income cost $10,100.')}<p><b>Help that only pays off if you work</b>, such as subsidized childcare, cuts the cost of working, so more people work. Plain cash arrives whether you work or not, so it doesn’t reward working.</p>${IQ('n13f', 'n13i')}`),
    init(r) {
      const U = (x) => 100 * Math.sqrt(x / 100);
      wire(r, 'w-util', { utT: (v) => '$' + v + 'k', utL: (v) => v + '%' }, [], (s) => {
        const rich = 90 - s.utT, poor = 10 + s.utT * (1 - s.utL / 100), p = []; for (let x = 0; x <= 100; x += 2) p.push([x, U(x)]); const t0 = U(90) + U(10), t = U(rich) + U(poor);
        return { fig: plot({ xmax: 100, ymax: 110, xt: [20, 40, 60, 80, 100], yt: [], grid: false, xl: 'Income ($k)', yl: 'Utility', items: [{ t: 'line', p, c: 'g' }, { t: 'guide', p: [rich, U(rich)] }, { t: 'guide', p: [poor, U(poor)] }, { t: 'pt', p: [rich, U(rich)], c: 'd', r: 6, label: 'rich', dy: -10 }, { t: 'pt', p: [poor, U(poor)], c: 's', r: 6, label: 'poor' }] }), out: kv([['Rich utility', r2(U(rich)).toFixed(0)], ['Poor utility', r2(U(poor)).toFixed(0)], ['Total', t.toFixed(0)], ['Change', (t - t0 >= 0 ? '+' : '−') + Math.abs(t - t0).toFixed(0)]]) + `<p class="muted">${s.utL}% of each dollar leaks away.</p>` };
      });
      wire(r, 'w-metr', { mtE: D$, mtT: (v) => v + '%', mtB: (v) => v + '%' }, [], (s) => {
        const m = s.mtT + s.mtB, k = Math.max(0, 100 - m), bar = (x, y, c) => ({ t: 'poly', p: [[x, 0.2], [y, 0.2], [y, 0.8], [x, 0.8]], c });
        const X = Math.max(100, m);
        return { fig: plot({ h: 130, padL: 10, padR: 10, xmax: X, ymax: 1, xt: [0, 25, 50, 75, 100], yt: [], xf: (v) => v + '%', items: [bar(0, s.mtT, 'ps'), bar(s.mtT, m, 'dwl'), bar(m, Math.max(100, m), 'tr'), { t: 'text', p: [s.mtT / 2, 0.46], s: s.mtT > 14 ? 'tax' : '', cls: 'arealbl' }, { t: 'text', p: [s.mtT + s.mtB / 2, 0.46], s: s.mtB > 16 ? 'lost benefits' : '', cls: 'arealbl' }, { t: 'text', p: [m + k / 2, 0.46], s: k > 12 ? 'kept' : '', cls: 'arealbl' }] }), out: `<p class="big">METR <b>${m}%</b></p>` + kv([['Extra income', D$(s.mtE)], ['Actually kept', D$(s.mtE * (100 - m) / 100)]]) + (m >= 100 ? '<p class="pill out">Poverty trap</p>' : '') };
      });
    } };

  
  const MS = [['', 'Perfect competition', 'Monopolistic competition', 'Oligopoly', 'Monopoly'], ['Market power', 'none', 'some', 'some to substantial', 'substantial'], ['Number of firms', 'many', 'many', 'few', 'one'], ['Products', 'identical', 'differentiated', 'either', 'unique'], ['Firm’s demand', 'horizontal', 'slopes down', 'slopes down', 'slopes down'], ['Entry', 'free', 'free', 'limited', 'blocked'], ['Long-run economic profit', '<b>zero</b>', '<b>zero</b>', 'possible', 'possible'], ['Price discrimination', 'no', 'possible', 'possible', 'possible']];
  L[14] = { exam: 'Lectures 16 and 23. The table of four structures appeared in four lectures, so expect it on the exam.', html:
    sec('Four market structures', `${facts(MS)}${rule('Fast test', 'Identical + many = perfect competition. Different + many = monopolistic competition. Few = oligopoly. One = monopoly.')}${trap('Perfect and <b>monopolistic competition</b> share free entry and <b>zero</b> long-run profit. Only the products differ.')}<p><b>Market power</b> is the ability to raise your price without losing too many customers. The more <b>elastic</b> a firm’s demand (many close substitutes), the <b>less</b> power it has. In an <b>oligopoly</b>, the key feature is <b>strategic interdependence</b>: each firm plans around how the others will react.</p>${IQ('n14a', 'n14b', 'r14a', 'e14j')}`) +
    sec('Marginal revenue: the output effect fights the discount effect', `<p>With market power, selling one more unit means lowering the price on <b>every</b> unit.</p><div class="formula">MR = output effect (new price) − discount effect (price cut × old quantity)</div>
    <p>So <b>MR is below demand</b>. For straight-line demand P = a − bQ, <b>MR = a − 2bQ</b>: same intercept, twice the slope.</p>
    ${steps('cut the price from $8 to $7, sales go from 5 to 6', ['Output effect: one more unit at the new price = <b>+$7</b>.', 'Discount effect: $1 less on each of the 5 old units = <b>−$5</b>.', 'MR = 7 − 5 = <b>$2</b>. Check: 6 × 7 − 5 × 8 = 42 − 40 = 2.', 'Lower down the same line, MR can turn <b>negative</b>: going from 9 units at $4 to 10 at $3 gives 3 − 9 = <b>−$6</b>.'])}${IQ('n14d', 'r14d', 'r14c', 'n14j', 'r14f')}`) +
    sec('How much, and at what price?', `${rule('Two steps', '<b>1.</b> Quantity where <b>MR = MC</b>. <b>2.</b> Go <b>up to the demand curve</b> for the price.')}
    ${steps('when you get a table instead of a graph', ['Custom guitars sell 1 at $1,000, 2 at $900, 3 at $800, 4 at $700. MC is $200, $300, $400, $500.', 'Total revenue = P × Q: 1,000, 1,800, 2,400, 2,800.', 'MR = the <b>change</b> in total revenue: 1,000, 800, 600, 400.', 'Guitar 3: 600 ≥ 400, so yes. Guitar 4: 400 < 500, so stop at <b>3</b>.', 'Price for 3 guitars, from demand: <b>$800</b>.'])}
    <p>Now the graph version: branded bottled water. Slide the quantity, then try the buttons.</p>
    ${W('w-mp', rg('mpQ', 'Bottles sold per day (thousands)', 5, 80, 1, 20) + '<div class="btnrow"><button class="btn" data-go="40" type="button">Maximize profit</button><button class="btn ghost" data-go="60" type="button">Efficient quantity</button></div>')}
    ${trap('Don’t read the price where MR = MC. That’s the <b>cost</b> ($2). The price is on <b>demand</b> ($3).')}${IQ('n14f', 'n14g', 'r14e', 'r14b')}`) +
    sec('Why market power is a problem, and the fixes', `<p>Higher price, smaller quantity, deadweight loss. Units with MB > MC go unmade.</p>
    ${rule('Price ceiling surprise', 'With market power, a ceiling at the efficient price ($2.50 here) <b>raises</b> output from 40 to 60, because holding back no longer raises the price. In a competitive market, a ceiling cuts output.')}${IQ('n14h', 'n14i')}`) +
    sec('Competition policy and innovation', `${facts([['Goal', 'Tool', 'What it targets'], ['<b>Promote competition</b>', 'anti-collusion laws', 'fixing prices, limiting output, rigging bids, dividing customers'], ['', 'merger laws', 'mergers that substantially lessen competition (some mergers do cut costs)'], ['', 'anti-monopolization laws', 'blocking suppliers or stores from rivals, <b>predatory pricing</b> (below cost now, higher price later)'], ['', 'international trade', 'imports limit domestic firms’ power'], ['<b>Limit the harm</b>', 'price ceilings', 'can raise output. Badly set, they hurt quality, cost control, or leave costs uncovered']])}
    <div class="split2">${card('Natural monopoly', 'One firm serves the whole market at the <b>lowest total cost</b>: huge fixed costs and AC that keeps falling. Water, power lines, gas pipes, sewers. Usually regulated or publicly owned.')}${card('Patents and innovation', 'Temporary market power pays for research, but prices are higher until it ends. Innovation peaks at <b>moderate</b> competition: an upside-down U.')}</div>${IQ('r14g', 'e14e', 'e14f', 'e14g', 'e14i', 'e14k')}`),
    init(r) {
      const api = wire(r, 'w-mp', { mpQ: (v) => r2(v).toFixed(0) + 'k' }, [], (s) => {
        const q = s.mpQ, P = 4 - 0.025 * q, MR = 4 - 0.05 * q, MC = 1 + 0.025 * q, it = [];
        if (q < 60) it.push({ t: 'poly', p: [[q, P], [60, 2.5], [q, MC]], c: 'dwl', label: q < 48 ? 'DWL' : '', lp: [q + (60 - q) / 3, 2.5] });
        it.push({ t: 'line', p: [[0, 1], [100, 3.5]], c: 's', label: 'MC' }, { t: 'line', p: [[0, 4], [100, 1.5]], c: 'd', label: 'Demand' }, { t: 'line', p: [[0, 4], [80, 0]], c: 'a', label: 'MR', ldy: -6 }, { t: 'guide', p: [q, P] }, { t: 'pt', p: [q, P], c: 'd', r: 6 }, { t: 'pt', p: [q, MR], c: 'a' }, { t: 'pt', p: [q, MC], c: 's' });
        const st = Math.abs(MR - MC) < 0.04 ? ['on', 'MR = MC: profit is highest here'] : MR > MC ? ['in', 'MR > MC: sell more'] : ['out', 'MR < MC: sell less'];
        return { fig: plot({ xmax: 100, ymax: 4.2, xt: [20, 40, 60, 80, 100], yt: [1, 2, 3, 4], xl: 'Thousand bottles', yl: '$', items: it }), out: `<p class="pill ${st[0]}">${st[1]}</p>` + kv([['Price (demand)', '$' + P.toFixed(2)], ['MR', '$' + MR.toFixed(2)], ['MC', '$' + MC.toFixed(2)], ['Deadweight loss', D$(Math.max(0, (60 - q) * (P - MC) / 2) * 1000)]]) };
      });
      r.querySelectorAll('#w-mp [data-go]').forEach((b) => b.addEventListener('click', () => api.set('mpQ', +b.dataset.go)));
    } };

  
  L[15] = { exam: 'Lecture 17. Economic-profit arithmetic, (P − AC) × Q, long-run P = AC, and naming the entry barrier.', html:
    sec('Economic profit counts what you gave up', `<div class="formula">Accounting profit = revenue − explicit costs</div><div class="formula">Economic profit = revenue − explicit costs − implicit costs</div>
    <p><b>Implicit costs</b> are the salary you gave up and the <b>interest</b> your savings would have earned.</p>
    ${W('w-prof', rg('pfR', 'Revenue', 100, 250, 5, 180) + rg('pfX', 'Explicit costs', 40, 150, 5, 85) + rg('pfS', 'Salary + benefits given up', 0, 150, 5, 80) + rg('pfI', 'Savings invested (earning 4%)', 0, 300, 10, 120))}
    ${trap('Subtract the <b>interest</b> on your savings ($4,800), not the savings themselves ($120,000). You still own those.')}
    ${rule('Zero is fine', 'Zero economic profit means you earn exactly your next-best alternative. Stay. <b>Enter</b> if > 0, <b>stay</b> if ≥ 0, <b>exit</b> if < 0.')}${IQ('n15a', 'n15b', 'n15c')}`) +
    sec('Average cost and the profit margin', `<div class="formula">AC = AFC + AVC &nbsp; · &nbsp; margin = P − AC &nbsp; · &nbsp; profit = (P − AC) × Q</div>
    <p><b>AFC</b> always falls (same rent, more units). <b>AVC</b> eventually rises. Together they make AC a <b>U shape</b>. AC includes the owner’s opportunity cost.</p>
    ${rule('Two different questions', 'How <b>much</b> to make: <b>MR vs. MC</b>. <b>Whether</b> to be in this market: <b>P vs. AC</b>.')}${trap('Total profit can rise while the margin per unit falls. And MR = MC doesn’t mean P = AC.')}${IQ('n15d', 'n15e', 'n15h')}`) +
    sec('Entry and exit push profit to zero', `<p>Set how strong demand for <b>one firm</b> is, then let the long run happen.</p>
    ${W('w-entry', rg('enA', 'Demand facing this firm', 7, 14, 0.05, 12.5) + '<div class="btnrow"><button class="btn" id="enGo" type="button">Let firms enter and exit</button></div>')}
    <div class="split2">${card('P > AC', 'Profit ⇒ <b>entry</b> ⇒ each firm’s demand shifts left and gets more elastic ⇒ price and margin fall.')}${card('P < AC', 'Losses ⇒ <b>exit</b> ⇒ survivors’ demand shifts right ⇒ losses shrink.')}</div>
    ${rule('Long run with free entry', '<b>P = AC</b>, demand just <b>touches</b> the AC curve, economic profit = 0.')}${IQ('n15f', 'n15g')}`) +
    sec('Barriers to entry keep profit alive', `${facts([['Type', 'Strategies'], ['<b>Demand side</b> (lock in customers)', 'switching costs · goodwill and loyalty · network effects'], ['<b>Supply side</b> (cost advantage)', 'learning by doing · economies of scale · cost-saving innovation · supplier leverage · control of key inputs'], ['<b>Regulatory</b>', 'patents and copyright · licensing rules · lobbying · exclusive licences'], ['<b>Entry deterrence</b> (scare them off)', 'excess capacity · financial reserves · brand proliferation · tough reputation']])}
    ${trap('<b>Learning by doing</b> = cheaper from <b>experience</b>. <b>Economies of scale</b> = cheaper from <b>size</b>.')}${IQ('n15i', 'n15j', 'n15k')}`),
    init(r) {
      const K = (v) => '$' + v + 'k';
      wire(r, 'w-prof', { pfR: K, pfX: K, pfS: K, pfI: K }, [], (s) => {
        const i = s.pfI * 0.04, a = s.pfR - s.pfX, e = a - s.pfS - i, y = (k) => 3 - k, b = (k, x, z, c) => ({ t: 'poly', p: [[x, y(k) + 0.15], [z, y(k) + 0.15], [z, y(k) + 0.85], [x, y(k) + 0.85]], c });
        const cost = s.pfX + s.pfS + i, X = Math.max(s.pfR, cost) * 1.05;
        return { fig: plot({ h: 200, padL: 10, padR: 10, xmax: X, ymax: 4, xt: [], yt: [], grid: false, items: [b(0, 0, s.pfR, 'tr'), b(1, 0, s.pfX, 'ps'), b(1, s.pfX, cost, 'dwl'), ...(e >= 0 ? [b(2, cost, s.pfR, 'cs')] : [b(2, s.pfR, cost, 'ps')]), { t: 'text', p: [X * 0.02, 3.4], s: 'revenue', anchor: 'start', cls: 'arealbl' }, { t: 'text', p: [X * 0.02, 2.4], s: 'explicit', anchor: 'start', cls: 'arealbl' }, { t: 'text', p: [s.pfX + X * 0.02, 2.4], s: s.pfS + i > 20 ? 'implicit' : '', anchor: 'start', cls: 'arealbl' }, { t: 'text', p: [X * 0.02, 1.4], s: e >= 0 ? 'economic profit →' : 'economic loss →', anchor: 'start', cls: 'arealbl' }] }), out: kv([['Accounting profit', '$' + r2(a) + 'k'], ['Implicit costs', `${s.pfS} + ${r2(i)} = $${r2(s.pfS + i)}k`], ['Economic profit', (e < 0 ? '−$' : '$') + Math.abs(r2(e)) + 'k']]) + `<p class="pill ${e > 0 ? 'on' : e < 0 ? 'out' : 'in'}">${e > 0 ? 'Start the business' : e < 0 ? 'Keep your job' : 'Indifferent'}</p>` };
      });
      // TC = 24 + 2Q + 0.125Q²
      const AC = (q) => 24 / q + 2 + 0.125 * q, zero = 2 + Math.sqrt(60);
      const api = wire(r, 'w-entry', { enA: (v) => (v > zero + 0.15 ? 'strong' : v < zero - 0.15 ? 'weak' : 'just enough') }, [], (s) => {
        const q = (s.enA - 2) / 1.25, P = s.enA - 0.5 * q, c = AC(q), pr = (P - c) * q, pts = []; for (let x = 2.2; x <= 20; x += 0.4) pts.push([x, AC(x)]);
        return { fig: plot({ xmax: 20, ymax: 14, xt: [5, 10, 15, 20], yt: [2, 4, 6, 8, 10, 12], xl: 'Quantity', yl: '$', items: [{ t: 'poly', p: [[0, c], [q, c], [q, P], [0, P]], c: pr >= 0 ? 'tr' : 'ps', label: Math.abs(pr) > 5 ? (pr > 0 ? 'profit' : 'loss') : '' }, { t: 'line', p: pts, c: 'g', label: 'AC' }, { t: 'line', p: clip(lin(s.enA, -0.5), 20, 14), c: 'd', label: 'Demand' }, { t: 'line', p: clip(lin(s.enA, -1), 20, 14), c: 'a', w: 1.6, label: 'MR', ldy: -6 }, { t: 'line', p: [[0, 2], [20, 7]], c: 's', w: 1.6, label: 'MC' }, { t: 'guide', p: [q, P] }, { t: 'pt', p: [q, P], c: 'd', r: 6 }, { t: 'pt', p: [q, c], c: 'g' }] }), out: kv([['Quantity (MR = MC)', r2(q).toFixed(1)], ['Price', '$' + P.toFixed(2)], ['Average cost', '$' + c.toFixed(2)], ['Economic profit', (pr < -0.05 ? '−$' : '$') + Math.abs(pr).toFixed(1)]]) + `<p class="pill ${Math.abs(pr) < 0.3 ? 'on' : pr > 0 ? 'in' : 'out'}">${Math.abs(pr) < 0.3 ? 'P = AC: nobody enters or leaves' : pr > 0 ? 'Profit: new firms enter' : 'Loss: some firms exit'}</p>` };
      });
      r.querySelector('#enGo').addEventListener('click', () => api.set('enA', zero, 1600));
    } };

  
  L[16] = { exam: 'Lecture 18. What perfect price discrimination does to CS and DWL, which group pays more, and naming the hurdle.', html:
    sec('One price leaves money on the table', `<p><b>Price discrimination</b>: the same product at different prices, not because of cost. The goal is to charge each buyer close to their <b>reservation price</b> (the most they’d pay).</p>
    ${W('w-pd', chips('pd', [['one', 'Single price'], ['per', 'Perfect discrimination']], 'one') + rg('pdC', 'Marginal cost', 2, 12, 1, 4))}
    ${facts([['', 'Single price', 'Perfect discrimination'], ['Quantity', 'MR = MC (too little)', 'demand = MC (<b>efficient</b>)'], ['MR', 'below price', '<b>= price = demand</b>'], ['Consumer surplus', 'some', '<b>zero</b>'], ['Deadweight loss', 'yes', '<b>zero</b>']], 1)}
    ${trap('Perfect discrimination is <b>efficient</b> and possibly very <b>unfair</b>: the seller takes all the surplus. Efficiency isn’t equity.')}${IQ('n16a', 'n16b', 'n16d')}`) +
    sec('Three conditions', `<div class="grid3">${card('Market power', 'You can set a price. Wheat farmers can’t.')}${card('No resale', 'Otherwise cheap buyers resell to dear ones. Services are safe: you can’t resell a haircut.')}${card('Identify WTP', 'You need some way to tell who would pay more.')}</div>${IQ('n16c')}`) +
    sec('Group pricing', `<p>Can’t read minds? Use a <b>visible trait</b> (age, location, student status) as a proxy. Run <b>MR = MC separately for each group</b>, then read each price off that group’s demand.</p>
    ${W('w-grp', rg('gpC', 'Marginal cost per ticket', 10, 70, 5, 40), 1)}
    ${rule('Who pays more?', 'The group with the <b>higher WTP / less elastic</b> demand.')}
    <p>Good traits are <b>verifiable</b> and <b>hard to change</b>, so people can’t just switch groups. A discount offered only to <b>new</b> buyers, above MC, raises CS, PS and total surplus.</p>
    ${trap('Tourists in a downtown café have few alternatives (inelastic). Give the discount to <b>locals</b>, not tourists.')}${IQ('n16e', 'n16f', 'n16i', 'n16j')}`) +
    sec('The hurdle method: let customers sort themselves', `<p>Offer the discount to anyone willing to clear a <b>hurdle</b> that annoys high-WTP buyers more.</p>
    ${facts([['Hurdle', 'Example'], ['Alternative versions and timing', 'hardcover now, paperback later'], ['Imperfect versions', 'basic vs. deluxe game'], ['Fluctuating prices / shopping around', 'evening grocery markdowns'], ['Haggling', 'car dealers, threatening to cancel a plan'], ['Coupons, rebates, outlet stores', 'effort to claim'], ['<b>Quantity discount</b>', 'more of the <b>same</b> thing for less each'], ['<b>Bundling</b>', '<b>different</b> products together for less: cable packages, coffee + muffin']])}
    <p><b>Fairness:</b> people dislike personalized prices, even when they get the lower one, because the process feels exploitative. Student and income-based discounts bother them less.</p>${IQ('n16g', 'n16h')}`),
    init(r) {
      wire(r, 'w-pd', { pdC: D$ }, ['pd'], (s) => {
        const c = s.pdC, q1 = (20 - c) / 2, p1 = 20 - q1, qe = 20 - c, per = s.pd === 'per', it = per ? [{ t: 'poly', p: [[0, 20], [qe, c], [0, c]], c: 'ps', label: 'all producer surplus', lp: [qe * 0.36, c + (20 - c) * 0.28] }] : [{ t: 'poly', p: [[0, 20], [q1, p1], [0, p1]], c: 'cs', label: 'CS', lp: [q1 * 0.28, p1 + (20 - p1) * 0.3] }, { t: 'poly', p: [[0, p1], [q1, p1], [q1, c], [0, c]], c: 'ps', label: 'PS' }, { t: 'poly', p: [[q1, p1], [qe, c], [q1, c]], c: 'dwl', label: 'DWL', lp: [q1 + (qe - q1) * 0.33, c + (p1 - c) * 0.3] }];
        it.push({ t: 'line', p: [[0, 20], [20, 0]], c: 'd', label: per ? 'Demand = MR' : 'Demand', ldy: -10, ldx: per ? -30 : -6 }, { t: 'hline', y: c, c: 's', label: 'MC' }); if (!per) it.push({ t: 'line', p: [[0, 20], [10, 0]], c: 'a', w: 1.8, label: 'MR', ldy: -6 });
        it.push({ t: 'guide', p: per ? [qe, c] : [q1, p1] });
        return { fig: plot({ xmax: 20, ymax: 20, xt: [5, 10, 15, 20], yt: [5, 10, 15, 20], xl: 'Quantity', yl: '$', items: it }), out: kv(per ? [['Quantity', qe], ['Prices', `$20 down to $${c}`], ['Consumer surplus', '$0'], ['Profit', D$(qe * qe / 2)], ['DWL', '$0']] : [['Quantity', r2(q1)], ['Price', D$(p1)], ['Consumer surplus', D$(q1 * q1 / 2)], ['Profit', D$(q1 * (p1 - c))], ['DWL', D$(q1 * q1 / 2)]]) };
      });
      wire(r, 'w-grp', { gpC: D$ }, [], (s) => {
        const G = (a, b, t) => { const q = Math.max(0, (a - s.gpC) / (2 * b)), p = a - b * q; return [q, p, plot({ w: 330, xmax: 20, ymax: 130, xt: [5, 10, 15, 20], yt: [20, 40, 60, 80, 100, 120], xl: 'Tickets (thousands)', yl: t, items: [{ t: 'line', p: [[0, a], [a / b, 0]], c: 'd', label: 'Demand', ldy: -10, ldx: -24 }, { t: 'line', p: [[0, a], [a / b / 2, 0]], c: 'a', w: 1.8, label: 'MR', ldy: -6 }, { t: 'hline', y: s.gpC, c: 's', label: 'MC' }, { t: 'guide', p: [q, p] }, { t: 'pt', p: [q, p], c: 'd', r: 6, label: D$(p) }] })]; };
        const [q1, p1, f1] = G(120, 10, 'Business ($)'), [q2, p2, f2] = G(80, 4, 'Leisure ($)');
        return { fig: f1, fig2: f2, out: `<p>Business travellers pay <b>${D$(p1)}</b> (${r2(q1)}k tickets). Leisure travellers pay <b>${D$(p2)}</b> (${r2(q2)}k). Profit: <b>$${r2((p1 - s.gpC) * q1 + (p2 - s.gpC) * q2)}k</b>.</p>` };
      });
    } };

  
  L[17] = { exam: 'Lecture 19. Name the force, use the beach model, and spot the hold-up problem with its fixes.', html:
    sec('Porter’s five forces', `<p>Industries differ in profit because the <b>competitive pressure</b> on them differs. The stronger these forces, the lower the profit.</p>
    <div class="grid3">${card('1. Existing competitors', 'How hard do current rivals fight?')}${card('2. Threat of entry', 'How easily can new firms come in? Even <b>potential</b> entry holds prices down.')}${card('3. Threat of substitutes', 'Other ways to meet the same need, buying used, or doing without. Low switching costs make this worse.')}${card('4. Supplier power', 'Can suppliers raise your input costs (AC ↑)?')}${card('5. Buyer power', 'Can big customers push your price down?')}</div>${IQ('n17a')}`) +
    sec('Rivals: price wars and how to avoid them', `<p><b>Price wars</b> start when products are <b>similar</b>, prices are <b>easy to see</b>, and <b>switching is cheap</b>. The escape is <b>differentiation</b>: features, quality, service, brand, location.</p>
    <p><b>Positioning on a beach (Hotelling).</b> Customers are spread evenly and walk to the nearest seller. Prices are fixed. Move A and B, then let them react to each other.</p>
    ${W('w-beach', rg('btA', 'Seller A', 0, 100, 1, 15) + rg('btB', 'Seller B', 0, 100, 1, 85) + '<div class="btnrow"><button class="btn" id="btGo" type="button">Let each chase more customers</button></div>')}
    <div class="split2">${card('Demand side: move CLOSER', 'To win the most customers, sit next to your rival in the middle. In politics this is the <b>median voter theorem</b>.')}${card('Supply side: move APART', 'Too close means price competition. Distance protects your margin and reaches underserved customers.')}</div>
    ${trap('Read the <b>goal</b>. “Gain the most customers” ⇒ close. “Reduce price competition” ⇒ far.')}${IQ('n17b', 'n17c', 'n17d')}`) +
    sec('Advertising', `<p>Good ads shift demand <b>right</b> and make it <b>steeper</b> (loyal customers are less price-sensitive), so market power rises.</p>
    ${facts([['Market', 'Who advertises?'], ['Perfect competition', 'the <b>whole industry</b> together (one firm gets too little of the benefit)'], ['Imperfect competition', 'each firm, to pull customers from rivals'], ['Monopoly', 'the firm, to grow the whole market']])}
    <p><b>Informative</b> ads cut search costs and can <b>lower</b> prices. <b>Persuasive</b> ads sell feelings. The critique is <b>business stealing</b> and an <b>arms race</b>: everyone spends and nobody gains.</p>${IQ('n17e', 'n17f')}`) +
    sec('Bargaining power and the hold-up problem', `${rule('Core idea', 'Your power = the quality of your <b>next-best alternative</b>. Improve it, and let the other side know you have it.')}
    <p><b>Hold-up problem:</b> you make a <b>relationship-specific investment</b>, then your partner demands better terms because you can’t walk away. Fearing this, firms <b>underinvest</b> (or overinvest in outside options).</p>
    ${steps('custom machinery for Ford', ['Without investing: Ford $6M + Toyota $3.5M = <b>$9.5M</b>.', 'With investing: Ford $11M + Toyota $0 = <b>$11M</b>.', 'So the machinery is worth at most 11 − 9.5 = <b>$1.5M</b>.', 'After investing, Toyota is gone, so bargaining power with Ford <b>falls</b>. A resale value for the machine or a signed contract would soften this.'])}
    <div class="grid3">${card('Long-term contracts', 'Lock in the terms <b>before</b> investing.')}${card('Reputation', 'Repeated dealings make cheating costly.')}${card('Vertical integration', 'Own both stages. <b>Make</b>: no hold-up, lower transaction costs. <b>Buy</b>: specialists and sharper incentives.')}</div>${IQ('n17g', 'n17h', 'n17i', 'n17j', 'n17k')}`),
    init(r) {
      const w = r.querySelector('#w-beach'), a = r.querySelector('#btA'), b = r.querySelector('#btB');
      const api = wire(r, 'w-beach', { btA: (v) => Math.round(v), btB: (v) => Math.round(v) }, [], (s) => {
        const lo = Math.min(s.btA, s.btB), hi = Math.max(s.btA, s.btB), m = (lo + hi) / 2, same = Math.abs(hi - lo) < 0.5, left = same ? 50 : m, A = s.btA <= s.btB ? left : 100 - left, aL = s.btA <= s.btB;
        return { fig: plot({ h: 170, padL: 14, padR: 14, xmax: 100, ymax: 4, xt: [0, 25, 50, 75, 100], yt: [], grid: false, xl: 'Beach', items: [{ t: 'poly', p: [[0, 0], [left, 0], [left, 1.4], [0, 1.4]], c: aL ? 'cs' : 'ps' }, { t: 'poly', p: [[left, 0], [100, 0], [100, 1.4], [left, 1.4]], c: aL ? 'ps' : 'cs' }, { t: 'vline', x: left, y2: 2.2, c: 'n', dash: true }, { t: 'pt', p: [s.btA, 0.7], c: 'd', r: 9 }, { t: 'pt', p: [s.btB, 0.7], c: 's', r: 9 }, { t: 'text', p: [s.btA, 2.5], s: 'A', cls: 'arealbl' }, { t: 'text', p: [s.btB, 3.2], s: 'B', cls: 'arealbl' }] }), out: kv([['A’s customers', r2(A).toFixed(0) + '%'], ['B’s customers', r2(100 - A).toFixed(0) + '%'], ['Distance', Math.round(hi - lo)]]) + `<p class="muted">${hi - lo < 4 ? 'Side by side in the middle: neither can gain by moving. But expect a price war.' : 'Either seller can gain by moving toward the other.'}</p>` };
      });
      r.querySelector('#btGo').addEventListener('click', () => { const x = +a.value, y = +b.value, aL = x <= y; tween(1500, (k) => { a.value = mix(x, aL ? 49 : 51, k); b.value = mix(y, aL ? 51 : 49, k); api.go(); }); });
    } };

  
  const GM = { pd: ['Prisoner’s dilemma (airlines)', ['WestJet', 'Air Canada'], ['High fares', 'Low fares'], [[150, 150], [80, 180], [180, 80], [100, 100]]], coord: ['Coordination (concert or dinner)', ['Alex', 'Jamie'], ['Concert', 'Dinner'], [[10, 6], [0, 0], [0, 0], [6, 10]]], loc: ['Location (theme parks)', ['Disney', 'Universal'], ['Calgary', 'Edmonton'], [[8, 6], [12, 8], [10, 9], [6, 5]]], shop: ['Location (coffee shops)', ['Shop A', 'Shop B'], ['North', 'South'], [[60, 50], [110, 100], [80, 120], [50, 50]]] };
  L[18] = { exam: 'Lectures 20 and 23. Nearly every question is a 2 × 2 table. Practise until finding the equilibrium takes 20 seconds.', html:
    sec('Nash equilibrium', `<p>A <b>Nash equilibrium</b> is a pair of choices where each is a <b>best response</b> to the other. Nobody gains by changing <b>alone</b>.</p>
    ${rule('20-second method', 'Fix the rival’s choice. Underline your bigger payoff. Do it for both rivals’ choices and both players. A cell with <b>two underlines</b> is a Nash equilibrium.')}
    <p>Pick a game. Edit any payoff. Best responses are underlined and equilibria light up. Then change who moves first.</p>
    <div class="widget" id="w-game"><div class="wctl">${chips('gm', Object.entries(GM).map(([k, v]) => [k, v[0]]), 'pd')}${chips('mv', [['sim', 'Both choose at once'], ['0', 'Row moves first'], ['1', 'Column moves first']], 'sim')}</div><div class="wfig"></div><div class="wout"></div></div>
    ${IQ('n18b', 'n18a')}`) +
    sec('Prisoner’s dilemma: good for me, bad for us', `<p>Each player has an incentive to <b>defect</b> whatever the other does, so both defect and both end up worse off than if they’d cooperated.</p>
    <p><b>Seen in:</b> arms races, climate change, trade wars, advertising wars, price wars, cartels, overusing a shared aquifer (<b>tragedy of the commons</b>).</p>${trap('Nash equilibrium doesn’t mean the <b>best</b> outcome. In a prisoner’s dilemma it’s worse for both.')}${IQ('n18c', 'n18d')}`) +
    sec('Coordination games: several equilibria', `<p>Here the problem isn’t cheating. It’s landing on the <b>same</b> choice. There can be a <b>good</b> and a <b>bad</b> equilibrium: bank runs, protests and revolutions, trust in institutions, booms and busts.</p>
    ${rule('Fixes', '<b>Communication</b> · <b>focal points</b>, culture and norms · <b>laws</b>.')}${IQ('n18e', 'n18j')}`) +
    sec('Sequential games: look forward, reason backward', `${rule('Backward induction', '<b>1.</b> For each first move, find the second player’s best reply. <b>2.</b> The first mover picks the option whose <b>reply</b> gives them the most.')}
    ${steps('Universal moves first', ['If Universal picks Calgary, Disney compares 8 and 10 and picks <b>Edmonton</b>. Universal gets 9.', 'If Universal picks Edmonton, Disney compares 12 and 6 and picks <b>Calgary</b>. Universal gets 8.', '9 > 8, so <b>Universal builds in Calgary and Disney in Edmonton</b>.'])}
    <p><b>First-mover advantage</b>: you shape what’s left for the rival. <b>Second-mover advantage</b>: you see their move first. A <b>commitment</b> only works if it’s <b>credible</b>.</p>${IQ('n18f', 'n18g')}`) +
    sec('Repeated games: can cooperation last?', `<div class="split2">${card('Known last round', 'Nothing to protect in the last round, so both defect. Then the round before has no future either. Cooperation <b>unravels</b>.')}${card('No known end', 'Cheating today can be <b>punished</b> tomorrow, so cooperation <b>can</b> be a Nash equilibrium.')}</div>
    <p><b>Grim trigger:</b> cooperate until the rival cheats once, then never again. For airlines: cheating gains 180 − 150 = $30M once, then costs 150 − 100 = $50M <b>every</b> year after.</p>${trap('Cooperation becomes <b>possible</b>, not guaranteed. And the punishment must be credible.')}${IQ('n18h', 'n18i')}
    <p class="muted">Also from lecture, the <b>ultimatum game</b>: one player splits $10 and the other accepts or rejects (both get nothing). Pure self-interest says accept any positive offer, so offer almost nothing. Real people often reject unfair splits.</p>`),
    init(r) {
      const w = r.querySelector('#w-game'), st = { gm: 'pd', mv: 'sim' }; let v;
      const load = () => { v = GM[st.gm][3].map((x) => x.slice()); };
      const out = () => {
        const [, pl, op] = GM[st.gm], at = (i, j) => v[i * 2 + j];
        const br = (p, i, j) => (p === 0 ? at(i, j)[0] >= at(1 - i, j)[0] : at(i, j)[1] >= at(i, 1 - j)[1]), ne = [];
        for (const i of [0, 1]) for (const j of [0, 1]) if (br(0, i, j) && br(1, i, j)) ne.push([i, j]);
        let hit = ne, txt;
        const nm = (i, j) => `${pl[0]} ${op[i]}, ${pl[1]} ${op[j]}`;
        if (st.mv === 'sim') txt = ne.length ? `<b>${ne.length} Nash ${ne.length > 1 ? 'equilibria' : 'equilibrium'}:</b> ${ne.map((x) => nm(...x)).join(' · ')}` : 'No equilibrium in these simple strategies.';
        else {
          const f = +st.mv, rep = [0, 1].map((x) => (f === 0 ? (at(x, 0)[1] >= at(x, 1)[1] ? 0 : 1) : (at(0, x)[0] >= at(1, x)[0] ? 0 : 1))), val = [0, 1].map((x) => (f === 0 ? at(x, rep[x])[0] : at(rep[x], x)[1])), m = val[0] >= val[1] ? 0 : 1;
          hit = [f === 0 ? [m, rep[m]] : [rep[m], m]];
          txt = `<ol class="calc-steps"><li>If ${pl[f]} picks ${op[0]}, ${pl[1 - f]} replies ${op[rep[0]]} ⇒ ${pl[f]} gets ${val[0]}.</li><li>If ${pl[f]} picks ${op[1]}, ${pl[1 - f]} replies ${op[rep[1]]} ⇒ ${pl[f]} gets ${val[1]}.</li><li>So ${pl[f]} picks <b>${op[m]}</b>. Outcome: <b>${nm(...hit[0])}</b>.</li></ol>`;
        }
        w.querySelectorAll('td[data-c]').forEach((td) => { const [i, j] = td.dataset.c.split('').map(Number); td.classList.toggle('ne', hit.some((x) => x[0] === i && x[1] === j)); [0, 1].forEach((p) => td.querySelector(`[data-p="${p}"]`).classList.toggle('br', br(p, i, j))); });
        w.querySelector('.wout').innerHTML = txt;
      };
      const draw = () => {
        const [, pl, op] = GM[st.gm];
        w.querySelector('.wfig').innerHTML = `<table class="pay edit"><tr><th></th>${op.map((o) => `<th>${pl[1]}: ${o}</th>`).join('')}</tr>${[0, 1].map((i) => `<tr><th>${pl[0]}: ${op[i]}</th>${[0, 1].map((j) => `<td data-c="${i}${j}">${[0, 1].map((p) => `<input type="number" data-p="${p}" id="gm${i}${j}${p}" aria-label="${pl[p]} payoff" value="${v[i * 2 + j][p]}">`).join('')}</td>`).join('')}</tr>`).join('')}</table><p class="cap"><span class="t-d">Blue = ${pl[0]}</span> · <span class="t-s">Red = ${pl[1]}</span> · underlined = best response</p>`;
        w.querySelectorAll('input').forEach((e) => e.addEventListener('input', () => { const c = e.closest('td').dataset.c; v[+c[0] * 2 + +c[1]][+e.dataset.p] = +e.value || 0; out(); })); out();
      };
      w.querySelectorAll('[data-gm]').forEach((b) => b.addEventListener('click', () => { st.gm = b.dataset.gm; w.querySelectorAll('[data-gm]').forEach((x) => x.classList.toggle('sel', x === b)); load(); draw(); }));
      w.querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', () => { st.mv = b.dataset.mv; w.querySelectorAll('[data-mv]').forEach((x) => x.classList.toggle('sel', x === b)); out(); }));
      load(); draw();
    } };

  
  const MK = { cars: ['Used cars (sellers know more)', [['Poor condition', 40, 4000, 4000], ['Good, accepts $7,000', 20, 7000, 12000], ['Good, accepts $11,000', 40, 11000, 12000]]], lap: ['Used laptops', [['Low quality', 30, 200, 200], ['High, accepts $500', 30, 500, 1000], ['High, accepts $900', 40, 900, 1000]]], ins: ['Flood insurance (buyers know more)', [['5% risk', 1, 1000], ['10% risk', 1, 2000], ['15% risk', 1, 3000], ['25% risk', 1, 5000], ['40% risk', 1, 8000]]] };
  L[19] = { exam: 'Lectures 21 and 23. Tell adverse selection from moral hazard, and work through a market unravelling.', html:
    sec('Who knows what, and when?', `<p><b>Asymmetric information</b>: one side knows something the other doesn’t. There are two problems, and the exam loves mixing them up.</p>
    ${facts([['', 'Adverse selection', 'Moral hazard'], ['What’s hidden', 'your <b>type</b>', 'your <b>actions</b>'], ['When', '<b>before</b> the deal', '<b>after</b> the deal'], ['Result', 'the wrong people stay in the market', 'people take more risk or less care'], ['Example', 'sick people buy more health insurance', 'insured people skip the phone case']])}
    ${rule('The test', 'Did they <b>know</b> something (adverse selection), or <b>do</b> something because they’re protected (moral hazard)?')}${IQ('n19g', 'n19j')}`) +
    sec('Watch a market unravel', `<p>Buyers can’t see quality, so they offer the <b>expected value</b>. The best sellers find that too low and leave. The average gets worse, the offer drops, and more leave. Click through it.</p>
    <div class="widget" id="w-lem"><div class="wctl">${chips('lm', Object.entries(MK).map(([k, v]) => [k, v[0]]), 'cars')}<div class="btnrow"><button class="btn" id="lmNext" type="button">Next round</button><button class="btn ghost" id="lmReset" type="button">Start over</button></div></div><div class="wfig"></div><div class="wout"></div></div>
    <div class="split2">${card('Adverse selection of SELLERS', 'Good sellers leave. Used cars, shares, rentals, freelancers.')}${card('Adverse selection of BUYERS', 'Low-cost customers leave. Insurance, loans, all-you-can-eat, extended warranties.')}</div>
    ${trap('The market failure is <b>too few</b> trades. Good deals that would help both sides don’t happen.')}${rule('How to solve these', '<b>Hidden quality (sellers know more):</b> offer = Σ (share × value). Sellers who want more than that leave. Recalculate with who’s left.<br><b>Insurance (buyers know more):</b> premium = average risk × payout. Each person compares it with <b>their own</b> risk × payout, and only those above the premium buy. Recalculate.')}${IQ('n19a', 'n19b', 'n19c', 'n19d')}`) +
    sec('Fixes for adverse selection', `${facts([['Problem', 'Private fixes', 'Government fixes'], ['Sellers know more', 'third-party verifiers and reviews · <b>signals</b> (warranties)', 'disclosure rules · certification · minimum quality standards'], ['Buyers know more', 'use observable traits · offer a <b>menu of contracts</b> so people sort themselves · track data', 'require truthful disclosure · subsidize low-cost customers · <b>mandate</b> participation · provide insurance directly']])}
    ${rule('Credible signal', 'It must cost <b>more</b> for a low-quality seller. A long warranty is cheap if your product rarely breaks.')}
    <p>Unravelling is weaker when the information gap is small, entry timing is restricted, or low-risk people are <b>risk-averse</b> enough to pay extra.</p>${IQ('n19e', 'n19f')}`) +
    sec('Moral hazard and the principal–agent problem', `<p><b>Moral hazard</b>: hidden actions + partial protection from the consequences. Insurance makes covered services cheap to you and precautions less worthwhile, so costs and premiums rise for everyone.</p>
    <p><b>Principal–agent problem</b>: a <b>principal</b> hires an <b>agent</b> whose effort is hard to see and whose goals differ. Shareholders and CEO, patient and doctor, car owner and mechanic, voters and politicians.</p>
    ${facts([['Fix', 'Example'], ['Monitoring', 'tracking apps, inspections'], ['Provide complements', 'good equipment, gym memberships'], ['Give a <b>stake</b> in the outcome', 'deductibles, stock options, bonuses tied to results'], ['Select the right agents', 'reputation, intrinsic motivation']])}${IQ('n19h', 'n19i')}`),
    init(r) {
      const w = r.querySelector('#w-lem'); let k = 'cars', inn, n;
      const reset = () => { inn = MK[k][1].map(() => true); n = 1; draw(); };
      const avg = () => { let a = 0, b = 0; MK[k][1].forEach((x, i) => { if (inn[i]) { b += x[1]; a += x[1] * (k === 'ins' ? x[2] : x[3]); } }); return b ? a / b : 0; };
      const stays = (x, p) => (k === 'ins' ? x[2] >= p - 1e-9 : x[2] <= p + 1e-9);
      function draw() {
        const G = MK[k][1], p = avg(), mx = Math.max(...G.map((x) => x[2])) * 1.1, leave = G.filter((x, i) => inn[i] && !stays(x, p));
        const H = G.length;
        w.querySelector('.wfig').innerHTML = plot({ h: 50 + H * 40, padL: 128, padR: 20, padT: 22, xmax: mx, ymax: H, xt: [], yt: [], grid: false, items: [...G.map((x, i) => ({ t: 'poly', p: [[0, H - i - 0.78], [x[2], H - i - 0.78], [x[2], H - i - 0.22], [0, H - i - 0.22]], c: inn[i] ? (stays(x, p) ? 'tr' : 'ps') : 'faint' })), ...G.map((x, i) => ({ t: 'text', p: [-mx * 0.02, H - i - 0.58], s: x[0], anchor: 'end', cls: 'tick' })), { t: 'vline', x: p, c: 'a', w: 2.5, label: (k === 'ins' ? 'premium ' : 'offer ') + D$(Math.round(p)) }] });
        w.querySelector('.wout').innerHTML = `<p><b>Round ${n}.</b> ${k === 'ins' ? `The fair average premium is <b>${D$(p)}</b>. Bars show each homeowner’s expected payout.` : `${G.filter((x, i) => inn[i]).reduce((s, x) => s + x[1], 0)} for sale. Buyers offer the average value, <b>${D$(Math.round(p))}</b>. Bars show the least each seller accepts.`}</p><p class="pill ${leave.length ? 'out' : 'on'}">${leave.length ? 'Leaving: ' + leave.map((x) => x[0]).join(' and ') : 'Nobody else leaves. This is where the market ends up.'}</p>`;
        w.querySelector('#lmNext').disabled = !leave.length;
      }
      w.querySelector('#lmNext').onclick = () => { const p = avg(); inn = inn.map((b, i) => b && stays(MK[k][1][i], p)); n++; draw(); };
      w.querySelector('#lmReset').onclick = reset;
      w.querySelectorAll('[data-lm]').forEach((b) => (b.onclick = () => { k = b.dataset.lm; w.querySelectorAll('[data-lm]').forEach((x) => x.classList.toggle('sel', x === b)); reset(); }));
      reset();
    } };

  
  L[20] = { exam: 'Lectures 22 and 23. Expected value, expected UTILITY from a table, fair premiums, and naming the bias.', html:
    sec('Expected value and fair bets', `<div class="formula">Expected value = Σ (probability × payoff)</div><p>A <b>fair bet</b> has an expected value of <b>zero</b>.</p>${IQ('n20a')}`) +
    sec('Why people reject fair bets', `<p><b>Diminishing marginal utility</b> makes the utility curve bend. Losing $1,000 hurts more than winning $1,000 helps.</p>
    ${W('w-risk', rg('rkP', 'Chance of the LOW income ($20k)', 5, 95, 5, 40) + rg('rkB', 'How risk-averse you are', 0, 80, 5, 50))}
    ${facts([['Type', 'Utility curve', 'Fair bet'], ['<b>Risk-averse</b>', 'bends (diminishing MU)', 'rejects'], ['<b>Risk-neutral</b>', 'straight line', 'indifferent, accepts'], ['<b>Risk-loving</b>', 'bends the other way', 'seeks it out']])}
    ${rule('Table questions', '<b>1.</b> Expected <b>utility</b> = p₁U₁ + p₂U₂. <b>2.</b> Find that number in the utility column. <b>3.</b> Read across to the income. That’s the <b>certain income that’s just as good</b>.')}
    ${trap('Averaging the <b>incomes</b> gives expected income, not the answer. The answer is <b>lower</b> for a risk-averse person.')}
    ${trap('Taking a bet with <b>positive</b> expected value tells you nothing about someone’s type.')}<p>The <b>faster</b> marginal utility falls, the more the curve bends and the more risk-averse the person is. Slower means closer to a straight line, so less risk-averse.</p>${IQ('n20c', 'n20b', 'n20e', 'n20d')}`) +
    sec('Five ways to cut risk', `${facts([['Strategy', 'Idea', 'Key line'], ['<b>Risk spreading</b>', 'split <b>one</b> big risk among many people', 'small stakes ⇒ people act almost risk-neutral'], ['<b>Diversification</b>', 'combine <b>many</b> unrelated risks', 'can’t remove <b>systematic</b> risk (recessions)'], ['<b>Insurance</b>', 'pay a premium, get paid if it happens', 'fair premium = probability × loss'], ['<b>Hedging</b>', 'take on an <b>opposite</b> risk', 'cuts the downside <b>and</b> the upside'], ['<b>Information</b>', 'learn before you act', 'value = bad outcomes avoided × value of each']])}
    ${rule('Insurance', '<b>Actuarially fair</b>: premium = expected payout. Real policies cost more, to cover administration and profit. You give up some expected wealth for safety. It’s worth more when you’re more risk-averse or the loss is bigger.')}
    ${steps('is an air-quality forecast worth it?', ['Without it: 20% of 30 days = <b>6</b> bad days.', 'With it: 5% of 30 = <b>1.5</b> bad days.', 'It avoids 4.5 bad days, each worth $20 ⇒ <b>$90</b> a year.'])}${IQ('n20g', 'n20f', 'n20h', 'n20i')}`) +
    sec('Behavioural economics: predictable mistakes', `<p><b>System 1</b> is fast and intuitive. <b>System 2</b> is slow and careful. Snap judgments lead to these:</p>
    ${facts([['Bias', 'One-line test'], ['<b>Availability</b>', 'easy to remember, so it feels common (news about theft)'], ['<b>Anchoring</b>', 'stuck on the <b>first number</b> (was $300, now $180)'], ['<b>Representativeness</b>', 'fits the <b>stereotype</b> (quiet + glasses = accountant)'], ['<b>Overconfidence</b>', 'too sure of your own skill'], ['<b>Focusing illusion</b>', 'one shiny feature hides the rest (the view, not the commute)'], ['<b>Loss aversion</b>', 'losses hurt more than equal gains feel good']])}${IQ('n20j', 'n20k', 'n20l', 'n20m')}`),
    init(r) {
      wire(r, 'w-risk', { rkP: (v) => v + '%', rkB: (v) => (v === 0 ? 'risk-neutral' : v < 35 ? 'a little' : v < 60 ? 'fairly' : 'very') }, [], (s) => {
        const g = 1 - s.rkB / 100, U = (x) => 100 * Math.pow((x - 10) / 90, g), p = s.rkP / 100, lo = 20, hi = 90, ev = p * lo + (1 - p) * hi, eu = p * U(lo) + (1 - p) * U(hi), ce = 10 + 90 * Math.pow(eu / 100, 1 / g), pts = []; for (let x = 10; x <= 100; x += 1.5) pts.push([x, U(x)]);
        return { fig: plot({ xmax: 105, ymax: 110, xt: [20, 40, 60, 80, 100], yt: [], grid: false, xl: 'Income ($k)', yl: 'Utility', items: [{ t: 'line', p: pts, c: 'g', label: 'U', ldy: -4 }, { t: 'line', p: [[lo, U(lo)], [hi, U(hi)]], c: 'n', dash: true, w: 1.5 }, { t: 'guide', p: [ce, eu] }, { t: 'vline', x: ev, y2: eu, c: 'a', dash: true, w: 1.5 }, { t: 'line', p: [[ce, eu], [ev, eu]], c: 'a', w: 4 }, { t: 'pt', p: [lo, U(lo)], c: 's' }, { t: 'pt', p: [hi, U(hi)], c: 'd' }, { t: 'pt', p: [ev, eu], c: 'a', r: 5 }, { t: 'pt', p: [ce, eu], c: 'g', r: 6 }] }), out: kv([['Expected income', '$' + ev.toFixed(1) + 'k'], ['Expected utility', eu.toFixed(0)], ['Certain income just as good', '<b>$' + ce.toFixed(1) + 'k</b>'], ['Would give up for safety', '$' + (ev - ce).toFixed(1) + 'k']]) + '<p class="muted">The thick orange gap is what risk costs this person. Make them risk-neutral and it disappears.</p>' };
      });
    } };
})();
