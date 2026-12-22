// Turns what happened at the table into words. Never adds information the player shouldn't have.
import { line, gesture, VOICE } from '../story/voices.js';
import { CAST } from '../story/cast.js';
export const esc = (s) => String(s).replace(/'/g, '’').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const LEVEL = { high: 'Matters a lot', mid: 'Matters somewhat', low: 'Matters little' };
export const issue = (s, id) => s.pub.issues.find((i) => i.id === id);
export const opt = (s, i, o) => issue(s, i).options.find((x) => x.id === o)?.name;
export const pack = (s, p) => s.pub.issues.map((i) => opt(s, i.id, p[i.id])).join(' · ');
export const first = (id) => CAST[id].first;
export const trustWord = (t) => (t < 15 ? 'Hostile' : t < 32 ? 'Cold' : t < 48 ? 'Guarded' : t < 64 ? 'Fair' : t < 80 ? 'Warm' : 'Trusting');
export const altWord = (x) => (x > 0.6 ? 'Can walk away easily' : x > 0.35 ? 'Could manage without a deal' : 'Badly needs this deal');
const part = (s, id) => s.scn.parties.find((p) => p.who === id);
const altSay = (x) => (x > 0.7 ? '“I have somewhere else to go with this.”' : x > 0.3 ? '“I’d manage without you. I’d rather not.”' : '“I’ll be honest. I have no other plan.”');
export function mine(s, e) {
  const many = e.to && s.minds.length > 1, to = many ? ` (to ${first(e.to)})` : '', nm = first(e.to || s.minds[0].id), i = e.issue && issue(s, e.issue).say;
  const o = e.option && opt(s, e.issue, e.option);
  if (e.say === 'answer') return e.no ? '“I’d rather not say.”' : e.q === 'alt' ? altSay(e.strength) : e.q === 'last' ? `“The last thing I’d give up is ${i}.”` : `“I’d give up ${i} first.”`;
  if (e.say === 'swap') return `“What if we wrote ${Object.keys(e.pack).filter((k) => e.pack[k] !== e.from[k]).map((k) => `‘${opt(s, k, e.pack[k])}’ for ${issue(s, k).say}`).join(', and ')}?”`;
  return { wish: '“If you could change one line, which would it be?”', stop: 'You cap the pen.', sure: `“${nm}. Can you really afford that?”`, read: 'You read the paper through, every line.', mirror: `“What you need most is ${i}. Isn’t it?”`, piece: `“${issue(s, e.issue || s.pub.issues[0].id).name}. ${o}?”`, call: `You send for ${e.who2 ? first(e.who2) : ''}.`, carry: `You carry ${e.from ? first(e.from) : ''}’s terms to ${nm}.`, ask: `You ask ${nm} how much ${i} matters.`, askalt: `You ask ${nm} what happens if this fails.`, askfact: `“${e.text}”${to}`, tell: { high: `“For me, it comes down to ${i}.”`, mid: `“I care about ${i}, within reason.”`, low: `“I can be flexible on ${i}.”` }[e.level] + to, claimalt: altSay(e.strength) + to, wait: 'You say nothing, and let the room fill up with it.', offer: s.way.shuttle ? `You take an offer to ${nm}.` : 'You slide an offer across.', final: '“This is my last offer.”', two: '“Two ways to do this. Which is closer?”', accept: s.minds.length > 1 ? 'You put that offer to everyone.' : 'You reach for the pen.', walk: 'You stand, and take your coat.' }[e.say];
}
export function said(s, e, n) {
  const p = part(s, e.who), v = {}; if (e.sore) v.i = issue(s, e.sore).say; if (e.issue) v.i = issue(s, e.issue).say; if (e.broke) v.b = issue(s, e.broke).say; const W = e.wish ? issue(s, e.wish).say : '';
  const own = s.scn.say?.[e.who], key = e.say === 'settled' && e.spare ? 'settledwarm' : e.say === 'prefer' && s.way.point ? (e.even ? 'even' : e.much === 'far' ? 'prefer' : 'prefernear') : e.say;
  if (own?.[key]) { const l = own[key]; return l[n % l.length].replace('{i}', v.i).replace('{w}', W).replace('{W}', W && W[0].toUpperCase() + W.slice(1)).replace('{o}', e.option ? opt(s, e.issue, e.option) : '').replace('{n}', e.pick ? 'second' : 'first'); }
  if (e.say === 'wait' && s.minds.length > 1) n += s.minds.findIndex((P) => P.id === e.who);
  switch (e.say) {
    case 'wish': return p.why[e.issue];
    case 'claim': return (e.false ? p.lie?.[e.issue] : p.why?.[e.issue]) || line(e.who, e.level, v, n);
    case 'alt': return (!e.false && e.text) || line(e.who, e.strength > 0.6 ? 'altstrong' : e.strength > 0.35 ? 'altfair' : 'altweak', v, n);
    case 'fact': return e.fact.a; case 'deny': return e.fact.deny || line(e.who, 'deny', v, n);
    case 'counter': if (!e.pack) return line(e.who, 'sore', v, n + e.who.length); return line(e.who, e.stuck ? 'stuck' : e.small ? 'small' : e.close ? 'near' : 'counter', v, n);
    case 'prefer': return line(e.who, e.even ? 'even' : e.close ? 'preferclose' : 'prefer', { n: e.pick ? 'second' : 'first' }, n);
    case 'insult': case 'cold': return line(e.who, e.say, v, n) + (e.sore ? ' ' + line(e.who, 'start', v, n + e.who.length) : '');
    case 'yes': return line(e.who, s.over ? 'yes' : 'nod', v, n);
    default: return line(e.who, e.say, v, n);
  }
}
export function cue(e, n) { if (e.stuck) return ''; if (e.tell) return gesture(e.who, true); if (['claim', 'alt', 'fact', 'deny', 'dodgefact', 'doubt'].includes(e.say) || (e.say === 'counter' && n % 3 === 0)) return gesture(e.who, false, n); return ''; }
export const MOOD = { wish: 'think', swapyes: 'smile', swapno: 'worried', swapflat: 'calm', heard: 'warm', doubt: 'wary', caught: 'angry', altworry: 'worried', altpity: 'warm', altshrug: 'calm', fill: 'think', wait: 'calm', yield: 'worried', cannot: 'angry', stand: 'wary', dodge: 'wary', claim: 'calm', alt: 'calm', fact: 'think', deny: 'away', dodgefact: 'wary', counter: 'think', insult: 'angry', again: 'wary', cold: 'angry', storm: 'angry', broke: 'wary', yes: 'smile', shake: 'smile', prefer: 'think', letgo: 'calm', callback: 'worried', outvoted: 'angry', open: 'calm', manage: 'think', cannotreally: 'worried', clean: 'smile', understood: 'warm', misread: 'wary', toldyou: 'think', settled: 'warm', pieceback: 'think', pieceno: 'wary', noted: 'wary', heardlast: 'calm', heardfirst: 'warm', no: 'calm', nearly: 'think' };
export const moodOf = (e) => (e.tell ? 'away' : e.say === 'insult' && CAST[e.who].nature.pride < 0.6 ? 'wary' : e.say === 'cannot' && CAST[e.who].nature.pride < 0.5 ? 'worried' : MOOD[e.say] || 'calm');
export const tellOf = (id) => VOICE[id].tell;
