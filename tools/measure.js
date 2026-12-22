// node tools/measure.js [scene id] [seeds]
import { review } from '../src/rules/table.js'; import { start, fresh } from '../src/rules/campaign.js'; import { PLAYERS, playOut } from './players.js'; import { SCENES } from '../src/story/scenes.js'; import { CAST } from '../src/story/cast.js';
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, tot = {};
for (const scn of SCENES.filter((s) => !only || only.includes(s.id))) { const row = [];
  for (const st of Object.keys(PLAYERS)) { const s = playOut(start(fresh(), scn, CAST), st), r = review(s), T = (tot[st] ||= { n: 0, deal: 0, share: 0, bad: 0, joint: 0, best: 0, trust: 0 }); T.n++; T.deal += +!!s.result.deal; T.share += r.share; T.bad += +r.terrible; T.joint += r.joint; T.trust += Object.values(s.result.trust).reduce((a, b) => a + b, 0) / s.minds.length; row.push([st, r, s]); }
  const m = Math.max(...row.map((x) => x[1].share)); for (const [st, r] of row) if (r.share >= m - 0.02) tot[st].best++;
  const r0 = row[0][1]; console.log(`${scn.id.padEnd(10)} ${String(r0.all.length).padStart(5)} deals ${String(r0.ok.length).padStart(4)} ok ${String(r0.edge.length).padStart(3)} edge | ` + row.map(([st, r, s]) => `${st.slice(0, 5)} ${s.result.deal ? (r.terrible ? 'BAD ' : 'deal') : s.result.how} ${(r.share * 100).toFixed(0).padStart(3)} t${s.pub.turn}`).join(' | '));
}
for (const [k, t] of Object.entries(tot)) console.log(`${k.padEnd(11)} deals ${((100 * t.deal) / t.n).toFixed(0)}%  own share ${((100 * t.share) / t.n).toFixed(0)}  bad ${t.bad}  joint ${((100 * t.joint) / Math.max(1, t.deal)).toFixed(0)}%  best in ${t.best}  trust ${(t.trust / t.n).toFixed(0)}`);
