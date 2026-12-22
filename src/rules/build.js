// Turns the short scene notation in src/story into the full form the table uses.
// Options run from what a stranger would guess suits you least to what suits you most. A '*' option stays hidden until someone tells you about it.
const slug = (n) => 'o' + n;
export function scene(d) {
  const issues = d.issues.map(([id, name, opts, prior]) => ({ id, name: name.split('|')[0], say: name.split('|')[1] || 'the ' + name.toLowerCase(), prior: prior || opts.map((_, k) => (opts.length > 1 ? k / (opts.length - 1) : 0)), options: opts.map((o, k) => ({ id: slug(k), name: o.replace(/^\*/, ''), ...(o[0] === '*' ? { hidden: true } : {}) })) }));
  const val = (v) => Object.fromEntries(issues.map((i) => { if (!v[i.id] || v[i.id].length !== i.options.length) throw new Error(`${d.id}: values for ${i.id}`); return [i.id, Object.fromEntries(i.options.map((o, k) => [o.id, v[i.id][k]]))]; }));
  const lk = (l) => l && l.map(([when, add, text]) => ({ when: Object.fromEntries(Object.entries(when).map(([i, k]) => [i, slug(k)])), add, text }));
  const adj = (a) => a && Object.fromEntries(Object.entries(a).map(([i, m]) => [i, Object.fromEntries(Object.entries(m).map(([k, n]) => [slug(k), n]))]));
  const full = (p) => p && Object.fromEntries(Object.entries(p).map(([i, k]) => [i, slug(k)]));
  return { ...d, issues, ...(d.events ? { events: d.events.map((e) => ({ ...e, ...(e.bid ? { bid: full(e.bid) } : {}), ...(e.lose ? { lose: `${e.lose[0]}.${slug(e.lose[1])}` } : {}) })) } : {}), you: { ...d.you, v: val(d.you.v), links: lk(d.you.links) }, parties: d.parties.map((p) => ({ ...p, v: val(p.v), links: lk(p.links), facts: (p.facts || []).map((f) => ({ ...f, adj: adj(f.adj) })), unlock: p.unlock && { issue: p.unlock[0], option: slug(p.unlock[1]) } })), effects: Object.fromEntries(Object.entries(d.effects || {}).map(([i, m]) => [i, Object.fromEntries(Object.entries(m).map(([k, e]) => [slug(k), e]))])) };
}
