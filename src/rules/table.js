// One meeting. Holds the only copy of both sides' private facts and hands each mind just its own.
import { packs, worth, same, level, topOption } from './deal.js';
import { makeRng } from './rng.js';
import * as M from './mind.js';
export function openTable(scn, cast, rep = {}, seed = 1) {
  const issues = scn.issues.map((i) => ({ id: i.id, name: i.name, say: i.say, prior: i.prior, options: i.options.map((o) => ({ ...o })) }));
  const pub = { issues, unlocked: [], yours: [], theirs: {}, turn: 0, turns: scn.turns };
  const s = { scn, pub, rng: makeRng(seed), left: scn.turns, log: [], over: false, result: null, known: {}, facts: [], yes: {}, lies: [], heard: [], final: false, trust: [], you: { v: scn.you.v, links: scn.you.links || null, limit: scn.you.limit, alt: scn.you.altStrength ?? 0.5 }, firm: rep.firm || 0, cast };
  s.minds = scn.parties.map((p) => M.makeMind(cast[p.who], p, pub, { trust: rep.trust?.[p.who], firm: rep.firm }));
  for (const P of s.minds) if (cast[P.id].nature.hard > 0.55 || scn.parties.find((p) => p.who === P.id).opens) { if (s.minds.length === 1) { pub.theirs[P.id] = M.anchor(P, pub); note(s, P, { say: 'open', pack: pub.theirs[P.id] }); } }
  mark(s); return s;
}
const mark = (s) => s.trust.push(Object.fromEntries(s.minds.map((P) => [P.id, Math.round(P.trust)])));
const mind = (s, id) => s.minds.find((P) => P.id === id) || s.minds[0];
function note(s, P, r) { const e = { who: P.id, turn: s.pub.turn, ...r }; s.log.push(e); if (r.false) s.lies.push(e); return e; }
const you = (s, r) => s.log.push({ who: 'you', turn: s.pub.turn, ...r });
export const live = (s) => s.minds.filter((P) => !P.gone);
export const openIssues = (s) => M.open(s.pub);
// What a pack is worth to you as far as you know, and as it really is.
export const seems = (s, pack) => { let u = worth(s.you.v, pack, s.you.links); for (const f of s.facts) for (const i in f.adj || {}) u += f.adj[i][pack[i]] || 0; return u; };
export const trueWorth = (s, pack) => { let u = worth(s.you.v, pack, s.you.links); for (const p of s.scn.parties) for (const f of p.facts || []) for (const i in f.adj || {}) u += f.adj[i][pack[i]] || 0; return u; };
export const yourLevel = (s, i) => level(s.you.v, i, s.pub.issues.map((x) => x.id));
const enough = (s, yes) => { const r = s.scn.rule || {}; return (r.must || []).every((id) => yes[id]) && Object.values(yes).filter(Boolean).length >= (r.need || s.minds.length); };
// Someone stormed out. If the rest can't make a deal without them, that is the end of it.
function gone(s) { const out = s.minds.filter((P) => P.gone && !P.left); if (!out.length) return false; for (const Q of out) { Q.left = true; note(s, Q, { say: 'storm' }); delete s.pub.theirs[Q.id]; } const r = s.scn.rule || {}, left = live(s); if (left.length < (r.need || s.minds.length) || out.some((Q) => (r.must || []).includes(Q.id))) { end(s, null, 'storm'); return true; } return false; }
function spend(s, n = 1) { s.left -= n; s.pub.turn++; mark(s); const ev = (s.scn.events || []).find((e) => e.at === s.pub.turn); if (ev && !s.over) { s.log.push({ who: 'event', turn: s.pub.turn, text: ev.text, limit: ev.limit || 0 }); s.you.limit += ev.limit || 0; for (const P of live(s)) M.hearNews(P, ev); } if (s.left <= 0 && !s.over && !s.pending) end(s, null, 'time'); }
// How each of them feels once the ink is dry: a fair share warms them, and sharp people find out later what you made up.
function settle(s, pack) { for (const P of s.minds) { const u = pack ? M.mindWorth(P, pack) : P.limit, got = (u - P.limit) / Math.max(1, P.best - P.limit); let d = !pack ? -4 : !s.yes[P.id] ? -10 : Math.round(got * 30 - 3); const lied = s.log.filter((e) => e.who === 'you' && e.false && (e.to === P.id)); s.found ||= []; (s.settled ||= {})[P.id] = d; if (lied.length && P.n.sharp >= 0.55 && !P.caught) { d -= 14; s.found.push(P.id); } P.trust = Math.max(0, Math.min(100, P.trust + d)); } }
function end(s, pack, how) { s.over = true; settle(s, pack); const real = pack ? trueWorth(s, pack) : s.you.limit; s.result = { deal: pack, how, you: real, seemed: pack ? seems(s, pack) : s.you.limit, them: Object.fromEntries(s.minds.map((P) => [P.id, pack ? M.mindWorth(P, pack) : P.limit])), trust: Object.fromEntries(s.minds.map((P) => [P.id, Math.round(P.trust)])), yes: { ...s.yes } }; return s.result; }

// Every move takes one turn. t: ask, alt, fact, tell, bluff, claimalt, wait, offer, two, final, accept, walk
export function act(s, m) {
  if (s.over) return; const P = mind(s, m.to), pub = s.pub; s.pending = false;
  if (m.t !== 'offer' && m.t !== 'two' && m.t !== 'final' && m.t !== 'accept' && m.t !== 'walk') { const w = live(s).find((q) => q.warned); if (w) M.hearBluffCalled(w); }
  switch (m.t) {
    case 'ask': { you(s, { say: 'ask', issue: m.issue, to: P.id }); const r = M.askIssue(P, pub, m.issue); if (r.unlock) pub.unlocked.push(`${r.unlock.issue}.${r.unlock.option}`); note(s, P, r); if (r.say === 'claim') (s.known[P.id] ||= {})[m.issue] = { level: r.level, top: r.top, tell: !!r.tell }; break; }
    case 'alt': { you(s, { say: 'askalt', to: P.id }); const r = M.askAlt(P); note(s, P, r); if (r.say === 'alt') (s.known[P.id] ||= {}).alt = { strength: r.strength, tell: !!r.tell }; break; }
    case 'fact': { const f = P.facts.find((x) => x.id === m.fact); you(s, { say: 'askfact', text: f.q, to: P.id }); const r = M.askFact(P, f); note(s, P, r); if (r.say === 'fact' && !s.facts.includes(f)) s.facts.push(f); s.heard.push({ id: f.id, how: r.say }); break; }
    case 'tell': { const lv = yourLevel(s, m.issue); you(s, { say: 'tell', issue: m.issue, level: lv, to: P.id }); note(s, P, M.hearPriority(P, m.issue, lv, topOption(s.you.v, m.issue))); break; }
    case 'bluff': { const lv = yourLevel(s, m.issue); you(s, { say: 'tell', issue: m.issue, level: m.level, to: P.id, false: lv !== m.level }); note(s, P, M.hearPriority(P, m.issue, m.level, topOption(s.you.v, m.issue))); break; }
    case 'claimalt': { you(s, { say: 'claimalt', strength: m.strength, to: P.id, false: m.strength > s.you.alt + 0.2 }); note(s, P, M.hearAlt(P, m.strength, P.knowsAlt ? s.you.alt : undefined)); break; }
    case 'wait': { you(s, { say: 'wait' }); for (const Q of live(s)) { const r = M.hearSilence(Q, s.left - 1); if (r.say === 'fill' && s.minds.length === 1) { const c = M.counter(Q, pub, null); if (c && !same(c, pub.theirs[Q.id])) { pub.theirs[Q.id] = c; r.pack = c; } } note(s, Q, r); } break; }
    case 'offer': case 'final': {
      const pack = m.pack; you(s, { say: m.t, pack }); const got = {}; let worst = null;
      for (const Q of live(s)) { let r; if (m.t === 'final') { r = M.hearOffer(Q, pub, pack, s.left - 1); if (!r.yes) { const h = M.hearThreat(Q, pack, s.firm, pub.turn); r = h.yes ? h : { ...r, say: h.say }; } } else r = M.hearOffer(Q, pub, pack, s.left - 1); got[Q.id] = r; s.yes[Q.id] = !!r.yes; }
      pub.yours.push(pack);
      if (enough(s, s.yes)) { for (const Q of live(s)) note(s, Q, got[Q.id].yes ? { say: 'yes' } : { say: 'outvoted' }); end(s, pack, 'deal'); break; }
      if (gone(s)) break;
      if (s.minds.length > 1) { const L = live(s), y = L.filter((Q) => got[Q.id].yes).length; for (const Q of L) if (!got[Q.id].yes) M.hearRoom(Q, 0.4 + (0.6 * y) / Math.max(1, L.length - 1)); }
      for (const Q of live(s)) { const r = got[Q.id]; if (!r.yes && s.left > 1) { if (!worst || M.mindWorth(Q, pack) - M.asks(Q) < worst.d) worst = { Q, d: M.mindWorth(Q, pack) - M.asks(Q) }; } }
      for (const Q of live(s)) { const r = got[Q.id]; if (worst && worst.Q === Q) { const c = M.counter(Q, pub, s.minds.length > 1 ? pack : null); if (c) { r.stuck = same(c, pub.theirs[Q.id]); pub.theirs[Q.id] = c; r.pack = c; if (!r.false) r.sore = M.nameIt(Q, pack, c) || r.sore; } } else delete pub.theirs[Q.id]; note(s, Q, r); }
      break; }
    case 'two': { you(s, { say: 'two', pack: m.a, other: m.b }); for (const Q of live(s)) { M.hearOffer(Q, pub, m.a, s.left - 1, true); const c = M.compare(Q, m.a, m.b), r = Q.gone ? { say: 'storm' } : { say: 'prefer', ...c, close: M.mindWorth(Q, c.pick ? m.b : m.a) >= M.asks(Q) - 6 }; if (!Q.gone) note(s, Q, r); } pub.yours.push(m.a); break; }
    case 'accept': { const pack = pub.theirs[P.id]; if (!pack) return; you(s, { say: 'accept', pack }); s.yes = { [P.id]: true }; for (const Q of live(s)) if (Q !== P) { const r = M.hearOffer(Q, pub, pack, s.left - 1); s.yes[Q.id] = !!r.yes; if (r.say !== 'storm') note(s, Q, r.yes ? { say: 'yes' } : r); } pub.yours.push(pack); if (enough(s, s.yes)) { note(s, P, { say: 'shake' }); end(s, pack, 'deal'); } break; }
    case 'walk': { you(s, { say: 'walk' }); let back = false; for (const Q of live(s)) { const r = M.hearWalk(Q, pub); if (r.say === 'callback') { back = true; pub.theirs[Q.id] = r.pack; s.left = Math.max(s.left, 3); } note(s, Q, r); } if (!back) end(s, null, 'walk'); s.called = back; break; }
  }
  if (!s.over) gone(s); if (!s.over) spend(s); return s;
}

// ---------------------------------------------------------------- afterwards
// Every possible deal, the ones nobody could improve without hurting someone, and where yours landed.
export function review(s) {
  const ids = s.minds.map((P) => P.id), all = packs(s.pub.issues).map((p) => ({ p, y: trueWorth(s, p), t: ids.map((id) => M.mindWorth(mind(s, id), p)) }));
  const rule = s.scn.rule || {}, ok = all.filter((d) => { const yes = Object.fromEntries(ids.map((id, k) => [id, d.t[k] >= mind(s, id).limit])); return enough(s, yes) && d.y >= s.you.limit; });
  const better = (a, b) => a.y >= b.y && a.t.every((v, k) => v >= b.t[k]) && (a.y > b.y + 1e-9 || a.t.some((v, k) => v > b.t[k] + 1e-9));
  const edge = ok.filter((d) => !ok.some((e) => better(e, d))), r = s.result, at = r.deal && all.find((d) => same(d.p, r.deal));
  const sum = (d) => d.y + d.t.reduce((a, b) => a + b, 0) / d.t.length, top = ok.length ? ok.reduce((m, d) => (sum(d) > sum(m) ? d : m)) : null, most = ok.length ? Math.max(...ok.map((d) => d.y)) : s.you.limit;
  const wins = at ? all.filter((d) => better(d, at)).sort((a, b) => sum(b) - sum(a)) : [];
  return { all, ok, edge, at, top, most, win: wins[0] || null, share: most > s.you.limit ? (r.you - s.you.limit) / (most - s.you.limit) : 0, joint: at && top ? sum(at) / sum(top) : 0, terrible: !!r.deal && r.you < s.you.limit, missed: s.scn.parties.flatMap((p) => (p.facts || []).filter((f) => !s.facts.includes(f)).map((f) => ({ ...f, who: p.who, asked: s.heard.find((h) => h.id === f.id)?.how || null }))), rule };
}
