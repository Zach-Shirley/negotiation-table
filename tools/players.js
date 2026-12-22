// Five ways to negotiate. Each uses only what a person at the table can see: their own values, what was said, and the offers.
import { packs, same, swing, fits } from '../src/rules/deal.js';
import { act, seems, openIssues, live, refused, agreedTo, offersLeft, openPack } from '../src/rules/table.js';
const ALL = (s) => { const k = [s.pub.unlocked.length, s.facts.length, s.pub.lost.length, s.cost, s.pub.changes].join(':'); if (s._k !== k) { s._k = k; s._all = packs(openIssues(s)).filter((p) => fits(s.pub, p)).map((p) => ({ p, u: seems(s, p) })).sort((a, b) => b.u - a.u); } return s._all; };
// What you would guess they want, from public sense, what they told you and what they asked for.
function theirs(s, id, trustWords) {
  const w = {}, o = {}; for (const i of openIssues(s)) { w[i.id] = 1; o[i.id] = Object.fromEntries(i.options.map((x, k) => [x.id, 1 - i.prior[k]])); }
  if (trustWords) for (const [i, k] of Object.entries(s.known[id] || {})) if (o[i]) { const c = k.tell ? 0.15 : 0.9; w[i] += ({ high: 3, mid: 1.2, low: 0.3 }[k.level] - w[i]) * c; const at = Object.keys(o[i]).indexOf(k.top), n = Object.keys(o[i]).length; Object.keys(o[i]).forEach((x, j) => { o[i][x] += (1 - Math.abs(j - at) / Math.max(1, n - 1) - o[i][x]) * c; }); }
  let shown = null; for (const e of s.log) { if (e.who === 'you' && e.say === 'two') shown = [e.pack, e.other]; if (e.who === id && e.say === 'prefer' && shown && !e.even) { const [a, b] = e.pick ? [shown[1], shown[0]] : shown, dif = Object.keys(a).filter((i) => a[i] !== b[i]); for (const i of dif) { const g = 0.36 / dif.length; o[i][a[i]] = Math.min(1, (o[i][a[i]] ?? 0.5) + g); o[i][b[i]] = Math.max(0, (o[i][b[i]] ?? 0.5) - g); if (dif.length === 1) w[i] *= e.much === 'far' ? 1.8 : 0.6; } } }
  let last = null; for (const e of s.log) if (e.who === id && e.pack) { for (const i in e.pack) { o[i][e.pack[i]] = Math.min(1, (o[i][e.pack[i]] ?? 0.5) + 0.15); if (last) w[i] *= last[i] === e.pack[i] ? 1.12 : 0.85; } last = e.pack; }
  for (const e of s.log) if (e.who === id && e.sore) w[e.sore] *= 1.15; // they keep naming it
  for (const e of s.log) if (e.who === id && e.say === 'yes') { const q = s.pub.yours[s.log.filter((x) => x.turn <= e.turn && x.who === 'you' && ['offer', 'final', 'accept', 'two', 'carry'].includes(x.say)).length - 1]; for (const i in q || {}) o[i][q[i]] = Math.min(1, (o[i][q[i]] ?? 0.5) + 0.2); }
  let t = 0; for (const i in w) t += w[i]; return (p) => { let v = 0; for (const i in p) v += w[i] * (o[i][p[i]] ?? 0.4); return v / t; };
}
const best = (s, floor, trust) => { const g = live(s).map((P) => theirs(s, P.id, trust)); let b = null, bs = -1; for (const { p, u } of ALL(s)) { if (u < floor) break; const v = Math.min(...g.map((f) => f(p))) + g.reduce((a, f) => a + f(p), 0) / g.length; if (v > bs && !(s.way.shuttle ? live(s).some((P) => refused(s, P.id, p)) : s.pub.yours.some((q) => same(q, p)))) { bs = v; b = p; } } return b; };
const offered = (s) => Object.entries(s.pub.theirs).filter(([id, p]) => s.minds.length === 1 || !(s.way.shuttle ? live(s).some((P) => P.id !== id && refused(s, P.id, p)) : s.pub.yours.some((q) => same(q, p)))).map(([id, p]) => ({ id, p, u: seems(s, p) })).sort((a, b) => b.u - a.u)[0];
const issues = (s) => s.pub.issues.map((i) => i.id), bySwing = (s) => issues(s).sort((a, b) => swing(s.you.v, b) - swing(s.you.v, a));
const span = (s, k) => s.you.limit + (ALL(s)[0].u - s.you.limit) * k;
const facts = (s) => s.scn.parties.flatMap((p) => (p.facts || []).map((f) => ({ f, who: p.who })));
function haggle(s, from, to, o = {}) { // slide from one ambition to another as time runs out
  const n = (s.way.fade ? 5 : s.way.sea ? 6 : s.way.rival ? 5 : s.way.hush ? 7 : s.scn.turns) - (o.head || 0), k = Math.min(1, Math.max(0, (s.pub.turn - (o.head || 0)) / Math.max(1, n - 1))), floor = span(s, from + (to - from) * k ** (o.curve || 1)), t = offered(s);
  if (t && t.u >= floor - 0.5) return { t: 'accept', to: t.id }; if (ending(s) && t && t.u > s.you.limit) return { t: 'accept', to: t.id };
  let pack = best(s, floor, o.trust), d = 0; while (!pack && d++ < 12) pack = best(s, floor - d * 3, o.trust); if (!pack || seems(s, pack) < s.you.limit) return t && t.u > s.you.limit ? { t: 'accept', to: t.id } : { t: 'wait' }; return { t: 'offer', pack };
}
// Ask the awkward question. If they dodge, tell them something true and ask once more.
function dig(s, m, max) {
  const F = facts(s).slice(0, 2); for (const x of F) { const k = 'f' + x.f.id; if (s.facts.includes(x.f) || (m[k] || 0) >= 3 || s.pub.turn >= max) continue; m[k] = (m[k] || 0) + 1; if (m[k] === 2) { const told = (m.told ||= []), i = bySwing(s).find((q) => !told.includes(q)); if (i) { told.push(i); return { t: 'tell', to: x.who, issue: i }; } } return { t: 'fact', to: x.who, fact: x.f.id }; } return null; }
// The last chance to close: a counter they can see, or the signs at a table without one.
const ending = (s) => (s.way.hush ? s.log.slice(-2).some((e) => e.who === 'event' && [s.way.signs[1], s.way.signs[2]].includes(e.text)) : s.left <= 1);
export const PLAYERS = {
  honest(s, m) { const q = live(s), i = m.i++, n = q.length; m.told ||= []; if (i < n) { const x = bySwing(s)[0]; m.told.push(x); return { t: 'tell', to: q[i].id, issue: x }; } const d = dig(s, m, s.scn.turns * 0.5); if (d) return d; m.head ??= s.pub.turn + (n < 3 ? n : 0); if (s.pub.turn < m.head) { const P = q[s.pub.turn % n], seen = s.known[P.id] || {}; return { t: 'ask', to: P.id, issue: bySwing(s).reverse().find((x) => !seen[x]) || issues(s)[0] }; } return haggle(s, 0.72, 0.18, { head: m.head, trust: true }); },
  aggressive(s, m) { m.i++; if (s.left <= 3 && !m.f) { m.f = 1; const t = offered(s); if (t && t.u > span(s, 0.5)) return { t: 'accept', to: t.id }; return { t: 'final', pack: best(s, span(s, 0.45)) || ALL(s)[0].p }; } return haggle(s, 1, 0.42, { curve: 1.6 }); },
  soft(s, m) { m.i++; if (m.i === 1) return { t: 'tell', to: live(s)[0].id, issue: bySwing(s)[0] }; return haggle(s, 0.5, 0.05, { curve: 0.7 }); },
  bluffing(s, m) { const i = m.i++, q = live(s), low = bySwing(s).pop(); if (i < Math.min(2, q.length)) return { t: 'claimalt', to: q[i].id, strength: 0.9 }; if (i === Math.min(2, q.length)) return { t: 'bluff', to: q[0].id, issue: low, level: 'high' }; return haggle(s, 0.85, 0.25, { curve: 1.2 }); },
  analytical(s, m) { m.i++; const q = live(s), I = issues(s), room = Math.floor(s.scn.turns * 0.45), d = dig(s, m, room - 1); if (d) return d; if (m.head === undefined) { for (const i of I) for (const P of q) if (s.pub.turn < room && !(m.asked ||= {})[P.id + i] && (q.length === 1 || swing(s.you.v, i) > 0)) { m.asked[P.id + i] = 1; return { t: 'ask', to: P.id, issue: i }; } m.head = s.pub.turn; } return haggle(s, 0.8, 0.2, { head: m.head, trust: true }); },
};
// Not one of the five: people looking for a shortcut. Tests make sure these don't pay.
export const SHORTCUTS = {
  ultimatum(s, m) { m.i++; const P = live(s)[0]; void P; return { t: 'final', pack: best(s, span(s, Math.max(0.1, 0.8 - 0.12 * m.i))) || ALL(s)[0].p }; },
  nagging(s, m) { m.i++; const t = offered(s); if (t && t.u > span(s, 0.7)) return { t: 'accept', to: t.id }; return s.left > 2 ? { t: 'wait' } : haggle(s, 0.6, 0.3); },
  walker(s, m) { m.i++; const t = offered(s); if (m.i < 3) return haggle(s, 0.7, 0.6); if (m.i === 3) return { t: 'walk' }; return t && t.u > s.you.limit ? { t: 'accept', to: t.id } : haggle(s, 0.6, 0.1); },
};
// Each table with its own way of doing business, handled in character.
const LIAR = { bluffing: 1, aggressive: 1, ultimatum: 1 }, CAREFUL = { honest: 1, analytical: 1 };
function special(s, style, m) {
  const w = s.way, P = live(s)[0], t = s.pub.theirs[P.id];
  if (s.question) { const q = s.question, by = bySwing(s); if (q.kind === 'alt') return { t: 'answer', strength: style === 'bluffing' ? 0.9 : [0.15, 0.5, 0.9].reduce((a, b) => (Math.abs(b - s.you.alt) < Math.abs(a - s.you.alt) ? b : a)), no: style === 'aggressive' }; const real = q.kind === 'last' ? by[0] : by.at(-1); return { t: 'answer', issue: LIAR[style] ? (q.kind === 'last' ? by.at(-1) : by[1]) : real }; }
  if (w.mirror && !s.understood) { const K = s.known[P.id] || {}, hi = Object.keys(K).find((i) => K[i].level === 'high'), un = issues(s).filter((i) => !K[i]); if (hi) return { t: 'mirror', issue: hi }; if (CAREFUL[style] && un.length && (m.q = (m.q || 0) + 1) < 5) return m.q === 2 && !m.told0 ? ((m.told0 = 1), { t: 'tell', issue: bySwing(s)[0] }) : { t: 'ask', issue: un[0] }; m.tried ||= []; const g = issues(s).find((i) => !m.tried.includes(i)); m.tried.push(g); return { t: 'mirror', issue: g }; }
  if (w.piece) { if (style === 'walker' && m.i++ === 2) return { t: 'walk' }; if (style === 'nagging' && s.left > 7) return { t: 'wait' }; if (CAREFUL[style] && s.pub.turn < (style === 'honest' ? 3 : 4)) { if (s.pub.turn === 0) return { t: 'tell', issue: bySwing(s)[0] }; if (!s.facts.length && (m.df = (m.df || 0) + 1) < 3) return { t: 'fact', fact: P.facts[0].id }; } const L = s.pub.locked, rest = openIssues(s).filter((i) => !(i.id in L));
    if (!LIAR[style]) { const g = theirs(s, P.id, true), fits = ALL(s).filter(({ p }) => Object.keys(L).every((i) => p[i] === L[i])), n0 = Math.max(0, s.pub.turn - 3), fl = span(s, { honest: 0.62, analytical: 0.68, soft: 0.2 }[style] - n0 * 0.05 || 0.3); let b = null, bs = -1; for (const { p, u } of fits) { if (u < Math.max(fl, s.you.limit)) continue; const v = g(p); if (v > bs) { bs = v; b = p; } } b ||= fits[0].p; const no = (i) => s.log.some((e) => e.who === 'you' && e.say === 'piece' && e.issue === i && e.option === b[i] && e.turn > s.pub.turn - 3), back = Object.entries(s.pieceback || {}).find(([i, o]) => o && !(i in L) && fits.some(({ p, u }) => p[i] === o && u >= Math.max(s.you.limit + 1, fl - 6))); if (back) return { t: 'piece', issue: back[0], option: back[1] }; const gain = (i) => { const w = { ...b }; let lo = 1, hi = 0; for (const o of i.options) { w[i.id] = o.id; const v = g(w); lo = Math.min(lo, v); hi = Math.max(hi, v); } return g(b) - lo - (hi - g(b)); }, i = [...rest].sort((x, y) => no(x.id) - no(y.id) || gain(y) - gain(x))[0]; return { t: 'piece', issue: i.id, option: b[i.id] }; }
    const mine = (i) => swing(s.you.v, i.id), order = LIAR[style] ? rest.sort((a, b) => mine(b) - mine(a)) : rest.sort((a, b) => mine(a) - mine(b)), i = order[m.k ? m.k % order.length : 0], back = s.pieceback?.[i.id], val = (o) => (s.you.v[i.id][o] || 0) + s.facts.reduce((a, f) => a + (f.adj?.[i.id]?.[o] || 0), 0);
    if (!back && (m['r' + i.id] || 0) > 0 && order.length > 1) m.k = (m.k || 0) + 1; const op = [...i.options].sort((a, b) => val(b.id) - val(a.id)), late = s.left <= rest.length + 1, give = (style === 'soft' ? op.length - 1 : LIAR[style] ? 0 : Object.keys(L).length === 0 ? op.length - 1 : 0) + (m['r' + i.id] || 0); m['r' + i.id] = (m['r' + i.id] || 0) + 1; return { t: 'piece', issue: i.id, option: back && (late || m['r' + i.id] > 1) ? back : op[Math.min(op.length - 1, give)].id }; }
  if (w.kind && s.word) { const shaky = s.log.filter((e) => e.who === P.id).at(-1)?.tell; if (shaky && style !== 'aggressive') return { t: 'sure' }; return { t: 'accept', to: P.id }; }
  if (w.paper && s.pending && t) { if (CAREFUL[style] && !s.read) return { t: 'read' }; return { t: 'accept', to: P.id }; }
  if (w.allies && s.friends.length > s.allies.length && s.allies.length < w.allies && s.pub.turn > 1 && style !== 'aggressive') { const f = s.friends.find((x) => !s.allies.includes(x)); if (f) return { t: 'call', who: f }; }
  if (w.point && CAREFUL[style] && s.pub.turn > 1 && s.pub.turn < 7) { const b = best(s, span(s, 0.55), true), i = issues(s)[(m.pt = (m.pt || 0) + 1) % 4], o = b && openIssues(s).find((x) => x.id === i).options.find((x) => x.id !== b[i]); if (b && o) return { t: 'two', a: b, b: { ...b, [i]: o.id } }; }
  if (w.shuttle && s.pub.turn > 2) { for (const A of live(s)) for (const e of s.log.filter((x) => (x.who === A.id && x.pack) || (x.who === 'you' && x.pack && agreedTo(s, A.id, x.pack))).reverse()) for (const B of live(s)) if (B !== A && !agreedTo(s, B.id, e.pack) && !refused(s, B.id, e.pack) && seems(s, e.pack) >= span(s, 0.75 - 0.055 * s.pub.turn) && seems(s, e.pack) > s.you.limit) return { t: 'offer', to: B.id, pack: e.pack }; }
  return null;
}
const DEALS = ['offer', 'final', 'two'];
export function choose(s, style, m) {
  let x = special(s, style, m) || (PLAYERS[style] || SHORTCUTS[style])(s, m); const P = live(s)[0], t = offered(s);
  if (DEALS.includes(x.t) && offersLeft(s) < 1) x = t && t.u > s.you.limit && (s.left < 3 || t.u > span(s, 0.4)) ? { t: 'accept', to: t.id } : s.left > 1 ? { t: 'wait' } : { t: 'walk' };
  if (s.pub.form && x.t === 'accept' && (!t || t.u < s.you.limit)) { const i = issues(s).find((q) => !s.known[P.id]?.[q]); x = i ? { t: 'ask', issue: i } : { t: 'wait' }; }
  if (s.way.fade && s.pub.turn > 3 && ['ask', 'fact', 'tell'].includes(x.t)) x = haggle(s, 0.6, 0.15, { head: 3, trust: true }); if (s.way.point && x.t === 'ask') x = { t: 'alt' }; if (DEALS.includes(x.t) && x.t !== 'two' && !openPack(s, x.pack)) x = { t: 'wait' };
  if (s.way.shuttle && DEALS.includes(x.t) && !x.to) { const L = live(s); x.to = (L.find((q) => agreedTo(s, q.id, x.pack)) ? L.find((q) => !agreedTo(s, q.id, x.pack)) : L[s.pub.turn % L.length])?.id || P.id; }
  if (s.way.paper && x.t === 'accept' && CAREFUL[style] && !s.read) x = { t: 'read' }; if (x.t !== 'read' && x.t !== 'accept') s.read = false;
  if (x.t === 'piece' && Object.keys(s.pub.locked).length === s.pub.issues.length - 1 && seems(s, { ...s.pub.locked, [x.issue]: x.option }) < s.you.limit) x = s.left > 2 ? { t: 'wait' } : { t: 'walk' };
  return x;
}
export function playOut(s, style) { const m = { i: 0 }; let g = 0; while (!s.over && g++ < 80) { const n = s.log.length; act(s, choose(s, style, m)); if (s.log.length === n) act(s, { t: 'wait' }); } return s; }
