// Five ways to negotiate. Each uses only what a person at the table can see: their own values, what was said, and the offers.
import { packs, same, swing } from '../src/rules/deal.js';
import { act, seems, openIssues, live } from '../src/rules/table.js';
const ALL = (s) => { const k = s.pub.unlocked.length + ':' + s.facts.length; if (s._k !== k) { s._k = k; s._all = packs(openIssues(s)).map((p) => ({ p, u: seems(s, p) })).sort((a, b) => b.u - a.u); } return s._all; };
// What you would guess they want, from public sense, what they told you and what they asked for.
function theirs(s, id, trustWords) {
  const w = {}, o = {}; for (const i of openIssues(s)) { w[i.id] = 1; o[i.id] = Object.fromEntries(i.options.map((x, k) => [x.id, 1 - i.prior[k]])); }
  if (trustWords) for (const [i, k] of Object.entries(s.known[id] || {})) if (o[i]) { const c = k.tell ? 0.15 : 0.9; w[i] += ({ high: 3, mid: 1.2, low: 0.3 }[k.level] - w[i]) * c; const at = Object.keys(o[i]).indexOf(k.top), n = Object.keys(o[i]).length; Object.keys(o[i]).forEach((x, j) => { o[i][x] += (1 - Math.abs(j - at) / Math.max(1, n - 1) - o[i][x]) * c; }); }
  let last = null; for (const e of s.log) if (e.who === id && e.pack) { for (const i in e.pack) { o[i][e.pack[i]] = Math.min(1, (o[i][e.pack[i]] ?? 0.5) + 0.15); if (last) w[i] *= last[i] === e.pack[i] ? 1.12 : 0.85; } last = e.pack; }
  for (const e of s.log) if (e.who === id && e.sore) w[e.sore] *= 1.15; // they keep naming it
  for (const e of s.log) if (e.who === id && e.say === 'yes') { const q = s.pub.yours[s.log.filter((x) => x.turn <= e.turn && x.who === 'you' && ['offer', 'final', 'accept', 'two'].includes(x.say)).length - 1]; for (const i in q || {}) o[i][q[i]] = Math.min(1, (o[i][q[i]] ?? 0.5) + 0.2); }
  let t = 0; for (const i in w) t += w[i]; return (p) => { let v = 0; for (const i in p) v += w[i] * (o[i][p[i]] ?? 0.4); return v / t; };
}
const best = (s, floor, trust) => { const g = live(s).map((P) => theirs(s, P.id, trust)); let b = null, bs = -1; for (const { p, u } of ALL(s)) { if (u < floor) break; const v = Math.min(...g.map((f) => f(p))) + g.reduce((a, f) => a + f(p), 0) / g.length; if (v > bs && !s.pub.yours.some((q) => same(q, p))) { bs = v; b = p; } } return b; };
const offered = (s) => Object.entries(s.pub.theirs).filter(([, p]) => s.minds.length === 1 || !s.pub.yours.some((q) => same(q, p))).map(([id, p]) => ({ id, p, u: seems(s, p) })).sort((a, b) => b.u - a.u)[0];
const issues = (s) => s.pub.issues.map((i) => i.id), bySwing = (s) => issues(s).sort((a, b) => swing(s.you.v, b) - swing(s.you.v, a));
const span = (s, k) => s.you.limit + (ALL(s)[0].u - s.you.limit) * k;
const facts = (s) => s.scn.parties.flatMap((p) => (p.facts || []).map((f) => ({ f, who: p.who })));
function haggle(s, from, to, o = {}) { // slide from one ambition to another as time runs out
  const n = s.scn.turns - (o.head || 0), k = Math.min(1, Math.max(0, (s.pub.turn - (o.head || 0)) / Math.max(1, n - 1))), floor = span(s, from + (to - from) * k ** (o.curve || 1)), t = offered(s);
  if (t && t.u >= floor - 0.5) return { t: 'accept', to: t.id }; if (s.left <= 1 && t && t.u > s.you.limit) return { t: 'accept', to: t.id };
  let pack = best(s, floor, o.trust), d = 0; while (!pack && d++ < 12) pack = best(s, floor - d * 3, o.trust); if (!pack || seems(s, pack) < s.you.limit) return t && t.u > s.you.limit ? { t: 'accept', to: t.id } : { t: 'wait' }; return { t: 'offer', pack };
}
// Ask the awkward question. If they dodge, tell them something true and ask once more.
function dig(s, m, max) {
  const F = facts(s).slice(0, 2); for (const x of F) { const k = 'f' + x.f.id; if (s.facts.includes(x.f) || (m[k] || 0) >= 3 || s.pub.turn >= max) continue; m[k] = (m[k] || 0) + 1; if (m[k] === 2) { const told = (m.told ||= []), i = bySwing(s).find((q) => !told.includes(q)); if (i) { told.push(i); return { t: 'tell', to: x.who, issue: i }; } } return { t: 'fact', to: x.who, fact: x.f.id }; } return null; }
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
export function playOut(s, style) { const m = { i: 0 }; let g = 0; while (!s.over && g++ < 60) act(s, (PLAYERS[style] || SHORTCUTS[style])(s, m)); return s; }
