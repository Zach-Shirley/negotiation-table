// How the person across the table thinks.
// Everything here works from two things only: the character's own private facts (P) and what has been said out loud (pub).
// The player's private values are never passed in. tests/mind.test.js proves it by swapping them.
import { fits, packs, worth, same, swing, topOption, level } from './deal.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const TRUTH = 0.57; // how open someone must feel before they answer straight

// who: the character's lasting nature. part: their side of this deal. rep: what they think of you already.
export function makeMind(who, part, pub, rep = {}) {
  const ids = pub.issues.map((i) => i.id), all = packs(open(pub)).map((p) => worth(part.v, p, part.links));
  const P = {
    id: who.id, n: who.nature, v: part.v, links: part.links || null, limit: part.limit, best: Math.max(...all), facts: part.facts || [], unlock: part.unlock || null, decoy: part.decoy || null, need: part.need ?? 0.5, altText: part.alt, heard: part.heard || null, knowsAlt: !!part.knowsAlt,
    cold: 0, agreed: [], a: clamp(0.62 + who.nature.hard * 0.33 - (rep.firm || 0) * 0.05), trust: clamp((rep.trust ?? 45) + (part.mood || 0), 5, 95), debt: 0, called: false, sus: {}, alt: 0.5, bestSeen: -1, w: {}, o: {}, ids, gone: false,
  };
  for (const i of pub.issues) { P.w[i.id] = 1; P.o[i.id] = Object.fromEntries(i.options.map((o, k) => [o.id, i.prior[k]])); }
  return P;
}
export const open = (pub) => pub.issues.map((i) => ({ ...i, options: i.options.filter((o) => (!o.hidden || pub.unlocked.includes(`${i.id}.${o.id}`)) && !(pub.lost || []).includes(`${i.id}.${o.id}`)) }));
// What they are holding out for right now. People ask less of someone they trust and more of someone they don't. Never below their limit.
export const asks = (P) => P.limit + clamp(P.a * (1.22 - 0.44 * (P.trust / 100)), 0.03, 1) * (P.best - P.limit);
const mine = (P, pack) => worth(P.v, pack, P.links);
// What they think a pack is worth to you, from 0 to 1.
export const guess = (P, pack) => { let s = 0, t = 0; for (const i in pack) { s += P.w[i] * (P.o[i][pack[i]] ?? 0.5); t += P.w[i]; } return s / t; };
const cred = (P) => clamp(0.3 + P.trust / 130, 0, 1);
const shift = (P, d) => { P.trust = clamp(P.trust + d, 0, 100); };
const ease = (P, d) => { P.a = clamp(P.a - d, 0.04, 1); };

// ---------------------------------------------------------------- hearing you
// Every handler returns { say: intent, ... } for the voice, and changes only P.
export function hearPriority(P, issue, lvl, top) {
  const c = cred(P), to = { high: 3, mid: 1.4, low: 0.35 }[lvl]; P.w[issue] += (to - P.w[issue]) * c;
  if (top) { const ks = Object.keys(P.o[issue]); for (const k of ks) P.o[issue][k] += ((k === top ? 1 : P.o[issue][k] * 0.8) - P.o[issue][k]) * c; }
  const first = !P.sus['told' + issue]; P.sus['told' + issue] = lvl; if (first) { P.debt++; shift(P, 4); } else if (P.sus['told' + issue] !== lvl) shift(P, -6 * P.n.sharp);
  return { say: c > 0.6 ? 'heard' : 'doubt' };
}
export function hearAlt(P, strength, truth) { // truth is only passed when this character has actually heard about your other option
  if (P.knowsAlt && truth !== undefined && strength > truth + 0.2) { P.caught = true; shift(P, -26); P.a = clamp(P.a + 0.1); P.alt = truth; return { say: 'caught' }; }
  const c = cred(P), was = P.alt; P.alt += (strength - P.alt) * c; const up = P.alt - was; if (up > 0) ease(P, up * (0.16 + 0.3 * P.need) * (1 - P.n.pride * 0.4)); else { P.a = clamp(P.a - up * 0.35 * P.n.greed); P.debt++; shift(P, 6); }
  return { say: up > 0.06 ? 'altworry' : up < -0.06 ? 'altpity' : 'altshrug' };
}
export function hearSilence(P, left) { P.quiet = (P.quiet || 0) + 1; const t = P.n.talker / P.quiet; ease(P, 0.02 + 0.1 * t + (left <= 3 ? 0.05 * P.need : 0)); if (P.n.talker < 0.4) shift(P, -2); return { say: t > 0.45 ? 'fill' : 'wait' }; }
// Nobody believes a last offer that comes first.
export function hearThreat(P, pack, firm, turn = 9) { // "take it or I leave", about the pack on the table
  const u = pack ? mine(P, pack) : -1, c = clamp(cred(P) * (0.6 + firm * 0.12) * (P.bluffed ? 0.3 : 1) * Math.min(1, 0.45 + 0.11 * turn)); shift(P, -4 - 12 * P.n.pride);
  if (u >= P.limit && c > 0.35 && u >= P.limit + (asks(P) - P.limit) * (0.25 + 0.5 * P.n.pride + 0.35 * (1 - P.need)) * (1.25 - c)) { P.agreed.push({ ...pack }); return { say: 'yield', yes: true }; }
  if (P.n.pride > 0.6) P.a = clamp(P.a + 0.05); else ease(P, 0.09 * c * (1 - P.n.pride)); P.warned = true; return { say: u < P.limit ? 'cannot' : 'stand' };
}
export function hearBluffCalled(P) { P.warned = false; P.bluffed = true; shift(P, -5 * P.n.sharp); P.a = clamp(P.a + 0.04); }

// ---------------------------------------------------------------- answering you
// honest: they feel open enough. lie: they are closed and willing to mislead. vague: they are closed and only dodge.
export function mood(P) { const o = P.n.open * 0.55 + (P.trust / 100) * 0.62 + Math.min(2, P.debt) * 0.09; return o >= TRUTH ? 'honest' : P.n.bluff >= 0.5 ? 'lie' : 'vague'; }
export function askIssue(P, pub, issue) {
  const m = mood(P), lv = level(P.v, issue, P.ids), best = topOption(P.v, issue), un = P.unlock && P.unlock.issue === issue && !pub.unlocked.includes(`${issue}.${P.unlock.option}`); if (P.debt > 0) P.debt -= 0.5;
  if (m === 'vague') { shift(P, 1); return { say: 'dodge', issue }; }
  if (m === 'lie') { const claim = issue === P.decoy ? 'high' : lv === 'high' ? 'mid' : lv; return { say: 'claim', issue, level: claim, top: best, false: claim !== lv, tell: claim !== lv }; }
  shift(P, 2); return { say: 'claim', issue, level: lv, top: best, unlock: un ? P.unlock : null };
}
export function askAlt(P) { const m = mood(P), real = 1 - P.need; if (m === 'vague') return { say: 'dodge' }; if (m === 'lie') { const c = clamp(real + 0.35); return { say: 'alt', strength: c, false: c - real > 0.2, tell: c - real > 0.2 }; } shift(P, 2); return { say: 'alt', strength: real, text: P.altText }; }
export function askFact(P, f) { const m = mood(P), need = f.trust ?? 0; if (f.good || (m === 'honest' && P.trust >= need)) return { say: 'fact', fact: f }; if (m === 'lie') return { say: 'deny', fact: f, false: true, tell: true }; return { say: 'dodgefact', fact: f, hint: true }; }

// ---------------------------------------------------------------- offers
function learn(P, pack, prev) { // what you hold on to is probably what you care about
  for (const i in pack) { const o = P.o[i]; o[pack[i]] = clamp((o[pack[i]] ?? 0.5) + 0.12); if (prev) P.w[i] = clamp(P.w[i] * (prev[i] === pack[i] ? 1.12 : 0.84), 0.2, 4); }
}
function doubts(P, pack) { // you said it mattered, and you gave it away first
  let low = null, held = false; for (const i in pack) { const q = P.o[i][pack[i]] ?? 0.5, t = P.sus['told' + i]; if (t === 'high' && q < 0.4) low = i; else if (q > 0.8 && t !== 'high') held = true; }
  if (low && held && !P.sus['call' + low]) { P.sus['call' + low] = 1; shift(P, -14 * P.n.sharp); P.w[low] = Math.min(P.w[low], 0.8); return low; } return null;
}
export const takes = (P, pack, left) => { const u = mine(P, pack), T = asks(P); return u >= T - 0.5 || (left <= 0 && u >= P.limit + (T - P.limit) * (0.3 + 0.45 * P.n.pride)); };
// Anyone who has said they'd sign something will still sign it, however annoyed they are by then.
export function hearOffer(P, pub, pack, left, two) {
  if (!two && P.agreed.some((q) => same(q, pack))) return { say: 'yes', yes: true };
  const u = mine(P, pack), prev = pub.yours[pub.yours.length - 1], span = P.best - P.limit; let say = 'counter'; if (P.warned) hearBluffCalled(P);
  learn(P, pack, prev); const broke = doubts(P, pack);
  const stale = pub.yours.some((q) => same(q, pack)); // the same offer again is not a move
  const gain = P.bestSeen < 0 ? 0 : (u - P.bestSeen) / span; const cold = u < P.limit && ++P.cold > 2; // a third offer they could never take
  if (cold) { shift(P, -4 - 7 * P.n.pride); say = 'cold'; }
  ease(P, stale || cold ? 0 : P.n.drift * (0.4 + P.trust / 80) + (left <= 3 && !cold ? 0.035 * (0.5 + P.need) : 0)); if (gain > 0) { ease(P, Math.min(0.16, gain * P.n.give)); shift(P, Math.min(5, 1 + gain * 12)); }
  if (u < P.limit - 22 && pub.yours.length < 3) { shift(P, -3 - 7 * P.n.pride); say = 'insult'; if (P.n.pride > 0.6) P.a = clamp(P.a + 0.03); }
  if (stale) { shift(P, -4 - 4 * P.n.pride); say = 'again'; }
  P.bestSeen = Math.max(P.bestSeen, u);
  if (P.trust < 12 && P.n.pride > 0.35 && u < P.limit) { P.gone = true; return { say: 'storm' }; } // they have had enough of you
  if (!two && takes(P, pack, left)) { P.agreed.push({ ...pack }); return { say: 'yes', yes: true }; }
  const sore = Object.keys(pack).map((i) => [i, Math.max(...Object.values(P.v[i])) - (P.v[i][pack[i]] ?? 0)]).sort((a, b) => b[1] - a[1]), lie = mood(P) === 'lie' && P.decoy && pack[P.decoy] !== topOption(P.v, P.decoy);
  return { say: broke ? 'broke' : say, broke, sore: lie ? P.decoy : sore[0][0], false: lie && sore[0][0] !== P.decoy, tell: lie && sore[0][0] !== P.decoy, near: u >= P.limit, close: u >= asks(P) - 6 };
}
// Everyone else at the table would sign. That is hard to sit through.
export function hearRoom(P, share) { ease(P, 0.09 * share * (1 - P.n.pride * 0.5)); }
export function compare(P, a, b) { const x = mine(P, a), y = mine(P, b); return { pick: x >= y ? 0 : 1, even: Math.abs(x - y) < 3 }; }
// Their own proposal: among packs good enough for them, the one they believe you would like most. Greedier people lean back towards themselves.
// In company they change as little as they can of what the others have already heard.
export function counter(P, pub, base) {
  const T = asks(P), last = pub.theirs[P.id]; let best = null, bs = -1e9; const all = packs(open(pub)).filter((p) => fits(pub, p));
  for (const p of all) { const u = mine(P, p); if (u < T - 0.5 || (base && pub.yours.some((q) => same(q, p)))) continue; let s = guess(P, p) * 100 * (1 - P.n.greed * 0.45) + u * P.n.greed * 0.45; if (base) for (const i in p) if (p[i] !== base[i]) s -= 14; if (last && same(p, last)) s += 1; if (s > bs) { bs = s; best = p; } }
  return best || last;
}
export function anchor(P, pub) { const save = P.a; P.a = clamp(save + 0.08); const p = counter(P, pub, null); P.a = save; return p; }
// You stand up to leave. Someone who needs this calls you back once, with something better.
export function hearWalk(P, pub) { if (P.called || P.need < 0.45 || P.n.pride > 0.8 || P.a < 0.12) return { say: 'letgo' }; P.called = true; ease(P, P.a * (0.25 + 0.3 * P.need)); return { say: 'callback', pack: counter(P, pub, null) }; }
// When they answer with an offer of their own, name something that offer actually changes.
export function nameIt(P, from, to) { let b = null, g = 0; for (const i in to) { const d = (P.v[i][to[i]] ?? 0) - (P.v[i][from[i]] ?? 0); if (d > g) { g = d; b = i; } } return b; }
// News from outside the room. It can change what they hold out for or how they feel, never their limit.
export function hearNews(P, e) { if (e.ease?.[P.id]) ease(P, e.ease[P.id]); if (e.trust?.[P.id]) shift(P, e.trust[P.id]); }

// ---------------------------------------------------------------- people who do business their own way (see `way` in src/story/scenes.js)
// Somebody who can't say no. Below what they could bear they still say yes, but they don't mean it, and it shows.
export function hearKindly(P, pack) { const u = mine(P, pack), T = P.limit + (asks(P) - P.limit) * 0.55; if (u < P.limit - 34) return null; learn(P, pack, null); return u >= T ? { say: 'yes', yes: true } : { say: 'yesbut', yes: true, tell: true, false: u < P.limit }; }
export function askSure(P, pub, pack) { const u = mine(P, pack); P.debt++; shift(P, 5); if (u >= P.limit) return { say: 'manage', holds: true }; ease(P, 0.1); return { say: 'cannotreally', pack: counter(P, pub, pack), sore: Object.keys(pack).map((i) => [i, Math.max(...Object.values(P.v[i])) - (P.v[i][pack[i]] ?? 0)]).sort((a, b) => b[1] - a[1])[0][0] }; }
// One thing at a time. They count what is already settled and assume a fair share of whatever is left.
const fair = (P) => P.limit + (asks(P) - P.limit) * 0.6;
const reckon = (P, pub, i, o) => { const lock = { ...pub.locked, [i]: o }; let u = 0; const f = fair(P) / P.best; for (const k of P.ids) u += k in lock ? P.v[k][lock[k]] ?? 0 : Math.max(...Object.values(P.v[k])) * f; return u; };
export function hearPiece(P, pub, i, o) {
  const T = fair(P), last = Object.keys(pub.locked).length === P.ids.length - 1, ok = (x) => reckon(P, pub, i, x) >= (last ? Math.max(P.limit, T - 1.5) : T - 1.5); if (ok(o)) { const spare = reckon(P, pub, i, o) - T; if (spare > 4) shift(P, 5); return { say: 'settled', issue: i, option: o, yes: true, spare: spare > 4 && o === topOption(P.v, i) }; }
  ease(P, P.n.drift + 0.045); shift(P, -1); const opts = open(pub).find((x) => x.id === i).options, better = opts.filter((x) => ok(x.id)).sort((a, b) => P.o[i][b.id] - P.o[i][a.id])[0]; return { say: better ? 'pieceback' : 'pieceno', issue: i, option: better?.id };
}
// Do you know what they need most? They'll tell you soon enough if you don't.
export function hearMirror(P, i) { const m = [...P.ids].sort((a, b) => swing(P.v, b) - swing(P.v, a))[0]; if (i === m) { shift(P, 14); ease(P, 0.1); return { say: 'understood', issue: i }; } P.wrong = (P.wrong || 0) + 1; shift(P, -6); return { say: P.wrong > 1 ? 'toldyou' : 'misread', issue: P.wrong > 1 ? m : i, open: P.wrong > 1 }; }
// Somebody who writes the papers up themselves, with one line leaning their way, unless they've come to respect you.
export function smallPrint(P, pack) { if (mood(P) === 'honest' || (P.fines || 0) >= 2) return null; let b = null, g = 3; for (const i in pack) { const ks = Object.keys(P.v[i]); for (const k of ks) { const d = P.v[i][k] - P.v[i][pack[i]]; if (d > g && Math.abs(ks.indexOf(k) - ks.indexOf(pack[i])) === 1) { g = d; b = { ...pack, [i]: k }; } } } return b; }
export function hearRead(P, found) { if (!found) { shift(P, -1); return; } P.fines = (P.fines || 0) + 1; ease(P, 0.12); }
// A paper already signed. All they weigh is whether a change leaves them better off than the paper as it stands.
const lack = (P, p, i) => Math.max(...Object.values(P.v[i])) - (P.v[i][p[i]] ?? 0);
const wishFor = (P, now, not = []) => P.ids.filter((i) => !not.includes(i)).sort((a, b) => lack(P, now, b) - lack(P, now, a))[0];
export const askWish = (P, now) => { const i = wishFor(P, now); shift(P, 2); return { say: 'wish', issue: i, level: 'high', top: topOption(P.v, i) }; };
export function hearSwap(P, now, next) {
  const gain = mine(P, next) - mine(P, now); if (gain >= 2) { shift(P, Math.min(7, 1 + gain / 4)); return { say: 'swapyes', yes: true }; }
  const moved = P.ids.filter((i) => now[i] !== next[i]), lost = moved.map((i) => [i, P.v[i][now[i]] - P.v[i][next[i]]]).sort((a, b) => b[1] - a[1])[0]; shift(P, gain < -20 ? -4 : -1);
  return lost[1] > 0 ? { say: 'swapno', sore: lost[0], wish: wishFor(P, now, moved) } : { say: 'swapflat', wish: wishFor(P, now, moved) };
}
export function refuseAnswer(P) { shift(P, -4); }
export function nudge(P, e) { ease(P, e); }
export const byHowMuch = (P, a, b) => Math.abs(mine(P, a) - mine(P, b));
export { mine as mindWorth, swing };
