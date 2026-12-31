
(function () {
  const { plot, lin, cross, clip, tween, mix, r2, money } = CH;
  const $ = (root, sel) => root.querySelector(sel);
  const range = (root, id, fn) => { const el = $(root, '#' + id); if (!el) return; const h = () => fn(parseFloat(el.value)); el.addEventListener('input', h); return h; };
  const L = {};

  
  L[1] = {
    exam: 'Expect hiring tables, opportunity cost and production frontiers.',
    html: `
<section class="sec">
  <h3>Economics is about choices under scarcity</h3>
  <p>Resources (time, money, land, workers) are limited, so <b>every choice gives something up</b>. Every question in this course comes back to four principles. Learn them as a checklist.</p>
  <div class="grid4">
    <div class="pcard"><span class="ptag">Cost–benefit</span><p>Do it if <b>benefits ≥ costs</b>. Count everything: money, time, comfort, pollution you breathe. Your gain is your <b>economic surplus = benefits − costs</b>.</p></div>
    <div class="pcard"><span class="ptag">Opportunity cost</span><p>The true cost of anything is the <b>next-best alternative you give up</b>. Economic cost = out-of-pocket cost + opportunity cost. <b>Ignore sunk costs.</b></p></div>
    <div class="pcard"><span class="ptag">Marginal</span><p>“How many?” questions: take <b>one more step</b> as long as <b>MB ≥ MC</b>. Stop at the first unit where MC > MB.</p></div>
    <div class="pcard"><span class="ptag">Interdependence</span><p>Your best choice depends on <b>your other choices</b>, <b>other people</b>, <b>other markets</b>, and <b>the future</b>.</p></div>
  </div>
  <div class="trap"><span class="hand">Trap</span> A <b>free</b> ticket you can’t resell still has an opportunity cost: whatever else you would have done with that time. The price printed on it doesn’t count.</div>
  <div class="trap"><span class="hand">Trap</span> A seller’s <b>minimum acceptable price</b> is their marginal cost (their reservation price). If your minimum for an old guitar is $300, you turn down $220, whatever the asking price was.</div>
  <div class="rule"><span class="tag">Know the jargon</span><b>Sunk cost</b>: already paid and unrecoverable, so ignore it. <b>Framing effect</b>: the same facts worded differently (“90% survive” vs. “10% die”) change choices. Decide on the actual costs and benefits.</div>
  <div class="inq" data-q="mt1"></div><div class="inq" data-q="mt12"></div><div class="inq" data-q="mt7"></div><div class="inq" data-q="mt2"></div>
</section>

<section class="sec">
  <h3>The marginal principle, live</h3>
  <p>Each 4-hour shift pays the wage × 4, but each extra shift costs more (fatigue, lost study time). Drag the wage and watch the best number of shifts change. The rule: <b>work shift <i>n</i> if MB ≥ MC</b>.</p>
  <div class="widget" id="w-shifts">
    <div class="wctl"><label for="shWage">Wage per hour <output id="shWageO">$18</output></label><input type="range" id="shWage" min="5" max="35" step="1" value="18"></div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <p>Total net benefit peaks exactly where you stop: after the last shift with MB ≥ MC. Thinking at the margin and maximizing the total give the <b>same answer</b>.</p>
</section>

<section class="sec">
  <h3>Hiring problems</h3>
  <div class="rule"><span class="tag">Recipe</span><b>1.</b> Turn totals into <b>marginal product</b> (subtract). <b>2.</b> Marginal benefit of a worker = <b>MP × price</b>. <b>3.</b> Compare to the <b>wage</b> in the <b>same time unit</b>. <b>4.</b> Hire while MB ≥ wage.</div>
  <div class="worked"><div class="wk-h">Worked: a dog-grooming shop</div>
    <ol class="steps">
      <li>Weekly totals with 0 to 4 helpers are 10, 30, 46, 58, 64 dogs, so MP = <b>20, 16, 12, 6</b>.</li>
      <li>Each groom is $60, so MB = <b>$1,200, $960, $720, $360</b> per week.</li>
      <li>MC of a helper = $700 per week.</li>
      <li>Helpers 1–3 have MB ≥ $700. The 4th has $360 < $700. Hire <b>3</b>.</li>
    </ol><button class="btn ghost nextstep" type="button">Show next step</button>
  </div>
  <div class="trap"><span class="hand">Trap</span> Questions may add a shift length as a distraction. If MB is per hour, compare it with the <b>hourly</b> wage.</div>
  <div class="inq" data-q="mt5"></div><div class="inq" data-q="mt30"></div><div class="inq" data-q="l1c"></div>
</section>

<section class="sec">
  <h3>The production possibilities frontier</h3>
  <p>A restaurant can make <b>60 burgers or 30 pizzas</b> a day, or any straight-line mix. Move the point, then try the buttons and watch how the frontier moves.</p>
  <div class="widget" id="w-ppf">
    <div class="wctl">
      <label for="ppfX">Pizzas <output id="ppfXO">10</output></label><input type="range" id="ppfX" min="0" max="65" step="1" value="10">
      <label for="ppfY">Burgers <output id="ppfYO">20</output></label><input type="range" id="ppfY" min="0" max="130" step="1" value="20">
      <div class="btnrow"><button class="btn" data-ppf="oven" type="button">New pizza oven</button><button class="btn" data-ppf="double" type="button">Double everything</button><button class="btn ghost" data-ppf="reset" type="button">Reset</button></div>
    </div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <div class="rule"><span class="tag">Read the PPF</span><b>On</b> the frontier = efficient. <b>Inside</b> = inefficient (idle resources). <b>Outside</b> = unattainable for now. <b>Slope</b> = opportunity cost. OC of X = max Y ÷ max X. The OC of Y is the reciprocal.</div>
  <div class="trap"><span class="hand">Trap</span> If BOTH goods improve by the same factor, the PPF shifts out <b>but the OC stays the same</b> . If only ONE good improves, the PPF pivots along that axis and the OC changes.</div>
  <div class="inq" data-q="l1g"></div><div class="inq" data-q="mt24"></div><div class="inq" data-q="mt17"></div><div class="inq" data-q="l1h"></div>
</section>`,
    init(root) {
      // shifts widget
      const MC = [20, 35, 55, 80, 110];
      const w = $(root, '#w-shifts');
      const draw = (wage) => {
        const mb = wage * 4;
        $(root, '#shWageO').textContent = '$' + wage;
        let n = 0; MC.forEach((c, i) => { if (mb >= c && n === i) n = i + 1; });
        const items = [];
        MC.forEach((c, i) => items.push({ t: 'poly', p: [[i + 0.15, 0], [i + 0.85, 0], [i + 0.85, c], [i + 0.15, c]], c: i < n ? 'ps' : 'faint' }));
        items.push({ t: 'hline', y: mb, c: 'd', label: 'MB $' + mb });
        const fig = plot({ xmax: 5, ymax: 150, xt: [], yt: [20, 40, 60, 80, 100, 120, 140], xl: 'Shift', yl: '$ per shift', items: items.concat(MC.map((c, i) => ({ t: 'text', p: [i + 0.5, -10], s: String(i + 1) }))).concat(MC.map((c, i) => ({ t: 'text', p: [i + 0.5, c + 5], s: '$' + c, cls: 'tick' }))) });
        let tb = 0, tc = 0; const rows = MC.map((c, i) => { tb += mb; tc += c; return `<tr class="${i < n ? 'on' : ''}"><td>${i + 1}</td><td>$${mb}</td><td>$${c}</td><td>${mb >= c ? '✓' : '✗'}</td><td>$${tb - tc}</td></tr>`; }).join('');
        w.querySelector('.wfig').innerHTML = fig;
        w.querySelector('.wout').innerHTML = `<table class="mini-t"><tr><th>Shift</th><th>MB</th><th>MC</th><th>MB≥MC?</th><th>Net total</th></tr>${rows}</table><p class="big">Work <b>${n}</b> shift${n === 1 ? '' : 's'}</p>`;
      };
      range(root, 'shWage', draw); draw(18);

      // PPF widget
      const pw = $(root, '#w-ppf');
      let mx = 30, my = 60; const px = $(root, '#ppfX'), py = $(root, '#ppfY');
      const drawP = () => {
        const x = +px.value, y = +py.value;
        $(root, '#ppfXO').textContent = x; $(root, '#ppfYO').textContent = y;
        const onLine = my - (my / mx) * x;
        const st = Math.abs(y - onLine) < 0.75 ? 'on' : y < onLine ? 'in' : 'out';
        const lab = { on: 'On the PPF: efficient', in: 'Inside: inefficient (could make more)', out: 'Outside: unattainable right now' }[st];
        const items = [
          { t: 'poly', p: [[0, 0], [mx, 0], [0, my]], c: 'cs' },
          { t: 'line', p: [[0, my], [mx, 0]], c: 'd', label: 'PPF', lpos: 'start', ldy: -6 },
          { t: 'pt', p: [x, y], c: st === 'out' ? 's' : st === 'on' ? 'g' : 'a', r: 6 },
        ];
        if (mx !== 30 || my !== 60) items.unshift({ t: 'line', p: [[0, 60], [30, 0]], c: 'n', dash: true, w: 1.5 });
        pw.querySelector('.wfig').innerHTML = plot({ xmax: 65, ymax: 130, xt: [10, 20, 30, 40, 50, 60], yt: [20, 40, 60, 80, 100, 120], xl: 'Pizzas', yl: 'Burgers', items });
        pw.querySelector('.wout').innerHTML = `<p class="pill ${st}">${lab}</p><dl class="kv"><dt>Max pizzas</dt><dd>${r2(mx)}</dd><dt>Max burgers</dt><dd>${r2(my)}</dd><dt>OC of 1 pizza</dt><dd>${r2(my / mx)} burgers</dd><dt>OC of 1 burger</dt><dd>${r2(mx / my)} pizzas</dd><dt>Slope</dt><dd>−${r2(my / mx)}</dd></dl>`;
      };
      const anim = (tx, ty) => { const sx = mx, sy = my; tween(700, (k) => { mx = mix(sx, tx, k); my = mix(sy, ty, k); drawP(); }); };
      pw.querySelectorAll('[data-ppf]').forEach((b) => b.addEventListener('click', () => {
        const a = b.dataset.ppf; if (a === 'oven') anim(60, 60); else if (a === 'double') anim(60, 120); else anim(30, 60);
      }));
      px.addEventListener('input', drawP); py.addEventListener('input', drawP); drawP();
    },
  };

  
  const DEMAND_EVENTS = [
    { k: 'inc-n', label: 'Income ↑ (normal good)', d: 1 },
    { k: 'inc-i', label: 'Income ↑ (inferior good)', d: -1 },
    { k: 'sub', label: 'Price of a substitute ↑', d: 1 },
    { k: 'comp', label: 'Price of a complement ↑', d: -1 },
    { k: 'exp', label: 'Expected future price ↑', d: 1 },
    { k: 'pop', label: 'More buyers / more popular', d: 1 },
    { k: 'cong', label: 'Congestion effect grows', d: -1 },
    { k: 'own-up', label: 'Own price ↑', m: 1 },
    { k: 'own-dn', label: 'Own price ↓', m: -1 },
  ];
  const SUPPLY_EVENTS = [
    { k: 'inp', label: 'Input price ↑', d: -1 },
    { k: 'tech', label: 'Better technology', d: 1 },
    { k: 'subp', label: 'Price of substitute-in-production ↑', d: -1 },
    { k: 'compp', label: 'Price of complement-in-production ↑', d: 1 },
    { k: 'expp', label: 'Expected future price ↑ (sellers)', d: -1 },
    { k: 'more', label: 'More sellers enter', d: 1 },
    { k: 'own-up', label: 'Own price ↑', m: 1 },
    { k: 'own-dn', label: 'Own price ↓', m: -1 },
  ];
  // Shift-vs-movement animator for one curve
  function shiftWidget(root, sel, kind, events) {
    const w = $(root, sel);
    const base = kind === 'D' ? { a: 9, b: -0.8 } : { a: 1, b: 0.8 };
    let off = 0, price = 5, last = '';
    const curve = () => lin(base.a + off, base.b);
    const draw = () => {
      const C = curve();
      const items = [];
      if (off !== 0) items.push({ t: 'line', p: clip(lin(base.a, base.b), 10, 10), c: 'n', dash: true, w: 1.6, label: kind + '₀' });
      items.push({ t: 'line', p: clip(C, 10, 10), c: kind === 'D' ? 'd' : 's', label: off ? kind + '₁' : kind });
      const q = C.Q(price);
      if (q >= 0 && q <= 10) { items.push({ t: 'guide', p: [q, price] }); items.push({ t: 'pt', p: [q, price], c: 'n', r: 6 }); }
      w.querySelector('.wfig').innerHTML = plot({ xmax: 10, ymax: 10, xt: [], yt: [], xl: 'Quantity', yl: 'Price', grid: false, items });
      w.querySelector('.wout').innerHTML = last || `<p class="muted">Pick an event. Own-price changes slide the dot <b>along</b> the curve. Everything else <b>shifts</b> the curve.</p>`;
    };
    const btns = events.map((e) => `<button class="chip" data-k="${e.k}" type="button">${e.label}</button>`).join('');
    w.querySelector('.wctl').innerHTML = `<div class="btnrow wrap">${btns}<button class="chip ghost" data-k="reset" type="button">Reset</button></div>`;
    w.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      const e = events.find((x) => x.k === b.dataset.k);
      const s0 = off, p0 = price;
      if (!e) { last = ''; tween(500, (k) => { off = mix(s0, 0, k); price = mix(p0, 5, k); draw(); }); return; }
      if (e.m) {
        const tgt = Math.min(8.5, Math.max(1.5, price + e.m * 2));
        last = `<p class="pill in"><b>Movement along ${kind}</b></p><p>${e.label}: quantity ${kind === 'D' ? 'demanded' : 'supplied'} ${(kind === 'D' ? -e.m : e.m) > 0 ? 'rises' : 'falls'}. The curve itself does not move.</p>`;
        tween(700, (k) => { price = mix(p0, tgt, k); draw(); });
      } else {
        const tgt = Math.max(-3, Math.min(3, off + e.d * 1.6 * (kind === 'D' ? 1 : -1)));
        const right = e.d > 0;
        last = `<p class="pill ${right ? 'on' : 'out'}"><b>${kind === 'D' ? 'Demand' : 'Supply'} ${right ? 'increases: shifts right' : 'decreases: shifts left'}</b></p><p>${e.label} is a ${kind === 'D' ? 'demand' : 'supply'} shifter. At every price, quantity ${kind === 'D' ? 'demanded' : 'supplied'} is now ${right ? 'higher' : 'lower'}.</p>`;
        tween(800, (k) => { off = mix(s0, tgt, k); draw(); });
      }
    }));
    draw();
  }

  L[2] = {
    exam: 'Nearly every question here is “shift or movement?”',
    html: `
<section class="sec">
  <h3>The rational buyer</h3>
  <div class="rule"><span class="tag">Rule</span>Buy one more unit if <b>MB ≥ Price</b>. Keep going until MB = P. Each unit with MB > P adds surplus.</div>
  <p>Your marginal benefit from slices of pizza is $10, $8, $6, $4, $2. Drag the price. The blue bars are slices you buy, and the shaded part above the price line is your surplus.</p>
  <div class="widget" id="w-buyer">
    <div class="wctl"><label for="byP">Price per slice <output id="byPO">$7</output></label><input type="range" id="byP" min="1" max="11" step="1" value="7"></div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <p>The tops of those bars <b>are</b> the demand curve. <b>Demand curve = marginal benefit curve</b>: at each quantity it shows the most a buyer will pay for that unit. It slopes down because of <b>diminishing marginal benefit</b>. That is the <b>law of demand</b>: P↑ ⇒ Q<sub>d</sub>↓, holding all else constant (ceteris paribus).</p>
  <div class="rule"><span class="tag">Market demand</span>Add up <b>quantities</b> at each price (a <b>horizontal sum</b>). Alice buys 2 at $8 and Bob buys 3, so the market buys 5 at $8.</div>
  <div class="inq" data-q="l2a"></div><div class="inq" data-q="l2b"></div><div class="inq" data-q="l2c"></div>
</section>

<section class="sec">
  <h3>Shift vs. movement: the most tested idea in Part 1</h3>
  <div class="split2">
    <div class="pcard"><span class="ptag">Own price changes</span><p>⇒ movement <b>along</b> the curve ⇒ change in <b>quantity demanded</b>.</p></div>
    <div class="pcard"><span class="ptag">Anything else changes</span><p>⇒ the curve <b>shifts</b> ⇒ change in <b>demand</b>.</p></div>
  </div>
  <div class="widget" id="w-dshift"><div class="wctl"></div><div class="wrow"><div class="wfig"></div><div class="wout"></div></div></div>
  <h4>The six demand shifters</h4>
  <table class="facts">
    <tr><th>Shifter</th><th>Demand ↑ (right) when…</th><th>Demand ↓ (left) when…</th></tr>
    <tr><td>Income</td><td>income ↑ for a <b>normal</b> good</td><td>income ↑ for an <b>inferior</b> good</td></tr>
    <tr><td>Preferences</td><td>ads, trends, good news (COVID: delivery ↑)</td><td>health scare, falling popularity</td></tr>
    <tr><td>Related goods</td><td>price of a <b>substitute ↑</b> · price of a <b>complement ↓</b></td><td>price of a substitute ↓ · price of a complement ↑</td></tr>
    <tr><td>Expectations</td><td>expected future price ↑ (buy now)</td><td>expected future price ↓ (wait)</td></tr>
    <tr><td>Congestion / network</td><td>network effect (more users ⇒ more useful)</td><td>congestion effect (more users ⇒ less useful)</td></tr>
    <tr><td>Type & number of buyers</td><td>population, immigration, new markets</td><td>fewer buyers</td></tr>
  </table>
  <div class="trap"><span class="hand">Trap</span> “Price of coffee rises so demand for coffee falls” is <b>wrong</b>. Quantity demanded falls; demand doesn’t move.</div>
  <div class="trap"><span class="hand">Trap</span> In a <b>recession</b>, demand for community college <b>rises</b>: the opportunity cost of time (forgone wages) falls.</div>
  <div class="inq" data-q="mt10"></div><div class="inq" data-q="mt25"></div><div class="inq" data-q="mt27"></div><div class="inq" data-q="mt31"></div><div class="inq" data-q="mt39"></div><div class="inq" data-q="l2e"></div><div class="inq" data-q="l2g"></div>
</section>`,
    init(root) {
      const MB = [10, 8, 6, 4, 2];
      const w = $(root, '#w-buyer');
      const draw = (p) => {
        $(root, '#byPO').textContent = '$' + p;
        const n = MB.filter((m) => m >= p).length;
        const items = [];
        MB.forEach((m, i) => {
          items.push({ t: 'poly', p: [[i, 0], [i + 1, 0], [i + 1, m], [i, m]], c: i < n ? 'cs' : 'faint' });
          if (i < n && m > p) items.push({ t: 'poly', p: [[i, p], [i + 1, p], [i + 1, m], [i, m]], c: 'hl' });
        });
        items.push({ t: 'line', p: MB.flatMap((m, i) => [[i, m], [i + 1, m]]), c: 'd', label: 'Demand = MB' });
        items.push({ t: 'hline', y: p, c: 'a', label: 'P = $' + p, x2: 5.6 });
        w.querySelector('.wfig').innerHTML = plot({ xmax: 6, ymax: 12, xt: [1, 2, 3, 4, 5], yt: [2, 4, 6, 8, 10, 12], xl: 'Slices', yl: '$', items });
        const surplus = MB.slice(0, n).reduce((s, m) => s + (m - p), 0);
        w.querySelector('.wout').innerHTML = `<p class="big">Buy <b>${n}</b> slice${n === 1 ? '' : 's'}</p><dl class="kv"><dt>Last slice bought</dt><dd>${n ? 'MB $' + MB[n - 1] + ' ≥ $' + p : '—'}</dd><dt>Next slice</dt><dd>${n < 5 ? 'MB $' + MB[n] + ' < $' + p : '—'}</dd><dt>Consumer surplus</dt><dd>$${surplus}</dd></dl>`;
      };
      range(root, 'byP', draw); draw(7);
      shiftWidget(root, '#w-dshift', 'D', DEMAND_EVENTS);
    },
  };

  
  L[3] = {
    exam: 'Expect the seller’s rule and supply shifters.',
    html: `
<section class="sec">
  <h3>The rational seller</h3>
  <div class="rule"><span class="tag">Rule</span>Sell one more unit if <b>Price ≥ MC</b>. Stop when the next unit’s MC exceeds the price. This maximizes profit.</div>
  <p>Taco stand, marginal costs $2, $3, $4, $5, $6, $7, $8. Drag the price. Red bars are tacos sold. The shaded gap between the price and MC is producer surplus.</p>
  <div class="widget" id="w-seller">
    <div class="wctl"><label for="slP">Price per taco <output id="slPO">$7</output></label><input type="range" id="slP" min="1" max="9" step="1" value="7"></div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <p><b>Supply curve = marginal cost curve.</b> It slopes up because MC rises with output: with a fixed kitchen, each extra worker adds less (<b>diminishing marginal product</b>). That is why doubling customers needs <i>more than</i> double the workers. <b>Law of supply:</b> P↑ ⇒ Q<sub>s</sub>↑.</p>
  <div class="split2">
    <div class="pcard"><span class="ptag">Variable cost ⇒ in MC</span><p>Ingredients, packaging, extra labour hours, Netflix bandwidth per viewer.</p></div>
    <div class="pcard"><span class="ptag">Fixed cost ⇒ NOT in MC</span><p>Kitchen rent, equipment rental, content already produced. Doesn’t change the “one more” decision.</p></div>
  </div>
  <div class="rule"><span class="tag">Perfect competition</span>Many buyers and sellers, identical goods, everyone a <b>price-taker</b>. <b>Market supply = horizontal sum</b> (Maya 5 + Daniel 6 = 11 at $10).</div>
  <div class="inq" data-q="l3a"></div><div class="inq" data-q="l3b"></div><div class="inq" data-q="l3c"></div>
</section>

<section class="sec">
  <h3>What shifts supply? Anything that changes marginal cost.</h3>
  <p>Ask one question: <i>does this make each additional unit more or less costly to produce?</i> MC↓ ⇒ supply ↑ (right). MC↑ ⇒ supply ↓ (left).</p>
  <div class="widget" id="w-sshift"><div class="wctl"></div><div class="wrow"><div class="wfig"></div><div class="wout"></div></div></div>
  <table class="facts">
    <tr><th>Change</th><th>MC</th><th>Supply</th></tr>
    <tr><td>Input prices ↑</td><td>↑</td><td>↓ left</td></tr>
    <tr><td>Productivity / technology ↑</td><td>↓</td><td>↑ right</td></tr>
    <tr><td>Price of a <b>substitute in production</b> ↑ (corn vs. soybeans)</td><td>↑ (OC ↑)</td><td>↓ left</td></tr>
    <tr><td>Price of a <b>complement in production</b> ↑ (leather & beef)</td><td>↓</td><td>↑ right</td></tr>
    <tr><td>Expected future price ↑</td><td>↑ today</td><td>↓ today</td></tr>
    <tr><td>Number of sellers ↑</td><td>—</td><td>↑ right</td></tr>
  </table>
  <div class="trap"><span class="hand">Trap</span> Expectations go in <b>opposite</b> directions. Buyers expecting a higher price ⇒ <b>demand today ↑</b>. Sellers expecting a higher price ⇒ <b>supply today ↓</b> (they hold back).</div>
  <div class="trap"><span class="hand">Trap</span> Consumer income, popularity and population shift <b>demand</b>, never supply.</div>
  <div class="inq" data-q="mt23"></div><div class="inq" data-q="l3e"></div><div class="inq" data-q="l3f"></div><div class="inq" data-q="l3g"></div>
</section>`,
    init(root) {
      const MC = [2, 3, 4, 5, 6, 7, 8];
      const w = $(root, '#w-seller');
      const draw = (p) => {
        $(root, '#slPO').textContent = '$' + p;
        const n = MC.filter((m) => m <= p).length;
        const items = [];
        MC.forEach((m, i) => {
          items.push({ t: 'poly', p: [[i, 0], [i + 1, 0], [i + 1, m], [i, m]], c: i < n ? 'ps' : 'faint' });
          if (i < n && m < p) items.push({ t: 'poly', p: [[i, m], [i + 1, m], [i + 1, p], [i, p]], c: 'hl' });
        });
        items.push({ t: 'line', p: MC.flatMap((m, i) => [[i, m], [i + 1, m]]), c: 's', label: 'Supply = MC' });
        items.push({ t: 'hline', y: p, c: 'a', label: 'P = $' + p, x2: 7.6 });
        w.querySelector('.wfig').innerHTML = plot({ xmax: 8, ymax: 10, xt: [1, 2, 3, 4, 5, 6, 7], yt: [2, 4, 6, 8, 10], xl: 'Tacos', yl: '$', items });
        const ps = MC.slice(0, n).reduce((s, m) => s + (p - m), 0);
        w.querySelector('.wout').innerHTML = `<p class="big">Sell <b>${n}</b> taco${n === 1 ? '' : 's'}</p><dl class="kv"><dt>Last taco sold</dt><dd>${n ? 'MC $' + MC[n - 1] + ' ≤ $' + p : '—'}</dd><dt>Next taco</dt><dd>${n < 7 ? 'MC $' + MC[n] + ' > $' + p : '—'}</dd><dt>Producer surplus</dt><dd>$${ps}</dd></dl><p class="muted">The fixed $150/day kitchen and equipment rent never enter this decision.</p>`;
      };
      range(root, 'slP', draw); draw(7);
      shiftWidget(root, '#w-sshift', 'S', SUPPLY_EVENTS);
    },
  };

  
  L[4] = {
    exam: 'Every shift question from Ch. 2–3 ends here.',
    html: `
<section class="sec">
  <h3>Equilibrium: where Q<sub>d</sub> = Q<sub>s</sub></h3>
  <p>A hotel market. Drag the price and watch the gap. At any price except equilibrium, one side is frustrated and the price gets pushed.</p>
  <div class="widget" id="w-eq">
    <div class="wctl"><label for="eqP">Price per night <output id="eqPO">$150</output></label><input type="range" id="eqP" min="125" max="225" step="5" value="150"></div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <div class="split2">
    <div class="pcard"><span class="ptag">Price too LOW ⇒ shortage</span><p>Q<sub>d</sub> > Q<sub>s</sub>. Buyers compete ⇒ price rises ⇒ Q<sub>d</sub>↓, Q<sub>s</sub>↑ ⇒ the shortage disappears.</p></div>
    <div class="pcard"><span class="ptag">Price too HIGH ⇒ surplus</span><p>Q<sub>s</sub> > Q<sub>d</sub>. Sellers compete ⇒ price falls ⇒ Q<sub>s</sub>↓, Q<sub>d</sub>↑ ⇒ the surplus disappears.</p></div>
  </div>
  <div class="rule"><span class="tag">If the price can’t adjust</span>Quantity actually traded = <b>min(Q<sub>d</sub>, Q<sub>s</sub>)</b>, the <b>short side</b>. You can’t buy what isn’t sold.</div>
  <div class="inq" data-q="mt38"></div><div class="inq" data-q="l4a"></div><div class="inq" data-q="l4b"></div><div class="inq" data-q="l4d"></div>
</section>

<section class="sec">
  <h3>Predicting changes: four questions, every time</h3>
  <div class="rule"><span class="tag">Method</span><b>1.</b> Which curve shifts? <b>2.</b> Which direction? <b>3.</b> What happens to P? <b>4.</b> What happens to Q?</div>
  <div class="sigs">
    <div class="sig"><b>Demand ↑</b><span>P↑ Q↑</span></div>
    <div class="sig"><b>Demand ↓</b><span>P↓ Q↓</span></div>
    <div class="sig"><b>Supply ↑</b><span>P↓ Q↑</span></div>
    <div class="sig"><b>Supply ↓</b><span>P↑ Q↓</span></div>
  </div>
  <p>Demand shifts move P and Q in the <b>same</b> direction. Supply shifts move them in <b>opposite</b> directions. Work backwards too: P↓ and Q↓ together can only be a demand decrease.</p>
  <p>Shift one or two curves below. When two shifts disagree about P or Q, use the size slider and watch the ambiguous variable flip.</p>
  <div class="widget" id="w-two">
    <div class="wctl">
      <div class="btnrow wrap"><span class="ctl-l">Demand</span><button class="chip" data-d="1" type="button">↑ Increase</button><button class="chip" data-d="0" type="button">No change</button><button class="chip" data-d="-1" type="button">↓ Decrease</button></div>
      <div class="btnrow wrap"><span class="ctl-l">Supply</span><button class="chip" data-s="1" type="button">↑ Increase</button><button class="chip" data-s="0" type="button">No change</button><button class="chip" data-s="-1" type="button">↓ Decrease</button></div>
      <label for="twoK">Relative size: bigger supply shift ↔ bigger demand shift</label><input type="range" id="twoK" min="0.3" max="1.7" step="0.05" value="1">
    </div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <div class="rule"><span class="tag">Double shifts</span>The variable both shifts push the <b>same</b> way is certain. The one they push in <b>opposite</b> ways is <b>ambiguous</b> (it depends on which shift is bigger). D↑ + S↓ ⇒ P↑ for sure, Q ?. D↑ + S↑ ⇒ Q↑ for sure, P ?.</div>
  <div class="inq" data-q="l4e"></div><div class="inq" data-q="l4g"></div><div class="inq" data-q="l4h"></div><div class="inq" data-q="mt40"></div>
</section>`,
    init(root) {
      // hotel: Qd = 14000 − 80(P−175), Qs = 14000 + 80(P−175)  (Q in thousands below)
      const w = $(root, '#w-eq');
      const draw = (p) => {
        $(root, '#eqPO').textContent = '$' + p;
        const qd = (14000 - 80 * (p - 175)) / 1000, qs = (14000 + 80 * (p - 175)) / 1000;
        const traded = Math.min(qd, qs);
        const items = [
          { t: 'line', p: [[8, 100], [20, 250]], c: 's', label: 'S' },
          { t: 'line', p: [[20, 100], [8, 250]], c: 'd', label: 'D' },
          { t: 'hline', y: p, c: 'a', label: '$' + p, x1: 0, x2: 21 },
        ];
        if (Math.abs(qd - qs) > 0.01) {
          items.push({ t: 'arrow', from: [Math.min(qd, qs), p], to: [Math.max(qd, qs), p], c: qd > qs ? 'd' : 's' });
          items.push({ t: 'arrow', from: [22.5, p], to: [22.5, p + (qd > qs ? 1 : -1) * Math.min(22, Math.abs(p - 175))], c: 'n' });
        }
        items.push({ t: 'pt', p: [qs, p], c: 's' }, { t: 'pt', p: [qd, p], c: 'd' }, { t: 'pt', p: [14, 175], c: 'n', r: 3.5, label: 'E', dx: 6, dy: 4 });
        w.querySelector('.wfig').innerHTML = plot({ xmax: 24, ymax: 250, ymin: 100, xt: [8, 10, 12, 14, 16, 18, 20], yt: [125, 150, 175, 200, 225], xl: 'Rooms (thousands)', yl: 'Price ($)', items });
        const st = qd > qs + 0.01 ? 'Shortage' : qs > qd + 0.01 ? 'Surplus' : 'Equilibrium';
        w.querySelector('.wout').innerHTML = `<p class="pill ${st === 'Equilibrium' ? 'on' : 'out'}">${st}${st !== 'Equilibrium' ? ' of ' + Math.round(Math.abs(qd - qs) * 1000).toLocaleString() : ''}</p><dl class="kv"><dt>Quantity demanded</dt><dd>${Math.round(qd * 1000).toLocaleString()}</dd><dt>Quantity supplied</dt><dd>${Math.round(qs * 1000).toLocaleString()}</dd><dt>Rooms actually rented</dt><dd><b>${Math.round(traded * 1000).toLocaleString()}</b></dd><dt>Pressure on price</dt><dd>${st === 'Shortage' ? '↑ upward' : st === 'Surplus' ? '↓ downward' : 'none'}</dd></dl>`;
      };
      range(root, 'eqP', draw); draw(150);

      // two-curve shifter
      const tw = $(root, '#w-two');
      let dDir = 0, sDir = 0, dOff = 0, sOff = 0;
      const D0 = { a: 9, b: -0.8 }, S0 = { a: 1, b: 0.8 };
      const kEl = $(root, '#twoK');
      const drawT = () => {
        const D = lin(D0.a + dOff, D0.b), S = lin(S0.a + sOff, S0.b);
        const [q0, p0] = cross(lin(D0.a, D0.b), lin(S0.a, S0.b));
        const [q1, p1] = cross(D, S);
        const items = [];
        if (dOff) items.push({ t: 'line', p: clip(lin(D0.a, D0.b), 10, 10), c: 'd', dash: true, w: 1.4 });
        if (sOff) items.push({ t: 'line', p: clip(lin(S0.a, S0.b), 10, 10), c: 's', dash: true, w: 1.4 });
        items.push({ t: 'line', p: clip(D, 10, 10), c: 'd', label: 'D' }, { t: 'line', p: clip(S, 10, 10), c: 's', label: 'S' });
        items.push({ t: 'guide', p: [q0, p0] }, { t: 'pt', p: [q0, p0], c: 'n', r: 3.5, label: 'E₀', dx: -22 });
        if (dOff || sOff) { items.push({ t: 'guide', p: [q1, p1] }, { t: 'pt', p: [q1, p1], c: 'a', r: 6, label: 'E₁' }); }
        tw.querySelector('.wfig').innerHTML = plot({ xmax: 10, ymax: 10, xt: [], yt: [], xl: 'Quantity', yl: 'Price', grid: false, items });
        const arrow = (v) => (Math.abs(v) < 0.02 ? '—' : v > 0 ? '↑' : '↓');
        const pCert = dDir && sDir ? (dDir === -sDir ? 'certain' : 'ambiguous') : 'certain';
        const qCert = dDir && sDir ? (dDir === sDir ? 'certain' : 'ambiguous') : 'certain';
        tw.querySelector('.wout').innerHTML = (dDir || sDir) ? `<dl class="kv"><dt>Price</dt><dd><b>${arrow(p1 - p0)}</b> <span class="tagc ${pCert}">${pCert}</span></dd><dt>Quantity</dt><dd><b>${arrow(q1 - q0)}</b> <span class="tagc ${qCert}">${qCert}</span></dd></dl>${pCert === 'ambiguous' || qCert === 'ambiguous' ? '<p class="muted">Move the size slider: the ambiguous variable can go either way.</p>' : ''}` : '<p class="muted">Choose a shift for demand, supply, or both.</p>';
      };
      const go = () => {
        const k = +kEl.value;
        const td = dDir * 1.8 * k, ts = -sDir * 1.8 * (2 - k);
        const a0 = dOff, b0 = sOff;
        tween(600, (e) => { dOff = mix(a0, td, e); sOff = mix(b0, ts, e); drawT(); });
      };
      tw.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { dDir = +b.dataset.d; tw.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('sel', x === b)); go(); }));
      tw.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { sDir = +b.dataset.s; tw.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('sel', x === b)); go(); }));
      kEl.addEventListener('input', () => { const k = +kEl.value; dOff = dDir * 1.8 * k; sOff = -sDir * 1.8 * (2 - k); drawT(); });
      drawT();
    },
  };

  
  L[5] = {
    exam: 'Memorize the midpoint method and what the signs mean.',
    html: `
<section class="sec">
  <h3>Elasticity = responsiveness, measured in percentages</h3>
  <div class="formula">E<sub>D</sub> = <span class="frac"><span>% change in quantity demanded</span><span>% change in price</span></span></div>
  <p>Use the <b>midpoint method</b>, so the answer is the same whichever direction you go: <b>% change = (new − old) ÷ average of the two</b>.</p>
  <div class="formula small">%ΔQ = <span class="frac"><span>Q₂ − Q₁</span><span>(Q₂ + Q₁)/2</span></span> &nbsp;&nbsp; %ΔP = <span class="frac"><span>P₂ − P₁</span><span>(P₂ + P₁)/2</span></span></div>
  <div class="widget" id="w-mid">
    <div class="wctl calc">
      <label for="m1">Q₁</label><input id="m1" type="number" value="100"><label for="m2">P₁</label><input id="m2" type="number" value="10">
      <label for="m3">Q₂</label><input id="m3" type="number" value="80"><label for="m4">P₂</label><input id="m4" type="number" value="12">
    </div>
    <div class="wout calc-out"></div>
  </div>
  <div class="rule"><span class="tag">Classify</span>|E| > 1 <b>elastic</b> · |E| = 1 <b>unit elastic</b> · |E| < 1 <b>inelastic</b>. Vertical demand = perfectly inelastic (E = 0). Horizontal = perfectly elastic.</div>
  <div class="trap"><span class="hand">Trap</span> Quantity goes on <b>top</b>. If quantity changes 30% and price 10%, E = 3, not 0.33.</div>
  <div class="inq" data-q="l5a"></div><div class="inq" data-q="mt20"></div>
</section>

<section class="sec">
  <h3>What makes demand elastic?</h3>
  <table class="facts">
    <tr><th>More elastic when…</th><th>Example</th></tr>
    <tr><td>More substitutes available</td><td>one brand of rice next to another</td></tr>
    <tr><td>Product narrowly defined</td><td>Coca-Cola (vs. “soft drinks”)</td></tr>
    <tr><td>Easy to search and compare prices</td><td>gas in downtown Toronto (vs. a small town)</td></tr>
    <tr><td>Less of a necessity</td><td>restaurant dinner (vs. emergency appendectomy)</td></tr>
    <tr><td>More time to adjust</td><td>electricity over 10 years (vs. today)</td></tr>
  </table>
  <div class="inq" data-q="l5b"></div><div class="inq" data-q="l5d"></div>
</section>

<section class="sec">
  <h3>Elasticity and total revenue</h3>
  <p>Demand P = 10 − 0.5Q . Drag the price. The rectangle is total revenue = P × Q. On the right, revenue traces a hill that peaks where demand is <b>unit elastic</b> (P = $5, Q = 10).</p>
  <div class="widget" id="w-rev">
    <div class="wctl"><label for="rvP">Price <output id="rvPO">$6</output></label><input type="range" id="rvP" min="0.5" max="9.5" step="0.5" value="6"></div>
    <div class="wrow two"><div class="wfig"></div><div class="wfig2"></div></div>
    <div class="wout"></div>
  </div>
  <table class="facts center">
    <tr><th></th><th>Price ↑</th><th>Price ↓</th></tr>
    <tr><td><b>Elastic</b> (|E| > 1)</td><td>TR ↓</td><td>TR ↑</td></tr>
    <tr><td><b>Unit elastic</b></td><td>TR same</td><td>TR same</td></tr>
    <tr><td><b>Inelastic</b> (|E| < 1)</td><td>TR ↑</td><td>TR ↓</td></tr>
  </table>
  <div class="rule"><span class="tag">Memory hook</span><b>Inelastic: P and TR move together. Elastic: they move opposite.</b> On a straight-line demand curve the top half is elastic, the midpoint unit elastic, the bottom half inelastic. <b>Elasticity is not slope.</b></div>
  <div class="inq" data-q="mt22"></div><div class="inq" data-q="l5e"></div><div class="inq" data-q="l5g"></div>
</section>

<section class="sec">
  <h3>Same price rise, different responses</h3>
  <div class="widget" id="w-steep">
    <div class="wctl"><label for="stP">Raise price from $5 to <output id="stPO">$7</output></label><input type="range" id="stP" min="5" max="9" step="0.5" value="7"></div>
    <div class="wrow two"><div class="wfig"></div><div class="wfig2"></div></div>
  </div>
  <p>Flatter demand (at the same point) ⇒ bigger quantity response ⇒ more elastic. Same for supply: a flatter supply curve is more elastic.</p>
</section>

<section class="sec">
  <h3>Three more elasticities</h3>
  <div class="grid3">
    <div class="pcard"><span class="ptag">Income elasticity</span><p class="fx">E<sub>I</sub> = %ΔQ ÷ %ΔIncome</p><p><b>&lt; 0</b> inferior · <b>0–1</b> necessity · <b>&gt; 1</b> luxury</p></div>
    <div class="pcard"><span class="ptag">Cross-price elasticity</span><p class="fx">E<sub>XY</sub> = %ΔQ<sub>X</sub> ÷ %ΔP<sub>Y</sub></p><p><b>+</b> substitutes · <b>−</b> complements. KEEP THE SIGNS.</p></div>
    <div class="pcard"><span class="ptag">Price elasticity of supply</span><p class="fx">E<sub>S</sub> = %ΔQ<sub>s</sub> ÷ %ΔP</p><p>Usually positive. More elastic with <b>easy access to inputs</b> and <b>more time</b> (long run). Beachfront land is very inelastic.</p></div>
  </div>
  <div class="trap"><span class="hand">Trap</span> Butter’s price falls 10% and margarine sales fall 15% ⇒ (−15)/(−10) = <b>+1.5 ⇒ substitutes</b>. Two negatives make a positive.</div>
  <div class="trap"><span class="hand">Trap</span> Use the midpoint method on income too: $900 → $1,100 is 200 ÷ 1,000 = 20%, not 22.2%.</div>
  <div class="inq" data-q="mt26"></div><div class="inq" data-q="mt37"></div><div class="inq" data-q="l5h"></div><div class="inq" data-q="l5i"></div><div class="inq" data-q="l5j"></div>
</section>`,
    init(root) {
      // midpoint calculator
      const mw = $(root, '#w-mid');
      const calc = () => {
        const [q1, p1, q2, p2] = ['m1', 'm2', 'm3', 'm4'].map((id) => parseFloat($(root, '#' + id).value));
        if ([q1, p1, q2, p2].some((v) => !isFinite(v)) || q1 + q2 === 0 || p1 + p2 === 0 || p1 === p2) { mw.querySelector('.wout').innerHTML = '<p class="muted">Enter two different prices and two quantities.</p>'; return; }
        const dq = (q2 - q1) / ((q1 + q2) / 2), dp = (p2 - p1) / ((p1 + p2) / 2), E = Math.abs(dq / dp);
        const cls = Math.abs(E - 1) < 0.005 ? 'unit elastic' : E > 1 ? 'elastic' : 'inelastic';
        mw.querySelector('.wout').innerHTML = `<ol class="calc-steps"><li>%ΔQ = (${q2} − ${q1}) ÷ ${r2((q1 + q2) / 2)} = <b>${r2(dq * 100)}%</b></li><li>%ΔP = (${p2} − ${p1}) ÷ ${r2((p1 + p2) / 2)} = <b>${r2(dp * 100)}%</b></li><li>|E| = ${r2(Math.abs(dq) * 100)} ÷ ${r2(Math.abs(dp) * 100)} = <b>${r2(E)}</b> ⇒ <span class="pill ${E > 1 ? 'on' : 'in'}">${cls}</span></li></ol>`;
      };
      ['m1', 'm2', 'm3', 'm4'].forEach((id) => $(root, '#' + id).addEventListener('input', calc)); calc();

      // revenue
      const rw = $(root, '#w-rev');
      const drawR = (p) => {
        $(root, '#rvPO').textContent = '$' + p;
        const q = 20 - 2 * p, tr = p * q, E = p / (10 - p);
        const zone = Math.abs(E - 1) < 0.01 ? 'unit elastic' : E > 1 ? 'elastic' : 'inelastic';
        rw.querySelector('.wfig').innerHTML = plot({ w: 330, xmax: 21, ymax: 11, xt: [5, 10, 15, 20], yt: [2, 4, 5, 6, 8, 10], xl: 'Q', yl: 'P ($)', items: [
          { t: 'poly', p: [[0, 0], [q, 0], [q, p], [0, p]], c: 'tr', label: 'TR $' + r2(tr) },
          { t: 'line', p: [[0, 10], [10, 5]], c: 'd', w: 4, cls: 'zone-el' }, { t: 'line', p: [[10, 5], [20, 0]], c: 'd', w: 4, cls: 'zone-in' },
          { t: 'text', p: [3.2, 9.4], s: 'elastic', cls: 'note' }, { t: 'text', p: [16.5, 2.8], s: 'inelastic', cls: 'note' },
          { t: 'pt', p: [10, 5], c: 'n', r: 3 }, { t: 'pt', p: [q, p], c: 'a', r: 6 },
        ] });
        const curve = []; for (let x = 0; x <= 20; x += 0.5) curve.push([x, x * (10 - 0.5 * x)]);
        rw.querySelector('.wfig2').innerHTML = plot({ w: 330, xmax: 21, ymax: 55, xt: [5, 10, 15, 20], yt: [10, 20, 30, 40, 50], xl: 'Q', yl: 'Total revenue ($)', items: [
          { t: 'line', p: curve, c: 'g', label: 'TR' }, { t: 'vline', x: 10, c: 'n', dash: true, y2: 50, label: 'max at unit elastic' }, { t: 'pt', p: [q, tr], c: 'a', r: 6 },
        ] });
        rw.querySelector('.wout').innerHTML = `<dl class="kv inline"><dt>P</dt><dd>$${p}</dd><dt>Q</dt><dd>${q}</dd><dt>TR</dt><dd>$${r2(tr)}</dd><dt>|E| here</dt><dd>${r2(E)}</dd><dt>Zone</dt><dd><span class="pill ${zone === 'elastic' ? 'on' : zone === 'inelastic' ? 'in' : 'out'}">${zone}</span></dd><dt>Raise P a little ⇒</dt><dd>TR ${zone === 'elastic' ? '↓' : zone === 'inelastic' ? '↑' : 'unchanged'}</dd></dl>`;
      };
      range(root, 'rvP', drawR); drawR(6);

      // steep vs flat
      const sw = $(root, '#w-steep');
      const drawS = (p2) => {
        $(root, '#stPO').textContent = '$' + p2;
        const fl = lin(7.5, -0.5), st = lin(25, -4); // both pass (5,5)
        const mk = (Lc, title, c) => { const q2 = Lc.Q(p2); return plot({ w: 330, xmax: 10, ymax: 10, xt: [], yt: [], xl: 'Q', yl: 'P', grid: false, title, items: [
          { t: 'line', p: clip(Lc, 10, 10), c: 'd', label: title },
          { t: 'guide', p: [5, 5] }, { t: 'guide', p: [q2, p2] }, { t: 'pt', p: [5, 5], c: 'n' }, { t: 'pt', p: [q2, p2], c: 'a', r: 6 },
          { t: 'arrow', from: [5, 0.6], to: [q2, 0.6], c },
        ] }) + `<p class="cap">Quantity falls from 5 to ${r2(q2)} (${r2(((q2 - 5) / ((q2 + 5) / 2)) * 100)}%)</p>`; };
        sw.querySelector('.wfig').innerHTML = mk(fl, 'Relatively elastic', 's');
        sw.querySelector('.wfig2').innerHTML = mk(st, 'Relatively inelastic', 's');
      };
      range(root, 'stP', drawS); drawS(7);
    },
  };

  
  L[6] = {
    exam: 'Graph reading: find the shifted curve and the two prices.',
    html: `
<section class="sec">
  <h3>Per-unit taxes: one wedge, two prices</h3>
  <p>A tax drives a <b>wedge</b> between what buyers pay (P<sub>B</sub>) and what sellers keep (P<sub>S</sub>): <b>P<sub>B</sub> − P<sub>S</sub> = tax</b>. Collected from sellers, supply shifts <b>up</b> by the tax. Collected from buyers, demand shifts <b>down</b> by the tax. Flip the toggle: the prices and quantity don’t change.</p>
  <div class="widget" id="w-tax">
    <div class="wctl">
      <label for="txT">Tax per unit <output id="txTO">$20</output></label><input type="range" id="txT" min="0" max="60" step="2" value="20">
      <label for="txD">Demand steepness (steeper = less elastic) <output id="txDO">1.0</output></label><input type="range" id="txD" min="0.4" max="3" step="0.1" value="1">
      <label for="txS">Supply steepness (steeper = less elastic) <output id="txSO">1.0</output></label><input type="range" id="txS" min="0.4" max="3" step="0.1" value="1">
      <div class="btnrow"><button class="chip sel" data-on="S" type="button">Collected from sellers</button><button class="chip" data-on="D" type="button">Collected from buyers</button><button class="btn ghost" id="txPlay" type="button">▶ Animate the tax</button></div>
    </div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <div class="rule"><span class="tag">Incidence</span><b>The more inelastic (steeper) side bears more of the tax.</b> The side that can easily change its quantity escapes. Statutory burden (who legally pays) ≠ economic burden (whose price changes).</div>
  <div class="worked"><div class="wk-h">Worked: headphones, $45 tax on producers</div>
    <ol class="steps">
      <li>Read the lines off the graph. Demand: $180 at Q = 0 down to $0 at Q = 18, so P = 180 − 10Q. Supply: $60 at Q = 0 up to $110 at Q = 10, so P = 60 + 5Q.</li>
      <li>Before the tax: 180 − 10Q = 60 + 5Q ⇒ Q = 8, P* = <b>$100</b>.</li>
      <li>The tax on sellers shifts supply UP by 45: P = 105 + 5Q. Then 180 − 10Q = 105 + 5Q ⇒ Q = 5.</li>
      <li>Buyers pay P<sub>B</sub> = 180 − 50 = <b>$130</b>. Sellers keep P<sub>S</sub> = 130 − 45 = <b>$85</b>.</li>
      <li>Buyers’ share 130 − 100 = <b>$30</b>; sellers’ share 100 − 85 = <b>$15</b>. Demand is steeper, so buyers bear more.</li>
    </ol><button class="btn ghost nextstep" type="button">Show next step</button>
  </div>
  <div class="inq" data-q="mt19"></div><div class="inq" data-q="mt33"></div><div class="inq" data-q="l6a"></div><div class="inq" data-q="l6c"></div><div class="inq" data-q="l6d"></div>
</section>

<section class="sec">
  <h3>Subsidies are negative taxes</h3>
  <p>A subsidy shifts a curve by the <b>full subsidy</b> in the helpful direction: demand UP if paid to buyers, supply DOWN if paid to sellers. Quantity rises, buyers’ effective price falls, sellers’ price rises. <b>The inelastic side captures more of the benefit.</b></p>
  <div class="widget" id="w-sub">
    <div class="wctl"><label for="sbS">Subsidy per unit <output id="sbSO">$2</output></label><input type="range" id="sbS" min="0" max="4" step="0.5" value="2">
      <div class="btnrow"><button class="chip sel" data-sb="D" type="button">Paid to buyers</button><button class="chip" data-sb="S" type="button">Paid to sellers</button></div></div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <div class="trap"><span class="hand">Trap</span> Which curve moved tells you who got the cheque. The <b>vertical gap</b> between the old and new curve is the subsidy. Read the quantities off the two equilibria.</div>
  <div class="inq" data-q="mt35"></div><div class="inq" data-q="l6g"></div><div class="inq" data-q="l6h"></div>
</section>

<section class="sec">
  <h3>Price ceilings, price floors and quotas</h3>
  <div class="widget" id="w-ctrl">
    <div class="wctl">
      <div class="btnrow"><button class="chip sel" data-ct="ceil" type="button">Price ceiling (max)</button><button class="chip" data-ct="floor" type="button">Price floor (min)</button><button class="chip" data-ct="quota" type="button">Quota (max quantity)</button></div>
      <label for="ctV" id="ctL">Ceiling price <output id="ctVO">$45</output></label><input type="range" id="ctV" min="25" max="95" step="5" value="45">
    </div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <table class="facts">
    <tr><th></th><th>Binding when…</th><th>Creates</th><th>Quantity traded</th></tr>
    <tr><td><b>Ceiling</b> (rent control)</td><td>set <b>below</b> P*</td><td>shortage</td><td>Q<sub>s</sub> (falls)</td></tr>
    <tr><td><b>Floor</b> (minimum wage, milk)</td><td>set <b>above</b> P*</td><td>surplus</td><td>Q<sub>d</sub> (falls)</td></tr>
    <tr><td><b>Quota</b> (dairy quotas)</td><td>cap <b>below</b> Q*</td><td>price ↑ to D at Q<sub>max</sub></td><td>Q<sub>max</sub></td></tr>
  </table>
  <div class="trap"><span class="hand">Trap</span> A $9 ceiling when equilibrium is $8 is <b>not binding</b>. The market stays put. Don’t read the table at $9.</div>
  <div class="trap"><span class="hand">Trap</span> A binding ceiling with Q<sub>s</sub> = 30 and Q<sub>d</sub> = 70 means 30 units SOLD (the short side).</div>
  <div class="inq" data-q="mt4"></div><div class="inq" data-q="mt6"></div><div class="inq" data-q="l6i"></div><div class="inq" data-q="l6j"></div><div class="inq" data-q="l6k"></div>
</section>`,
    init(root) {
      // tax widget: D: P = 100 − sd Q, S: P = 20 + ss Q
      const w = $(root, '#w-tax');
      let on = 'S', tShow = 20;
      const get = () => ({ t: +$(root, '#txT').value, sd: +$(root, '#txD').value, ss: +$(root, '#txS').value });
      const draw = () => {
        const { sd, ss } = get(); const t = tShow;
        $(root, '#txTO').textContent = '$' + $(root, '#txT').value; $(root, '#txDO').textContent = sd.toFixed(1); $(root, '#txSO').textContent = ss.toFixed(1);
        const D = lin(100, -sd), S = lin(20, ss);
        const [q0, p0] = cross(D, S);
        const qt = Math.max(0, (80 - t) / (sd + ss));
        const pb = 100 - sd * qt, ps = pb - t;
        const items = [
          { t: 'poly', p: [[0, ps], [qt, ps], [qt, pb], [0, pb]], c: 'tax', label: t > 6 ? 'Tax revenue' : '' },
          { t: 'poly', p: [[qt, pb], [q0, p0], [qt, ps]], c: 'dwl' },
          { t: 'line', p: clip(D, 100, 120), c: 'd', label: 'D' }, { t: 'line', p: clip(S, 100, 120), c: 's', label: 'S' },
        ];
        if (t > 0) items.push(on === 'S' ? { t: 'line', p: clip(lin(20 + t, ss), 100, 120), c: 's', dash: true, label: 'S + tax' } : { t: 'line', p: clip(lin(100 - t, -sd), 100, 120), c: 'd', dash: true, label: 'D − tax' });
        items.push({ t: 'guide', p: [q0, p0] }, { t: 'pt', p: [q0, p0], c: 'n', r: 3.5 });
        if (t > 0) { items.push({ t: 'hline', y: pb, x1: 0, x2: qt, c: 'n', dash: true, w: 1.2 }, { t: 'hline', y: ps, x1: 0, x2: qt, c: 'n', dash: true, w: 1.2 }, { t: 'vline', x: qt, y2: pb, c: 'n', dash: true, w: 1.2 }, { t: 'pt', p: [qt, pb], c: 'd' }, { t: 'pt', p: [qt, ps], c: 's' }); }
        w.querySelector('.wfig').innerHTML = plot({ xmax: 100, ymax: 120, xt: [20, 40, 60, 80, 100], yt: [20, 40, 60, 80, 100, 120], xl: 'Quantity', yl: 'Price ($)', items });
        const bShare = t ? (pb - p0) / t : 0;
        w.querySelector('.wout').innerHTML = `<dl class="kv"><dt>P* (no tax)</dt><dd>$${r2(p0)}</dd><dt>Buyers pay P<sub>B</sub></dt><dd>$${r2(pb)}</dd><dt>Sellers keep P<sub>S</sub></dt><dd>$${r2(ps)}</dd><dt>Quantity</dt><dd>${r2(q0)} → ${r2(qt)}</dd><dt>Tax revenue</dt><dd>${money(t * qt)}</dd><dt>Deadweight loss</dt><dd>${money(0.5 * t * (q0 - qt))}</dd></dl>
          <div class="burden"><div class="bb" style="width:${r2(bShare * 100)}%"><span>Buyers ${Math.round(bShare * 100)}%</span></div><div class="bs"><span>Sellers ${Math.round((1 - bShare) * 100)}%</span></div></div>
          <p class="muted">${Math.abs(sd - ss) < 0.05 ? 'Equal steepness: they split it 50/50.' : sd > ss ? 'Demand is steeper (less elastic), so buyers bear more.' : 'Supply is steeper (less elastic), so sellers bear more.'}</p>`;
      };
      ['txD', 'txS'].forEach((id) => $(root, '#' + id).addEventListener('input', draw));
      $(root, '#txT').addEventListener('input', () => { tShow = +$(root, '#txT').value; draw(); });
      w.querySelectorAll('[data-on]').forEach((b) => b.addEventListener('click', () => { on = b.dataset.on; w.querySelectorAll('[data-on]').forEach((x) => x.classList.toggle('sel', x === b)); draw(); }));
      $(root, '#txPlay').addEventListener('click', () => { const tgt = +$(root, '#txT').value; tween(1200, (k) => { tShow = tgt * k; draw(); }); });
      draw();

      // subsidy (Q35 numbers): D: P = 6 − 0.25Q, S: P = 0.25Q
      const sw = $(root, '#w-sub'); let sbOn = 'D';
      const drawS = () => {
        const s = +$(root, '#sbS').value; $(root, '#sbSO').textContent = '$' + s;
        const D = lin(6, -0.25), S = lin(0, 0.25);
        const [q0, p0] = cross(D, S);
        const D1 = sbOn === 'D' ? lin(6 + s, -0.25) : D, S1 = sbOn === 'S' ? lin(-s, 0.25) : S;
        const [q1, pm] = cross(D1, S1);
        const pBuy = sbOn === 'D' ? pm - s : pm, pSell = sbOn === 'D' ? pm : pm + s;
        const items = [
          { t: 'line', p: clip(D, 32, 9), c: 'd', label: 'D' }, { t: 'line', p: clip(S, 32, 9), c: 's', label: 'S' },
        ];
        if (s > 0) items.push(sbOn === 'D' ? { t: 'line', p: clip(D1, 32, 9), c: 'g', label: 'D + subsidy' } : { t: 'line', p: [[4 * s, 0], [32, 8 - s]].filter(() => true), c: 'g', label: 'S − subsidy' });
        items.push({ t: 'guide', p: [q0, p0] }, { t: 'pt', p: [q0, p0], c: 'n', r: 3.5 });
        if (s > 0) items.push({ t: 'guide', p: [q1, pSell] }, { t: 'hline', y: pBuy, x1: 0, x2: q1, c: 'n', dash: true, w: 1.2 }, { t: 'pt', p: [q1, pSell], c: 's' }, { t: 'pt', p: [q1, pBuy], c: 'd' });
        sw.querySelector('.wfig').innerHTML = plot({ xmax: 32, ymax: 9, xt: [4, 8, 12, 16, 20, 24, 28, 32], yt: [1, 2, 3, 4, 5, 6, 7, 8], xl: 'Litres (thousands)', yl: 'Price ($)', items });
        sw.querySelector('.wout').innerHTML = `<dl class="kv"><dt>Quantity</dt><dd>${r2(q0)} → ${r2(q1)} thousand</dd><dt>Buyers’ effective price</dt><dd>$${r2(p0)} → $${r2(pBuy)}</dd><dt>Sellers receive</dt><dd>$${r2(p0)} → $${r2(pSell)}</dd><dt>Government cost</dt><dd>${money(s * q1 * 1000)}</dd></dl><p class="muted">Equal slopes here, so buyers and sellers split the $${s} benefit evenly, whoever gets the cheque.</p>`;
      };
      $(root, '#sbS').addEventListener('input', drawS);
      sw.querySelectorAll('[data-sb]').forEach((b) => b.addEventListener('click', () => { sbOn = b.dataset.sb; sw.querySelectorAll('[data-sb]').forEach((x) => x.classList.toggle('sel', x === b)); drawS(); }));
      drawS();

      // controls: D: P = 100 − Q, S: P = 20 + Q ⇒ Q* = 40, P* = 60
      const cw = $(root, '#w-ctrl'); let mode = 'ceil';
      const vEl = $(root, '#ctV');
      const setMode = (m) => {
        mode = m;
        if (m === 'quota') { vEl.min = 5; vEl.max = 75; vEl.step = 5; vEl.value = 25; } else { vEl.min = 25; vEl.max = 95; vEl.step = 5; vEl.value = m === 'ceil' ? 45 : 75; }
        drawC();
      };
      const drawC = () => {
        const v = +vEl.value;
        $(root, '#ctL').firstChild.textContent = (mode === 'ceil' ? 'Ceiling price ' : mode === 'floor' ? 'Floor price ' : 'Quota (max quantity) ');
        $(root, '#ctVO').textContent = mode === 'quota' ? v : '$' + v;
        const D = lin(100, -1), S = lin(20, 1);
        const items = [{ t: 'line', p: clip(D, 100, 105), c: 'd', label: 'D' }, { t: 'line', p: clip(S, 100, 105), c: 's', label: 'S' }];
        let out = '';
        if (mode === 'quota') {
          const q = Math.min(v, 40), pb = 100 - q, mc = 20 + q;
          items.push({ t: 'vline', x: v, c: 'a', label: 'Quota', y2: 100 });
          if (v < 40) items.push({ t: 'poly', p: [[q, pb], [40, 60], [q, mc]], c: 'dwl' }, { t: 'guide', p: [q, pb] }, { t: 'pt', p: [q, pb], c: 'a', r: 6 });
          else items.push({ t: 'guide', p: [40, 60] }, { t: 'pt', p: [40, 60], c: 'n' });
          out = v < 40 ? `<p class="pill out">Binding quota</p><dl class="kv"><dt>Quantity traded</dt><dd>${q}</dd><dt>Price buyers pay</dt><dd>$${pb} (vs. $60)</dd><dt>MC of last unit</dt><dd>$${mc}</dd><dt>Deadweight loss</dt><dd>${money(0.5 * (40 - q) * (pb - mc))}</dd></dl>` : `<p class="pill on">Not binding (cap ≥ Q* = 40)</p>`;
        } else {
          const qd = 100 - v, qs = v - 20;
          const binding = mode === 'ceil' ? v < 60 : v > 60;
          items.push({ t: 'hline', y: v, c: 'a', label: (mode === 'ceil' ? 'Ceiling $' : 'Floor $') + v });
          if (binding) {
            const q = Math.min(qd, qs);
            items.push({ t: 'arrow', from: [Math.min(qd, qs), v], to: [Math.max(qd, qs), v], c: mode === 'ceil' ? 'd' : 's' });
            items.push({ t: 'poly', p: [[q, 100 - q], [40, 60], [q, 20 + q]], c: 'dwl' });
            items.push({ t: 'vline', x: q, c: 'n', dash: true, y2: 100 - q }, { t: 'pt', p: [q, v], c: 'a', r: 6 });
            out = `<p class="pill out">Binding ⇒ ${mode === 'ceil' ? 'shortage' : 'surplus'} of ${Math.abs(qd - qs)}</p><dl class="kv"><dt>Q demanded</dt><dd>${qd}</dd><dt>Q supplied</dt><dd>${qs}</dd><dt>Quantity traded (short side)</dt><dd><b>${q}</b></dd><dt>Deadweight loss</dt><dd>${money(0.5 * (40 - q) * ((100 - q) - (20 + q)))}</dd></dl>`;
          } else {
            items.push({ t: 'guide', p: [40, 60] }, { t: 'pt', p: [40, 60], c: 'n' });
            out = `<p class="pill on">Not binding</p><p>A ${mode === 'ceil' ? 'ceiling above' : 'floor below'} the equilibrium price ($60) changes nothing. The market stays at Q = 40, P = $60.</p>`;
          }
        }
        cw.querySelector('.wfig').innerHTML = plot({ xmax: 100, ymax: 105, xt: [20, 40, 60, 80, 100], yt: [20, 40, 60, 80, 100], xl: 'Quantity', yl: 'Price ($)', items });
        cw.querySelector('.wout').innerHTML = out;
      };
      vEl.addEventListener('input', drawC);
      cw.querySelectorAll('[data-ct]').forEach((b) => b.addEventListener('click', () => { cw.querySelectorAll('[data-ct]').forEach((x) => x.classList.toggle('sel', x === b)); setMode(b.dataset.ct); }));
      drawC();
    },
  };

  
  L[7] = {
    exam: 'Expect triangle areas and naming the market failure.',
    html: `
<section class="sec">
  <h3>Surplus measures the gains from trade</h3>
  <div class="split2">
    <div class="pcard"><span class="ptag">Consumer surplus</span><p>= MB − price paid. Area <b>below demand, above price</b>.</p></div>
    <div class="pcard"><span class="ptag">Producer surplus</span><p>= price − MC. Area <b>above supply, below price</b>.</p></div>
  </div>
  <div class="formula">Triangle area = ½ × base × height &nbsp;·&nbsp; Economic surplus = CS + PS</div>
  <p>A bath-towel market. Force the quantity away from equilibrium with the slider and watch surplus disappear (deadweight loss, in yellow).</p>
  <div class="widget" id="w-surp">
    <div class="wctl"><label for="spQ">Quantity actually traded <output id="spQO">15</output></label><input type="range" id="spQ" min="0" max="30" step="1" value="15"></div>
    <div class="wrow"><div class="wfig"></div><div class="wout"></div></div>
  </div>
  <div class="inq" data-q="l7a"></div><div class="inq" data-q="l7i"></div>
</section>

<section class="sec">
  <h3>Efficiency: the biggest possible pie</h3>
  <p>An outcome is efficient when it <b>maximizes total economic surplus</b>. A competitive market (no failures, no distortions) answers three questions efficiently:</p>
  <table class="facts">
    <tr><th>Question</th><th>Efficient answer</th><th>Name</th></tr>
    <tr><td>Who produces?</td><td>the sellers with the <b>lowest MC</b></td><td>efficient production</td></tr>
    <tr><td>Who consumes?</td><td>the buyers with the <b>highest MB</b></td><td>efficient allocation</td></tr>
    <tr><td>How much?</td><td>where <b>MB = MC</b></td><td>efficient quantity</td></tr>
  </table>
  <div class="rule"><span class="tag">Efficiency ≠ equity</span><b>Efficiency</b> asks how big the pie is. <b>Equity</b> asks how it’s divided and whether that’s fair. An efficient outcome doesn’t make everyone better off. Willingness to pay also reflects <b>ability to pay</b>.</div>
  <div class="inq" data-q="l7b"></div><div class="inq" data-q="l7d"></div>
</section>

<section class="sec">
  <h3>Market failure: when markets don’t get MB = MC</h3>
  <div class="grid3">
    <div class="pcard"><span class="ptag">Market power</span><p>Too little competition (internet providers) ⇒ too little output, too high a price.</p></div>
    <div class="pcard"><span class="ptag">Externalities</span><p>Effects on bystanders. <b>Negative</b> (pollution) ⇒ market makes <b>too much</b>. <b>Positive</b> (flu vaccines) ⇒ <b>too little</b>.</p></div>
    <div class="pcard"><span class="ptag">Information problems</span><p>A seller knows the used phone’s history and the buyer doesn’t ⇒ good trades don’t happen.</p></div>
    <div class="pcard"><span class="ptag">Irrationality</span><p>Choices that don’t reflect true benefits and costs.</p></div>
    <div class="pcard"><span class="ptag">Government intervention</span><p>Taxes, ceilings, floors and quotas push Q away from Q*. (Government can also fix failures, and can fail too.)</p></div>
  </div>
  <div class="inq" data-q="mt15"></div><div class="inq" data-q="l7e"></div><div class="inq" data-q="l7f"></div>
</section>

<section class="sec">
  <h3>Deadweight loss</h3>
  <p><b>DWL = surplus lost because Q ≠ Q*.</b> Under-production: units with MB > MC never get traded. Over-production: units with MC > MB get made anyway. Either way it’s a triangle pointing at the equilibrium.</p>
  <div class="formula">DWL = ½ × (Q* − Q<sub>actual</sub>) × (MB − MC at Q<sub>actual</sub>)</div>
  <div class="worked"><div class="wk-h">Worked: avocado import ban</div>
    <ol class="steps">
      <li>MB = MC at 40,000 kg and $2.50. That’s Q*.</li>
      <li>The ban limits Q to 30,000. There MB = $3.00 and MC = $2.00.</li>
      <li>DWL = ½ × 10,000 × ($3.00 − $2.00) = <b>$5,000</b>.</li>
    </ol><button class="btn ghost nextstep" type="button">Show next step</button>
  </div>
  <div class="inq" data-q="l7c"></div><div class="inq" data-q="l7g"></div><div class="inq" data-q="l7h"></div>
</section>`,
    init(root) {
      // towels: D: P = 10 − (8/30)Q ; S: P = 2 + (8/30)Q
      const w = $(root, '#w-surp');
      const D = lin(10, -8 / 30), S = lin(2, 8 / 30);
      const draw = (q) => {
        $(root, '#spQO').textContent = q;
        const items = [];
        if (q === 15) {
          items.push({ t: 'poly', p: [[0, 10], [15, 6], [0, 6]], c: 'cs', label: 'CS', lp: [4, 7.3] }, { t: 'poly', p: [[0, 6], [15, 6], [0, 2]], c: 'ps', label: 'PS', lp: [4, 4.7] });
        } else if (q < 15) {
          items.push({ t: 'poly', p: [[0, 10], [q, D.P(q)], [q, S.P(q)], [0, 2]], c: 'tsurp', label: q > 3 ? 'Surplus' : '' }, { t: 'poly', p: [[q, D.P(q)], [15, 6], [q, S.P(q)]], c: 'dwl', label: 'DWL', lp: [q + (15 - q) / 3, 6] });
        } else {
          items.push({ t: 'poly', p: [[0, 10], [15, 6], [0, 2]], c: 'tsurp', label: 'Surplus', lp: [5, 6] }, { t: 'poly', p: [[15, 6], [q, S.P(q)], [q, D.P(q)]], c: 'dwl', label: 'DWL', lp: [15 + (q - 15) * 0.66, 6] });
        }
        items.push({ t: 'line', p: [[0, 10], [32, D.P(32)]], c: 'd', label: 'Demand (MB)' }, { t: 'line', p: [[0, 2], [30, 10]], c: 's', label: 'Supply (MC)' });
        items.push({ t: 'guide', p: [15, 6] });
        if (q !== 15) items.push({ t: 'vline', x: q, c: 'a', y2: Math.max(D.P(q), S.P(q)), w: 2.5 });
        w.querySelector('.wfig').innerHTML = plot({ xmax: 34, ymax: 11, xt: [5, 10, 15, 20, 25, 30], yt: [2, 4, 6, 8, 10], xl: 'Towels', yl: 'Price ($)', items });
        const ts = 60, dwl = 0.5 * Math.abs(15 - q) * Math.abs(D.P(q) - S.P(q));
        w.querySelector('.wout').innerHTML = q === 15 ? `<p class="pill on">Efficient: Q* = 15</p><dl class="kv"><dt>CS = ½·15·(10−6)</dt><dd>$30</dd><dt>PS = ½·15·(6−2)</dt><dd>$30</dd><dt>Total surplus</dt><dd><b>$60</b></dd><dt>DWL</dt><dd>$0</dd></dl>`
          : `<p class="pill out">${q < 15 ? 'Under' : 'Over'}-production</p><dl class="kv"><dt>At Q = ${q}: MB</dt><dd>$${r2(D.P(q))}</dd><dt>MC</dt><dd>$${r2(S.P(q))}</dd><dt>DWL = ½·${Math.abs(15 - q)}·${r2(Math.abs(D.P(q) - S.P(q)))}</dt><dd><b>${money(dwl)}</b></dd><dt>Total surplus</dt><dd>${money(ts - dwl)}</dd></dl><p class="muted">${q < 15 ? 'These untraded units had MB > MC.' : 'These extra units have MC > MB: they destroy surplus.'}</p>`;
      };
      range(root, 'spQ', draw); draw(15);
    },
  };

  
  L[8] = {
    exam: 'Opportunity-cost tables, in both time and output form.',
    html: `
<section class="sec">
  <h3>Absolute vs. comparative advantage</h3>
  <div class="split2">
    <div class="pcard"><span class="ptag">Absolute advantage</span><p>Can do the task using <b>fewer inputs</b> (faster, more output per hour). One person can have it in <b>everything</b>.</p></div>
    <div class="pcard"><span class="ptag">Comparative advantage</span><p>Has the <b>lower opportunity cost</b>. Nobody can have it in everything. <b>Specialize and trade by comparative advantage.</b></p></div>
  </div>
  <div class="formula-pair">
    <div><span class="ptag">Data in TIME per unit</span><div class="formula small">OC of 1 X = <span class="frac"><span>time for X</span><span>time for Y</span></span></div></div>
    <div><span class="ptag">Data in OUTPUT per hour/day</span><div class="formula small">OC of 1 X = <span class="frac"><span>output of Y</span><span>output of X</span></span></div></div>
  </div>
  <div class="trap"><span class="hand">Trap</span> The two formulas are <b>flipped</b>. Before calculating, circle whether the numbers are “hours per unit” or “units per hour”. Sanity check: with time data, the person who takes relatively LONGER on X has the higher OC of X.</div>
  <p>Plug in any numbers. The calculator shows the OC table, who should specialize, both PPFs, and the gains.</p>
  <div class="widget" id="w-ca">
    <div class="wctl calc ca">
      <div class="btnrow"><button class="chip sel" data-cm="time" type="button">Hours per unit</button><button class="chip" data-cm="output" type="button">Units per hour</button></div>
      <div class="ca-grid">
        <span></span><input id="caG1" value="T-shirts" aria-label="Good 1 name"><input id="caG2" value="Posters" aria-label="Good 2 name">
        <input id="caN1" value="Aisha" aria-label="Person 1 name"><input id="caA1" type="number" value="2" step="any" aria-label="Person 1 good 1"><input id="caA2" type="number" value="1" step="any" aria-label="Person 1 good 2">
        <input id="caN2" value="Ben" aria-label="Person 2 name"><input id="caB1" type="number" value="3" step="any" aria-label="Person 2 good 1"><input id="caB2" type="number" value="1" step="any" aria-label="Person 2 good 2">
      </div>
      <label for="caH">Hours available each <output id="caHO">6</output></label><input type="range" id="caH" min="1" max="12" step="1" value="6">
    </div>
    <div class="wout ca-out"></div>
    <div class="wrow"><div class="wfig"></div><div class="wout2"></div></div>
  </div>
  <div class="inq" data-q="mt11"></div><div class="inq" data-q="mt8"></div><div class="inq" data-q="l8a"></div><div class="inq" data-q="l8b"></div><div class="inq" data-q="l8e"></div>
</section>

<section class="sec">
  <h3>Gains from specialization</h3>
  <div class="worked"><div class="wk-h">Worked: catering business</div>
    <ol class="steps">
      <li>Time data. Maya: tray 30 min, delivery 40 min. Daniel: tray 10 min, delivery 60 min. Each works 6 h = 360 min.</li>
      <li>Before: Maya 240 min on trays ⇒ 8 trays, 120 min on deliveries ⇒ 3. Daniel 240 ⇒ 24 trays, 120 ⇒ 2. <b>Total 32 trays, 5 deliveries.</b></li>
      <li>OC of 1 delivery: Maya 40/30 = 1.33 trays; Daniel 60/10 = 6 trays ⇒ <b>Maya delivers, Daniel bakes.</b></li>
      <li>After: Maya 360/40 = 9 deliveries. Daniel 360/10 = 36 trays.</li>
      <li>Gain: 36 − 32 = <b>+4 trays</b>, 9 − 5 = <b>+4 deliveries</b> .</li>
    </ol><button class="btn ghost nextstep" type="button">Show next step</button>
  </div>
  <div class="rule"><span class="tag">Big picture</span>Trade isn’t about who is “good” or “bad” at something. It’s about <b>relative opportunity costs</b>. Canada exports canola and imports electronics because China’s OC of manufactures is lower. Comparative advantage can change when opportunity costs change.</div>
  <div class="inq" data-q="l8d"></div><div class="inq" data-q="l8c"></div><div class="inq" data-q="l8g"></div>
</section>`,
    init(root) {
      const w = $(root, '#w-ca'); let cm = 'time';
      const v = (id) => $(root, '#' + id).value;
      const draw = () => {
        const H = +v('caH'); $(root, '#caHO').textContent = H;
        const g1 = v('caG1') || 'X', g2 = v('caG2') || 'Y', n1 = v('caN1') || 'A', n2 = v('caN2') || 'B';
        const a1 = +v('caA1'), a2 = +v('caA2'), b1 = +v('caB1'), b2 = +v('caB2');
        if (![a1, a2, b1, b2].every((x) => x > 0)) { w.querySelector('.ca-out').innerHTML = '<p class="muted">Enter four positive numbers.</p>'; return; }
        const max = (t1, t2) => (cm === 'time' ? [H / t1, H / t2] : [H * t1, H * t2]);
        const [A1, A2] = max(a1, a2), [B1, B2] = max(b1, b2);
        const ocA1 = A2 / A1, ocB1 = B2 / B1; // OC of good1 in good2
        const abs1 = cm === 'time' ? (a1 < b1 ? n1 : a1 > b1 ? n2 : 'tie') : (a1 > b1 ? n1 : a1 < b1 ? n2 : 'tie');
        const abs2 = cm === 'time' ? (a2 < b2 ? n1 : a2 > b2 ? n2 : 'tie') : (a2 > b2 ? n1 : a2 < b2 ? n2 : 'tie');
        const same = Math.abs(ocA1 - ocB1) < 1e-9;
        const ca1 = same ? null : ocA1 < ocB1 ? n1 : n2, ca2 = same ? null : ca1 === n1 ? n2 : n1;
        const f = (x) => r2(x);
        w.querySelector('.ca-out').innerHTML = `<table class="mini-t"><tr><th></th><th>OC of 1 ${g1}</th><th>OC of 1 ${g2}</th></tr>
          <tr class="${ca1 === n1 ? 'on' : ''}"><td>${n1}</td><td>${f(ocA1)} ${g2}</td><td>${f(1 / ocA1)} ${g1}</td></tr>
          <tr class="${ca1 === n2 ? 'on' : ''}"><td>${n2}</td><td>${f(ocB1)} ${g2}</td><td>${f(1 / ocB1)} ${g1}</td></tr></table>
          <p class="calcline">${cm === 'time' ? `OC of ${g1} = time(${g1}) ÷ time(${g2}): ${n1} ${a1}/${a2}, ${n2} ${b1}/${b2}` : `OC of ${g1} = output(${g2}) ÷ output(${g1}): ${n1} ${a2}/${a1}, ${n2} ${b2}/${b1}`}</p>
          <dl class="kv inline"><dt>Absolute adv. in ${g1}</dt><dd>${abs1}</dd><dt>Absolute adv. in ${g2}</dt><dd>${abs2}</dd><dt>Comparative adv. in ${g1}</dt><dd><b>${ca1 || 'none (equal OC)'}</b></dd><dt>Comparative adv. in ${g2}</dt><dd><b>${ca2 || 'none'}</b></dd></dl>`;
        const xm = Math.max(A1, B1) * 1.1, ym = Math.max(A2, B2) * 1.15;
        w.querySelector('.wfig').innerHTML = plot({ xmax: xm, ymax: ym, xt: [], yt: [], xl: g1, yl: g2, items: [
          { t: 'line', p: [[0, A2], [A1, 0]], c: 'd', label: n1 + ' (' + f(A1) + ', ' + f(A2) + ')', ldy: -6 },
          { t: 'line', p: [[0, B2], [B1, 0]], c: 's', label: n2 + ' (' + f(B1) + ', ' + f(B2) + ')', ldy: 12 },
        ] });
        // gains: equal split vs full specialization
        const split = [A1 / 2 + B1 / 2, A2 / 2 + B2 / 2];
        const spec = same ? split : ca1 === n1 ? [A1, B2] : [B1, A2];
        w.querySelector('.wout2').innerHTML = `<table class="mini-t"><tr><th></th><th>${g1}</th><th>${g2}</th></tr><tr><td>Each splits time 50/50</td><td>${f(split[0])}</td><td>${f(split[1])}</td></tr><tr class="on"><td>Each specializes by comparative advantage</td><td>${f(spec[0])}</td><td>${f(spec[1])}</td></tr></table><p class="muted">The flatter/steeper PPFs show the different opportunity costs. ${ca1 ? `${ca1} should specialize in ${g1}, ${ca2} in ${g2}.` : ''}</p>`;
      };
      w.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
      w.querySelectorAll('[data-cm]').forEach((b) => b.addEventListener('click', () => { cm = b.dataset.cm; w.querySelectorAll('[data-cm]').forEach((x) => x.classList.toggle('sel', x === b)); draw(); }));
      draw();
    },
  };

  window.LESSONS = L;
})();
