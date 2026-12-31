
(function () {
  const { plot, lin, clip } = CH;
  const tiny = (o) => plot(Object.assign({ w: 170, h: 120, padL: 14, padR: 30, padT: 8, padB: 12, grid: false, xt: [], yt: [] }, o));

  const figTax = () => tiny({ xmax: 10, ymax: 10, items: [
    { t: 'poly', p: [[0, 4], [4, 4], [4, 6.8], [0, 6.8]], c: 'tax' }, { t: 'poly', p: [[4, 6.8], [5, 5], [4, 4]], c: 'dwl' },
    { t: 'line', p: [[0, 9.8], [9, 2.6]], c: 'd', label: 'D' }, { t: 'line', p: [[0, 0], [9, 9]], c: 's', label: 'S' }, { t: 'line', p: [[0, 2.8], [7, 9.8]], c: 's', dash: true, label: 'S+t' },
    { t: 'text', p: [0.9, 7.2], s: 'P_B', anchor: 'start', cls: 'note' }, { t: 'text', p: [0.9, 3.1], s: 'P_S', anchor: 'start', cls: 'note' },
  ] });
  const figCtrl = () => tiny({ xmax: 10, ymax: 10, items: [
    { t: 'line', p: [[1, 9], [9, 1]], c: 'd', label: 'D' }, { t: 'line', p: [[1, 1], [9, 9]], c: 's', label: 'S' },
    { t: 'hline', y: 3, c: 'a', dash: true, x2: 9, label: 'ceil' }, { t: 'hline', y: 7.6, c: 'g', dash: true, x2: 9, label: 'floor' },
    { t: 'poly', p: [[3, 7], [5, 5], [3, 3]], c: 'dwl' },
  ] });
  const figZones = () => tiny({ xmax: 10, ymax: 10, items: [
    { t: 'line', p: [[0, 9], [4.5, 4.5]], c: 'd', w: 3 }, { t: 'line', p: [[4.5, 4.5], [9, 0]], c: 's', w: 3 },
    { t: 'pt', p: [4.5, 4.5], c: 'n', r: 2.5 }, { t: 'text', p: [3.6, 8], s: '|E|>1 elastic', anchor: 'start', cls: 'note' }, { t: 'text', p: [5.2, 4.6], s: 'E=1 (TR max)', anchor: 'start', cls: 'note' }, { t: 'text', p: [6.4, 1.6], s: '|E|<1', anchor: 'start', cls: 'note' },
  ] });
  const figSurp = () => tiny({ xmax: 10, ymax: 10, items: [
    { t: 'poly', p: [[0, 9], [5, 5], [0, 5]], c: 'cs', label: 'CS' }, { t: 'poly', p: [[0, 5], [5, 5], [0, 1]], c: 'ps', label: 'PS' },
    { t: 'line', p: [[0, 9], [9, 1.8]], c: 'd', label: 'D=MB' }, { t: 'line', p: [[0, 1], [9, 8.2]], c: 's', label: 'S=MC' },
  ] });

  const C = {
    principles: { title: 'Ch1 · Four principles', core: `<b>Cost–benefit</b>: do it if B ≥ C; surplus = B − C (count time, non-$). <b>Opp. cost</b> = next-best alternative given up; econ cost = $ + OC; <b>ignore sunk</b>; free ticket ≠ 0 cost (time). <b>Marginal</b>: one more while MB ≥ MC. <b>Interdependence</b>: own choices, other people, other markets, time.`,
      more: `Seller’s min acceptable price = MC. Framing (90% live vs 10% die) ⇒ judge actual C/B. Scarcity ⇒ must choose. Answer careers Qs with “OC of the other option is too high.”` },
    marginal: { title: 'Ch1 · Hiring / how many', core: `MP = Δtotal output. <b>MB of worker = MP × P</b>. Hire while <b>MB ≥ wage</b> (same time unit!). Stop before first MC > MB.`,
      more: `MP 20,16,12,6 × $60 = 1200,960,720,360 vs $700 ⇒ 3. Shifts: MB 72 vs MC 20,35,55,80 ⇒ 3.` },
    ppf: { title: 'Ch1 · PPF', core: `On = efficient · inside = inefficient · outside = unattainable. <b>OC of X = maxY ÷ maxX</b> (slope); OC of Y = reciprocal. Find OC of ONE unit, then ×n.`,
      more: `60 burgers or 30 pizzas ⇒ OC pizza = 2 burgers, burger = 0.5 pizza. Both goods ×2 ⇒ PPF out, <b>OC unchanged</b>. One good improves ⇒ pivots on that axis, OC changes. 80 wheat/40 cars ⇒ 6 wheat = 3 cars.` },
    demand: { title: 'Ch2 · Rational buyer', core: `Buy while <b>MB ≥ P</b>. Demand = MB curve, slopes ↓ (diminishing MB). Law of demand: P↑ ⇒ Qd↓. <b>Market D = horizontal sum</b> (add Q at each P).`,
      more: `MB 9,7,5,3 at P=4 ⇒ 3. MB 10,8,6,4,2: P=7 ⇒ 2, P=5 ⇒ 3. Alice 2 + Bob 3 = 5 at $8.` },
    dshift: { title: 'Ch2 · Demand shifters', core: `Own price ⇒ <b>movement</b> (Qd). Else ⇒ <b>shift</b> (demand). Shifters: income (normal ↑/inferior ↓), preferences, related goods (<b>sub P↑ ⇒ D↑; comp P↑ ⇒ D↓</b>), expectations (future P↑ ⇒ D today ↑), network ↑ / congestion ↓, # & type of buyers.`,
      more: `Recession ⇒ community college D↑ (right). Expect house P↓ ⇒ D today ↓ (left). More retirees ⇒ demand ↑ (not Qd). Cheaper substitute ⇒ D↓. Printers cheap because ink = complement.` },
    supply: { title: 'Ch3 · Rational seller', core: `Sell while <b>P ≥ MC</b> (include =). Supply = MC curve, slopes ↑ (diminishing marginal product). MC = <b>variable</b> cost only; fixed (rent, equipment, made content) ignored. Market S = horizontal sum. Price-takers.`,
      more: `Tacos MC 2..8 at P=7 ⇒ 6; at P=5 ⇒ 4. Netflix bandwidth = variable. Fixed kitchen ⇒ need MORE than double workers for double output.` },
    sshift: { title: 'Ch3 · Supply shifters', core: `MC↓ ⇒ S right; MC↑ ⇒ S left. Input P↑ ⇒ S↓ · tech ↑ ⇒ S↑ · <b>sub-in-production P↑ ⇒ S↓</b> (corn↑ ⇒ soy↓) · <b>comp-in-production P↑ ⇒ S↑</b> (leather↑ ⇒ beef↑) · sellers expect P↑ ⇒ S today ↓ · more sellers ⇒ S↑.`,
      more: `Income, popularity, population shift DEMAND, never supply. Own price ⇒ movement along S. Ice cream: cream P↑ ⇒ S left.` },
    equil: { title: 'Ch4 · Equilibrium', core: `Qd = Qs. P < P* ⇒ <b>shortage</b> (Qd > Qs) ⇒ P↑. P > P* ⇒ <b>surplus</b> ⇒ P↓. Price stuck ⇒ <b>Q traded = min(Qd, Qs)</b>.`,
      more: `Hotel $150: Qd 16k, Qs 12k ⇒ 12k rented, shortage 4k, eq $175/14k. Shortage of workers ⇒ raise wage. Parking shortage ⇒ cutting price worsens it.` },
    shifts: { title: 'Ch4 · Shift signatures', core: `<b>D↑ P↑Q↑ · D↓ P↓Q↓ · S↑ P↓Q↑ · S↓ P↑Q↓</b>. Double shift: variable both push same way = certain; opposite = <b>ambiguous</b>. D↑+S↓ ⇒ P↑, Q?. D↑+S↑ ⇒ Q↑, P?.`,
      more: `P↓ & Q↓ ⇒ demand fell (e.g. income ↓). Conference cancelled ⇒ D↓. Cheaper solar tech ⇒ S↑. Students ↑ + build cost ↑ ⇒ rent ↑, Q?. EV tech + gas ↑ ⇒ Q↑, P?.` },
    elast: { title: 'Ch5 · Price elasticity', core: `<b>E = %ΔQ ÷ %ΔP</b> (Q on top). Midpoint: <b>%Δ = (new − old) ÷ avg</b>. |E|>1 elastic, =1 unit, <1 inelastic. Elastic if: substitutes, narrow, easy to compare, luxury, more time.`,
      more: `$8→$12, 1100→900: 20%/40% = <b>0.5 inelastic</b>. Café 12k→9k, $5→$6: 28.57/18.18 = 1.57. (100,10)→(80,12): 22.2/18.2 = 1.22. Elasticity ≠ slope.`, fig: figZones },
    revenue: { title: 'Ch5 · Total revenue', core: `TR = P × Q. <b>Inelastic: P & TR same direction. Elastic: opposite.</b> Unit: TR unchanged. Linear D: top half elastic, midpoint unit (TR max), bottom inelastic.`,
      more: `P = 10 − 0.5Q: $5→$6 ⇒ TR 50→48 (elastic). $1→$2 ⇒ 18→32 (inelastic).` },
    otherel: { title: 'Ch5 · Other elasticities', core: `<b>Income</b> E = %ΔQ/%ΔI: <0 inferior, 0–1 necessity, >1 luxury. <b>Cross</b> E = %ΔQx/%ΔPy: <b>+ subs, − comps</b> (KEEP SIGNS). <b>Supply</b> E = %ΔQs/%ΔP: more elastic with easy inputs & more time.`,
      more: `Income +8%, Q +20% ⇒ 2.5 luxury. Gas +25%, SUVs −10% ⇒ −0.4 comps. Bus: I −40%, Q +35% ⇒ −0.88 inferior. Tea +20%, coffee +10% ⇒ 0.5 subs. Beachfront = inelastic.` },
    tax: { title: 'Ch6 · Taxes', core: `Tax on sellers: S up by t. On buyers: D down by t. <b>Same outcome either way.</b> Wedge P<sub>B</sub> − P<sub>S</sub> = t. Buyer share = P<sub>B</sub> − P*; seller = P* − P<sub>S</sub>. <b>Inelastic (steeper) side pays more.</b> Revenue = t × Q<sub>t</sub>; DWL = ½·t·ΔQ.`,
      more: `D P=180−10Q, S P=60+5Q ⇒ Q*8, P*100; S+45 ⇒ Q 5, P<sub>B</sub> 130, P<sub>S</sub> 85 ⇒ buyers 30, sellers 15. Split = slope ratio. D more elastic than S ⇒ seller P falls MORE than buyer P rises. Fixed seating ⇒ restaurant pays more.`, fig: figTax },
    subsidy: { title: 'Ch6 · Subsidies', core: `Negative tax. To buyers: D up by s; to sellers: S down by s. Q↑, buyer price ↓, seller price ↑. <b>Inelastic side captures more.</b> s = vertical gap between curves.`,
      more: `Buyers 20→17, sellers 20→21 ⇒ s = $4, demand more inelastic.` },
    controls: { title: 'Ch6 · Price controls', core: `<b>Ceiling binds below P*</b> ⇒ shortage, Q = Qs. <b>Floor binds above P*</b> ⇒ surplus, Q = Qd. Ceiling above / floor below ⇒ <b>not binding</b>. Quota < Q* ⇒ P↑ (read D at Q<sub>max</sub>). All binding ⇒ DWL.`,
      more: `D 100−Q, S 20+Q: ceiling 40 ⇒ 20 sold, shortage 40; quota 30 ⇒ P $70. Rent control ⇒ fewer apartments. End dairy quota ⇒ lower milk price.`, fig: figCtrl },
    surplus: { title: 'Ch7 · Surplus', core: `CS = area under D, above P. PS = above S, under P. <b>△ = ½ × base × height.</b> Total surplus = CS + PS.`,
      more: `Towels: D 10→, S 2→, Q* 15, P* 6 ⇒ CS 30 + PS 30 = $60 (= ½·15·8).`, fig: figSurp },
    efficiency: { title: 'Ch7 · Efficiency & failure', core: `Efficient = max total surplus. Production: lowest MC. Allocation: highest MB. Quantity: MB = MC. <b>Efficiency (pie size) ≠ equity (division).</b> Failures: market power, externalities (− too much, + too little), info problems, irrationality, govt distortions.`,
      more: `Flu vaccines (+ externality) LEAST likely efficient. Pollution ⇒ overproduce. Used phone ⇒ info problem. “Increases total benefits” = efficiency argument.` },
    dwl: { title: 'Ch7 · Deadweight loss', core: `DWL = surplus lost when Q ≠ Q*. <b>½ × (Q* − Q) × (MB − MC at Q)</b>. Under-production: MB > MC units lost. Over-production: MC > MB units made.`,
      more: `Avocado ban 30k (Q* 40k): MB 3.00, MC 2.00 ⇒ ½·10,000·1 = $5,000. Taxes, ceilings, floors, quotas all create DWL.` },
    compadv: { title: 'Ch8 · Comparative advantage', core: `Absolute = fewer inputs. Comparative = <b>lower OC</b>. <b>TIME data: OC(X) = time X ÷ time Y. OUTPUT data: OC(X) = out Y ÷ out X.</b> Specialize by comparative adv. Can’t have comparative adv. in both.`,
      more: `Nia cake 2/1 = 2 pies, Leo 3/2 = 1.5 ⇒ Leo cakes (though slower). Pat cut 60/15 = 4 vs Alex 50/10 = 5 ⇒ Pat cuts. Argentina beef (2 vs 3 coffee). Catering: +4 trays, +4 deliveries.` },
  };

  window.CHEATS = C;
})();
