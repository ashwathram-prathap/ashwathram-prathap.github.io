
(function () {
  const { plot, lin, r2 } = CH, { tr, pay } = window.EC;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[ri(0, a.length - 1)];
  const $ = (v) => (v < 0 ? '−$' : '$') + Math.abs(r2(v)).toLocaleString('en-CA');
  const n = (v) => r2(v).toLocaleString('en-CA');
  // pads with nearby numbers so there are always 4 distinct choices
  function ch(right, wrong, f = $) {
    const out = [f(right)];
    for (const w of wrong) { const s = f(w); if (!out.includes(s) && out.length < 4) out.push(s); }
    for (let k = 2; out.length < 4; k++) { const s = f(right + k * Math.max(1, Math.round(Math.abs(right) / 5))); if (!out.includes(s)) out.push(s); }
    return out;
  }
  const g = (id, topic, name, make) => GENS.push({ id, topic, name, make() { return Object.assign({ a: 0 }, make()); } });

  g('g2-trade', 'trade', 'Imports and exports', () => {
    const d = pick([1, 2]), s = pick([1, 2]), q = ri(8, 20) * 2, c = ri(2, 10), ps = c + s * q, a = ps + d * q, k = d * s * ri(2, 4) * pick([-1, 1]), pw = ps + k;
    if (pw <= c || a - pw <= 0) return GENS.find((x) => x.id === 'g2-trade').make();
    const qd = (a - pw) / d, qs = (pw - c) / s, v = Math.abs(qd - qs), gain = Math.random() < 0.5;
    return { q: `Domestic demand is P = ${a} − ${d === 1 ? '' : d}Q and supply is P = ${c} + ${s === 1 ? '' : s}Q. The world price is $${pw}. ${gain ? 'By how much does trade raise total surplus?' : `How many units does the country ${k < 0 ? 'import' : 'export'}?`}`,
      ch: gain ? ch(v * Math.abs(k) / 2, [v * Math.abs(k), v * pw, q * Math.abs(k)]) : ch(v, [qd, qs, q], n),
      why: `No trade: Q = ${q}, P = $${ps}. At $${pw}: Qd = ${n(qd)}, Qs = ${n(qs)}, so ${k < 0 ? 'imports' : 'exports'} = <b>${n(v)}</b>.${gain ? ` Gain = ½ × ${n(v)} × ${Math.abs(k)} = <b>${$(v * Math.abs(k) / 2)}</b>.` : ''}`, trap: 'World price below domestic ⇒ import, above ⇒ export.' };
  });
  g('g2-tariff', 'tariff', 'Tariff revenue and DWL', () => {
    const t = ri(2, 8) * 5, dq = ri(2, 6) * 1000, ds = ri(2, 6) * 1000, m = ri(8, 20) * 1000 + dq + ds, left = m - dq - ds, rev = Math.random() < 0.5;
    return { q: `A country imports ${n(m)} units at the world price. A $${t} tariff raises domestic output by ${n(ds)} and cuts consumption by ${n(dq)}. What is the ${rev ? 'tariff revenue' : 'total deadweight loss'}?`, ch: rev ? ch(t * left, [t * m, t * (dq + ds) / 2, t * (dq + ds)]) : ch(t * (dq + ds) / 2, [t * left, t * (dq + ds), t * dq / 2]),
      why: `Imports fall to ${n(m)} − ${n(ds)} − ${n(dq)} = ${n(left)}. Revenue = ${t} × ${n(left)} = ${$(t * left)}. DWL = ½ × ${t} × (${n(ds)} + ${n(dq)}) = ${$(t * (dq + ds) / 2)}.`, trap: 'Revenue uses imports AFTER the tariff.' };
  });
  g('g2-ext', 'external', 'Optimal quantity with an externality', () => {
    const neg = Math.random() < 0.5, c = ri(1, 6), qo = ri(5, 12), k = ri(1, 3), e = 2 * k, qm = neg ? qo + k : qo - k, a = c + 2 * qm, dwl = Math.random() < 0.4;
    return { q: `Demand is P = ${a} − Q and private supply is P = ${c} + Q. Each unit creates $${e} of external ${neg ? 'cost' : 'benefit'}. What is the ${dwl ? 'deadweight loss of the market outcome' : 'socially optimal quantity'}?`, ch: dwl ? ch(k * e / 2, [k * e, qm * e, e]) : ch(qo, [qm, neg ? qm + k : qm - k, qm + (neg ? -e : e)], n),
      why: `Market: ${a} − Q = ${c} + Q ⇒ Q = ${qm}. Optimum: ${neg ? `MSC = ${c + e} + Q` : `MSB = ${a + e} − Q`} ⇒ Q = <b>${qo}</b>. The market makes too ${neg ? 'much' : 'little'}. DWL = ½ × ${k} × ${e} = ${$(k * e / 2)}.`, trap: 'Negative: add MEC to supply. Positive: add MEB to demand.' };
  });
  g('g2-mrpl', 'labdem', 'Hire with MRPL', () => {
    const p = ri(2, 12), m0 = ri(10, 20), st = ri(2, 3), m = [0, 1, 2, 3, 4].map((i) => m0 - st * i), k = ri(2, 4), lo = m[k] * p, hi = m[k - 1] * p, w = Math.random() < 0.4 ? hi : ri(lo + 1, hi);
    return { q: `Each unit sells for $${p} and the wage is $${w} per hour. How many workers should the firm hire?` + tr([['Worker', 'Marginal product per hour'], ...m.map((v, i) => [i + 1, v])]), ch: ch(k, [k - 1, k + 1, k === 4 ? 2 : k + 2], n),
      why: `MRPL = ${m.map((v) => '$' + v * p).join(', ')}. Worker ${k} brings $${hi} ≥ $${w}. Worker ${k + 1} brings only $${lo}. Hire <b>${k}</b>.`, trap: 'Hire while MRPL ≥ W.' };
  });
  g('g2-metr', 'povpol', 'Marginal effective tax rate', () => {
    const e = pick([100, 200, 500, 1000]), t = ri(10, 30), b = ri(5, 35), c = ri(2, 8), m = t + b + c;
    return { q: `A worker earns $${n(e)} more. Income tax rises by $${n(e * t / 100)}, CPP and EI by $${n(e * c / 100)}, and benefits fall by $${n(e * b / 100)}. What is the marginal effective tax rate?`, ch: ch(m, [t, 100 - m, t + b, t + c], (v) => n(v) + '%'), why: `(${n(e * t / 100)} + ${n(e * c / 100)} + ${n(e * b / 100)}) ÷ ${n(e)} = <b>${m}%</b>. The worker keeps ${100 - m}%.`, trap: 'Count taxes, contributions AND lost benefits.' };
  });
  g('g2-mr', 'mktpower', 'Marginal revenue', () => {
    const q = ri(4, 12), p = ri(q + 4, q + 20), d = pick([1, 1, 2]), mr = (q + 1) * (p - d) - q * p;
    return { q: `A firm sells ${q} units at $${p}. To sell ${q + 1}, it must cut the price to $${p - d} for everyone. The marginal revenue of the extra unit is:`, ch: ch(mr, [p - d, p, -d * q]), why: `Output effect +$${p - d}. Discount effect −$${d} × ${q} = −$${d * q}. MR = <b>${$(mr)}</b>. Check: ${q + 1} × ${p - d} − ${q} × ${p} = ${mr}.`, trap: 'Discount effect = price cut × OLD quantity.' };
  });
  g('g2-mono', 'mktpower', 'Profit-maximizing price', () => {
    const b = pick([1, 2]), q = ri(4, 12), mc = ri(2, 20), a = mc + 2 * b * q, p = a - b * q, dwl = Math.random() < 0.35;
    return { q: `A firm with market power faces demand P = ${a} − ${b === 1 ? '' : b}Q and constant MC of $${mc}. ${dwl ? 'What deadweight loss does it cause?' : 'What price should it charge?'}`, ch: dwl ? ch(b * q * q / 2, [b * q * q, b * q * q * 2, q * p]) : ch(p, [mc, a, a - b * 2 * q + b]),
      why: `MR = ${a} − ${2 * b}Q = ${mc} ⇒ Q = ${q}. Price from demand: ${a} − ${b * q} = <b>$${p}</b>. Efficient Q = ${2 * q}, so DWL = ½ × ${q} × ${p - mc} = ${$(b * q * q / 2)}.`, trap: 'MR has twice the slope. Price comes from DEMAND.' };
  });
  g('g2-econ', 'profit', 'Economic profit', () => {
    const r = ri(10, 25) * 10000, x = Math.round(r * (0.35 + Math.random() * 0.2) / 1000) * 1000, w = ri(3, 9) * 10000, s = ri(2, 10) * 10000, i = ri(3, 8), int = s * i / 100, e = r - x - w - int;
    return { q: `Revenue is $${n(r)} and explicit costs are $${n(x)}. The owner gave up a $${n(w)} salary and invested $${n(s)} of savings that earned ${i}%. Economic profit is:`, ch: ch(e, [r - x, r - x - w, e - s + int]), why: `Accounting profit = ${$(r - x)}. Implicit costs = ${$(w)} + ${$(int)}. Economic profit = <b>${$(e)}</b>. ${e > 0 ? 'Enter.' : e < 0 ? 'Don’t enter.' : 'Just breaking even with the alternative.'}`, trap: 'Subtract forgone salary and INTEREST, not the savings themselves.' };
  });
  g('g2-pac', 'profit', 'Profit from P and AC', () => {
    const q = ri(2, 12) * 50, f = ri(2, 10) * q, v = ri(3, 12), ac = f / q + v, p = ac + ri(-3, 6) || ac + 1;
    return { q: `Fixed costs are $${n(f)} and variable cost is $${v} per unit. The firm sells ${q} units at $${p}. Its profit is:`, ch: ch((p - ac) * q, [(p - v) * q, p * q, (p - ac) * q * -1]), why: `AFC = ${n(f)}/${q} = ${f / q}. AC = ${f / q} + ${v} = $${ac}. (${p} − ${ac}) × ${q} = <b>${$((p - ac) * q)}</b>. ${p > ac ? 'Expect entry.' : p < ac ? 'Expect exit.' : 'Zero profit.'}`, trap: 'Profit = (P − AC) × Q, where AC includes fixed cost.' };
  });
  g('g2-group', 'grouppr', 'Group pricing', () => {
    const mc = ri(1, 5) * 10, q1 = ri(2, 5), b1 = pick([5, 10]), q2 = ri(4, 8), b2 = pick([1, 2]), a1 = mc + 2 * b1 * q1, a2 = mc + 2 * b2 * q2, p1 = a1 - b1 * q1, p2 = a2 - b2 * q2;
    if (p1 === p2) return GENS.find((x) => x.id === 'g2-group').make();
    const f = (x, y) => `adults $${x}, students $${y}`, c = [f(p1, p2)];
    for (const w of [f(p2, p1), f(mc, mc), f(a1, a2), f(p1, p1)]) if (!c.includes(w) && c.length < 4) c.push(w);
    return { q: `A theatre’s adult demand is P = ${a1} − ${b1}Q. Student demand is P = ${a2} − ${b2 === 1 ? '' : b2}Q. MC is $${mc}. Which prices maximize profit?`, ch: c, why: `Adults: ${a1} − ${2 * b1}Q = ${mc} ⇒ Q = ${q1}, P = $${p1}. Students: ${a2} − ${2 * b2}Q = ${mc} ⇒ Q = ${q2}, P = $${p2}.`, trap: 'MR = MC separately in each group, price from that group’s demand.' };
  });
  g('g2-nash', 'nash', 'Find the Nash equilibrium', () => {
    const c = ri(5, 9), t = c + ri(1, 5), b = ri(2, c - 1), s = ri(0, b - 1), nm = pick([['Cut price', 'Hold price'], ['Advertise', 'Don’t advertise'], ['Overfish', 'Fish lightly']]);
    const flip = Math.random() < 0.5, [D, C] = nm, o = flip ? [C, D] : [D, C], v = { [D + D]: [b, b], [D + C]: [t, s], [C + D]: [s, t], [C + C]: [c, c] };
    const L = (x, y) => `A: ${x}; B: ${y}`;
    return { q: 'Which outcome is the Nash equilibrium?' + pay(o.map((x) => 'A: ' + x), o.map((x) => 'B: ' + x), o.map((r) => o.map((k) => `A ${v[r + k][0]}, B ${v[r + k][1]}`))), ch: [L(D, D), L(C, C), L(D, C), L(C, D)], why: `“${D}” is better whatever the other does (${t} > ${c} and ${b} > ${s}). Both do it and get ${b}, worse than ${c} each: a prisoner’s dilemma.`, trap: 'Fix the rival’s move, then compare your two payoffs.' };
  });
  g('g2-seq', 'seqgames', 'Backward induction', () => {
    const names = ['Toronto', 'Montreal'], v = [0, 1].map(() => [0, 1].map(() => [0, 0])); let pool = [...Array(14)].map((_, i) => i + 2).sort(() => Math.random() - 0.5);
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) v[i][j][k] = pool.pop();
    const rep = [0, 1].map((i) => (v[i][0][1] > v[i][1][1] ? 0 : 1)), m = v[0][rep[0]][0] > v[1][rep[1]][0] ? 0 : 1, f = (i, j) => `A ${names[i]}, B ${names[j]}`, all = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => f(i, j)), r = f(m, rep[m]);
    return { q: 'Firm A moves first, then Firm B responds. What is the equilibrium?' + pay(names.map((x) => 'A: ' + x), names.map((x) => 'B: ' + x), v.map((x) => x.map((y) => `A ${y[0]}, B ${y[1]}`))), ch: [r, ...all.filter((x) => x !== r)], why: `If A picks Toronto, B replies ${names[rep[0]]}, so A gets ${v[0][rep[0]][0]}. If A picks Montreal, B replies ${names[rep[1]]}, so A gets ${v[1][rep[1]][0]}. A picks <b>${names[m]}</b>.`, trap: 'Solve B’s reply to each option first, then A’s choice.' };
  });
  g('g2-lemon', 'adverse', 'What will buyers pay?', () => {
    const s = ri(2, 8) * 10, lo = ri(1, 4) * 500, hi = lo + ri(4, 12) * 500, ev = (s * lo + (100 - s) * hi) / 100, stay = Math.random() < 0.5, d = Math.max(50, Math.round((hi - ev) / 3 / 50) * 50), min = Math.round(ev / 50) * 50 + (stay ? -d : d);
    if (min >= hi || min <= lo) return GENS.find((x) => x.id === 'g2-lemon').make();
    const ok = min <= ev, A = `$${n(ev)}; yes`, Bx = `$${n(ev)}; no`;
    return { q: `${s}% of used scooters are bad (worth $${n(lo)}) and the rest are good (worth $${n(hi)}). Good-scooter owners need at least $${n(min)}. What will risk-neutral buyers offer at first, and will good scooters be sold?`, ch: [ok ? A : Bx, ok ? Bx : A, `$${n((lo + hi) / 2 === ev ? ev + 100 : (lo + hi) / 2)}; yes`, `$${n(hi)}; yes`], why: `${s / 100} × ${n(lo)} + ${(100 - s) / 100} × ${n(hi)} = <b>$${n(ev)}</b>. Good owners need $${n(min)}, so they ${ok ? 'sell' : `leave, and the price falls to $${n(lo)}`}.`, trap: 'Offer = expected value. Compare with the good sellers’ minimum.' };
  });
  g('g2-fair', 'reducerisk', 'Actuarially fair premium', () => {
    const p = ri(1, 12), l = ri(2, 40) * 1000, f = p * l / 100, pr = Math.random() < 0.35 ? f : f + pick([50, 100, 200]), fair = pr === f;
    return { q: `There is a ${p}% chance of a $${n(l)} loss. Full insurance costs $${n(pr)}. The actuarially fair premium is ___, so this policy is ___.`, ch: [`$${n(f)}; ${fair ? 'fair' : 'not fair'}`, `$${n(f)}; ${fair ? 'not fair' : 'fair'}`, `$${n(f * 10)}; not fair`, `$${n(l - f)}; not fair`], why: `${p / 100} × ${n(l)} = <b>$${n(f)}</b>. The premium is $${n(pr)}. ${fair ? 'They match, so it’s fair.' : 'It costs more than the expected payout. A risk-averse person might still buy it.'}`, trap: 'Fair premium = probability × loss.' };
  });
  g('g2-ev', 'risk', 'Expected value', () => {
    const p = pick([10, 20, 25, 30, 40, 50, 60]), w = ri(2, 12) * 100, fair = Math.random() < 0.35 && (p * w) % (100 - p) === 0, l = fair ? p * w / (100 - p) : ri(1, 8) * 100, ev = (p * w - (100 - p) * l) / 100, ty = ev === 0 ? 'fair' : ev > 0 ? 'better than fair' : 'worse than fair';
    const o = [`${$(ev)}; ${ty}`]; for (const x of [`${$(w - l)}; better than fair`, `${$(-ev || 50)}; ${ev > 0 ? 'worse than fair' : 'better than fair'}`, `${$(p * w / 100)}; better than fair`, '$10; better than fair']) if (!o.includes(x) && o.length < 4) o.push(x);
    return { q: `A bet has a ${p}% chance of winning $${n(w)} and a ${100 - p}% chance of losing $${n(l)}. Its expected value is ___, so it is ___.`, ch: o, why: `${p / 100} × ${n(w)} − ${(100 - p) / 100} × ${n(l)} = <b>${$(ev)}</b>. ${ev === 0 ? 'A risk-averse person says no. A risk-neutral person says yes.' : ev > 0 ? 'A risk-averse person might still accept.' : 'Risk-averse and risk-neutral people both refuse.'}`, trap: 'Multiply each payoff by its probability, with signs.' };
  });
  g('g2-ce', 'risk', 'Certainty equivalent', () => {
    const inc = [20, 30, 40, 50, 60, 70, 80]; let k, pl, eu, adj, ok = false;
    while (!ok) {
      let st = ri(20, 30) * 10; adj = [ri(3, 8) * 100]; for (let i = 1; i < 7; i++) { adj.push(adj[i - 1] + st); st -= ri(1, 5) * 10; }
      k = ri(2, 4); pl = Math.round((adj[6] - adj[k]) / (adj[6] - adj[0]) * 10) / 10; eu = Math.round(pl * adj[0] + (1 - pl) * adj[6]); adj[k] = eu;
      const df = adj.slice(1).map((v, i) => v - adj[i]); ok = df.every((v, i) => v > 0 && (!i || v <= df[i - 1]));
    }
    const ev = pl * 20 + (1 - pl) * 80, f = (v) => '$' + n(v * 1000);
    return { q: `You have a ${Math.round(pl * 100)}% chance of earning $20,000 and a ${Math.round((1 - pl) * 100)}% chance of $80,000. What certain income leaves you equally well off?` + tr([['Income', 'Utility'], ...inc.map((x, i) => ['$' + x + 'k', adj[i]])]), ch: ch(inc[k], [ev, inc[k] + 10, inc[k] - 10], f), why: `Expected utility = ${pl} × ${adj[0]} + ${r2(1 - pl)} × ${adj[6]} = ${r2(eu)}, which matches <b>${f(inc[k])}</b>. Expected income is ${f(ev)}. Taking the lower certain amount shows risk aversion.`, trap: 'Average the utilities, not the incomes.' };
  });
  g('g2-info', 'reducerisk', 'Value of information', () => {
    const a = ri(3, 6) * 5, b = ri(1, 2) * 5, d = ri(2, 10) * 10, v = ri(2, 10) * 5, w = (a - b) / 100 * d * v;
    return { q: `An app cuts the chance of getting stuck in traffic from ${a}% to ${b}% per trip. You make ${d} trips a year and would pay $${v} to avoid each jam. The app is worth, per year:`, ch: ch(w, [a / 100 * d * v, b / 100 * d * v, (a - b) * v]), why: `Jams fall from ${n(a * d / 100)} to ${n(b * d / 100)}. ${n((a - b) * d / 100)} × $${v} = <b>${$(w)}</b>.`, trap: 'Bad events avoided × value of avoiding one.' };
  });
  g('g2-hold', 'bargain', 'Relationship-specific investment', () => {
    const a = ri(4, 9), b = ri(2, 5), w = a + b + ri(1, 4);
    return { q: `A supplier earns $${a}M from Client X and $${b}M from Client Y. With custom machinery for X, it would earn $${w}M from X and nothing from Y. The most it should pay for the machinery is:`, ch: ch(w - a - b, [w - a, w, a + b], (v) => `$${v} million`), why: `Without: ${a} + ${b} = $${a + b}M. With: $${w}M. Difference = <b>$${w - a - b}M</b>. Afterward its bargaining power with X falls.`, trap: 'Subtract ALL the revenue you give up.' };
  });
})();
