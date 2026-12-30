// Bouwt de pagina's van easyunfold.github.io uit bieb/data.js en links.json. Gebruik: node bouw.mjs
//   /            de bibliotheek (zoeken, filters, wereldbol, speler)
//   /guides/     dezelfde pagina, begint bij de gidsen
//   /t/<id>/     dezelfde pagina per onderwerp, met eigen titel (goed te delen en vindbaar in Google)
//   elke gids    krijgt in de kopie op de site een balk naar de video en verwante gidsen (de bron blijft zoals hij is)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { maakPagina } from './bieb/pagina.mjs';
const REPO = path.dirname(fileURLToPath(import.meta.url)), pad = (...p) => path.join(REPO, ...p);
const c = JSON.parse(fs.readFileSync(pad('links.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(pad('bieb/data.js'), 'utf8').replace(/^window\.EU=/, '').replace(/;\s*$/, ''));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const v = (f) => `/${f}?v=${createHash('sha1').update(fs.readFileSync(pad(f))).digest('hex').slice(0, 8)}`;
const tijd = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const lang = D.videos.filter((x) => !x.s), shorts = D.videos.filter((x) => x.s), V = Object.fromEntries(D.videos.map((x) => [x.id, x]));
const href = (t) => c.links.find((l) => l.type === t)?.href || '#';
const LOGO = '<svg viewBox="128 200 741 600" aria-hidden="true"><path fill="#F2F2EE" d="M128 200h216v384h168V476h216v324H128z"/><path class="klep" style="transform-box:fill-box" fill="#D4FF00" d="M512 452h216l141-243H653z"/></svg>';
const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..100,800;62..100,900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">';
const pagina = maakPagina({
  c, D, v, logo: LOGO, naam: 'Easy <b>Unfold</b>', font: FONT, themaKleur: '#0A0A0A', css: ['bieb/app.css'], js: ['bieb/data.js', 'bieb/podium.js', 'bieb/app.js'],
  menu: [['', 'Explore'], ['videos', 'Videos'], ['ask', 'Ask'], ['guides', 'Guides'], ['saved', 'Saved']],
  scenes: [['world', 'World'], ['house', 'House'], ['body', 'Body'], ['dive', 'Depths'], ['quiz', 'Quiz']],
  kop: { home: 'What do you want unfolded?', videos: 'Every video', shorts: 'Every Short', guides: 'Free guides you can use', saved: 'Saved by you' },
  zoek: 'Search any question', tijd: [1, 45, 15], nieuw: 'Just unfolded', lijst: 'Everything, unfolded',
  vraag: { kop: 'What should we unfold next?', uitleg: 'Ask us anything you have always wondered about. If we already made the video, you can watch it right now.', vb: 'How do magnets work?', begin: ['How does', 'Why do', 'What happens if', 'How to', 'Can you'], onder: 'Your question, as our next thumbnail.' },
  voet: 'What you watched and saved stays on this device. Videos play through YouTube.',
});
const zetWeg = (rel, t) => { fs.mkdirSync(path.dirname(pad(rel)), { recursive: true }); fs.writeFileSync(pad(rel), t); };
const max = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const paginas = [{ url: '/', titel: 'Easy Unfold: every video, Short and free guide', h1: 'What do you want unfolded?', beeld: max(D.uitgelicht[0] || lang[0].id), oms: `Search ${lang.length} visual explainers, ${shorts.length} Shorts and ${D.gidsen.length} free printable guides. Find the exact second, spin the globe, or fill the minutes you have.` },
  { url: '/guides/', view: 'guides', titel: 'Free guides, calculators & cheat sheets | Easy Unfold', h1: 'Free guides you can use', beeld: max(D.uitgelicht[0] || lang[0].id), oms: `${D.gidsen.length} free guides with PDF: calculators, checklists, cheat sheets and small tools. No sign-up.` },
  ...D.onderwerpen.map((o) => { const vs = lang.filter((x) => x.o === o.id), top = [...vs].sort((a, b) => a.r - b.r)[0]; return { url: `/t/${o.id}/`, topic: o.id, titel: `${o.naam}: videos and free guides | Easy Unfold`, h1: o.kop, beeld: max((top || lang[0]).id), oms: `${vs.length} visual explainers and ${D.gidsen.filter((g) => g.o === o.id).length} free guides: ${vs.slice(0, 3).map((x) => x.t.replace(/\s*\(.*$/, '')).join(' · ')}` }; })];
fs.rmSync(pad('t'), { recursive: true, force: true });
for (const p of paginas) zetWeg(p.url === '/' ? 'index.html' : `${p.url.slice(1)}index.html`, pagina(p));

// balk in de gidskopieën
const EIGEN = `<style>.eub{all:initial;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between;background:#141414;padding:8px 16px;font:600 15px Inter,system-ui,sans-serif;color:#F2F2EE}.eub a,.eum a{color:#F2F2EE;text-decoration:none;font:600 15px/1.35 Inter,system-ui,sans-serif;display:inline-flex;align-items:center;min-height:44px}.eub a:hover{color:#D4FF00}.eub a.eup{background:#D4FF00;color:#0A0A0A;padding:0 16px;border-radius:4px}.eum{all:initial;display:block;background:#141414;padding:28px 16px 36px}.eum>div{max-width:880px;margin:0 auto}.eum strong{display:block;color:#F2F2EE;font:900 28px/1 Archivo,sans-serif;margin:0 0 16px}.eum ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}.eum li a{display:grid;grid-template-columns:64px 1fr;gap:12px}.eum img{width:64px;height:84px;object-fit:cover;object-position:top;border-radius:2px}.eum a:hover{color:#D4FF00}@media print{.eub,.eum{display:none!important}}</style>`;
let balken = 0;
for (const g of D.gidsen) {
  const f = pad(g.s, 'index.html'); if (!fs.existsSync(f)) continue;
  let h = fs.readFileSync(f, 'utf8'); if (h.includes('class="eub"') || !/<body[^>]*>/.test(h) || !h.includes('</body>')) continue;
  const x = V[g.v], o = D.onderwerpen.find((q) => q.id === g.o), rest = D.gidsen.filter((q) => q.o === g.o && q.s !== g.s && q.c).slice(0, 3);
  h = h.replace(/<body[^>]*>/, (m) => `${m}${EIGEN}<nav class="eub" aria-label="Easy Unfold"><a href="/guides/">← All free guides</a>${x ? `<a class="eup" href="/?v=${x.id}">Watch the video (${tijd(x.d)})</a>` : '<a href="/">All videos</a>'}</nav>`);
  const i = h.lastIndexOf('</body>');
  const onder = rest.length ? `<aside class="eum"><div><strong>More ${esc(o.naam.toLowerCase())}</strong><ul>${rest.map((q) => `<li><a href="/${q.s}/"><img src="/bieb/gids/${q.s}.webp" alt="" loading="lazy">${esc(q.t)}</a></li>`).join('')}</ul></div></aside>` : '';
  fs.writeFileSync(f, h.slice(0, i) + onder + h.slice(i)); balken++;
}
zetWeg('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...paginas.map((p) => p.url), ...D.gidsen.map((g) => `/${g.s}/`)].map((u) => `<url><loc>${c.url.replace(/\/$/, '')}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
zetWeg('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${c.url}sitemap.xml\n`);
console.log(`gebouwd: ${paginas.length} pagina's · balk in ${balken} gidsen · sitemap`);
