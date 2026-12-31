
(function () {
  const { TOPICS, CHAPTERS, FIG, BANK } = EC, EXT = window.EXT || {}, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CORE = EC.CORE || null; // personal build: the short hard set per chapter
  const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t])), BY_ID = Object.fromEntries([...BANK, ...EC.EXAM2, ...EC.FINAL].map((q) => [q.id, q])), GEN = Object.fromEntries(GENS.map((g) => [g.id, g]));
  const EXAM = new Date('2026-12-17T08:30:00-05:00'), DAY = 86400000, view = $('#view');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const PARTS = [['Foundations', 1, 4], ['Analyzing markets', 5, 8], ['Applications & policy', 9, 13], ['Firms & strategy', 14, 17], ['Advanced decisions', 18, 20]];

  
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } };
  const KEY = 'ec120-finals-v1', S = Object.assign({ answers: [], exams: [], done: {}, pass: {} }, get(KEY)), prefs = get('ec120-prefs') || {}, savePrefs = () => put('ec120-prefs', prefs);
  const HIST = (window.HISTORY || []).map(([id, ok, t, tp]) => ({ id, ok, t, tp }));
  const save = () => { put(KEY, S); EXT.changed && EXT.changed(); };
  function merge(o) {
    let ch = false; const k = (a) => a.t + '|' + a.id, seen = new Set(S.answers.map(k));
    (o.answers || []).forEach((a) => { if (a && a.id && !seen.has(k(a))) { S.answers.push(a); seen.add(k(a)); ch = true; } });
    const es = new Set(S.exams.map((e) => e.t)); (o.exams || []).forEach((e) => { if (!es.has(e.t)) { S.exams.push(e); ch = true; } });
    ['done', 'pass'].forEach((f) => Object.entries(o[f] || {}).forEach(([n, t]) => { if (Number.isFinite(t) && Math.abs(t) > Math.abs(S[f][n] || 0)) { S[f][n] = t; ch = true; } }));
    if (ch) { S.answers.sort((a, b) => a.t - b.t); S.exams.sort((a, b) => a.t - b.t); put(KEY, S); }
    return ch;
  }
  const passed = (n) => S.pass[n] > 0, fin = (n) => S.done[n] > 0 || passed(n);
  const tpOf = (a) => a.tp || (BY_ID[a.id] || GEN[a.id] || {}).topic;
  function record(q, ok, mode) { const a = { id: q.id, ok: ok ? 1 : 0, t: Date.now(), m: mode }; if (q.gen) { a.tp = q.topic; if (!ok) a.tr = q.trap; } while (S.answers.some((x) => x.t === a.t && x.id === a.id)) a.t++; S.answers.push(a); const c = (TOPIC[q.topic] || {}).ch; if (CORE && c && mode === 'lesson' && !fin(c) && CORE[c].every((i) => S.answers.some((x) => x.id === i))) { S.done[c] = Date.now(); const b = $('#dnb'); if (b) b.textContent = '✓ Done. Undo?'; toast(`Ch. ${c} done. That was all ${CORE[c].length} questions.`); } save(); nav(); }
  const all = () => HIST.concat(S.answers);
  function stats() {
    const st = {}, now = Date.now(); TOPICS.forEach((t) => (st[t.id] = { n: 0, rec: [], last: 0, need: CORE ? Math.min(5, coreOf(t.id).length) : 5 }));
    all().forEach((a) => { const s = st[tpOf(a)]; if (!s) return; s.n++; s.last = a.t; s.rec.push(a.ok); if (s.rec.length > 8) s.rec.shift(); });
    TOPICS.forEach((t) => { const s = st[t.id], p = S.pass[t.ch]; if (p > 0) { s.since = 0; s.sinceOk = 0; } });
    all().forEach((a) => { const t = tpOf(a), s = st[t]; if (s && s.since !== undefined && a.t > S.pass[TOPIC[t].ch]) { s.since++; s.sinceOk += a.ok; } });
    Object.values(st).forEach((s) => {
      s.acc = s.rec.length ? s.rec.reduce((x, y) => x + y, 0) / s.rec.length : 0; s.old = s.n > 0 && now - s.last > 21 * DAY;
      s.status = !s.n ? 'new' : s.acc < 0.7 ? 'weak' : s.old ? 'rusty' : s.acc >= 0.85 && s.n >= s.need ? 'solid' : 'shaky';
      s.score = !s.n ? 0 : s.acc * Math.min(1, s.n / s.need) * (s.old ? 0.6 : 1);
      if (s.since !== undefined && !(s.since > 2 && s.sinceOk / s.since < 0.7)) { s.status = 'solid'; s.score = Math.max(s.score, 0.9); s.tested = true; }
    });
    return st;
  }
  const ready = (st) => Math.round(TOPICS.reduce((s, t) => s + st[t.id].score, 0) / TOPICS.length * 100);
  function last() { const m = {}; all().forEach((a) => { const r = m[a.id] || (m[a.id] = { n: 0, wrong: 0 }); r.n++; if (!a.ok) r.wrong++; r.ok = a.ok; r.t = a.t; if (a.tr) r.tr = a.tr; }); return m; }
  const missed = () => { const l = last(); return Object.keys(l).filter((i) => !l[i].ok && (BY_ID[i] || GEN[i])); };

  
  const LBL = { new: 'not started', weak: 'weak', shaky: 'getting there', solid: 'solid', rusty: 'rusty' };
  // minutes per question with the reading in between, measured from real answer times
  function pace() { const x = all(), g = []; for (let i = 1; i < x.length; i++) { const d = (x[i].t - x[i - 1].t) / 60000; if (!['final', 'mock', 'half', 'exam2'].includes(x[i].m) && d > 0.05 && d < 12) g.push(d); } return g.length < 12 ? 1.4 : Math.min(3, Math.max(0.7, g.reduce((a, b) => a + b, 0) / g.length)); }
  const size = {}, read = {}; CHAPTERS.forEach((c) => { const h = LESSONS[c.n].html; size[c.n] = CORE ? CORE[c.n].length : (h.match(/class="inq"/g) || []).length; read[c.n] = 6 + h.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 100; });
  const full = (n, p) => Math.round((CORE ? read[n] + size[n] * Math.min(2, p) : (size[n] + 10) * p) / 5) * 5;
  function plan() {
    const st = stats(), p = pace();
    const ch = CHAPTERS.map((c) => { const ts = c.topics.map((t) => st[t]), done = fin(c.n), seen = ts.every((t) => t.n > 2), rusty = !done && seen; return { n: c.n, title: c.title, done, kind: passed(c.n) ? 'passed' : done ? 'done' : rusty ? 'refresh' : 'learn', min: done ? 0 : rusty ? Math.max(5, Math.round((CORE ? size[c.n] : 10) * p / 5) * 5) : full(c.n, p), full: full(c.n, p) }; });
    const weak = TOPICS.filter((t) => fin(t.ch) && st[t.id].status !== 'solid'), took = S.exams.some((e) => e.mode === 'final');
    const rows = [['Lessons left', ch.filter((c) => c.kind === 'learn').reduce((s, c) => s + c.min, 0), pl(ch.filter((c) => c.kind === 'learn').length, 'chapter')], ['Quick refreshers', ch.filter((c) => c.kind === 'refresh').reduce((s, c) => s + c.min, 0), pl(ch.filter((c) => c.kind === 'refresh').length, 'chapter') + (CORE ? ', hard questions only' : ', 10 questions each')], ['Drill topics that aren’t solid', Math.round(weak.length * (CORE ? 2 : 5) * p / 5) * 5, pl(weak.length, 'topic')], ['Practice Final + review', took ? 0 : 150, took ? 'done' : '80 questions, then fix misses'], ['Print the cheat sheet and skim it', 20, '']];
    return { ch, rows, total: rows.reduce((s, r) => s + r[1], 0), pace: p, real: p !== 1.4 };
  }
  const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const hm = (m) => (m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h${Math.round(m % 60) ? ' ' + Math.round(m % 60) + ' min' : ''}`);
  const left = () => { const ms = EXAM - Date.now(), h = Math.floor(ms / 3600000); return ms <= 0 ? 'Exam time has passed' : h < 48 ? `${h} hours to go` : `${Math.floor(h / 24)} days, ${h % 24} hours to go`; };

  
  const an = (s) => s.replace(/\b([Aa]) (8\d?|11|18)%/g, '$1n $2%');
  const topOf = (id) => (BY_ID[id] || GEN[id]).topic, coreOf = (t) => CORE[TOPIC[t].ch].filter((i) => topOf(i) === t);
  function inst(id) { if (BY_ID[id]) return Object.assign({}, BY_ID[id]); const [gid, want] = id.split('@'), g = GEN[gid]; let r = g.make(); for (let k = 0; want && r.topic !== want && k < 60; k++) r = g.make(); const q = Object.assign({ id: gid, src: 'Fresh numbers · ' + g.name, gen: true }, r); q.topic = r.topic || g.topic; q.q = an(q.q); return q; }
  const figH = (q) => (!q.fig ? '' : FIG[q.fig] ? FIG[q.fig]() : q.fig);
  function feedback(card, q, pick) {
    const ok = pick === q.a, let_ = 'ABCDEF'[q._o.indexOf(q.a)]; card.classList.add(ok ? 'right' : 'wrong');
    $$('.opt', card).forEach((x) => { const i = +x.dataset.i; x.disabled = true; if (i === q.a) x.classList.add('correct'); if (i === pick && !ok) x.classList.add('incorrect'); });
    const fb = $('.fb', card); fb.hidden = false; fb.innerHTML = `<p class="verdict">${ok ? 'Correct' : (pick == null ? 'Left blank' : 'Not quite') + '. The answer is ' + let_}</p><div class="why">${q.why}</div>${q.trap ? `<p class="traptxt"><span class="hand">Remember</span> ${q.trap}</p>` : ''}`;
    EXT.after && EXT.after(fb, q, pick);
  }
  function qcard(host, q, o) {
    q._o = q._o || (q.ns ? q.ch.map((_, i) => i) : shuffle(q.ch.map((_, i) => i)));
    host.innerHTML = `<div class="qcard"><div class="qmeta"><span class="src">${esc(q.src || '')}</span><a class="tp" href="#ch${TOPIC[q.topic].ch}">${o.hide ? '' : `Ch ${TOPIC[q.topic].ch} · ${esc(TOPIC[q.topic].name)}`}</a></div><div class="qtext">${q.q}</div>${q.fig ? `<div class="qfig">${figH(q)}</div>` : ''}<div class="opts" role="group" aria-label="Answer choices">${q._o.map((i, k) => `<button class="opt" type="button" data-i="${i}"><span class="let">${'ABCDEF'[k]}</span><span class="ot">${q.ch[i]}</span></button>`).join('')}</div><div class="fb" hidden></div></div>`;
    const card = host.firstElementChild; let done = false;
    $$('.opt', card).forEach((b) => (b.onclick = () => {
      if (done) return; const i = +b.dataset.i; o.pick && o.pick(i);
      if (!o.reveal) { $$('.opt', card).forEach((x) => x.classList.toggle('picked', x === b)); return; }
      done = true; feedback(card, q, i); record(q, i === q.a, o.mode); EXT.now && EXT.now({ question: q, pick: i, mode: o.mode }); o.done && o.done(i === q.a);
    }));
    return card;
  }

  
  const bankFor = (t) => BANK.filter((q) => q.topic === t).map((q) => q.id), gensFor = (t) => GENS.filter((g) => g.topic === t || (g.id === 'g-which' && t === 'sshift')).map((g) => (g.id === 'g-which' ? 'g-which@' + t : g.id));
  function pickFor(t, used, l) {
    const b = bankFor(t).filter((i) => !used.has(i)), g = gensFor(t), w = b.filter((i) => l[i] && !l[i].ok), f = b.filter((i) => !l[i]);
    if (w.length && Math.random() < 0.8) return rnd(w); if (g.length && (Math.random() < 0.35 || !b.length)) return rnd(g); if (f.length) return rnd(f);
    return b.length ? b.sort((x, y) => l[x].t - l[y].t)[0] : g.length ? rnd(g) : null;
  }
  function pool(kind, arg) {
    const l = last(), used = new Set(), out = [], take = (t) => { const i = pickFor(t, used, l); if (!i) return 0; if (BY_ID[i]) used.add(i); out.push(i); return 1; }, per = (from, to, n) => { for (let c = from; c <= to; c++) { const ts = shuffle(CHAPTERS[c - 1].topics); for (let k = 0, g = 0; g < n && k < 40; k++) g += take(ts[k % ts.length]); } };
    if (CORE && kind === 'topic') { const c = coreOf(arg).filter((i) => !(l[i] && l[i].ok)); if (c.length) return shuffle(c); for (let i = 0; i < 4; i++) take(arg); }
    else if (CORE && (kind === 'chapter' || kind === 'check')) return shuffle(CORE[arg]);
    else if (kind === 'topic') for (let i = 0; i < 8; i++) take(arg);
    else if (kind === 'chapter') { const ts = CHAPTERS[arg - 1].topics; for (let i = 0; i < 10; i++) take(ts[i % ts.length]); }
    else if (kind === 'smart') { const st = stats(), w = TOPICS.map((t) => ({ id: t.id, w: 1.1 - st[t.id].score + (st[t.id].status === 'weak' ? 0.6 : 0) + (fin(t.ch) ? 0.3 : 0) })); for (let i = 0; i < 15; i++) { let r = Math.random() * w.reduce((s, x) => s + x.w, 0); take((w.find((x) => (r -= x.w) <= 0) || w[0]).id); } }
    else if (kind === 'final') { per(1, 8, 4); return shuffle(out.concat(EC.FINAL.map((q) => q.id))); }
    else if (kind === 'mock') { per(1, 20, 4); return shuffle(out); }
    else if (kind === 'half') { per(1, 20, 2); return shuffle(out); }
    else if (kind === 'check') { per(arg, arg, 8); return shuffle(out); }
    else if (kind === 'midcheck') { per(1, 8, 6); return shuffle(out); }
    else if (kind === 'new') { per(9, 20, 2); return shuffle(out); }
    else if (kind === 'exam2') return EC.EXAM2.map((q) => q.id);
    else if (kind === 'missed') return shuffle(missed());
    else if (kind === 'rapid') return shuffle([...Array(15)].map((_, i) => ['g-which', 'g-pq', 'g-double'][i % 3]));
    return out;
  }
  const MODES = [
    { k: 'midcheck', t: 'Test out of Ch. 1–8', d: '48 questions, 6 per chapter, no timer, answers at the end. Get 5 of 6 in a chapter and it’s marked as passed. About 45 minutes.', exam: 1 },
    { k: 'smart', t: 'Smart practice', d: '15 questions aimed at your weakest topics. Re-asks what you got wrong.', rec: 1 },
    { k: 'final', t: 'Practice Final: 80 questions, 2 hours', d: 'The real format. 4 questions per chapter. The 48 on Ch. 9–20 are reserved, so you won’t see them anywhere else first.', min: 120 },
    { k: 'mock', t: 'Mock final: 80 random questions, 2 hours', d: '4 per chapter from the whole bank, different every time.', min: 120 },
    { k: 'half', t: 'Half mock: 40 questions, 1 hour', d: '2 per chapter. Good when you’re short on time.', min: 60 },
    { k: 'new', t: 'After-midterm sprint', d: '24 questions on Ch. 9–20, with answers as you go.' },
    { k: 'missed', t: 'Redo my mistakes', d: 'Every question you got wrong the last time you saw it.' },
    { k: 'rapid', t: 'Shift or movement? Rapid fire', d: '15 quick scenarios: which curve moves, and what happens to P and Q.' },
    { k: 'exam2', t: 'Ch. 1–8 exam: 40 questions, 1 hour', d: 'A full test of the first half of the course.', min: 60 },
  ];

  
  let ses = null, tick = null; const SAVED = 'ec120-finals-exam';
  function start(kind, arg, label, custom) {
    const qs = custom || pool(kind, arg).map(inst); if (!qs.length) return toast(kind === 'missed' ? 'No mistakes to redo right now.' : 'Nothing to practise here yet.');
    const m = MODES.find((x) => x.k === kind) || {};
    ses = { kind, arg, label: label || m.t, i: 0, qs, picks: [], flag: {}, res: [], exam: !!(m.min || m.exam || kind === 'check'), end: m.min ? Date.now() + m.min * 60000 : 0 };
    if (location.hash !== '#practice') location.hash = 'practice'; else render(); scrollTo(0, 0);
  }
  const keep = () => ses && ses.exam && put(SAVED, ses);
  function run() {
    const s = ses, q = s.qs[s.i]; clearInterval(tick);
    view.innerHTML = `<div class="run"><div class="runbar"><button class="btn ghost" id="quit" type="button">← ${s.exam ? 'Pause' : 'Quit'}</button><span class="runlbl">${esc(s.label)}</span><span class="runct">${s.i + 1} / ${s.qs.length}</span>${s.end || s.left ? '<span class="timer" id="timer"></span>' : ''}</div><div class="prog"><span style="width:${s.i / s.qs.length * 100}%"></span></div><div id="qhost"></div>
      <div class="runnav">${s.exam ? `<button class="btn ghost" id="flag" type="button">${s.flag[s.i] ? '★ Flagged' : '☆ Flag for later'}</button><button class="btn ghost" id="prev" type="button" ${s.i ? '' : 'disabled'}>Previous</button>` : ''}<button class="btn" id="next" type="button" ${s.exam || s.res[s.i] !== undefined ? '' : 'disabled'}>${s.i === s.qs.length - 1 ? (s.exam ? 'Finish' : 'See results') : 'Next question'}</button></div>
      <p class="kbd">Keys: 1–4 or A–D to answer, Enter for next</p>${s.exam ? `<div class="qgrid">${s.qs.map((_, k) => `<button type="button" data-g="${k}" class="${k === s.i ? 'cur ' : ''}${s.picks[k] != null ? 'ans ' : ''}${s.flag[k] ? 'flg' : ''}" aria-label="Question ${k + 1}">${k + 1}</button>`).join('')}</div><div id="conf"></div>` : ''}</div>`;
    const card = qcard($('#qhost'), q, { mode: s.kind, reveal: !s.exam, hide: s.exam, pick: (i) => { s.picks[s.i] = i; keep(); if (s.exam) $$('.qgrid button')[s.i].classList.add('ans'); }, done: (ok) => { s.res[s.i] = ok; const n = $('#next'); n.disabled = false; n.focus({ preventScroll: true }); } });
    if (s.exam && s.picks[s.i] != null) $$('.opt', card).forEach((x) => x.classList.toggle('picked', +x.dataset.i === s.picks[s.i]));
    EXT.now && EXT.now({ question: q, pick: null, mode: s.kind, exam: s.exam, at: `${s.i + 1} of ${s.qs.length}` });
    const go = (k) => { s.i = k; keep(); run(); scrollTo(0, 0); };
    $('#quit').onclick = () => { if (s.exam) { if (s.end) s.left = s.end - Date.now(); keep(); } ses = null; render(); };
    $('#next').onclick = () => { if (s.i < s.qs.length - 1) return go(s.i + 1); if (!s.exam) return finish(); const b = s.qs.filter((_, k) => s.picks[k] == null).length; $('#conf').innerHTML = `<div class="rule">${b ? `<b>${b} blank.</b> The exam instructions don’t mention a penalty for wrong answers, so guess. ` : 'All answered. '}<button class="btn" id="sub" type="button">Submit exam</button></div>`; $('#sub').onclick = finish; $('#sub').scrollIntoView({ block: 'nearest' }); };
    if (!s.exam) return;
    $('#prev').onclick = () => go(s.i - 1); $('#flag').onclick = () => { s.flag[s.i] = !s.flag[s.i]; keep(); run(); }; $$('[data-g]').forEach((b) => (b.onclick = () => go(+b.dataset.g)));
    keep(); if (!s.end) return;
    const up = () => { const ms = Math.max(0, s.end - Date.now()), e = $('#timer'); if (!e || ses !== s) return clearInterval(tick); e.textContent = Math.floor(ms / 60000) + ':' + String(Math.floor(ms % 60000 / 1000)).padStart(2, '0'); e.classList.toggle('low', ms < 300000); if (!ms) finish(); }; tick = setInterval(up, 1000); up();
  }
  function finish() {
    const s = ses; if (!s) return; clearInterval(tick); if (s.exam) { s.qs.forEach((q, i) => { s.res[i] = s.picks[i] === q.a; record(q, s.res[i], s.kind); }); put(SAVED, null); }
    const by = {}; s.qs.forEach((q, i) => { const b = by[q.topic] || (by[q.topic] = [0, 0]); b[1]++; if (s.res[i]) b[0]++; });
    const score = s.res.filter(Boolean).length, n = s.qs.length, p = Math.round(score / n * 100); S.exams.push({ t: Date.now(), mode: s.kind, label: s.label, score, total: n, by }); save();
    let verdict = ''; if (s.kind === 'check' || s.kind === 'midcheck') {
      const cs = {}; s.qs.forEach((q, i) => { const c = TOPIC[q.topic].ch, x = cs[c] || (cs[c] = { ok: 0, n: 0, miss: new Set() }); x.n++; s.res[i] ? x.ok++ : x.miss.add(TOPIC[q.topic].name); });
      const list = Object.entries(cs).map(([c, x]) => { const ok = x.n - x.ok <= 1; S.pass[c] = ok ? Date.now() : -Date.now(); return [c, x, ok]; }); const got = list.filter((x) => x[2]).length; save(); nav();
      verdict = `<section class="sec vd"><h2>${list.length === 1 ? (got ? 'Passed. You’ve still got it.' : 'Not yet. Relearn this one.') : `You tested out of ${got} of ${list.length} chapters`}</h2><table class="mini-t">${list.map(([c, x, ok]) => `<tr><td><span class="pill ${ok ? 'on' : 'out'}">${ok ? 'Passed' : 'Relearn'}</span></td><td><a href="#ch${c}">Ch ${c} ${esc(CHAPTERS[c - 1].title)}</a>${ok ? '' : `<br><span class="muted">Missed: ${[...x.miss].map(esc).join(', ')}</span>`}</td><td class="num">${x.ok}/${x.n}</td><td class="num">${ok ? 'saved ' + full(+c, pace()) + ' min' : full(+c, pace()) + ' min'}</td></tr>`).join('')}</table>${got ? '<p class="muted">Passed chapters are out of your time left. They go back on the list if you start missing their questions.</p>' : ''}</section>`;
    }
    const rows = Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
    view.innerHTML = `<div class="results"><div class="res-hero"><div class="ring" style="--p:${p}"><span>${p}%</span></div><div><h2>${score} of ${n} correct</h2><p class="muted">${esc(s.label)}</p><p>${p === 100 ? 'Perfect.' : 'Your misses are now in “Redo my mistakes” and on your cheat sheet.'}</p></div></div>${verdict}
      <div class="btnrow"><button class="btn" id="redo" type="button">Redo my mistakes</button><button class="btn ghost" id="again" type="button">Go again</button><a class="btn ghost" href="#cheat">Updated cheat sheet</a></div>
      <h3>By topic, weakest first</h3><div class="bytopic">${rows.map(([t, [o, m]]) => `<div class="bt"><a href="#ch${TOPIC[t].ch}">Ch ${TOPIC[t].ch} · ${esc(TOPIC[t].name)}</a><span class="bar"><i style="width:${o / m * 100}%" class="${o === m ? 'ok' : o / m >= 0.5 ? 'mid' : 'bad'}"></i></span><b>${o}/${m}</b></div>`).join('')}</div><h3>What you missed</h3><div id="rev"></div></div>`;
    const rv = $('#rev'); s.qs.forEach((q, i) => { if (s.res[i]) return; const b = document.createElement('div'); b.className = 'inq'; rv.appendChild(b); feedback(qcard(b, q, { reveal: false }), q, s.picks[i] ?? null); }); if (!rv.children.length) rv.innerHTML = '<p class="muted">Nothing.</p>';
    $('#again').onclick = () => start(s.kind, s.arg, s.label, s.kind === 'custom' ? s.qs.map((q) => Object.assign({}, q, { _o: null })) : null); $('#redo').onclick = () => start('missed'); ses = null; scrollTo(0, 0);
  }
  document.addEventListener('keydown', (e) => {
    if (!$('.run') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(), i = '1234'.includes(k) ? '1234'.indexOf(k) : 'abcd'.indexOf(k), o = $$('#qhost .opt');
    if (k.length === 1 && i >= 0 && o[i]) { o[i].click(); e.preventDefault(); } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const n = $('#next'); if (n && !n.disabled) { n.click(); e.preventDefault(); } }
  });

  
  const route = () => location.hash.slice(1) || 'home';
  function home() {
    const st = stats(), rd = ready(st), P = plan(), tried = [1, 2, 3, 4, 5, 6, 7, 8].some((n) => S.pass[n]), old = P.ch.slice(0, 8).filter((c) => c.min), nx = (tried ? null : P.ch.find((c) => c.n > 8 && c.kind === 'learn')) || P.ch.find((c) => c.kind === 'learn') || P.ch.find((c) => c.kind === 'refresh'), rec = S.exams.slice(-5).reverse(), dl = Math.max(0.2, (EXAM - Date.now()) / DAY);
    view.innerHTML = `<div class="home"><header class="hero"><div class="hero-l"><p class="when">Final exam: Thu, Dec 17, 8:30 am. ${left()}.</p><h1>All 20 chapters,<br>graph by graph.</h1><p class="lede">80 questions, 2 hours, one double-sided sheet. Learn a chapter, play with its graphs, then drill until its bars turn green.</p>
      <div class="btnrow">${nx ? `<a class="btn" href="#ch${nx.n}">${nx.kind === 'learn' ? 'Continue' : 'Refresh'}: Ch. ${nx.n} ${esc(nx.title)}</a>` : '<button class="btn" data-mode="final" type="button">Take the Practice Final</button>'}<button class="btn ghost" data-mode="smart" type="button">Smart practice</button></div></div>
      <div class="hero-r"><div class="ring big" style="--p:${rd}"><span>${rd}%</span></div><p class="ring-cap">Exam readiness<br><span class="muted">${S.answers.length} answers ${HIST.length ? 'since the midterm' : 'so far'}</span></p></div></header>${EXT.home ? EXT.home() : ''}
      ${old.length ? `<section class="sec chk"><div><h2>${tried ? `${old.length} midterm chapter${old.length > 1 ? 's' : ''} left to pass` : 'Still remember the midterm material?'}</h2><p>${tried ? 'Relearn a chapter, then take its own short check.' : `Prove it and skip it. 48 questions, about 45 minutes. Get 5 of 6 in a chapter and it counts as passed. That could save you up to <b>${hm(old.reduce((a, c) => a + c.min, 0))}</b>.`}</p></div><div class="btnrow"><button class="btn" data-mode="midcheck" type="button">${tried ? 'Retest all 8' : 'Test out of Ch. 1–8'}</button>${old.map((c) => `<button class="chip" data-check="${c.n}" type="button">Ch ${c.n}</button>`).join('')}</div></section>` : ''}
      <section class="sec plan"><div class="sec-h"><h2>Time left to finish: about ${hm(P.total)}</h2><p class="muted">${!P.real ? 'Assumes 1.4 minutes per question, reading included. It switches to your real pace as you go.' : `Based on your real pace: ${P.pace.toFixed(1)} minutes per question, reading included.`}</p></div>
        <table class="mini-t">${P.rows.filter((r) => r[1]).map((r) => `<tr><td>${r[0]}</td><td class="muted">${r[2]}</td><td class="num">${hm(r[1])}</td></tr>`).join('')}</table><p>${P.total / dl / 60 > 0.2 ? `That’s about <b>${hm(Math.round(P.total / Math.max(1, Math.ceil(dl - 0.35)) / 10) * 10)} a day</b> until the exam.` : ''}</p>
        <details><summary>Chapter by chapter</summary><table class="mini-t">${P.ch.map((c) => `<tr class="${c.done ? 'dn' : ''}"><td><label class="ck"><input type="checkbox" data-done="${c.n}" id="dn${c.n}" ${c.done ? 'checked' : ''} ${c.kind === 'passed' ? 'disabled' : ''}> Ch ${c.n} ${esc(c.title)}</label></td><td class="muted">${{ done: 'done', passed: 'passed the check', refresh: 'refresh', learn: 'learn' }[c.kind]}</td><td class="num">${c.done ? '✓' : c.min + ' min'}</td></tr>`).join('')}</table></details></section>
      <section><div class="sec-h"><h2>Topic mastery</h2><p class="muted">From your last 8 answers per topic. “Rusty” means you haven’t practised it in 3 weeks. Click a topic to drill it.</p></div>${PARTS.map(([t, a, b]) => `<h3 class="part">${t} <span class="muted">${(() => { const m = P.ch.slice(a - 1, b).reduce((x, c) => x + c.min, 0); return m ? 'about ' + hm(m) : 'finished'; })()}</span></h3><div class="mastery">${CHAPTERS.slice(a - 1, b).map((c) => `<div class="mch"><a class="mch-h" href="#ch${c.n}"><span class="chn">Ch ${c.n}</span><span>${esc(c.title)}</span><span class="tm">${fin(c.n) ? '✓' : P.ch[c.n - 1].min + ' min'}</span></a>${c.topics.map((x) => { const s = st[x]; return `<button class="mt ${s.status}" data-drill="${x}" type="button"><span class="mtn">${esc(TOPIC[x].name)}</span><span class="bar"><i style="width:${Math.round(s.score * 100)}%"></i></span><span class="mts">${s.n ? Math.round(s.acc * 100) + '%, ' : ''}${s.tested && s.status === 'solid' ? 'tested out' : LBL[s.status]}</span></button>`; }).join('')}</div>`).join('')}</div>`).join('')}</section>
      ${rec.length ? `<section><h2>Recent sessions</h2><ul class="recent">${rec.map((e) => `<li><b>${e.score}/${e.total}</b> ${esc(e.label || (MODES.find((m) => m.k === e.mode) || {}).t || e.mode)} <span class="muted">${new Date(e.t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span></li>`).join('')}</ul></section>` : ''}</div>`;
    $$('[data-done]').forEach((b) => (b.onchange = () => setDone(+b.dataset.done, b.checked)));
    const d = $('details'); d.open = !!prefs.planOpen; d.ontoggle = () => { prefs.planOpen = d.open; savePrefs(); };
  }
  function setDone(n, v) { S.done[n] = v ? Date.now() : -Date.now(); save(); render(); }
  function lesson(n) {
    const c = CHAPTERS[n - 1], l = LESSONS[n], st = stats(), used = new Set();
    view.innerHTML = `<article class="lesson"><header class="l-head"><p class="muted">Chapter ${n} of 20. About ${full(n, pace())} minutes: ${size[n]} ${CORE ? 'hard questions, one per idea. Answer them all and the chapter is done.' : 'questions inside the lesson, then a 10-question drill.'}</p><h1>${esc(c.title)}</h1><p class="examnote">${esc(l.exam)}</p><div class="chips">${c.topics.map((t) => `<span class="tchip ${st[t].status}">${esc(TOPIC[t].name)}: ${st[t].n ? Math.round(st[t].acc * 100) + '%' + (st[t].old ? ', rusty' : '') : 'new'}</span>`).join('')}</div><div class="btnrow"><button class="btn ghost" data-check="${n}" type="button">${passed(n) ? '✓ Passed. Retake the check' : `Know this already? ${CORE ? 'Skip to the ' + size[n] + ' questions' : 'Take the 8-question check'}`}</button></div></header><div class="l-body">${l.html}</div>
      <footer class="l-foot"><button class="btn${CORE ? ' ghost' : ''}" id="dch" type="button">${CORE ? `Redo the ${size[n]} questions` : 'Drill this chapter (10 questions)'}</button><button class="btn ghost" id="dnb" type="button">${S.done[n] > 0 ? '✓ Done. Undo?' : 'Mark chapter done'}</button>${n < 20 ? `<a class="btn ghost" href="#ch${n + 1}">Next: Ch. ${n + 1} ${esc(CHAPTERS[n].title)} →</a>` : '<a class="btn ghost" href="#practice">Go to practice →</a>'}</footer></article>`;
    l.init(view);
    if (CORE) { // keep the short set: each question stays in its spot, or takes a freed spot on the same topic
      const want = new Set(CORE[n]), free = [], seen = new Set();
      $$('.inq', view).forEach((e) => { const i = e.dataset.q; if (want.has(i) && !seen.has(i)) seen.add(i); else free.push(e); });
      const tail = CORE[n].filter((i) => !seen.has(i)).filter((i) => { const k = free.findLastIndex((e) => BY_ID[e.dataset.q] && BY_ID[e.dataset.q].topic === topOf(i)); if (k < 0) return true; free.splice(k, 1)[0].dataset.q = i; return false; });
      free.forEach((e) => e.remove()); if (tail.length) $('.l-body', view).insertAdjacentHTML('beforeend', `<section class="sec"><h3>Last questions</h3>${tail.map((i) => `<div class="inq" data-q="${i}"></div>`).join('')}</section>`);
      $$('.inq', view).forEach((e) => qcard(e, inst(e.dataset.q), { mode: 'lesson', reveal: true }));
    } else $$('.inq', view).forEach((e) => { let id = e.dataset.q; if (!BY_ID[id] || used.has(id)) { const t = (EC.SWAP || {})[id], o = t && shuffle(bankFor(t)).find((i) => !used.has(i)); id = o || (t && shuffle(gensFor(t)).find((i) => !used.has(i))); if (!id) return e.remove(); } used.add(id); qcard(e, inst(id), { mode: 'lesson', reveal: true }); });
    $$('.worked', view).forEach((w) => { const li = $$('.steps li', w), b = $('.nextstep', w); li.forEach((x, i) => (x.hidden = i > 0)); b.onclick = () => { const h = li.find((x) => x.hidden); if (h) h.hidden = false; b.hidden = !li.some((x) => x.hidden); }; });
    $('#dch').onclick = () => start('chapter', n, `Ch. ${n}${CORE ? '' : ' drill'}: ${c.title}`); $('#dnb').onclick = () => setDone(n, !(S.done[n] > 0));
  }
  function practice() {
    if (ses) return run(); const sv = get(SAVED), P = missed().length;
    view.innerHTML = `<div class="practice"><h1>Practice</h1>${sv ? `<div class="rule"><b>${esc(sv.label)}</b> is paused at question ${sv.i + 1}. <button class="btn" id="res" type="button">Resume</button> <button class="btn ghost" id="drop" type="button">Discard</button></div>` : ''}${EXT.practice ? EXT.practice() : ''}
      <div class="modes">${MODES.map((m) => `<button class="mode${m.rec ? ' rec' : ''}" data-mode="${m.k}" type="button"><span class="mt-t">${esc(m.t)}${m.k === 'missed' && P ? ` <em>${P}</em>` : ''}</span><span class="mt-d">${esc(m.d)}</span></button>`).join('')}</div>
      <h2>Drill one topic</h2>${PARTS.map(([t, a, b]) => `<h3 class="part">${t}</h3><div class="topicgrid">${CHAPTERS.slice(a - 1, b).map((c) => c.topics.map((x) => `<button class="tbtn" data-drill="${x}" type="button"><span class="chn">Ch ${c.n}</span>${esc(TOPIC[x].name)}</button>`).join('')).join('')}</div>`).join('')}</div>`;
    if (sv) { $('#res').onclick = () => { ses = sv; if (sv.left) { ses.end = Date.now() + sv.left; ses.left = 0; } render(); }; $('#drop').onclick = () => { put(SAVED, null); render(); }; }
    EXT.practiceInit && EXT.practiceInit();
  }

  
  const CSS = `.page{width:8.5in;height:11in;padding:.2in .22in;box-sizing:border-box;columns:4;column-gap:.1in;column-fill:auto;overflow:hidden;background:#fff;color:#000;font-family:"Archivo Narrow","Arial Narrow",Arial,sans-serif;font-size:var(--fs,7pt);line-height:1.16;-webkit-print-color-adjust:exact;print-color-adjust:exact}.page *{box-sizing:border-box}.page .ph{column-span:all;display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.2pt solid #000;margin:0 0 .04in;padding-bottom:.015in}.page .ph b{font-size:1.35em}.page .blk{break-inside:avoid;margin:0 0 .038in;padding:.012in .035in .02in;border-left:2pt solid #8a94a6}.page h5{margin:0;font-size:1.04em;font-weight:700;font-family:inherit;line-height:1.16}.page .blk p{margin:0}.page .more{margin-top:.01in!important;color:#2b2b2b}.page .weak,.page .shaky{background:#fff1a6;border-left-color:#c97a00}.page .traps{border-left-color:#d6283d;background:#ffecee}.page .coach{border-left-color:#0f7a4a;background:#eaf7ef}.page ul{margin:0;padding-left:1em}.page sub{font-size:.72em;line-height:0}.page .cf{width:1.45in;margin:.01in auto}.page svg{display:block;width:100%;height:auto}.page .gridl,.page .tick,.page .axlbl{display:none}.page .axis{stroke:#000;stroke-width:1}.page .ln{fill:none;stroke-linecap:round}.page .dash{stroke-dasharray:4 3}.page .k-d{stroke:#1f5fd1;fill:#1f5fd1}.page .k-s{stroke:#d6283d;fill:#d6283d}.page .k-n{stroke:#000;fill:#000}.page .k-a{stroke:#c27400;fill:#c27400}.page .k-g{stroke:#0e7a4a;fill:#0e7a4a}.page .pt{stroke:none}.page .lbl,.page .note,.page .arealbl,.page .ptl{font:600 10px Arial,sans-serif;fill:#000;stroke:none;font-style:normal}.page .f-cs{fill:rgba(31,95,209,.22)}.page .f-ps{fill:rgba(214,40,61,.2)}.page .f-dwl{fill:rgba(242,183,5,.65)}.page .f-tax{fill:rgba(124,58,237,.22)}.page .ln,.page .axis,.page .arw{fill:none}`;
  { const e = document.createElement('style'); e.textContent = CSS; document.head.appendChild(e); }
  function blocks(st, exp) {
    const out = [], l = last(), tr = [], seen = new Set(), ids = Object.keys(l).filter((i) => l[i].wrong && (!l[i].ok || l[i].wrong > 1)).sort((a, b) => l[b].t - l[a].t);
    for (const i of ids) { const t = l[i].tr ? String(l[i].tr).replace(/<[^>]*>/g, '').replace(/</g, '&lt;') : (BY_ID[i] || {}).trap; if (t && !seen.has(t) && tr.length < 10) { tr.push(t); seen.add(t); } }
    if (EXT.cheat) { const c = EXT.cheat(); if (c) out.push(c); } if (tr.length) out.push(`<div class="blk traps"><h5>My traps</h5><ul>${tr.map((t) => `<li>${t}</li>`).join('')}</ul></div>`);
    TOPICS.forEach((t) => { const c = CHEATS[t.id], s = st[t.id].status; out.push(`<div class="blk ${prefs.detail === 'full' || prefs.detail === 'compact' ? '' : s}"><h5>${esc(c.title)}</h5><p>${c.core}</p>${exp.has(t.id) ? (c.fig ? `<div class="cf">${c.fig()}</div>` : '') + (c.more ? `<p class="more">${c.more}</p>` : '') : ''}</div>`); });
    return out;
  }
  function fit(bl, sides, fs) {
    const M = $('#measure'); M.innerHTML = ''; const pg = [], mk = () => { const p = document.createElement('div'); p.className = 'page'; p.style.setProperty('--fs', fs + 'pt'); p.innerHTML = `<div class="ph"><b>EC120 Final, Ch 1–20</b><span>Side ${pg.length + 1}</span></div>`; M.appendChild(p); pg.push(p); return p; }; let p = mk(), i = 0;
    while (i < bl.length) { let lo = i, hi = bl.length; const h = p.innerHTML; while (lo < hi) { const m = Math.ceil((lo + hi) / 2); p.innerHTML = h + bl.slice(i, m).join(''); if (p.scrollWidth > p.clientWidth + 2) hi = m - 1; else lo = m; } p.innerHTML = h + bl.slice(i, lo).join(''); if (lo === i) return null; i = lo; if (i < bl.length) { if (pg.length >= sides) return null; p = mk(); } }
    return pg.map((x) => x.outerHTML);
  }
  function build() {
    const st = stats(), sides = prefs.sides || 2, rank = { weak: 0, shaky: 1, new: 2, rusty: 3, solid: 4 }, ord = TOPICS.slice().sort((a, b) => rank[st[a.id].status] - rank[st[b.id].status] || st[a.id].score - st[b.id].score).map((t) => t.id), N = ord.length;
    const size = (ids) => { for (let f = 9; f >= 5.5; f -= 0.25) { const r = fit(blocks(st, new Set(ids)), sides, f); if (r) return { r, f }; } return null; };
    if (prefs.detail === 'full') { const x = size(ord); if (x) return { ...x, n: N }; } if (prefs.detail === 'compact') { const x = size([]); return x && { ...x, n: 0 }; }
    let lo = 0, hi = N; while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (fit(blocks(st, new Set(ord.slice(0, m))), sides, 7)) lo = m; else hi = m - 1; }
    const x = size(ord.slice(0, lo)); return x && { ...x, n: lo };
  }
  let html = '';
  function cheat() {
    const seg = (k, o, d) => `<div class="seg">${o.map(([v, t]) => `<button class="chip ${(prefs[k] || d) === v ? 'sel' : ''}" data-${k}="${v}" type="button">${t}</button>`).join('')}</div>`;
    view.innerHTML = `<div class="cheat"><h1>Your cheat sheet</h1><p class="lede">One 8.5 × 11 sheet, both sides allowed. It rebuilds from your answers: shaky topics are yellow and get worked examples, and your mistakes become the red box.</p><div class="cheat-ctl">${seg('sides', [[2, '2 sides'], [1, '1 side']], 2)}${seg('detail', [['auto', 'Adapt to me'], ['full', 'Everything'], ['compact', 'Rules only']], 'auto')}<button class="btn" id="dl" type="button">${EXT.download ? 'Download to print' : 'Print'}</button><span id="dlm" class="muted"></span></div><section class="sec chk"><div><h2>LaTeX version</h2><p>A typeset two-sided sheet with all 20 chapters and graphs. Open it in Overleaf to edit it, or print the PDF.</p></div><div class="btnrow"><a class="btn" target="_blank" rel="noopener" href="https://www.overleaf.com/docs?snip_uri=${encodeURIComponent((window.ART_URL ? 'https://ec120-finals.vercel.app/' : new URL('.', location.href).href) + 'cheat-sheet.tex')}&engine=pdflatex">Open in Overleaf</a><a class="btn ghost" target="_blank" rel="noopener" href="${(window.ART_URL ? 'https://ec120-finals.vercel.app/' : new URL('.', location.href).href) + 'cheat-sheet.pdf'}">Open the PDF</a></div></section><h2>Your adaptive version</h2><p class="muted" id="fn">Laying out…</p><div class="sheets" id="sh"></div></div>`;
    $$('[data-sides]').forEach((b) => (b.onclick = () => { prefs.sides = +b.dataset.sides; savePrefs(); cheat(); })); $$('[data-detail]').forEach((b) => (b.onclick = () => { prefs.detail = b.dataset.detail; savePrefs(); cheat(); }));
    document.fonts.load('7pt "Archivo Narrow"').catch(() => {}).then(() => setTimeout(() => { if (!$('#sh')) return; const b = build(); if (!b) { $('#fn').textContent = 'This doesn’t fit on one side. Choose 2 sides or Rules only.'; return; } html = b.r.join(''); $('#sh').innerHTML = b.r.map((p) => `<div class="sheetwrap">${p}</div>`).join(''); $('#fn').textContent = `${b.r.length} side${b.r.length > 1 ? 's' : ''} at ${b.f} pt. ${b.n} of ${TOPICS.length} topics include examples.`; scale(); $('#measure').innerHTML = ''; }, 30));
    $('#dl').onclick = async () => { if (!html) return; const doc = `<!doctype html><html><head><meta charset="utf-8"><title>EC120 cheat sheet</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@400;600;700&display=swap"><style>@page{size:letter;margin:0}html,body{margin:0;background:#fff}.page{break-after:page}.page:last-child{break-after:auto}${CSS}</style></head><body>${html}</body></html>`;
      if (EXT.download) { $('#dlm').textContent = await EXT.download('EC120-final-cheat-sheet.html', doc); return; }
      const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; f.srcdoc = doc; f.onload = () => { f.contentDocument.fonts.ready.then(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }); }; document.body.appendChild(f); $('#dlm').textContent = 'In the print window: Letter, 100% scale, both sides.'; };
  }
  const scale = () => $$('.sheetwrap').forEach((w) => { const k = Math.min(1, w.clientWidth / 816), p = w.firstElementChild; p.style.transform = `scale(${k})`; p.style.transformOrigin = 'top left'; w.style.height = 1056 * k + 'px'; });
  addEventListener('resize', scale);

  
  function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => (e.hidden = true), 3200); }
  function nav() { const st = stats(), pc = plan().ch; $$('[data-nc]').forEach((a) => { const c = CHAPTERS[a.dataset.nc - 1]; a.style.setProperty('--m', Math.round(c.topics.reduce((s, t) => s + st[t].score, 0) / c.topics.length * 100) + '%'); const d = fin(a.dataset.nc); a.classList.toggle('dn', d); $('.tm', a).textContent = d ? '✓' : pc[a.dataset.nc - 1].min + 'm'; }); $('#nr').textContent = ready(st) + '%'; }
  function render() {
    const r = route(); clearInterval(tick); $$('.nav a').forEach((a) => { const on = a.getAttribute('href') === '#' + r && !a.classList.contains('brand'); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (EXT.now && !(r === 'practice' && ses)) EXT.now({});
    if (/^ch([1-9]|1\d|20)$/.test(r)) lesson(+r.slice(2)); else if (r === 'practice') practice(); else if (r === 'cheat') cheat(); else if (EXT.views && EXT.views[r]) EXT.views[r](view); else home(); nav();
  }
  document.addEventListener('click', (e) => { const m = e.target.closest('[data-mode]'), d = e.target.closest('[data-drill]'); const k = e.target.closest('[data-check]'); if (k) { const n = +k.dataset.check; start('check', n, `Ch. ${n} check: ${CORE ? CORE[n].length - 1 : 7} of ${CORE ? CORE[n].length : 8} to pass`); } else if (m) start(m.dataset.mode); else if (d) start('topic', d.dataset.drill, 'Drill: ' + TOPIC[d.dataset.drill].name); });
  addEventListener('hashchange', () => { if (route() !== 'practice' && ses) { if (ses.exam) { if (ses.end) ses.left = ses.end - Date.now(); keep(); } ses = null; } render(); scrollTo(0, 0); });
  $('.nav').innerHTML = `<a href="#home" class="brand"><span class="logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 20 L20 4" class="lg-s"/><path d="M3 4 L20 20" class="lg-d"/></svg></span><span>EC120<br><small>Finals lab</small></span></a><a href="#home"><span>Dashboard</span><b id="nr"></b></a><a href="#practice"><span>Practice and mock finals</span></a><a href="#cheat"><span>Cheat sheet</span></a>${EXT.nav || ''}${PARTS.map(([t, a, b]) => `<p class="navh">${t}</p>${CHAPTERS.slice(a - 1, b).map((c) => `<a href="#ch${c.n}" data-nc="${c.n}" class="chlink"><span class="chn">${c.n}</span><span>${esc(c.title)}</span><span class="tm"></span></a>`).join('')}`).join('')}<p class="sync" id="sync">${EXT.nav ? 'Connecting…' : 'Progress is saved in this browser.'}</p>`;
  window.APP = { S, merge, render, route, stats, ready, plan, hm, last, missed, start, passed, toast, esc, inst, all, tpOf, TOPIC, TOPICS, CHAPTERS, BY_ID, GEN, LBL, busy: () => !!ses || !!$('.results'), session: () => ses };
  render(); EXT.start && EXT.start();
})();
