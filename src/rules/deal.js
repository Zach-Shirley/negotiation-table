// The mathematics of a deal. Everyone's value is out of 100: their own dream deal is 100, nothing they want is 0.
// A deal ("pack") picks one option for every issue.
export const packs = (issues) => issues.reduce((all, i) => all.flatMap((p) => i.options.map((o) => ({ ...p, [i.id]: o.id }))), [{}]);
export function worth(v, pack, links) {
  let s = 0; for (const i in pack) s += v[i]?.[pack[i]] ?? 0;
  if (links) for (const l of links) { let ok = true; for (const i in l.when) if (pack[i] !== l.when[i]) { ok = false; break; } if (ok) s += l.add; }
  return s;
}
// A printed form can only be altered in so many places.
export const changes = (form, p) => Object.keys(form).filter((i) => p[i] && p[i] !== form[i]).length;
export const fits = (pub, p) => !pub.form || changes(pub.form, p) <= pub.changes;
export const same = (a, b) => !!a && !!b && Object.keys(a).every((k) => a[k] === b[k]);
// How much an issue can move someone: the gap between their best and worst option.
export const swing = (v, i) => { const x = Object.values(v[i] || { a: 0 }); return Math.max(...x) - Math.min(...x); };
export const topOption = (v, i) => Object.entries(v[i]).reduce((m, e) => (e[1] > m[1] ? e : m))[0];
// high, mid or low, judged against an even split between the issues
export const level = (v, i, ids) => { const all = ids.map((k) => swing(v, k)), avg = all.reduce((a, b) => a + b, 0) / all.length, s = swing(v, i); return s >= avg * 1.25 ? 'high' : s <= avg * 0.6 ? 'low' : 'mid'; };
