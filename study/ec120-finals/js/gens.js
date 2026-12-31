
(function () {
  const { plot, lin, r2, money } = CH;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
  const pct = (v) => (Math.round(v * 10) / 10).toFixed(1) + '%';
  const uniq = (arr) => [...new Set(arr)];
  // Build a 4-choice list from a correct value and distractors (dedupes, pads)
  function choices(correct, wrong, pad) {
    let w = uniq(wrong.filter((x) => x !== correct));
    let k = 0;
    while (w.length < 3 && pad) { const p = pad(k++); if (p !== correct && !w.includes(p)) w.push(p); if (k > 30) break; }
    const list = [correct, ...w.slice(0, 3)];
    return { ch: list, a: 0 };
  }

  const G = [];

  // ---- Elasticity (midpoint) ----
  G.push({ id: 'g-mid', topic: 'elast', name: 'Midpoint elasticity', make() {
    const p1 = ri(2, 20), p2 = p1 + ri(1, Math.max(2, Math.round(p1 / 2)));
    const q1 = ri(40, 200) * 10, q2 = Math.round(q1 * (Math.random() < 0.5 ? 0.6 + Math.random() * 0.15 : 0.82 + Math.random() * 0.13) / 10) * 10;
    const dq = (q2 - q1) / ((q1 + q2) / 2), dp = (p2 - p1) / ((p1 + p2) / 2);
    const E = Math.abs(dq / dp);
    if (Math.abs(E - 1) < 0.04) return this.make();
    const cls = (e) => (e > 1 ? 'elastic' : 'inelastic');
    const simple = Math.abs(((q2 - q1) / q1) / ((p2 - p1) / p1));
    const right = `${f2(E)}; ${cls(E)}`;
    const wrong = [`${f2(1 / E)}; ${cls(1 / E)}`, `${f2(E)}; ${cls(E) === 'elastic' ? 'inelastic' : 'elastic'}`, `${f2(simple)}; ${cls(simple)}`, `${f2(1 / simple)}; ${cls(1 / simple)}`];
    const c = choices(right, wrong);
    return { ...c, q: `The price of a good rises from $${p1} to $${p2}, and quantity demanded falls from ${q1.toLocaleString()} to ${q2.toLocaleString()}. Using the midpoint method, |E<sub>D</sub>| is ___ and demand is ___.`,
      why: `%ΔQ = (${q2} − ${q1}) ÷ ${(q1 + q2) / 2} = ${pct(dq * 100)}.<br>%ΔP = (${p2} − ${p1}) ÷ ${(p1 + p2) / 2} = ${pct(dp * 100)}.<br>|E| = ${pct(Math.abs(dq) * 100)} ÷ ${pct(dp * 100)} = <b>${f2(E)}</b>, which is ${E > 1 ? 'greater than 1, so <b>elastic</b>' : 'less than 1, so <b>inelastic</b>'}.`,
      trap: 'Midpoint: change ÷ average. Quantity on top.' };
  } });

  // ---- Income elasticity ----
  G.push({ id: 'g-inc', topic: 'otherel', name: 'Income elasticity', make() {
    const di = pick([-30, -20, -10, 10, 15, 20, 25, 40]);
    const kind = pick(['inf', 'nec', 'lux']);
    let ratio = kind === 'inf' ? -(0.3 + Math.random() * 1.2) : kind === 'nec' ? 0.2 + Math.random() * 0.7 : 1.2 + Math.random() * 1.2;
    const dq = Math.round(ratio * di);
    const E = dq / di;
    const type = E < 0 ? 'inferior good' : E > 1 ? 'normal good, luxury' : 'normal good, necessity';
    const right = `${f2(E)}; ${type}`;
    const wrong = [`${f2(-E)}; ${-E < 0 ? 'inferior good' : -E > 1 ? 'normal good, luxury' : 'normal good, necessity'}`, `${f2(1 / E)}; ${type}`, `${f2(E)}; ${E < 0 ? 'normal good, necessity' : 'inferior good'}`];
    const c = choices(right, wrong, (k) => `${f2(E + 0.3 * (k + 1))}; ${type}`);
    return { ...c, q: `Consumers' incomes ${di > 0 ? 'rise' : 'fall'} by ${Math.abs(di)}%, and the quantity demanded of a good ${dq > 0 ? 'rises' : 'falls'} by ${Math.abs(dq)}%. The income elasticity of demand is ___ and the good is a(n) ___.`,
      why: `E<sub>I</sub> = %ΔQ ÷ %ΔIncome = (${dq > 0 ? '+' : ''}${dq}%) ÷ (${di > 0 ? '+' : ''}${di}%) = <b>${f2(E)}</b>. ${E < 0 ? 'Negative ⇒ inferior.' : E > 1 ? 'Greater than 1 ⇒ luxury.' : 'Between 0 and 1 ⇒ necessity.'}`,
      trap: 'Keep the signs. <0 inferior, 0–1 necessity, >1 luxury.' };
  } });

  // ---- Cross-price ----
  const PAIRS = [['tea', 'coffee', 1], ['butter', 'margarine', 1], ['Uber rides', 'taxi rides', 1], ['hot dogs', 'hot dog buns', -1], ['game consoles', 'video games', -1], ['printers', 'ink cartridges', -1], ['gasoline', 'large SUVs', -1], ['streaming subscriptions', 'movie tickets', 1]];
  G.push({ id: 'g-cross', topic: 'otherel', name: 'Cross-price elasticity', make() {
    const [y, x, rel] = pick(PAIRS);
    const dp = pick([-25, -20, -10, 10, 20, 30]);
    const mag = pick([0.4, 0.5, 0.8, 1.2, 1.5, 2]);
    const dq = Math.round(rel * mag * dp);
    const E = dq / dp;
    const right = `${f2(E)}; ${E > 0 ? 'substitutes' : 'complements'}`;
    const wrong = [`${f2(-E)}; ${-E > 0 ? 'substitutes' : 'complements'}`, `${f2(1 / E)}; ${E > 0 ? 'substitutes' : 'complements'}`, `${f2(E)}; ${E > 0 ? 'complements' : 'substitutes'}`];
    const c = choices(right, wrong);
    return { ...c, q: `The price of ${y} ${dp > 0 ? 'rises' : 'falls'} by ${Math.abs(dp)}%, and the quantity of ${x} demanded ${dq > 0 ? 'rises' : 'falls'} by ${Math.abs(dq)}%. The cross-price elasticity is ___, so they are ___.`,
      why: `E<sub>XY</sub> = %ΔQ<sub>${x}</sub> ÷ %ΔP<sub>${y}</sub> = (${dq > 0 ? '+' : ''}${dq}%) ÷ (${dp > 0 ? '+' : ''}${dp}%) = <b>${f2(E)}</b>. ${E > 0 ? 'Positive ⇒ substitutes.' : 'Negative ⇒ complements.'}`,
      trap: 'Cross-price: + substitutes, − complements. The other good’s QUANTITY goes on top.' };
  } });

  // ---- Total revenue ----
  G.push({ id: 'g-tr', topic: 'revenue', name: 'Total revenue test', make() {
    const E = pick([0.3, 0.5, 0.7, 1.4, 2, 3.5]);
    const up = Math.random() < 0.5;
    const el = E > 1;
    const trUp = el ? !up : up;
    const good = pick(['bus passes', 'concert tickets', 'insulin', 'a brand of jeans', 'cigarettes', 'restaurant meals']);
    const right = trUp ? 'Total revenue increases' : 'Total revenue decreases';
    const c = { ch: [right, trUp ? 'Total revenue decreases' : 'Total revenue increases', 'Total revenue does not change', 'Cannot be determined without the slope'], a: 0 };
    return { ...c, ns: 1, q: `The price elasticity of demand for ${good} is ${E} (absolute value). If the seller ${up ? 'raises' : 'cuts'} the price, what happens to total revenue?`,
      why: `|E| = ${E} ${el ? '> 1 ⇒ elastic: quantity changes by a bigger % than price, so P and TR move in OPPOSITE directions' : '< 1 ⇒ inelastic: quantity changes by a smaller % than price, so P and TR move in the SAME direction'}. Price ${up ? '↑' : '↓'} ⇒ TR ${trUp ? '↑' : '↓'}.`,
      trap: 'Elastic: P↑ TR↓. Inelastic: P↑ TR↑. Unit elastic: TR unchanged.' };
  } });

  // ---- Hiring (marginal product × price vs wage) ----
  G.push({ id: 'g-hire', topic: 'marginal', name: 'How many workers to hire', make() {
    const mp1 = ri(14, 30), dec = ri(3, 6);
    const mps = []; for (let i = 0; i < 6; i++) mps.push(Math.max(0, mp1 - dec * i));
    const price = pick([2, 3, 4, 5, 6]);
    const mbs = mps.map((m) => m * price);
    // choose wage between two MB values so answer is clear
    const k = ri(2, 4); // hire k workers
    const wage = Math.round((mbs[k - 1] + mbs[k]) / 2) - (mbs[k - 1] === mbs[k] ? 0 : 0);
    if (!(mbs[k - 1] >= wage && mbs[k] < wage)) return this.make();
    const totals = []; let t = 0; mps.forEach((m) => { t += m; totals.push(t); });
    const useTotals = Math.random() < 0.5;
    const desc = useTotals ? `With 1, 2, 3, 4, 5, 6 workers, total output per hour is ${totals.join(', ')} units.` : `The 1st worker produces ${mps[0]} units per hour, and each additional worker adds ${dec} fewer units than the one before.`;
    const right = String(k);
    const c = choices(right, [String(k + 1), String(k - 1), String(k + 2)]);
    return { ...c, q: `${desc} Each unit sells for $${price}. Workers cost $${wage} per hour. How many workers should the firm hire?`,
      why: `Marginal product: ${mps.join(', ')}. Marginal benefit = MP × $${price} = ${mbs.map((m) => '$' + m).join(', ')}. Hire while MB ≥ $${wage}: worker ${k} brings $${mbs[k - 1]} ≥ $${wage}, worker ${k + 1} only $${mbs[k]} < $${wage}. Hire <b>${k}</b>.`,
      trap: useTotals ? 'Totals given: take DIFFERENCES to get marginal product.' : 'MB of a worker = marginal product × price; compare to wage.' };
  } });

  // ---- Rational buyer ----
  G.push({ id: 'g-buy', topic: 'demand', name: 'Rational buyer', make() {
    const m = ri(8, 20), d = ri(1, 3), p = ri(3, m - 2);
    let n = 0; for (let i = 0; i < 20; i++) { if (m - d * i >= p) n++; else break; }
    const list = []; for (let i = 0; i < n + 2; i++) list.push(m - d * i);
    const c = choices(String(n), [String(n + 1), String(n - 1), String(Math.max(1, n - 2))], (k) => String(n + 2 + k));
    return { ...c, q: `Jordan's marginal benefit from the 1st snack is $${m}, and each additional snack is worth $${d} less than the one before. Snacks cost $${p} each. How many snacks should Jordan buy?`,
      why: `MB: ${list.map((v) => '$' + v).join(', ')}… Buy while MB ≥ $${p}. The last one that qualifies is #${n} ($${m - d * (n - 1)}), so buy <b>${n}</b>.`,
      trap: 'Buy while MB ≥ P (include equality).' };
  } });

  // ---- PPF opportunity cost ----
  const PPFG = [['wheat', 'cars'], ['burgers', 'pizzas'], ['computers', 'phones'], ['shirts', 'jackets']];
  G.push({ id: 'g-ppf', topic: 'ppf', name: 'PPF opportunity cost', make() {
    const [y, x] = pick(PPFG);
    const mx = pick([10, 20, 25, 30, 40, 50]), mult = pick([0.5, 2, 3, 4, 1.5]);
    const my = mx * mult; const n = ri(2, 6);
    const oc = my / mx;
    const right = `${r2(oc * n)} ${y}`;
    const c = choices(right, [`${r2(n / oc)} ${y}`, `${r2(oc)} ${y}`, `${r2(my - n)} ${y}`]);
    return { ...c, q: `A country can produce either ${my} ${y} or ${mx} ${x} (straight-line PPF). What is the opportunity cost of producing ${n} ${x}?`,
      why: `OC of 1 ${x.replace(/s$/, '')} = ${my}/${mx} = ${r2(oc)} ${y}. For ${n}: ${n} × ${r2(oc)} = <b>${r2(oc * n)} ${y}</b>.`,
      trap: 'OC of X = max Y ÷ max X, then multiply.' };
  } });

  // ---- Comparative advantage ----
  G.push({ id: 'g-ca', topic: 'compadv', name: 'Comparative advantage', make() {
    const names = pick([['Priya', 'Omar'], ['Canada', 'Mexico'], ['Lena', 'Sam'], ['Firm A', 'Firm B']]);
    const goods = pick([['salads', 'sandwiches'], ['essays', 'slides'], ['lumber', 'textiles'], ['tables', 'chairs']]);
    const mode = Math.random() < 0.5 ? 'time' : 'output';
    let a1, a2, b1, b2;
    do { a1 = ri(1, 8); a2 = ri(1, 8); b1 = ri(1, 8); b2 = ri(1, 8); } while (a1 * b2 === a2 * b1);
    // OC of good 1 for each in units of good 2
    const oc = mode === 'time' ? [a1 / a2, b1 / b2] : [a2 / a1, b2 / b1];
    const caG1 = oc[0] < oc[1] ? 0 : 1;
    const ask = Math.random() < 0.5 ? 0 : 1; // ask who has CA in good 1 or good 2
    const who = ask === 0 ? caG1 : 1 - caG1;
    const unit = mode === 'time' ? 'hours per unit' : 'units per hour';
    const tbl = `<table class="qt"><tr><th></th><th>${goods[0]} (${unit})</th><th>${goods[1]} (${unit})</th></tr><tr><td>${names[0]}</td><td>${a1}</td><td>${a2}</td></tr><tr><td>${names[1]}</td><td>${b1}</td><td>${b2}</td></tr></table>`;
    const fmt = (v) => r2(v);
    const why = mode === 'time'
      ? `Time data ⇒ OC of 1 ${goods[0]} = time(${goods[0]}) ÷ time(${goods[1]}). ${names[0]}: ${a1}/${a2} = ${fmt(oc[0])} ${goods[1]}; ${names[1]}: ${b1}/${b2} = ${fmt(oc[1])} ${goods[1]}. Lower OC for ${goods[0]}: <b>${names[caG1]}</b>. So ${names[1 - caG1]} has the comparative advantage in ${goods[1]}.`
      : `Output data ⇒ OC of 1 ${goods[0]} = output(${goods[1]}) ÷ output(${goods[0]}). ${names[0]}: ${a2}/${a1} = ${fmt(oc[0])} ${goods[1]}; ${names[1]}: ${b2}/${b1} = ${fmt(oc[1])} ${goods[1]}. Lower OC for ${goods[0]}: <b>${names[caG1]}</b>. So ${names[1 - caG1]} has the comparative advantage in ${goods[1]}.`;
    return { ch: [names[who], names[1 - who], 'Both', 'Neither'], a: 0, ns: 1,
      q: `${tbl}Who has the comparative advantage in <b>${goods[ask]}</b>?`, why,
      trap: mode === 'time' ? 'TIME data: OC(X) = time X ÷ time Y.' : 'OUTPUT data: OC(X) = output Y ÷ output X.' };
  } });

  // ---- Linear market helpers ----
  function market() {
    // D: P = a − bQ, S: P = c + dQ with integer equilibrium
    const b = pick([1, 2, 3]), d = pick([1, 2, 3]);
    const qs = ri(4, 12);
    const c = ri(2, 10);
    const pstar = c + d * qs;
    const a = pstar + b * qs;
    return { a, b, c, d, qs, ps: pstar };
  }
  const mfig = (m, extra) => {
    const xmax = Math.ceil((m.a / m.b) * 1.05);
    const ymax = Math.ceil(m.a * 1.05);
    const step = (v) => (v <= 12 ? 1 : v <= 30 ? 5 : v <= 60 ? 10 : 20);
    const tk = (mx) => { const s = step(mx); const r = []; for (let i = s; i <= mx; i += s) r.push(i); return r; };
    return plot({ xmax, ymax, xt: tk(xmax), yt: tk(ymax), xl: 'Quantity', yl: 'Price ($)', items: [
      { t: 'line', p: CH.clip(lin(m.c, m.d), xmax, ymax), c: 's', label: 'S' },
      { t: 'line', p: CH.clip(lin(m.a, -m.b), xmax, ymax), c: 'd', label: 'D' },
      ...(extra || []),
    ] });
  };

  G.push({ id: 'g-tax', topic: 'tax', name: 'Tax incidence from curves', make() {
    const m = market();
    const t = (m.b + m.d) * ri(1, Math.min(3, m.qs - 1));
    const qt = m.qs - t / (m.b + m.d);
    if (qt <= 0) return this.make();
    const pb = m.a - m.b * qt, psel = pb - t;
    const onSellers = Math.random() < 0.5;
    const askBuy = Math.random() < 0.5;
    const right = askBuy ? `$${pb - m.ps}` : `$${m.ps - psel}`;
    const c = choices(right, [`$${askBuy ? m.ps - psel : pb - m.ps}`, `$${t / 2}`, `$${t}`], (k) => `$${t + k + 1}`);
    return { ...c, fig: mfig(m), q: `Demand is P = ${m.a} − ${m.b}Q and supply is P = ${m.c} + ${m.d}Q. The government imposes a $${t} per-unit tax collected from <b>${onSellers ? 'sellers' : 'buyers'}</b>. How much of the tax is borne by <b>${askBuy ? 'buyers' : 'sellers'}</b> per unit?`,
      why: `Before: ${m.a} − ${m.b}Q = ${m.c} + ${m.d}Q ⇒ Q* = ${m.qs}, P* = $${m.ps}.<br>After: ${onSellers ? `supply shifts UP by ${t}: P = ${m.c + t} + ${m.d}Q` : `demand shifts DOWN by ${t}: P = ${m.a - t} − ${m.b}Q`} ⇒ Q = ${qt}.<br>Buyers pay P<sub>B</sub> = ${m.a} − ${m.b}(${qt}) = $${pb}; sellers keep P<sub>S</sub> = $${psel}.<br>Buyers' share = ${pb} − ${m.ps} = <b>$${pb - m.ps}</b>; sellers' share = ${m.ps} − ${psel} = <b>$${m.ps - psel}</b>. Who legally pays makes no difference. ${m.b > m.d ? 'Demand is steeper (less elastic), so buyers bear more.' : m.b < m.d ? 'Supply is steeper (less elastic), so sellers bear more.' : 'Equal slopes, so they split it.'}`,
      trap: 'Shift by full t, find new Q, read P_B off demand, P_S = P_B − t.' };
  } });

  G.push({ id: 'g-ctrl', topic: 'controls', name: 'Price ceiling / floor', make() {
    const m = market();
    const isCeil = Math.random() < 0.5;
    const binding = Math.random() < 0.75;
    const off = m.d * ri(1, Math.max(1, Math.floor((m.qs - 1) / 2))) ;
    let pc = isCeil ? (binding ? m.ps - off : m.ps + off) : (binding ? m.ps + off : m.ps - off);
    if (pc <= m.c) return this.make();
    const qd = (m.a - pc) / m.b, qsup = (pc - m.c) / m.d;
    if (qd < 0) return this.make();
    const traded = binding ? Math.min(qd, qsup) : m.qs;
    const R = (v) => r2(v);
    const right = String(R(traded));
    const c = choices(right, [String(R(Math.max(qd, qsup))), String(m.qs), String(R(Math.abs(qd - qsup)))], (k) => String(R(traded + k + 1)));
    return { ...c, fig: mfig(m, [{ t: 'hline', y: pc, c: 'a', dash: true, label: `${isCeil ? 'Ceiling' : 'Floor'} $${pc}` }]),
      q: `Demand is P = ${m.a} − ${m.b}Q and supply is P = ${m.c} + ${m.d}Q. The government sets a price <b>${isCeil ? 'ceiling' : 'floor'}</b> of $${pc}. What quantity is actually bought and sold?`,
      why: `Equilibrium: Q* = ${m.qs}, P* = $${m.ps}. A ${isCeil ? 'ceiling (max price)' : 'floor (min price)'} of $${pc} is ${isCeil ? (pc < m.ps ? 'BELOW' : 'ABOVE') : (pc > m.ps ? 'ABOVE' : 'BELOW')} P*, so it is <b>${binding ? 'binding' : 'not binding'}</b>. ${binding ? `At $${pc}: Qd = ${R(qd)}, Qs = ${R(qsup)} ⇒ ${qd > qsup ? 'shortage' : 'surplus'} of ${R(Math.abs(qd - qsup))}. Quantity traded = short side = <b>${R(traded)}</b>.` : `The market stays at Q* = <b>${m.qs}</b>.`}`,
      trap: 'Binding? ceiling < P*, floor > P*. If binding, Q traded = min(Qd, Qs).' };
  } });

  G.push({ id: 'g-surp', topic: 'surplus', name: 'Consumer / producer surplus', make() {
    const m = market();
    const which = pick(['CS', 'PS', 'TS']);
    const cs = 0.5 * m.qs * (m.a - m.ps), ps = 0.5 * m.qs * (m.ps - m.c);
    const val = which === 'CS' ? cs : which === 'PS' ? ps : cs + ps;
    const right = money(val);
    const c = choices(right, [money(which === 'CS' ? ps : cs), money(m.qs * (m.a - m.ps)), money(cs + ps === val ? cs : cs + ps)], (k) => money(val + 5 * (k + 1)));
    return { ...c, fig: mfig(m), q: `Demand is P = ${m.a} − ${m.b}Q and supply is P = ${m.c} + ${m.d}Q. At the competitive equilibrium, what is ${which === 'CS' ? 'consumer surplus' : which === 'PS' ? 'producer surplus' : 'total economic surplus'}?`,
      why: `Q* = ${m.qs}, P* = $${m.ps}. CS = ½ × ${m.qs} × (${m.a} − ${m.ps}) = $${cs}. PS = ½ × ${m.qs} × (${m.ps} − ${m.c}) = $${ps}. ${which === 'TS' ? `Total = <b>$${cs + ps}</b>.` : `Answer: <b>${right}</b>.`}`,
      trap: 'CS height = choke price − P*. PS height = P* − supply intercept.' };
  } });

  G.push({ id: 'g-dwl', topic: 'dwl', name: 'Deadweight loss of a tax', make() {
    const m = market();
    const t = (m.b + m.d) * pick([1, 2]);
    const qt = m.qs - t / (m.b + m.d);
    if (qt <= 0) return this.make();
    const dwl = 0.5 * t * (m.qs - qt), rev = t * qt;
    const askRev = Math.random() < 0.3;
    const val = askRev ? rev : dwl;
    const right = money(val);
    const c = choices(right, [money(askRev ? dwl : rev), money(t * (m.qs - qt)), money(t * m.qs)], (k) => money(val + k + 2));
    return { ...c, fig: mfig(m), q: `Demand is P = ${m.a} − ${m.b}Q and supply is P = ${m.c} + ${m.d}Q. A $${t} per-unit tax is imposed. What is the ${askRev ? 'tax revenue' : 'deadweight loss'}?`,
      why: `Q* = ${m.qs}. With the tax, Q<sub>t</sub> = ${qt} (each $${m.b + m.d} of tax cuts Q by 1 here). Tax revenue = t × Q<sub>t</sub> = ${t} × ${qt} = $${rev}. DWL = ½ × t × (Q* − Q<sub>t</sub>) = ½ × ${t} × ${m.qs - qt} = $${dwl}.`,
      trap: 'DWL triangle: height = tax, base = drop in quantity. Revenue rectangle = t × new Q.' };
  } });

  // ---- Shift events ----
  const EV = [
    // [text, curve, dir]  curve: D/S/M(movement)
    ['Incomes rise and pizza is a normal good. (Market: pizza)', 'D', 1],
    ['Incomes rise and instant noodles are an inferior good. (Market: instant noodles)', 'D', -1],
    ['The price of Pepsi rises. (Market: Coke)', 'D', 1],
    ['The price of tea falls. (Market: coffee)', 'D', -1],
    ['The price of game consoles rises. (Market: video games)', 'D', -1],
    ['The price of hot dogs falls. (Market: hot dog buns)', 'D', 1],
    ['Buyers expect laptop prices to jump next month. (Market: laptops, today)', 'D', 1],
    ['Buyers expect house prices to fall soon. (Market: houses, today)', 'D', -1],
    ['A study finds blueberries prevent memory loss. (Market: blueberries)', 'D', 1],
    ['A health scare about romaine lettuce. (Market: romaine)', 'D', -1],
    ['Immigration increases the city\'s population. (Market: apartments)', 'D', 1],
    ['A messaging app gains millions of new users, making it more useful. (Market: the app)', 'D', 1],
    ['A university\'s enrolment falls sharply. (Market: campus-area rentals)', 'D', -1],
    ['The price of beef rises. (Market: tacos)', 'S', -1],
    ['A new machine cuts the time to make each phone case in half. (Market: phone cases)', 'S', 1],
    ['A frost destroys much of the orange crop. (Market: oranges)', 'S', -1],
    ['Wages of coffee-shop workers fall. (Market: coffee drinks)', 'S', 1],
    ['The price of corn rises; farmers can grow corn or soybeans. (Market: soybeans)', 'S', -1],
    ['The price of leather rises. (Market: beef)', 'S', 1],
    ['Twenty new food trucks enter the market. (Market: street food)', 'S', 1],
    ['Sellers expect the price of lumber to rise next month. (Market: lumber, today)', 'S', -1],
    ['The government gives producers a per-unit subsidy. (Market: solar panels)', 'S', 1],
    ['A per-unit tax is collected from producers. (Market: cigarettes)', 'S', -1],
    ['The price of pizza falls. (Market: pizza)', 'M', 0],
    ['Coffee shops raise the price of lattes. (Market: lattes)', 'M', 0],
    ['The price of concert tickets rises. (Market: concert tickets)', 'M', 0],
  ];
  const curveTxt = (cv, dir) => (cv === 'M' ? 'No shift: movement along the curves' : `${cv === 'D' ? 'Demand' : 'Supply'} shifts ${dir > 0 ? 'right (increases)' : 'left (decreases)'}`);
  const sig = (cv, dir) => (cv === 'D' ? (dir > 0 ? 'P ↑, Q ↑' : 'P ↓, Q ↓') : dir > 0 ? 'P ↓, Q ↑' : 'P ↑, Q ↓');

  G.push({ id: 'g-which', topic: 'dshift', name: 'Shift or movement?', make() {
    const [txt, cv, dir] = pick(EV);
    const all = [curveTxt('D', 1), curveTxt('D', -1), curveTxt('S', 1), curveTxt('S', -1), curveTxt('M', 0)];
    const right = curveTxt(cv, dir);
    const others = all.filter((x) => x !== right).sort(() => Math.random() - 0.5).slice(0, 3);
    const topic = cv === 'S' ? 'sshift' : 'dshift';
    return { topic, ch: [right, ...others], a: 0, q: `${txt}<br>Which best describes what happens in the named market?`,
      why: cv === 'M' ? 'The good\'s <b>own price</b> changed, so this is a change in quantity demanded/supplied, a movement ALONG the curves. Nothing shifts.' : `This changes ${cv === 'D' ? 'buyers\' willingness to pay (a demand shifter)' : 'sellers\' marginal cost or willingness to sell (a supply shifter)'}, so <b>${right.toLowerCase()}</b>.`,
      trap: cv === 'S' ? 'Supply shifters change MARGINAL COST (inputs, tech, related outputs, expectations, # sellers).' : cv === 'D' ? 'Demand shifters: income, preferences, related goods, expectations, network/congestion, # buyers.' : 'Own price ⇒ movement along, never a shift.' };
  } });

  G.push({ id: 'g-pq', topic: 'shifts', name: 'Effect on equilibrium P and Q', make() {
    const ev = EV.filter((e) => e[1] !== 'M');
    const [txt, cv, dir] = pick(ev);
    const right = sig(cv, dir);
    const all = ['P ↑, Q ↑', 'P ↓, Q ↓', 'P ↓, Q ↑', 'P ↑, Q ↓'];
    return { ch: [right, ...all.filter((x) => x !== right)], a: 0, ns: 0, q: `${txt}<br>What happens to the equilibrium price and quantity in that market?`,
      why: `${curveTxt(cv, dir)}. Slide the curve that way along the other one: <b>${right}</b>.`,
      trap: 'D↑ P↑Q↑ · D↓ P↓Q↓ · S↑ P↓Q↑ · S↓ P↑Q↓.' };
  } });

  G.push({ id: 'g-double', topic: 'shifts', name: 'Double shifts', make() {
    const dd = pick([1, -1]), sd = pick([1, -1]);
    const dE = pick(EV.filter((e) => e[1] === 'D' && e[2] === dd))[0];
    const sE = pick(EV.filter((e) => e[1] === 'S' && e[2] === sd))[0];
    // P: D↑→+, S↑→−; Q: D↑→+, S↑→+
    const pDir = [dd, -sd], qDir = [dd, sd];
    const res = (arr) => (arr[0] === arr[1] ? (arr[0] > 0 ? '↑' : '↓') : 'ambiguous');
    const P = res(pDir), Qd = res(qDir);
    const right = `Price ${P}; quantity ${Qd}`;
    const opts = ['Price ↑; quantity ambiguous', 'Price ↓; quantity ambiguous', 'Price ambiguous; quantity ↑', 'Price ambiguous; quantity ↓', 'Price ↑; quantity ↑', 'Price ↓; quantity ↓'];
    const others = opts.filter((x) => x !== right).sort(() => Math.random() - 0.5).slice(0, 3);
    return { ch: [right, ...others], a: 0, q: `Two things happen in the same market at once:<br>1) Demand: ${dE.replace(/\s*\(Market:.*\)/, '')}<br>2) Supply: ${sE.replace(/\s*\(Market:.*\)/, '')}<br>Treat both as affecting one market (demand ${dd > 0 ? 'increases' : 'decreases'}, supply ${sd > 0 ? 'increases' : 'decreases'}). What can we say <b>for certain</b>?`,
      why: `Demand ${dd > 0 ? '↑ pushes P↑ Q↑' : '↓ pushes P↓ Q↓'}. Supply ${sd > 0 ? '↑ pushes P↓ Q↑' : '↓ pushes P↑ Q↓'}. Where they agree the result is certain; where they conflict it is ambiguous: <b>${right}</b>.`,
      trap: 'Double shift: same direction on a variable ⇒ certain; opposite ⇒ ambiguous.' };
  } });

  window.GENS = G;
})();
