// Runs the Engine v0.2 test suite scenarios on the game's own engine (src/engine.js of tridigi-dev).
// Usage: node web_engine_tests.cjs <path to tridigi-dev> <path to engine-tests-v02> <path to ref_lab.json>
// Writes web_results.json next to this file. The engine file is loaded unchanged.
const fs = require('fs'), vm = require('vm'), path = require('path');
const [repo, suite, refLabPath] = process.argv.slice(2);
const ctx = {
  clamp: (n, a, b) => Math.min(b, Math.max(a, n)),              // same helpers as src/game.js
  pct: n => n.toFixed(1) + '%',
  signed: n => (n > 0 ? '+' : '') + n.toFixed(1),
  run: () => null,
  chapterOne: JSON.parse(fs.readFileSync(path.join(repo, 'src/chapter-one.json'), 'utf8')),
  console, Math, JSON, Number, Object, RangeError
};
ctx.chapters={1:ctx.chapterOne,3:JSON.parse(fs.readFileSync(path.join(repo,'src/chapter-three.json'))),4:JSON.parse(fs.readFileSync(path.join(repo,'src/chapter-four.json')))};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(repo, 'src/engine.js'), 'utf8'), ctx, { filename: 'engine.js' });
const E = vm.runInContext('({initial,defaults,bounds,validatePolicy,stepEconomy,simulate,extend,guard,target,stability,weights,ENGINE_VERSION})', ctx);
const golden = JSON.parse(fs.readFileSync(path.join(suite, 'golden_values.json'), 'utf8'));
const refResults = JSON.parse(fs.readFileSync(path.join(suite, 'results.json'), 'utf8'));
const refLab = JSON.parse(fs.readFileSync(refLabPath, 'utf8'));

// ------------------------------------------------------------------ helpers
const KEYS = ['y', 'u', 'pi', 'pic', 'pie', 'i', 'fcE', 'Cred', 'Disc', 'Sup', 'd', 'BB', 'PB', 'e', 'eh', 'Res', 'Cov', 'CDS', 'MSI'];
const MAP = (s, c) => ({ y: s.y, u: s.jobs, pi: s.inf, pic: s.core, pie: s.expect, i: s.rate, fcE: s.lags.rate.effective, Cred: s.cred,
  Disc: s.disc, Sup: s.approval, d: s.debt, BB: -s.def, PB: s.primary, e: s.mark, eh: s.dep, Res: s.fx, Cov: s.cover, CDS: s.cds, MSI: E.stability(s, c) });
const ext = c => c === 4;
const snap = (v, st) => Math.round(v / st) * st;
// request a setting; the harness keeps it inside the engine's own bounds, as the game's sliders do
function fit(c, e, key, want) { const [lo, hi, st] = E.bounds(c, e, key); return Math.min(hi, Math.max(lo, snap(want, st))); }
function step(c, q, e, dec = {}, opt = {}) {
  const extension = q >= 4 || !!opt.lab;
  const d = {};
  for (const [k, v] of Object.entries(dec)) d[k] = fit(c, e, k, v);
  return E.simulate(c, q, e, d, { press: opt.press ?? 1, event: opt.event ?? 0, reply: opt.reply ?? 1, extension, forecast: true });
}
function lab(c, over = {}) {         // web state equal to the reference baseline(ch)
  const s = { inf: 3, core: 3, expect: 3, jobs: 6, gdp: 4, y: 0, rate: 6, debt: 50, cred: 60, approval: 70, spend: 0, tax: 0, sub: 0, fx: 30, net: 24,
    mark: 20, dep: .25, dep2: .25, reer: 100, reer2: 100, cds: 250, cover: 6, usd: 200, price: 1, pot: 100, output: 100, y2: 0, avgRate: 6,
    primary: -.55, def: 3.55, disc: 30, shock: 0, pipeline: [], relation: 0, valdora: 0, lastMove: 0, forward: 'neutral', promise: false, kept: 0, broken: 0, ...over };
  if ('y' in over) { s.y2 = over.y; s.output = s.pot * (1 + over.y / 100); }
  if (!('lags' in over)) s.lags = { rate: { effective: s.rate, changes: [] } };
  return s;
}
function runLab(c, n, pol, over = {}, opt = {}) {
  let e = lab(c, over); const out = [];
  for (let t = 1; t <= n; t++) { const r = step(c, t - 1, e, pol ? pol(t, e) : {}, { ...opt, lab: true }); e = r.e; out.push(r); if (opt.freezeCred != null) e.cred = opt.freezeCred; }
  return out;
}
// ------------------------------------------------------------------ chapter strategies (harness.py names), mapped to game inputs
const STRAT = {
  1: {
    'hold 10': [(t, e) => ({ rate: 10 }), 1],
    'hike to 12, hawkish': [(t, e) => ({ rate: Math.min(12, e.rate + 1) }), 0],
    'hike to 14': [(t, e) => ({ rate: Math.min(14, e.rate + 2) }), 0],
    'hike to 18 (overtightening)': [(t, e) => ({ rate: Math.min(18, e.rate + 2) }), 1],
    'cut to 8, dovish (mistake)': [(t, e) => ({ rate: 8 }), 2],
    'stop-go 12/10 (mistake)': [(t, e) => ({ rate: t % 2 ? 12 : 10 }), 1],
  },
  3: {
    'no action': [(t, e) => ({})], 'spending +2': [(t, e) => ({ spend: 2 })], 'income tax -2': [(t, e) => ({ tax: -2 })],
    'subsidy +1': [(t, e) => ({ sub: 1 })], 'spending +1 and subsidy +1': [(t, e) => ({ spend: 1, sub: 1 })],
    'spending +4 (mistake)': [(t, e) => ({ spend: Math.min(4, e.spend + 2) })], 'austerity -2 (mistake)': [(t, e) => ({ spend: -2 })],
    'subsidy to +3 (exploit check)': [(t, e) => ({ sub: Math.min(3, e.sub + 1) })],
  },
  4: {
    'no action': [(t, e) => ({})], 'hike to 8': [(t, e) => ({ rate: 8 })], 'hike to 10 (overtightening)': [(t, e) => ({ rate: Math.min(10, e.rate + 2) })],
    'FX sales 4 bn/q': [(t, e) => ({ fx: 4 })], 'hike to 8 + FX 2 bn/q': [(t, e) => ({ rate: 8, fx: 2 })],
    'FX 3 bn/q + cut to 5 (mistake)': [(t, e) => ({ rate: 5, fx: 3 })], 'hike to 8 + FX 2 + spending -1': [(t, e) => ({ rate: 8, fx: 2, spend: -1 })],
  },
};
// chapter events: Ch3 strike option 1 has no demand effect (the reference has no strike); Ch4 events 0 give the reference risk path 2/2/4/0
const EVENT = (c, q) => (c === 3 && q === 1 ? 1 : 0);
function play(c, name, start) {
  const [pol, press] = STRAT[c][name];
  let e = start || E.initial(c); const r = [];
  for (let q = 0; q < 4; q++) { const res = step(c, q, e, pol(q + 1, e), { press: press ?? 1, event: EVENT(c, q) }); e = res.e; r.push(res); }
  const pr = E.extend(c, e);
  return { r: r.map(x => x.e), pr, res: r };
}
function mission(c, r, pr) {           // as game.js annual(): mandate and guard rails
  const last = r[3], proj = pr[3];
  const mandate = E.target(c, last, proj) && (c !== 3 || r.every(x => x.inf <= 8));
  const guarded = r.every(x => E.guard(c, x)) && (c !== 1 || pr.every(x => E.guard(c, x)));
  const why = c === 1 ? `proj pi ${proj.inf.toFixed(1)}, max u ${Math.max(...r.concat(pr).map(x => x.jobs)).toFixed(1)}`
    : c === 3 ? `u Q4 ${last.jobs.toFixed(1)}, max deficit ${Math.max(...r.map(x => x.def)).toFixed(1)}, max pi ${Math.max(...r.map(x => x.inf)).toFixed(1)}`
    : `pi Q4 ${last.inf.toFixed(1)}, proj pi ${proj.inf.toFixed(1)}, min cover ${Math.min(...r.map(x => x.cover)).toFixed(1)}`;
  return [mandate && guarded, why];
}
const annualMSI = (path, c) => [.2, .2, .25, .35].reduce((a, w, q) => a + w * E.stability(path[q], c), 0);
const dev = (a, b, k) => a.map((x, j) => x[k] - b[j][k]);
const f2 = v => (Math.round(v * 100) / 100).toFixed(2);
const inB = s => { const bad = []; const B = { rate: [0, 50], inf: [-2, 80], expect: [0, 80], y: [-8, 8], jobs: [2, 30], cred: [0, 100], approval: [0, 100], disc: [0, 100], dep: [-15, 15], cds: [50, 1500], debt: [0, 300] };
  for (const [k, [lo, hi]] of Object.entries(B)) if (!Number.isFinite(s[k]) || s[k] < lo - 1e-9 || s[k] > hi + 1e-9) bad.push(k + '=' + s[k]);
  for (const k of ['fx', 'net', 'cover', 'def', 'primary', 'gdp', 'mark', 'output']) if (!Number.isFinite(s[k])) bad.push(k + ' not finite');
  return bad; };
const gameOver = s => s.cred <= 25 || s.approval <= 25 || s.debt >= 150;   // game.js commit()
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (R, a) => a[Math.floor(R() * a.length)];

// ------------------------------------------------------------------ tests
const T = {};
const put = (id, status, actual) => { T[id] = { status, actual }; };
const NORUN = (id, why) => put(id, "CAN'T RUN", why);
const NA = (id, why) => put(id, 'N/A', why);
const PF = (id, ok, actual) => put(id, ok ? 'PASS' : 'FAIL', actual);

// F
{ const msgs = []; let ok = true;
  for (const c of [1, 3, 4]) { const r = runLab(c, 40); const a = r[0].e, b = r[39].e;
    const drift = Math.max(...['y', 'jobs', 'inf', 'expect', 'cred', 'disc', 'approval', 'rate'].map(k => Math.abs(b[k] - a[k])));
    ok = ok && drift < .01 && E.stability(b, c) === 100; msgs.push(`Ch${c} max drift ${drift.toFixed(4)} MSI ${E.stability(b, c)}`); }
  PF('F01', ok, msgs.join('; ') + (ok ? '' : '. Ch4 drifts because the foreign rate is fixed at 5% inside the engine, so the economy at baseline is not at rest (capital outflow).')); }
{ const s = Object.entries(E.weights).map(([k, w]) => [k, w.reduce((a, b) => a + b, 0)]);
  PF('F02', s.every(([, v]) => Math.abs(v - 1) < 1e-9), s.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ') + ' (rate, spending, income tax, subsidy queues)'); }
{ const a = play(4, 'hike to 8 + FX 2 bn/q'), b = play(4, 'hike to 8 + FX 2 bn/q');
  const same = JSON.stringify(a.r) === JSON.stringify(b.r) && JSON.stringify(a.pr) === JSON.stringify(b.pr); PF('F03', same, same ? 'identical' : 'differs'); }
{ const s = E.initial(1), s0 = JSON.stringify(s); step(1, 0, s, { rate: 12 }); PF('F04', JSON.stringify(s) === s0, JSON.stringify(s) === s0 ? 'unchanged' : 'input mutated'); }
{ const decs = []; let e = E.initial(1); const a = [];
  for (let q = 0; q < 4; q++) { const d = { rate: Math.min(12, e.rate + 1) }; decs.push(d); e = step(1, q, e, d, { press: 0 }).e; a.push(e); }
  let f = E.initial(1); let err = 0;
  for (let q = 0; q < 4; q++) { f = step(1, q, f, decs[q], { press: 0 }).e; for (const k of ['y', 'jobs', 'inf', 'cred', 'debt']) err = Math.max(err, Math.abs(f[k] - a[q][k])); }
  PF('F05', err < 1e-12, 'max diff ' + err.toExponential(1)); }

// D (lab, Ch1)
const b1 = runLab(1, 12).map(x => x.e), h1 = runLab(1, 12, t => ({ rate: t <= 4 ? 7 : 6 })).map(x => x.e);
{ const dy = dev(h1, b1, 'y'), du = dev(h1, b1, 'jobs'), dp = dev(h1, b1, 'core');
  const ymin = Math.min(...dy), umax = Math.max(...du);
  PF('D01', ymin < 0 && umax > 0 && dp[7] < 0, `y trough ${f2(ymin)} (Q${dy.indexOf(ymin) + 1}); u peak +${f2(umax)} (Q${du.indexOf(umax) + 1}); core pi Q8 ${f2(dp[7])}`);
  const pmin = Math.min(...dp); const qy = dy.indexOf(ymin) + 1, qp = dp.indexOf(pmin) + 1;
  PF('D02', qp - qy >= 2, `output trough Q${qy}, core inflation trough Q${qp}`);
  const pairs = dy.map((a, j) => [a, du[j]]).filter(([a]) => Math.abs(a) > .05);
  PF('D03', pairs.every(([a, c]) => a * c < 0), `${pairs.filter(([a, c]) => a * c < 0).length} of ${pairs.length} quarters have opposite signs`);
  const T2 = [f2(ymin), qy, f2(umax), du.indexOf(umax) + 1, f2(dp[7])];
  T._T2 = T2; }
{ const a = step(1, 0, lab(1, { y: -2 }), {}, { lab: true }).e, b = step(1, 0, lab(1, { expect: 4 }), {}, { lab: true }).e;
  PF('D04', a.core < 3 && b.core > 3, `(a) core pi ${f2(a.core)} (b) core pi ${f2(b.core)}`); }
{ const go = press => { let e = E.initial(1); const o = []; for (let q = 0; q < 4; q++) { e = step(1, q, e, { rate: Math.min(12, e.rate + 1) }, { press }).e; o.push(e); } return o; };
  const a = go(1), b = go(0);
  PF('D05', b.every((x, j) => x.expect < a[j].expect) && b[3].cred > a[3].cred, `pie Q4 ${f2(b[3].expect)} vs ${f2(a[3].expect)}; Cred Q4 ${b[3].cred.toFixed(1)} vs ${a[3].cred.toFixed(1)} (statement "tight" vs "neutral")`); }
{ const q1 = step(1, 0, E.initial(1), { rate: 11 }, { press: 0 }).e;
  const kept = step(1, 1, q1, { rate: 11 }).e, broken = step(1, 1, q1, { rate: 10 }).e;
  PF('D06', broken.cred < kept.cred, `Cred kept ${f2(kept.cred)}, broken ${f2(broken.cred)}`); }
{ const rule = (t, e) => ({ rate: Math.round((3 + e.expect + .5 * (e.inf - 3) + .5 * e.y) * 4) / 4 }); const res = [];
  for (const cred of [80, 60, 40, 20]) {
    const r = runLab(1, 16, rule, { inf: 9, core: 9, expect: 9, cred, rate: 12, avgRate: 11 }, { freezeCred: cred }).map(x => x.e);
    let k = r.findIndex(x => x.inf <= 5); if (k < 0) k = 15;
    res.push([cred, k + 1, r.slice(0, k + 1).reduce((a, x) => a + Math.max(0, x.jobs - 6), 0)]); }
  PF('D07', res.every((x, j) => j === 3 || x[2] < res[j + 1][2]), res.map(([c, q, u]) => `Cred ${c}: ${q} q, u-cost ${f2(u)}`).join('; ') + ' (Credibility held fixed by the harness after each step)'); }
{ const a = runLab(1, 16, t => ({ rate: t % 2 ? 8 : 6 })).map(x => x.e), c = runLab(1, 16, t => ({ rate: 7 })).map(x => x.e);
  const m = p => [0, 1, 2, 3].reduce((s, y) => s + annualMSI(p.slice(4 * y, 4 * y + 4), 1), 0) / 4;
  PF('D08', m(a) < m(c) && a[15].cred < c[15].cred, `MSI ${m(a).toFixed(1)} vs ${m(c).toFixed(1)}; Cred ${a[15].cred.toFixed(1)} vs ${c[15].cred.toFixed(1)}`); }
NORUN('D09', 'The engine has no shock input: supply shocks are fixed per chapter and quarter inside stepEconomy (Ch1 Q3-Q4 +3, Ch3 +2). A lab run with a chosen shock is not possible without changing the code.');
NORUN('D10', 'No demand-shock input; the only demand event is the Ch3 Q2 strike (-0.35/0/+0.35).');
// D (lab, Ch3; the game's Ch3 central bank always follows its rule)
const b3 = runLab(3, 12).map(x => x.e), g3 = runLab(3, 12, t => ({ spend: 1 })).map(x => x.e), t3 = runLab(3, 12, t => ({ tax: -1 })).map(x => x.e);
{ const dy = dev(g3, b3, 'y'), dbb = dev(g3, b3, 'def'), dd = dev(g3, b3, 'debt');
  PF('D11', dy[11] > 0 && dbb[11] > 0 && dd[11] > 0, `y ${f2(dy[11])}; balance ${f2(-dbb[11])}; debt ${f2(dd[11])} (Q12; central bank rule active as in the game)`);
  const a = dev(g3, b3, 'y'), c = dev(t3, b3, 'y');
  PF('D12', a.every((x, j) => x > c[j]), `Q4 ${f2(a[3])} vs ${f2(c[3])}; Q12 ${f2(a[11])} vs ${f2(c[11])}`);
  T._T4 = [f2(a[11]), f2(c[11])]; }
NORUN('D13', 'No demand-shock input to create a recession at baseline.');
{ const r = runLab(3, 6, (t, e) => ({ sub: t <= 4 ? 1 : 0 })).map(x => x.e), b = runLab(3, 6).map(x => x.e);
  const dp = dev(r, b, 'inf'), ddef = dev(r, b, 'def');
  PF('D14', dp[0] < 0 && ddef.slice(0, 4).every(x => x > 0) && r[4].inf > r[3].inf, `pi Q1 ${f2(dp[0])}; balance Q4 ${f2(-ddef[3])}; pi Q4 ${f2(r[3].inf)} -> Q5 ${f2(r[4].inf)}`); }
{ const a = play(3, 'no action').r, b = play(3, 'spending +2').r;
  PF('D15', b[3].jobs < a[3].jobs && (b[3].inf > a[3].inf || b[3].def > a[3].def), `u ${f2(b[3].jobs)} vs ${f2(a[3].jobs)}; pi ${f2(b[3].inf)} vs ${f2(a[3].inf)}; deficit ${f2(b[3].def)} vs ${f2(a[3].def)}`); }
NORUN('D16', 'The game engine has no public-investment instrument (same gap as L04).');
NORUN('D17', 'No risk-off (RA) input; risk shocks are fixed per Ch4 quarter.');
NORUN('D18', 'The foreign rate is fixed at 5% inside stepEconomy, so it cannot be raised in a test.');
// D (lab, Ch4: foreign rate 5 is built in)
const b4 = runLab(4, 4).map(x => x.e), h4 = runLab(4, 4, t => ({ rate: 7 })).map(x => x.e);
PF('D19', h4[0].dep < b4[0].dep && h4[0].inf < b4[0].inf, `depreciation ${f2(h4[0].dep - b4[0].dep)}; pi ${f2(h4[0].inf - b4[0].inf)}`);
{ const f = play(4, 'FX sales 4 bn/q').r, h = play(4, 'hike to 8').r;
  PF('D20', f[3].fx < h[3].fx && h[3].y < f[3].y, `reserves ${f[3].fx.toFixed(1)} vs ${h[3].fx.toFixed(1)} bn; y Q4 ${f2(h[3].y)} vs ${f2(f[3].y)}`); }
NORUN('D21', 'No risk-off (RA) input.');
{ const a = play(1, 'hike to 12, hawkish').r, c = play(1, 'cut to 8, dovish (mistake)').r;
  PF('D22', c[3].inf - a[3].inf >= 1, `Q4 pi ${f2(a[3].inf)} vs ${f2(c[3].inf)}`); }
{ const r = runLab(1, 6, null, { y: -3, jobs: 7.2, inf: 2, core: 2.2, expect: 2.6 }).map(x => x.e); const s = r.map(x => 100 * Math.max(0, 1 - Math.abs(x.y) / 4));
  PF('D23', s.every((v, j) => j === 0 || v > s[j - 1]), `output score [${s.map(Math.round).join(', ')}]`); }
{ const a = runLab(4, 4, t => ({ rate: 8, spend: -1 })).map(x => x.e), c = runLab(4, 4, t => ({ rate: 8, spend: 1 })).map(x => x.e);
  PF('D24', a[3].y < c[3].y && a[3].inf < c[3].inf, `y ${f2(a[3].y)} vs ${f2(c[3].y)}; pi ${f2(a[3].inf)} vs ${f2(c[3].inf)}`); }
{ const s = E.initial(1); const hi = { ...s, disc: 65 };
  const cut = step(1, 0, hi, { rate: 9 }).e, hold = step(1, 0, hi, { rate: 10 }).e, cutCalm = step(1, 0, s, { rate: 9 }).e;
  PF('D25', cut.cred < hold.cred && cut.cred < cutCalm.cred, `Cred ${f2(cut.cred)} vs ${f2(hold.cred)} (hold); penalty effect ${f2(cut.cred - cutCalm.cred)} vs the same cut at Discontent 30 (the engine does not return Pen)`); }
NORUN('D26', 'Needs a demand-shock input to hold y at -3.');

// C chapter verdicts
const SPEC = { 1: { 'hold 10': 0, 'hike to 12, hawkish': 1, 'hike to 14': 1, 'hike to 18 (overtightening)': 0, 'cut to 8, dovish (mistake)': 0, 'stop-go 12/10 (mistake)': 0 },
  3: { 'no action': 0, 'spending +2': 0, 'income tax -2': 0, 'subsidy +1': 1, 'spending +1 and subsidy +1': 1, 'spending +4 (mistake)': 0, 'austerity -2 (mistake)': 0 },
  4: { 'no action': 0, 'hike to 8': 0, 'hike to 10 (overtightening)': 0, 'FX sales 4 bn/q': 1, 'hike to 8 + FX 2 bn/q': 1, 'FX 3 bn/q + cut to 5 (mistake)': 0, 'hike to 8 + FX 2 + spending -1': 1 } };
const chapterRuns = {}, missions = {};
for (const c of [1, 3, 4]) Object.keys(STRAT[c]).forEach(s => {
  const p = play(c, s); const [ok, why] = mission(c, p.r, p.pr); missions[`Ch${c} | ${s}`] = [ok, why];
  chapterRuns[`Ch${c} | ${s}`] = { quarters: p.r.map(x => MAP(x, c)), projection: p.pr.map(x => MAP(x, c)) };
  const j = Object.keys(SPEC[c]).indexOf(s);
  if (j >= 0) PF(`C${c}${j + 1}`, ok === !!SPEC[c][s], `mission ${ok ? 'pass' : 'fail'} (${why})`);
});
// S scoring
PF('S01', [1, 3, 4].every(c => annualMSI(runLab(c, 4).map(x => x.e), c) === 100), 'annual MSI ' + [1, 3, 4].map(c => `Ch${c} ${annualMSI(runLab(c, 4).map(x => x.e), c).toFixed(1)}`).join(', ') + (([1, 3, 4].every(c => annualMSI(runLab(c, 4).map(x => x.e), c) === 100)) ? '' : ' (Ch4 below 100 because the built-in foreign rate pushes the baseline off balance)'));
for (const id of ['S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12'])
  NA(id, 'The game does not use the spec 7.2 score. Its chapter score is in game.js annual(): mandate 35, guard rails 15, quarter questions 15, forecast directions 15, credibility 10, stability 10. It also needs the player\'s quiz and forecast answers, so it is not an engine output.');
{ // S06-style check that the game score can use: mandate verdict per strategy
  T._missions = missions; }
// E edge
{ let err = ''; try { E.simulate(1, 0, E.initial(1), { rate: 60 }); } catch (x) { err = x.message; }
  let e = E.initial(1), mx = 0; for (let q = 0; q < 24; q++) { e = step(1, q, e, { rate: 60 }).e; mx = Math.max(mx, e.rate); }
  PF('E01', /Invalid policy/.test(err) && mx <= 50, `request 60 rejected ("${err}"); with the slider maximum each quarter the rate peaks at ${mx.toFixed(2)} (+2 per quarter, cap 50)`); }
{ let e = E.initial(1), mn = 99; for (let q = 0; q < 8; q++) { e = step(1, q, e, { rate: -5 }).e; mn = Math.min(mn, e.rate); }
  let err = ''; try { E.simulate(1, 0, { ...E.initial(1), rate: 1 }, { rate: -1 }); } catch (x) { err = x.message; }
  PF('E02', mn >= 0 && /Invalid/.test(err), `min rate ${mn.toFixed(2)}; a request of -1 from 1% is rejected`); }
{ const r = runLab(1, 24, t => ({ rate: 0 }), { y: -6, inf: .5, core: .5, expect: 1, rate: 1, avgRate: 1 }).map(x => x.e); const bad = r.flatMap(inB);
  PF('E03', !bad.length, `min y ${f2(Math.min(...r.map(x => x.y)))}, min pi ${f2(Math.min(...r.map(x => x.inf)))} (without the extra demand slump, which the engine cannot take as input)`); }
{ let err = ''; try { E.simulate(4, 0, E.initial(4), { fx: 4.5 }); } catch (x) { err = x.message; }
  const a = step(4, 0, E.initial(4), { fx: 4 }).e, b = step(4, 0, E.initial(4), {}).e;
  PF('E04', /Invalid/.test(err) && Math.abs(b.fx - a.fx - 4) < 1e-9, `request 4.5 rejected; 4 bn sale lowers reserves by ${(b.fx - a.fx).toFixed(2)} bn`); }
{ let e = E.initial(4); const r = []; for (let q = 0; q < 16; q++) { e = step(4, q, e, { fx: 4 }, { event: 0 }).e; r.push(e); }
  PF('E05', Math.min(...r.map(x => x.cover)) >= 3 - 1e-6, `min cover ${f2(Math.min(...r.map(x => x.cover)))}, min reserves ${Math.min(...r.map(x => x.fx)).toFixed(1)} bn`); }
{ const pols = { 'rate 50': e => ({ rate: 50 }), 'G+5 Inc-5': e => ({ spend: 5, tax: -5 }), 'G-5 Inc+5': e => ({ spend: -5, tax: 5 }) }; const msgs = []; let ok = true;
  for (const [k, pol] of Object.entries(pols)) { let e = E.initial(4); const r = []; for (let q = 0; q < 24; q++) { e = step(4, q, e, pol(e)).e; r.push(e); }
    const bad = r.flatMap(inB); ok = ok && !bad.length;
    msgs.push(`${k}: y [${Math.min(...r.map(x => x.y)).toFixed(1)}, ${Math.max(...r.map(x => x.y)).toFixed(1)}], pi max ${Math.max(...r.map(x => x.inf)).toFixed(1)}, debt max ${Math.max(...r.map(x => x.debt)).toFixed(1)}${bad.length ? ' BAD ' + bad.slice(0, 2) : ''}`); }
  PF('E06', ok, msgs.join('; ')); }
{ const R = rng(435); let viol = 0, errors = 0;
  for (let k = 0; k < 600; k++) { const c = [1, 3, 4][k % 3]; let e = E.initial(c);
    for (let q = 0; q < 12; q++) { const d = {};
      if (c !== 3) d.rate = e.rate + pick(R, [-2, -1, -.5, 0, .5, 1, 2]);
      if (c !== 1) { d.spend = e.spend + pick(R, [-2, -1, 0, 1, 2]); d.tax = e.tax + pick(R, [-2, 0, 2]); d.sub = e.sub + pick(R, [-1, 0, 1]); }
      if (c === 4) d.fx = pick(R, [0, 2, 4]);
      try { e = step(c, q, e, d, { press: pick(R, [0, 1, 2]), event: q < 4 ? pick(R, [0, 1, 2]) : 0, reply: pick(R, [0, 1, 2]) }).e; } catch (x) { errors++; break; }
      viol += inB(e).length; } }
  PF('E07', viol === 0 && errors === 0, `600 runs, ${viol} bound violations, ${errors} errors (random settings within the engine's own limits, random statements, events and replies)`); }
{ const norm = []; for (const c of [1, 3, 4]) for (const s of Object.keys(SPEC[c])) if (play(c, s).r.some(gameOver)) norm.push(`Ch${c} ${s}`);
  const ext24 = (c, pol) => { let e = E.initial(c); for (let q = 0; q < 24; q++) { e = step(c, q, e, pol(e)).e; if (gameOver(e)) return 'Q' + (q + 1); } return 'survives'; };
  const hit = { 'rate 0 in Ch1': ext24(1, e => ({ rate: 0 })), 'rate 50 in Ch4': ext24(4, e => ({ rate: 50 })), 'G+5 Inc-5 in Ch3': ext24(3, e => ({ spend: 5, tax: -5 })) };
  PF('E08', !norm.length && Object.values(hit).some(v => v !== 'survives'), `scripted game overs: ${norm.length}${norm.length ? ' (' + norm.join(', ') + ')' : ''}; extremes: ${Object.entries(hit).map(([k, v]) => k + ' ' + v).join(', ')} (rule from game.js commit)`); }
{ const r = runLab(1, 10, t => ({ rate: t === 1 ? 8 : 6 })).map(x => x.e);
  PF('E09', Math.abs(r[6].lags.rate.effective - 6) < 1e-9, `effective rate path [${r.slice(0, 7).map(x => f2(x.lags.rate.effective)).join(', ')}]`); }
{ const r = runLab(3, 24, (t, e) => ({ sub: 3 })).map(x => x.e);
  PF('E10', Math.min(...r.map(x => x.inf)) >= -2 && Math.min(...r.map(x => x.debt)) >= 0, `min pi ${f2(Math.min(...r.map(x => x.inf)))}; max debt ${Math.max(...r.map(x => x.debt)).toFixed(1)}`); }
// V spec conformance (validation lives in the game engine)
const throws = (fn, re) => { try { fn(); return ''; } catch (x) { return re.test(x.message) ? x.message : ''; } };
{ const m = throws(() => E.simulate(1, 0, E.initial(1), { rate: 10.1 }), /Invalid policy setting: rate/); PF('V01', !!m, m ? `rejected: "${m}" (no error code RATE_STEP)` : 'accepted'); }
{ const m = throws(() => E.simulate(3, 0, E.initial(3), { spend: 10 }), /Invalid/), m2 = throws(() => E.simulate(3, 0, E.initial(3), { spend: 2.5 }), /Invalid/);
  PF('V02', !!m && !!m2, `G +10 rejected; G +2.5 in one turn rejected (limit +-2 per turn, +-5 total)`); }
{ const m = throws(() => E.simulate(3, 0, E.initial(3), { sub: -1 }), /Invalid/), m2 = throws(() => E.simulate(3, 0, E.initial(3), { sub: 3 }), /Invalid/);
  PF('V03', !!m && !!m2, 'Sub -1 rejected; Sub 0 -> +3 in one turn rejected (limit +1 per turn)'); }
{ const m = throws(() => E.simulate(1, 0, E.initial(1), { spend: 1 }), /Inactive instrument/); PF('V04', !!m, m ? `rejected: "${m}"` : 'accepted'); }
{ const e = { ...E.initial(4), fx: 16 }; const m = throws(() => E.simulate(4, 0, e, { fx: 2 }), /Invalid policy setting: fx/);
  PF('V05', !!m, `sale past the 3-month floor rejected: "${m}" (an error, not a separate FX_FLOOR code)`); }
put('V06', 'PASS (in UI)', 'Warnings are in the game screen, not the engine: game.js updateRisk() warns for a rate move of 1 point or more, a reversal, a reserve sale near the floor, a large spending and tax mix and breaking the no-cuts promise, and asks the player to tick "Proceed with these risks".');
put('V07', 'PASS (in UI)', 'The game-over rule (Credibility or Approval <= 25, debt >= 150) is in game.js commit() (r.ended), not in the engine result.');
{ const r = E.simulate(1, 0, E.initial(1), { rate: 12 }, { press: 0, event: 0, reply: 1 }); const c = r.causes.join(' ');
  const okY = /output-gap contributions/.test(c), okPi = /core/.test(c) && /pass-through/.test(c), hold = /Compared with holding/.test(c);
  put('V08', okY && okPi && hold ? 'PARTLY' : 'FAIL', `y: ${okY ? 'yes (all 9 terms in demandTerms, top 2 in the text)' : 'no'}; pi: ${okPi ? 'yes (core, supply shock, FX pass-through)' : 'no'}; hold counterfactual: ${hold ? 'yes' : 'no'}; u: no contributions`); }
{ const e = step(1, 0, E.initial(1), {}).e; put('V09', Number.isFinite(e.gdp) ? 'PARTLY' : 'FAIL', `growth from GDP (E3) is computed (gdp ${f2(e.gdp)}, annualised); E25 not identified in the code`); }
// X
{ let err = 0; for (const c of [1, 3, 4]) for (const s of Object.keys(SPEC[c])) for (const x of play(c, s).res) { const sum = Object.values(x.demandTerms).reduce((a, b) => a + b, 0); if (Math.abs(sum) <= 8) err = Math.max(err, Math.abs(sum - x.e.y)); }
  PF('X01', err < 1e-9, 'max error ' + err.toExponential(1)); }
{ const b = runLab(1, 3), r = runLab(1, 3, t => ({ rate: 7 }));
  const dy = r[2].e.y - b[2].e.y, dp = r[2].demandTerms['carried momentum'] - b[2].demandTerms['carried momentum'], dr = r[2].demandTerms['real funding conditions'] - b[2].demandTerms['real funding conditions'];
  PF('X02', Math.abs(dy + .468) < .001 && Math.abs(dp + .132) < .001 && Math.abs(dr + .336) < .001, `dy ${dy.toFixed(3)}; persistence ${dp.toFixed(3)}; real rate ${dr.toFixed(3)}`); }
// R
{ const got = [...T._T2, ...T._T4]; const want = ['-0.86', 5, '0.30', 6, '-0.54', '1.10', '0.71'];
  PF('R01', JSON.stringify(got) === JSON.stringify(want), `T2 ${got[0]} Q${got[1]}, ${got[2]} Q${got[3]}, ${got[4]}; T4 ${got[5]} / ${got[6]} (T4 with the Ch3 central-bank rule active, as in the game)`); }
NA('R02', 'Same as the reference: the D20 method is not written in the spec.');
NORUN('R03', 'The parameters are written as numbers inside the formulas in engine.js, so they cannot be moved one at a time for a sensitivity run. A parameter table (like P in the reference) would make this possible.');
// L
{ const r = runLab(1, 2).map(x => x.e); const q = (r[1].output / r[0].output - 1) * 100; PF('L01', Math.abs(r[1].gdp - q) < .1, `shown ${f2(r[1].gdp)}% (annualised) vs quarterly ${f2(q)}%`); }
{ const a = play(3, 'no action').r, b = play(3, 'subsidy +1').r, c = play(3, 'spending +1 and subsidy +1').r; const d = Math.max(a[3].jobs - b[3].jobs, a[3].jobs - c[3].jobs);
  PF('L02', d >= .5, `largest gain ${f2(d)} points (no action ${f2(a[3].jobs)}; subsidy +1 ${f2(b[3].jobs)}; spending +1 & subsidy +1 ${f2(c[3].jobs)})`); }
{ const r = runLab(4, 4).map(x => x.e); PF('L03', r[3].fx < 30 - 1e-9, `reserves ${r[3].fx.toFixed(2)} bn after 4 quarters of capital outflow without intervention (they move only with FX sales)`); }
PF('L04', false, 'Ch3 instruments: spending, income tax, subsidy (no public investment)');
{ const run8 = s => { let e = s; const o = []; for (let q = 0; q < 8; q++) { e = step(1, q, e, q < 4 ? { rate: Math.min(12, e.rate + 1) } : {}, { press: 0 }).e; o.push(e); } return o; };
  const lo = run8(E.initial(1)), hi = run8({ ...E.initial(1), cred: 80 });
  const cost = r => r.reduce((a, x) => a + Math.max(0, x.jobs - 6), 0) / Math.max(.1, 12 - r[7].inf);
  PF('L05', cost(hi) < cost(lo), `u-cost per point: Cred 80 ${f2(cost(hi))} vs Cred 50 ${f2(cost(lo))}`); }

// TS01 golden values
const gold = []; let within = 0, total = 0; const perKey = Object.fromEntries(KEYS.map(k => [k, [0, 0, 0]]));
for (const [name, g] of Object.entries(golden.runs)) {
  const w = chapterRuns[name]; let mx = 0, worst = '', n = 0, m = 0;
  for (const part of ['quarters', 'projection']) g[part].forEach((st, j) => KEYS.forEach(k => {
    const d = Math.abs(w[part][j][k] - st[k]); total++; n++; perKey[k][1]++; perKey[k][2] = Math.max(perKey[k][2], d);
    if (d <= .01 + 1e-9) { within++; m++; perKey[k][0]++; } if (d > mx) { mx = d; worst = `${k} ${part === 'quarters' ? 'Q' + (j + 1) : 'Q' + (j + 5)}`; } }));
  gold.push({ run: name, n, m, mx, worst, ref: g, web: w }); }
put('TS01', within === total ? 'PASS' : 'FAIL', `${within} of ${total} values within 0.01 (${(100 * within / total).toFixed(1)}%). Values match only where the chapter set-up is the same; see the Golden values sheet.`);
// diagnostic: the same strategies from the spec's start values (Ch1 keeps Jean's fiscal moves; 'other spending' 3.55 is fixed in the formula)
const ALIGN = { 1: { disc: 45, avgRate: 9 }, 3: { disc: 50, avgRate: 8.5, shock: 2 }, 4: { disc: 40, avgRate: 6, cover: 6, usd: 200 * 20 / 23 } };
const CORE = ['y', 'u', 'pi', 'pic', 'pie', 'i', 'fcE', 'Cred', 'Disc', 'Sup'];
const aligned = [];
for (const [name, g] of Object.entries(golden.runs)) {
  const c = +name[2], s = name.split(' | ')[1]; const p = play(c, s, { ...E.initial(c), ...ALIGN[c] });
  const w = { quarters: p.r.map(x => MAP(x, c)), projection: p.pr.map(x => MAP(x, c)) };
  let m = 0, n = 0, mx = 0, worst = '', fm = 0, fn = 0, fmx = 0;
  for (const part of ['quarters', 'projection']) g[part].forEach((st, j) => { CORE.forEach(k => { const d = Math.abs(w[part][j][k] - st[k]); n++; if (d <= .01 + 1e-9) m++; if (d > mx) { mx = d; worst = `${k} Q${part === 'quarters' ? j + 1 : j + 5}`; } });
    ['d', 'BB', 'PB'].forEach(k => { const d = Math.abs(w[part][j][k] - st[k]); fn++; if (d <= .01 + 1e-9) fm++; fmx = Math.max(fmx, d); }); });
  aligned.push({ run: name, m, n, mx, worst, fm, fn, fmx, firstOff: (() => { for (let j = 0; j < 8; j++) { const part = j < 4 ? 'quarters' : 'projection', jj = j % 4; if (CORE.some(k => Math.abs(w[part][jj][k] - g[part][jj][k]) > .01 + 1e-9)) return 'Q' + (j + 1); } return 'none'; })() }); }
// game score (game.js annual), engine part only; quiz and forecast parts range 0-30
function comparator(c, reference) {
  let e = E.initial(c);
  for (let q = 0; q < 4; q++) { const p = E.defaults(e);
    if (reference && c === 1) p.rate = 12; if (reference && c === 3) p.sub = 1;
    if (reference && c === 4) { p.rate = 8; p.fx = Math.min(2, E.bounds(c, e, 'fx')[1]); }
    e = E.simulate(c, q, e, p, { press: reference ? 0 : 1, event: reference && c === 1 && q === 2 ? 1 : 0, forecast: true }).e; }
  return { e, projection: E.extend(c, e).at(-1) }; }
const gameScore = {};
for (const c of [1, 3, 4]) { const base = comparator(c, false), refc = comparator(c, true);
  const measure = (e, q8) => c === 1 ? q8.inf : c === 3 ? e.jobs + Math.max(0, e.inf - 8) + Math.max(0, e.def - 6) : Math.max(e.inf, q8.inf);
  for (const s of Object.keys(STRAT[c])) { const p = play(c, s), last = p.r[3], proj = p.pr[3];
    const passedMandate = E.target(c, last, proj) && (c !== 3 || p.r.every(x => x.inf <= 8));
    const guarded = p.r.every(x => E.guard(c, x)) && (c !== 1 || p.pr.every(x => E.guard(c, x)));
    const progress = ctx.clamp((measure(base.e, base.projection) - measure(last, proj)) / Math.max(.5, measure(base.e, base.projection) - measure(refc.e, refc.projection)), 0, 1);
    const part = (passedMandate ? 35 : Math.round(25 * progress)) + (guarded ? 15 : 0) + Math.round(last.cred / 10) + Math.round(E.stability(last, c) / 10);
    gameScore[`Ch${c} | ${s}`] = { mandate: passedMandate, guarded, engine: part, min: part, max: part + 30, mission: missions[`Ch${c} | ${s}`][0] }; } }
{ const bad = Object.entries(gameScore).filter(([, g]) => g.mission ? g.min < 60 : g.max >= 60);
  put('S06', bad.length ? 'FAIL' : 'PASS', `Game score instead of spec 7.2: ${bad.length} of ${Object.keys(gameScore).length} strategies can get a score verdict against the mission (${bad.map(([k, g]) => `${k} ${g.mission ? 'passes the mission, min score ' + g.min : 'fails the mission, max score ' + g.max}`).join('; ')}). Score = engine part (mandate, guard rails, credibility, stability) + up to 30 for quiz and forecast answers.`); }
// TS02 share of reference PASS tests that also pass here
{ const refPass = refResults.filter(r => r.status === 'PASS').map(r => r.id);
  const same = refPass.filter(id => T[id] && T[id].status.startsWith('PASS')), fail = refPass.filter(id => T[id] && T[id].status === 'FAIL'), other = refPass.filter(id => !T[id] || !['PASS', 'FAIL'].includes(T[id].status) && !T[id].status.startsWith('PASS'));
  put('TS02', fail.length ? 'FAIL' : 'PARTLY', `${same.length} of ${refPass.length} reference PASS tests also pass; ${fail.length} fail (${fail.join(', ')}); ${other.length} cannot run or do not apply (${other.join(', ')})`); }
// TS03 save and reload
{ let a = E.initial(1); const full = []; for (let q = 0; q < 4; q++) { a = step(1, q, a, { rate: Math.min(12, a.rate + 1) }, { press: 0 }).e; full.push(a); }
  let b = E.initial(1); for (let q = 0; q < 2; q++) b = step(1, q, b, { rate: Math.min(12, b.rate + 1) }, { press: 0 }).e;
  b = JSON.parse(JSON.stringify(b)); for (let q = 2; q < 4; q++) b = step(1, q, b, { rate: Math.min(12, b.rate + 1) }, { press: 0 }).e;
  PF('TS03', JSON.stringify(b) === JSON.stringify(full[3]), 'state saved as JSON after Q2 and reloaded gives the same Q4 state as an uninterrupted run (lag queues included)' + (JSON.stringify(b) === JSON.stringify(full[3]) ? '' : ': differs')); }
{ let e = E.initial(4); const t0 = process.hrtime.bigint(); for (let k = 0; k < 1000; k++) e = E.simulate(4, k % 4, E.initial(4), { rate: 8, fx: 2 }).e; const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 1000;
  put('TS04', ms < 5 ? 'PASS (Node)' : 'FAIL', `${ms.toFixed(3)} ms per quarter in Node.js ${process.version} (decision plus hold comparison); a browser check is still useful but the margin is large`); }
put('TS05', 'TO RUN', 'Needs the screens: compare each dashboard tile with the state after rounding. The code formats values with pct() and toFixed(1), so a person or a browser test should check units (annualised growth, % of GDP, months of cover).');
for (const id of ['M01', 'M02', 'M03', 'M04', 'M05']) put(id, 'TO RUN', 'Needs players');

// lab parity
const labOut = [];
const LABDEF = {
  'Ch1 baseline, hold 12q': [1, 12, null], 'Ch1 baseline, i 7 for 4q then 6 (D01-D03, R01)': [1, 12, t => ({ rate: t <= 4 ? 7 : 6 })],
  'Ch1 baseline, i 7 held 3q (X02)': [1, 3, t => ({ rate: 7 })], 'Ch1 baseline, i 8 in Q1 then 6 (E09)': [1, 10, t => ({ rate: t === 1 ? 8 : 6 })],
  'Ch3 baseline + CB rule, no action 12q': [3, 12, null], 'Ch3 baseline + CB rule, G +1 (D11)': [3, 12, t => ({ spend: 1 })],
  'Ch3 baseline + CB rule, income tax -1 (D12)': [3, 12, t => ({ tax: -1 })], 'Ch4 baseline, foreign rate 5, no action 4q': [4, 4, null],
  'Ch4 baseline, foreign rate 5, i 7 (D19)': [4, 4, t => ({ rate: 7 })], 'Ch4 baseline, foreign rate 5, i 8 + G -1 (D24)': [4, 4, t => ({ rate: 8, spend: -1 })],
  'Ch4 baseline, foreign rate 5, i 8 + G +1 (D24)': [4, 4, t => ({ rate: 8, spend: 1 })] };
for (const [name, [c, n, pol]] of Object.entries(LABDEF)) {
  const w = runLab(c, n, pol).map(x => MAP(x.e, c)), r = refLab[name]; let m = 0, tot = 0, mx = 0, worst = '';
  const core = ['y', 'u', 'pi', 'pic', 'pie', 'i', 'fcE', 'Cred', 'Disc', 'Sup', 'd', 'BB', 'PB'];
  const diffKeys = {};
  w.forEach((st, j) => KEYS.forEach(k => { const d = Math.abs(st[k] - r[j][k]); tot++; if (d <= .01 + 1e-9) m++; else diffKeys[k] = Math.max(diffKeys[k] || 0, d); if (core.includes(k) && d > mx) { mx = d; worst = k + ' Q' + (j + 1); } }));
  labOut.push({ run: name, n: tot, m, mx, worst, diffKeys, ref: r, web: w }); }

fs.writeFileSync(path.join(__dirname, 'web_results.json'), JSON.stringify({ engine: E.ENGINE_VERSION, tests: T, missions, golden: gold, perKey, lab: labOut, aligned, gameScore }, null, 1));
for (const [id, t] of Object.entries(T)) if (!id.startsWith('_')) console.log(id.padEnd(5), t.status.padEnd(13), t.actual.slice(0, 150));
console.log('golden', within, '/', total); for (const a of aligned) console.log('aligned', a.run.padEnd(42), a.m + '/' + a.n, 'max', a.mx.toFixed(3), a.worst, 'first off', a.firstOff, 'fiscal', a.fm + '/' + a.fn, a.fmx.toFixed(2)); for (const l of labOut) console.log('lab', l.m, '/', l.n, 'core max', l.mx.toFixed(4), l.worst, l.run);
