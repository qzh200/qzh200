// bun tools/calendar.mjs [saved GitHub contributions HTML]
import { readFile, writeFile } from 'node:fs/promises';

async function download() {
  const response = await fetch('https://github.com/users/qzh200/contributions');
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response.text();
}

const html = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await download();
const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
const days = Array.from(html.matchAll(/data-date="([\d-]+)"[^>]*data-level="([0-4])"/g),
  ([, date, level]) => ({ date, level: Number(level) })).sort((a,b) => a.date.localeCompare(b.date));
if (!total || days.length < 365 || days.length > 371) throw new Error('Incomplete contribution calendar');

const first = new Date(days[0].date).getUTCDay();
const grid = days.map(({level}, i) => {
  const x = 23 + Math.floor((first+i)/7) * 15;
  const y = 60 + (first+i)%7 * 15;
  return `<rect x="${x}" y="${y}" width="12" height="12" rx="3" fill="var(--l${level})"/>`;
});
const label = `${total} contributions · ${days[0].date} — ${days.at(-1).date}`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="212" viewBox="0 0 840 212" role="img" aria-label="${label}">
<style>
:root{--line:#d9e5f6;--ink:#47628d;--l0:#edf3fb;--l1:#c6e0fd;--l2:#94c1fa;--l3:#639cea;--l4:#3b6fc2}
@media(prefers-color-scheme:dark){:root{--line:#324869;--ink:#c1d6fa;--l0:#1e2e42;--l1:#305795;--l2:#4e7ecd;--l3:#7fb1f2;--l4:#b0dcff}}
text{font:15px 'Segoe UI',sans-serif;fill:var(--ink)}
@media(prefers-reduced-motion:no-preference){
  .walk{animation:travel 25s linear infinite}
  .direction{animation:turn 25s steps(1) infinite}
  .feet{animation:trot .42s steps(2) infinite}
  .tail{animation:wave 1.4s ease-in-out infinite alternate}
  .standing{animation:stand 25s steps(1) infinite}
  .sitting{animation:sit 25s steps(1) infinite}
}
@keyframes travel{0%,100%{transform:translateX(0)}37%,50%{transform:translateX(730px)}87%{transform:translateX(0)}}
@keyframes turn{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}
@keyframes trot{50%{transform:translateX(2px)}}
@keyframes wave{to{transform:translateY(-2px)}}
@keyframes stand{0%,50%,100%{opacity:1}37%,87%{opacity:0}}
@keyframes sit{0%,50%,100%{opacity:0}37%,87%{opacity:1}}
</style>
<rect x="1" y="1" width="838" height="210" rx="17" fill="none" stroke="var(--line)" stroke-width="1.5"/>
<g transform="translate(58 58)"><g class="walk"><g transform="scale(2.5)" shape-rendering="crispEdges" stroke="#506992" stroke-width="1" fill="#fff">
<g class="direction"><g class="standing">
<path class="tail" d="M-6-4h-5v-2h-2v-5h3v4h4" fill="#94bbf5"/>
<path d="M-9-2v-6h2v-2h12v8Z"/><path d="M-5-10v3m3-3v3" stroke="#a9cfff" stroke-width="2"/>
<path class="feet" d="M-9-3v3h3v-2m6-1v3h3v-2"/>
</g></g>
<g class="sitting" opacity="0"><path d="M-3-8v-4h7v4h2v8H-6v-6h1v-2Z"/><path d="M-2-4v4h3v-4M-4 0h-6v-2h-2v-2h3v2h5Z" fill="#a6ceff"/></g>
<g class="direction"><g class="standing"><g transform="translate(6 -9)"><g id="head"><path d="M-6 3v-9h2v1h1v1h6v-1h1v-1h2v9H4v1H-4V3Z"/><path d="M-3-1v2m6-2v2M0 1v1"/><path d="M-5 1h1m8 0h1" stroke="#ffaab8"/><path d="M-2-3h3v1h-3z" fill="#8cb5ed" stroke="none"/></g></g></g></g>
<use class="sitting" opacity="0" href="#head" y="-12"/>
</g></g></g>
${grid.join('\n')}
<text x="23" y="193">${label}</text>
<text x="638" y="193">Less</text>${[0,1,2,3,4].map(i => `<rect x="${680+i*16}" y="181" width="12" height="12" rx="3" fill="var(--l${i})"/>`).join('')}<text x="767" y="193">More</text>
</svg>\n`;
await writeFile(new URL('../assets/calendar.svg', import.meta.url), svg);
console.log(label);
