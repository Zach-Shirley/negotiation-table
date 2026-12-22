// One meeting. Holds the only copy of both sides' private facts and hands each mind just its own.
import { packs, fits, changes, worth, same, level, topOption } from './deal.js';
import { makeRng } from './rng.js';
import * as M from './mind.js';
export function openTable(scn, cast, rep = {}, seed = 1) {
  const issues = scn.issues.map((i) => ({ id: i.id, name: i.name, say: i.say, prior: i.prior, options: i.options.map((o) => ({ ...o })) }));
  const pub = { issues, unlocked: [], yours: [], theirs: {}, turn: 0, turns: scn.turns, lost: [], locked: {} };
  const s = { scn, pub, rng: makeRng(seed), left: scn.turns, log: [], over: false, result: null, known: {}, facts: [], yes: {}, lies: [], heard: [], final: false, trust: [], you: { v: scn.you.v, links: scn.you.links || null, limit: scn.you.limit, alt: scn.you.altStrength ?? 0.5 }, firm: rep.firm || 0, cast, way: scn.way || {}, cost: 0, used: 0, fine: {}, heardBy: {}, friends: rep.friends || [], allies: [], fate: rep.fate || 0, question: null };
  if (s.way.hush) s.left = scn.turns - (s.fate % 4);
  s.minds = scn.parties.map((p) => M.makeMind(cast[p.who], p, pub, { trust: rep.trust?.[p.who], firm: rep.firm }));
  for (const P of s.minds) if (cast[P.id].nature.hard > 0.55 || scn.parties.find((p) => p.who === P.id).opens) { if (s.minds.length === 1 && !s.way.piece) { pub.theirs[P.id] = M.anchor(P, pub); note(s, P, { say: 'open', pack: pub.theirs[P.id] }); written(s, P); } }
  for (const P of s.minds) s.heardBy[P.id] = []; if (s.way.questions?.[0]) s.question = s.way.questions[0];
  if (s.way.old) { pub.deal = { ...s.way.old }; s.nos = []; s.you.limit = seems(s, s.way.old); }
  if (s.way.form) { pub.form = s.way.form; pub.changes = 0; for (const P of s.minds) { pub.theirs[P.id] = { ...pub.form }; const e = s.log.find((x) => x.say === 'open'); if (e) e.pack = pub.theirs[P.id]; } }
  mark(s); return s;
}
// What was put on paper, when that isn't quite what was said.
function written(s, P) { if (s.way.paper) s.fine[P.id] = pubTheirs(s, P) && M.smallPrint(P, pubTheirs(s, P)); }
const pub = (s) => s.pub;
const pubTheirs = (s, P) => s.pub.theirs[P.id];
export const openPack = (s, p) => !!p && fits(s.pub, p) && openIssues(s).every((i) => i.options.some((o) => o.id === p?.[i.id]));
const view = (s, P) => (s.way.shuttle ? { ...s.pub, yours: s.heardBy[P.id] } : s.pub);
export const refused = (s, id, p) => (s.way.shuttle ? s.heardBy[id] : s.pub.yours).some((q) => same(q, p)) && !(s.way.shuttle && mind(s, id).agreed.some((q) => same(q, p)));
export const offersLeft = (s) => (s.way.offers ? s.way.offers - s.used : Infinity);
// A signed paper is changed a line or two at a time.
export const canSwap = (s, p) => openPack(s, p) && [1, 2].includes(changes(s.pub.deal, p)) && !s.nos.some((q) => same(q, p));
export const agreedTo = (s, id, p) => mind(s, id).agreed.some((q) => same(q, p));
const mark = (s) => s.trust.push(Object.fromEntries(s.minds.map((P) => [P.id, Math.round(P.trust)])));
const mind = (s, id) => s.minds.find((P) => P.id === id) || s.minds[0];
function note(s, P, r) { const e = { who: P.id, turn: s.pub.turn, ...r }; s.log.push(e); if (r.false) s.lies.push(e); return e; }
const you = (s, r) => s.log.push({ who: 'you', turn: s.pub.turn, ...r });
export const live = (s) => s.minds.filter((P) => !P.gone);
export const openIssues = (s) => M.open(s.pub);
// What a pack is worth to you as far as you know, and as it really is.
export const seems = (s, pack) => { let u = worth(s.you.v, pack, s.you.links); for (const f of s.facts) for (const i in f.adj || {}) u += f.adj[i][pack[i]] || 0; return u - s.cost; };
export const trueWorth = (s, pack) => { let u = worth(s.you.v, pack, s.you.links); for (const p of s.scn.parties) for (const f of p.facts || []) for (const i in f.adj || {}) u += f.adj[i][pack[i]] || 0; return u - s.cost; };
export const yourLevel = (s, i) => level(s.you.v, i, s.pub.issues.map((x) => x.id));
const enough = (s, yes) => { const r = s.scn.rule || {}; return (r.must || []).every((id) => yes[id]) && Object.values(yes).filter(Boolean).length >= (r.need || s.minds.length); };
// Someone stormed out. If the rest can't make a deal without them, that is the end of it.
function gone(s) { const out = s.minds.filter((P) => P.gone && !P.left); if (!out.length) return false; for (const Q of out) { Q.left = true; note(s, Q, { say: 'storm' }); delete s.pub.theirs[Q.id]; } const r = s.scn.rule || {}, left = live(s); if (left.length < (r.need || s.minds.length) || out.some((Q) => (r.must || []).includes(Q.id))) { end(s, null, 'storm'); return true; } return false; }
function spend(s, n = 1) { s.left -= n; s.pub.turn++; mark(s); const ev = (s.scn.events || []).find((e) => e.at === s.pub.turn); if (ev && !s.over) { s.log.push({ who: 'event', turn: s.pub.turn, text: ev.text, limit: ev.limit || 0 }); s.you.limit += ev.limit || 0; for (const P of live(s)) M.hearNews(P, ev); if (ev.lose) { s.pub.lost.push(ev.lose); for (const id in s.pub.theirs) if (!openPack(s, s.pub.theirs[id])) delete s.pub.theirs[id]; s.log.at(-1).lose = ev.lose; } }
  if (s.over) return; const w = s.way; if (w.fade) s.cost = w.fade * Math.max(0, s.pub.turn - (w.free || 0)); if (w.hush) { for (const P of live(s)) M.nudge(P, w.hush); const t = w.signs[s.left]; if (t && s.left > 0) s.log.push({ who: 'event', turn: s.pub.turn, text: t }); }
  if (s.left > 0 && w.questions) s.question = w.questions.find((q) => q.at === s.pub.turn) || null;
  const togo = w.piece ? s.pub.issues.length - Object.keys(s.pub.locked).length : 0; // no point sitting on once there are more terms than moves
  if ((s.left <= 0 || s.left < togo) && !s.over && !s.pending) end(s, null, 'time'); }
// How each of them feels once the ink is dry: a fair share warms them, and sharp people find out later what you made up.
function settle(s, pack) { for (const P of s.minds) { const u = pack ? M.mindWorth(P, pack) : P.limit, got = (u - P.limit) / Math.max(1, P.best - P.limit); let d = !pack ? (s.broke ? -16 : -4) : !s.yes[P.id] ? -10 : Math.round(got * 30 - 3); const lied = s.log.filter((e) => e.who === 'you' && e.false && (e.to === P.id)); s.found ||= []; (s.settled ||= {})[P.id] = d; if (lied.length && P.n.sharp >= 0.55 && !P.caught) { d -= 14; s.found.push(P.id); } P.trust = Math.max(0, Math.min(100, P.trust + d)); } }
function end(s, pack, how) { s.over = true; if (s.way.old) { pack = { ...s.pub.deal }; how = same(pack, s.way.old) ? 'old' : 'deal'; s.yes = { [s.minds[0].id]: true }; s.you.limit = trueWorth(s, s.way.old); } settle(s, pack); const real = pack ? trueWorth(s, pack) : s.you.limit; s.result = { deal: pack, how, you: real, seemed: pack ? seems(s, pack) : s.you.limit, them: Object.fromEntries(s.minds.map((P) => [P.id, pack ? M.mindWorth(P, pack) : P.limit])), trust: Object.fromEntries(s.minds.map((P) => [P.id, Math.round(P.trust)])), yes: { ...s.yes } }; return s.result; }

// Every move takes one turn. t: ask, alt, fact, tell, bluff, claimalt, wait, offer, two, final, accept, walk
export function act(s, m) {
  if (s.over) return; const P = mind(s, m.to), pub = s.pub, w = s.way, deals = ['offer', 'two', 'final', 'accept'].includes(m.t);
  // Some people do business their own way, and some moves aren't possible with them.
  if (m.t === 'answer') { if (s.question) answer(s, P, m); return s; }
  if (w.old ? !['swap', 'wish', 'fact', 'walk'].includes(m.t) || (m.t === 'swap' && !canSwap(s, m.pack)) : m.t === 'swap' || m.t === 'wish') return s;
  if (m.t !== 'walk' && (s.question || (w.mirror && !s.understood && deals) || (w.piece && deals) || (w.point && m.t === 'ask') || (offersLeft(s) < 1 && deals && m.t !== 'accept'))) return s;
  if (['offer', 'final'].includes(m.t) && !openPack(s, m.pack)) return s; if (m.t === 'two' && !(openPack(s, m.a) && openPack(s, m.b))) return s; if (m.t === 'accept' && !pub.theirs[P.id]) return s; if (m.t === 'read' && !(w.paper && pub.theirs[P.id])) return s; if (m.t === 'sure' && !(w.kind && s.word)) return s; if (m.t === 'mirror' && (!w.mirror || s.understood)) return s; if (m.t === 'piece' && (!w.piece || m.issue in pub.locked || !pub.issues.find((i) => i.id === m.issue)?.options.some((o) => o.id === m.option))) return s; if (m.t === 'call' && (!w.allies || s.allies.length >= w.allies || !s.friends.includes(m.who) || s.allies.includes(m.who))) return s;
  s.pending = false; if (deals && m.t !== 'accept') s.used++; if (w.shuttle && deals) { errand(s, P, m); if (!s.over) gone(s); if (!s.over) spend(s); return s; }
  if (m.t !== 'offer' && m.t !== 'two' && m.t !== 'final' && m.t !== 'accept' && m.t !== 'walk') { const w = live(s).find((q) => q.warned); if (w) M.hearBluffCalled(w); }
  switch (m.t) {
    case 'ask': { you(s, { say: 'ask', issue: m.issue, to: P.id }); const r = M.askIssue(P, pub, m.issue); if (r.unlock) pub.unlocked.push(`${r.unlock.issue}.${r.unlock.option}`); note(s, P, r); if (r.say === 'claim') (s.known[P.id] ||= {})[m.issue] = { level: r.level, top: r.top, tell: !!r.tell }; break; }
    case 'alt': { you(s, { say: 'askalt', to: P.id }); const r = M.askAlt(P); note(s, P, r); if (r.say === 'alt') (s.known[P.id] ||= {}).alt = { strength: r.strength, tell: !!r.tell }; break; }
    case 'fact': { const f = P.facts.find((x) => x.id === m.fact); you(s, { say: 'askfact', text: f.q, to: P.id }); const r = M.askFact(P, f); note(s, P, r); if (r.say === 'fact' && !s.facts.includes(f)) s.facts.push(f); s.heard.push({ id: f.id, how: r.say }); if (w.old) s.you.limit = seems(s, w.old); break; }
    case 'wish': { you(s, { say: 'wish' }); const r = M.askWish(P, pub.deal); note(s, P, r); (s.known[P.id] ||= {})[r.issue] = { level: r.level, top: r.top, tell: false }; break; }
    case 'swap': { you(s, { say: 'swap', from: { ...pub.deal }, pack: m.pack }); const r = M.hearSwap(P, pub.deal, m.pack); if (r.yes) { pub.deal = { ...m.pack }; s.nos = []; } else s.nos.push({ ...m.pack }); note(s, P, r); break; }
    case 'tell': { const lv = yourLevel(s, m.issue); you(s, { say: 'tell', issue: m.issue, level: lv, to: P.id }); note(s, P, M.hearPriority(P, m.issue, lv, topOption(s.you.v, m.issue))); break; }
    case 'bluff': { const lv = yourLevel(s, m.issue); you(s, { say: 'tell', issue: m.issue, level: m.level, to: P.id, false: lv !== m.level }); note(s, P, M.hearPriority(P, m.issue, m.level, topOption(s.you.v, m.issue))); break; }
    case 'claimalt': { you(s, { say: 'claimalt', strength: m.strength, to: P.id, false: m.strength > s.you.alt + 0.2 }); note(s, P, M.hearAlt(P, m.strength, P.knowsAlt ? s.you.alt : undefined)); break; }
    case 'sure': { you(s, { say: 'sure' }); const x = M.askSure(P, pub, s.word); if (x.pack) { pub.theirs[P.id] = x.pack; s.word = null; } note(s, P, x); s.pending = !!x.holds; break; }
    case 'read': { you(s, { say: 'read' }); const f = s.fine[P.id], t = pub.theirs[P.id]; s.fine[P.id] = null; M.hearRead(P, f); const i = f && Object.keys(f).find((k) => f[k] !== t[k]); note(s, P, f ? { say: 'fine', issue: i, option: f[i], tell: true, false: true } : { say: 'clean' }); s.read = true; s.pending = true; break; }
    case 'mirror': { you(s, { say: 'mirror', issue: m.issue }); const x = M.hearMirror(P, m.issue); if (x.say !== 'misread') { s.understood = true; (s.known[P.id] ||= {})[x.issue] = { level: 'high', top: topOption(P.v, x.issue) }; } note(s, P, x); break; }
    case 'piece': { you(s, { say: 'piece', issue: m.issue, option: m.option }); const x = M.hearPiece(P, pub, m.issue, m.option); if (x.yes) pub.locked[m.issue] = m.option; else (s.pieceback ||= {})[m.issue] = x.option; note(s, P, x); if (Object.keys(pub.locked).length === pub.issues.length) { s.yes[P.id] = true; note(s, P, { say: 'shake' }); end(s, { ...pub.locked }, 'deal'); } break; }
    case 'call': { const f = s.scn.allies.find((a) => a.who === m.who); s.allies.push(m.who); you(s, { say: 'call', who2: m.who }); s.log.push({ who: 'friend', turn: pub.turn, name: m.who, text: f.text }); for (const Q of live(s)) M.hearNews(Q, f); for (const id of f.learn || []) for (const p of s.scn.parties) for (const x of p.facts) if (x.id === id && !s.facts.includes(x)) s.facts.push(x); break; }
    case 'wait': { you(s, { say: 'wait' }); for (const Q of live(s)) { if (w.shuttle && Q !== P) continue; const r = M.hearSilence(Q, s.left - 1); if (r.say === 'fill' && s.minds.length === 1) { const c = M.counter(Q, pub, null); if (c && !same(c, pub.theirs[Q.id])) { pub.theirs[Q.id] = c; r.pack = c; } } note(s, Q, r); } break; }
    case 'offer': case 'final': {
      const pack = m.pack; you(s, { say: m.t, pack }); const got = {}; let worst = null;
      for (const Q of live(s)) { let r; if (m.t === 'final') { r = M.hearOffer(Q, pub, pack, s.left - 1); if (!r.yes) { const h = M.hearThreat(Q, pack, s.firm, pub.turn); r = h.yes ? h : { ...r, say: h.say }; } } else r = M.hearOffer(Q, pub, pack, s.left - 1); if (w.kind && !(r.yes && r.say === 'yield')) r = M.hearKindly(Q, pack) || r; got[Q.id] = r; s.yes[Q.id] = !!r.yes; }
      pub.yours.push(pack);
      if (enough(s, s.yes) && (w.kind || w.paper)) { note(s, P, got[P.id]); pub.theirs[P.id] = pack; s.word = pack; written(s, P); s.pending = true; break; } s.word = null;
      if (enough(s, s.yes)) { for (const Q of live(s)) note(s, Q, got[Q.id].yes ? { say: 'yes' } : { say: 'outvoted' }); end(s, pack, 'deal'); break; }
      if (gone(s)) break;
      if (s.minds.length > 1) { const L = live(s), y = L.filter((Q) => got[Q.id].yes).length; for (const Q of L) if (!got[Q.id].yes) M.hearRoom(Q, 0.4 + (0.6 * y) / Math.max(1, L.length - 1)); }
      for (const Q of live(s)) { const r = got[Q.id]; if (!r.yes && s.left > 1) { if (!worst || M.mindWorth(Q, pack) - M.asks(Q) < worst.d) worst = { Q, d: M.mindWorth(Q, pack) - M.asks(Q) }; } }
      if (w.point) { for (const Q of live(s)) note(s, Q, { say: got[Q.id].close || got[Q.id].near ? 'nearly' : 'no' }); break; }
      for (const Q of live(s)) { const r = got[Q.id]; if (worst && worst.Q === Q) { const c = M.counter(Q, pub, s.minds.length > 1 ? pack : null); if (c) { r.stuck = same(c, pub.theirs[Q.id]); pub.theirs[Q.id] = c; r.pack = c; if (!r.false) r.sore = M.nameIt(Q, pack, c) || r.sore; if (!r.false) r.small = level(Q.v, r.sore, Q.ids) === 'low'; written(s, Q); } } else delete pub.theirs[Q.id]; note(s, Q, r); }
      break; }
    case 'two': { you(s, { say: 'two', pack: m.a, other: m.b }); for (const Q of live(s)) { M.hearOffer(Q, pub, m.a, s.left - 1, true); const c = M.compare(Q, m.a, m.b), r = Q.gone ? { say: 'storm' } : { say: 'prefer', ...c, close: M.mindWorth(Q, c.pick ? m.b : m.a) >= M.asks(Q) - 6, much: w.point ? (M.byHowMuch(Q, m.a, m.b) > 14 ? 'far' : 'near') : null }; if (!Q.gone) note(s, Q, r); } pub.yours.push(m.a); break; }
    case 'accept': { const pack = pub.theirs[P.id]; if (!pack) return; you(s, { say: 'accept', pack }); s.yes = { [P.id]: true }; for (const Q of live(s)) if (Q !== P) { const r = M.hearOffer(Q, pub, pack, s.left - 1); s.yes[Q.id] = !!r.yes; if (r.say !== 'storm') note(s, Q, r.yes ? { say: 'yes' } : r); } pub.yours.push(pack); if (w.kind && M.mindWorth(P, pack) < P.limit) { s.broke = pack; s.yes = {}; note(s, P, { say: 'shake' }); end(s, null, 'broke'); break; } if (enough(s, s.yes)) { note(s, P, { say: 'shake' }); const f = s.fine[P.id]; if (f) s.unread = Object.keys(f).find((k) => f[k] !== pack[k]); end(s, f || pack, 'deal'); } break; }
    case 'walk': { if (w.old) { you(s, { say: 'stop' }); end(s, null, 'deal'); break; } you(s, { say: 'walk' }); let back = false; for (const Q of live(s)) { const r = M.hearWalk(Q, pub); if (r.say === 'callback') { back = true; if (w.piece) r.pack = null; else pub.theirs[Q.id] = r.pack; s.word = null; written(s, Q); s.left = Math.max(s.left, 3); } note(s, Q, r); } if (!back) end(s, null, 'walk'); s.called = back; break; }
  }
  if (!s.over) gone(s); if (!s.over) spend(s); return s;
}
// They won't sit in the same room, so an offer reaches one of them, and you do the walking.
function errand(s, P, m) {
  const pub = s.pub, say = (r) => note(s, P, r), all = live(s), others = all.filter((Q) => Q !== P), v = view(s, P);
  if (m.t === 'two') { you(s, { say: 'two', pack: m.a, other: m.b, to: P.id }); M.hearOffer(P, v, m.a, s.left - 1, true); const c = M.compare(P, m.a, m.b); v.yours.push(m.a); if (!P.gone) say({ say: 'prefer', ...c, close: M.mindWorth(P, c.pick ? m.b : m.a) >= M.asks(P) - 6 }); return; }
  let Q = P, pack = m.pack; if (m.t === 'accept') { pack = pub.theirs[P.id]; Q = others[0]; } // carry one side's terms to the other
  const u = view(s, Q), carried = live(s).some((x) => x !== Q && x.agreed.some((p) => same(p, pack))); if (carried) M.hearRoom(Q, 1); you(s, { say: m.t === 'accept' ? 'carry' : m.t, pack, to: Q.id, from: m.t === 'accept' ? P.id : null }); let r = M.hearOffer(Q, u, pack, s.left - 1); if (m.t === 'final' && !r.yes) { const h = M.hearThreat(Q, pack, s.firm, pub.turn); r = h.yes ? h : { ...r, say: h.say }; } u.yours.push(pack); pub.yours.push(pack);
  s.yes = Object.fromEntries(s.minds.map((x) => [x.id, x.agreed.some((p) => same(p, pack))])); if (Q.gone) return;
  if (r.yes) { note(s, Q, { say: 'yes' }); if (enough(s, s.yes)) end(s, pack, 'deal'); return; }
  if (s.left > 1) { const c = M.counter(Q, u, pack); if (c) { r.stuck = same(c, pub.theirs[Q.id]); pub.theirs[Q.id] = c; Q.agreed.push({ ...c }); r.pack = c; if (!r.false) r.sore = M.nameIt(Q, pack, c) || r.sore; } } note(s, Q, r);
}
// Trust that moved because of an answer, kept apart from what your moves did.
function bumped(s, P) {
  const k = s.trust.length - 1, d = Math.round(P.trust) - s.trust[k][P.id]; (s.bump ||= {})[k] = d; s.log.findLast((e) => e.say === 'answer').d = d;
}
// They ask, you answer. It takes none of your moves, but it can't be put off.
function answer(s, P, m) {
  const q = s.question; s.question = null; you(s, { say: 'answer', q: q.kind, issue: m.issue, strength: m.strength, no: !!m.no, to: P.id, false: q.kind === 'alt' ? m.strength > s.you.alt + 0.2 : !m.no && yourLevel(s, m.issue) !== (q.kind === 'last' ? 'high' : 'low') });
  if (m.no) { M.refuseAnswer(P); note(s, P, { say: 'noted' }); return bumped(s, P); }
  if (q.kind === 'alt') { const k = P.knowsAlt; P.knowsAlt = true; const r = M.hearAlt(P, m.strength, s.you.alt); P.knowsAlt = k; note(s, P, r); } else note(s, P, { ...M.hearPriority(P, m.issue, q.kind === 'last' ? 'high' : 'low', topOption(s.you.v, m.issue)), say: q.kind === 'last' ? 'heardlast' : 'heardfirst' });
  const last = s.log.at(-1); if (s.pub.form && last.say !== 'caught') last.earn = ++s.pub.changes; // the truth buys a change to the form
  bumped(s, P);
}

// ---------------------------------------------------------------- afterwards
// Every possible deal, the ones nobody could improve without hurting someone, and where yours landed.
export function review(s) {
  const ids = s.minds.map((P) => P.id), lines = s.pub.form ? s.way.questions.length : 0, all = packs(s.pub.issues).filter((p) => !lines || changes(s.pub.form, p) <= lines).map((p) => ({ p, y: trueWorth(s, p), t: ids.map((id) => M.mindWorth(mind(s, id), p)) }));
  const rule = s.scn.rule || {}, ok = all.filter((d) => { const yes = Object.fromEntries(ids.map((id, k) => [id, d.t[k] >= mind(s, id).limit])); return enough(s, yes) && d.y >= s.you.limit; });
  const better = (a, b) => a.y >= b.y && a.t.every((v, k) => v >= b.t[k]) && (a.y > b.y + 1e-9 || a.t.some((v, k) => v > b.t[k] + 1e-9));
  const edge = ok.filter((d) => !ok.some((e) => better(e, d))), r = s.result, at = r.deal && all.find((d) => same(d.p, r.deal));
  const sum = (d) => d.y + d.t.reduce((a, b) => a + b, 0) / d.t.length, top = ok.length ? ok.reduce((m, d) => (sum(d) > sum(m) ? d : m)) : null, most = ok.length ? Math.max(...ok.map((d) => d.y)) : s.you.limit;
  const wins = at ? all.filter((d) => better(d, at)).sort((a, b) => sum(b) - sum(a)) : [];
  return { all, ok, edge, at, top, most, win: wins[0] || null, share: most > s.you.limit ? (r.you - s.you.limit) / (most - s.you.limit) : 0, joint: at && top ? sum(at) / sum(top) : 0, terrible: !!r.deal && r.you < s.you.limit, missed: s.scn.parties.flatMap((p) => (p.facts || []).filter((f) => !s.facts.includes(f)).map((f) => ({ ...f, who: p.who, asked: s.heard.find((h) => h.id === f.id)?.how || null }))), rule };
}
