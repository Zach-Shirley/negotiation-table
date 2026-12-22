// What carries from one table to the next: what people think of you, whether your word is good, and the state of the town.
import { openTable } from './table.js';
export const METERS = ['purse', 'wall', 'people', 'freedom'];
export const fresh = () => ({ v: 1, trust: {}, firm: 0, gossip: 0, purse: 5, wall: 2, people: 5, freedom: 7, flags: {}, done: {}, order: [], tells: {}, met: {} });
const cap = (x, a, b) => Math.max(a, Math.min(b, x));
// The scene as it stands today: earlier choices can move your own walk-away line and how people greet you. Nobody else's limits ever change.
export function prepare(st, scn) {
  const notes = []; let limit = scn.you.limit, alt = scn.you.altStrength ?? 0.5, turns = scn.turns; const mood = {};
  for (const m of scn.mods || []) if (m.when(st)) { limit += m.limit || 0; alt += m.alt || 0; turns += m.turns || 0; for (const k in m.mood || {}) mood[k] = (mood[k] || 0) + m.mood[k]; notes.push(m.text); }
  return { notes, scn: { ...scn, turns, you: { ...scn.you, limit, altStrength: cap(alt, 0, 1) }, parties: scn.parties.map((p) => ({ ...p, mood: (p.mood || 0) + (mood[p.who] || 0) })) } };
}
export const repFor = (st) => ({ firm: st.firm, trust: Object.fromEntries(Object.keys(st.trust).map((k) => [k, st.trust[k]])), gossip: st.gossip });
export function start(st, scn, cast) { const p = prepare(st, scn), rep = repFor(st); for (const x of p.scn.parties) rep.trust[x.who] = cap((rep.trust[x.who] ?? cast[x.who].start ?? 45) - st.gossip * 3, 5, 95); rep.friends = (scn.allies || []).filter((a) => st.met[a.who] && (st.trust[a.who] ?? 0) >= 55).map((a) => a.who); rep.fate = st.order.length * 7 + st.purse * 3 + st.people * 5 + st.wall; const s = openTable(p.scn, cast, rep); s.notes = p.notes; return s; }
// What the deal did to the town.
export function effects(scn, deal, fate = 0) { const e = { purse: 0, wall: 0, people: 0, freedom: 0 }, add = (x) => { for (const k in x) if (k in e) e[k] += x[k]; }; if (!deal) add(scn.nodeal || {}); else for (const i in deal) add(scn.effects?.[i]?.[deal[i]] || {}); if (deal && scn.weather) add(rained(fate) ? scn.weather.rain[deal[scn.weather.issue]]?.e : scn.weather.dry[deal[scn.weather.issue]]?.e); return e; }
// Three times in four it rains, as the glass said it would. Settled before anyone sits down.
export const rained = (fate) => fate % 4 !== 0;
// Winter takes something each time a chapter closes: some people leave, some money goes, the sea takes back some stone.
export const WINTER = { people: -3, purse: -1, wall: -1 };
export function winter(st) { const n = structuredClone(st); for (const k in WINTER) n[k] = cap(n[k] + WINTER[k], 0, 10); n.months = (n.months || 0) + 1; return n; }
export function finish(st, s) {
  const n = structuredClone(st), scn = s.scn, r = s.result, e = effects(scn, r.deal, s.fate);
  for (const k of METERS) n[k] = cap(n[k] + e[k], 0, 10);
  for (const id in r.trust) { n.trust[id] = r.trust[id]; n.met[id] = (n.met[id] || 0) + 1; }
  const said = s.log.filter((x) => x.who === 'you' && x.say === 'final').length, meant = r.how === 'walk' || (r.how === 'deal' && s.log.filter((x) => x.who === 'you').pop()?.say === 'final');
  if (said) n.firm = cap(n.firm + (meant ? 1 : -1), -3, 3); // did you mean it when you said it was your last offer?
  const lies = s.minds.filter((P) => P.caught).length + (s.found || []).length; n.gossip = cap(n.gossip + lies * 1.5 - (lies ? 0 : 0.5), 0, 6);
  for (const l of s.lies) if (l.tell) n.tells[l.who] = 1;
  if (!(scn.id in n.done)) n.order.push(scn.id); n.done[scn.id] = { deal: r.deal, how: r.how, you: Math.round(r.you), limit: s.you.limit, e, lies };
  if (scn.flag) Object.assign(n.flags, scn.flag(r.deal, s) || {}); return n;
}
