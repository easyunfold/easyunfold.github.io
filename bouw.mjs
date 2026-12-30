// Bouwt de pagina's van easyunfold.github.io uit bieb/data.js en links.json. Gebruik: node bouw.mjs
//   /            de bibliotheek (zoeken, filters, wereldbol, speler)
//   /guides/     dezelfde pagina, begint bij de gidsen
//   /t/<id>/     dezelfde pagina per onderwerp, met eigen titel (goed te delen en vindbaar in Google)
//   elke gids    krijgt in de kopie op de site een balk naar de video en verwante gidsen (de bron blijft zoals hij is)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const REPO = path.dirname(fileURLToPath(import.meta.url)), pad = (...p) => path.join(REPO, ...p);
const c = JSON.parse(fs.readFileSync(pad('links.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(pad('bieb/data.js'), 'utf8').replace(/^window\.EU=/, '').replace(/;\s*$/, ''));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const v = (f) => `/${f}?v=${createHash('sha1').update(fs.readFileSync(pad(f))).digest('hex').slice(0, 8)}`;
const tijd = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const lang = D.videos.filter((x) => !x.s), shorts = D.videos.filter((x) => x.s), V = Object.fromEntries(D.videos.map((x) => [x.id, x]));
const href = (t) => c.links.find((l) => l.type === t)?.href || '#';
const LOGO = '<svg viewBox="128 200 741 600" aria-hidden="true"><path fill="#F2F2EE" d="M128 200h216v384h168V476h216v324H128z"/><path class="klep" style="transform-box:fill-box" fill="#D4FF00" d="M512 452h216l141-243H653z"/></svg>';
const ICOON = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.1-2.8V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a7.9 7.9 0 0 0 4.6 1.5V6.8a4.6 4.6 0 0 1-4.6-4.8z"/></svg>',
};
const soc = `<a class="m" href="${href('instagram')}" rel="noopener" aria-label="Instagram">${ICOON.instagram}</a><a class="m" href="${href('tiktok')}" rel="noopener" aria-label="TikTok">${ICOON.tiktok}</a>`;
const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..100,800;62..100,900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">';
const ytUrl = (x) => (x.s ? `https://www.youtube.com/shorts/${x.id}` : `https://www.youtube.com/watch?v=${x.id}`);

function pagina({ url, titel, oms, h1, view = '', topic = '', beeld }) {
  const secties = D.onderwerpen.filter((o) => !topic || o.id === topic).map((o) => {
    const vs = lang.filter((x) => x.o === o.id), gs = D.gidsen.filter((g) => g.o === o.id), items = view === 'guides' ? gs.map((g) => [`/${g.s}/`, g.t]) : [...vs.map((x) => [ytUrl(x), x.t]), ...(topic ? [...shorts.filter((x) => x.o === o.id).map((x) => [ytUrl(x), x.t]), ...gs.map((g) => [`/${g.s}/`, `Free guide: ${g.t}`])] : [])];
    return items.length ? `<section><h3><a href="/t/${o.id}/">${esc(o.naam)}</a></h3><ul>${items.map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul></section>` : '';
  }).join('\n');
  const ld = { '@context': 'https://schema.org', '@type': url === '/' ? 'WebSite' : 'CollectionPage', name: titel, url: c.url.replace(/\/$/, '') + url, description: oms, publisher: { '@type': 'Organization', name: c.titel, logo: `${c.url}logo.png`, sameAs: [href('youtube').split('?')[0], href('instagram'), href('tiktok')] } };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(oms)}">
<link rel="canonical" href="${c.url.replace(/\/$/, '')}${url}">
<meta property="og:title" content="${esc(titel)}"><meta property="og:description" content="${esc(oms)}"><meta property="og:image" content="${esc(beeld)}"><meta property="og:url" content="${c.url.replace(/\/$/, '')}${url}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" href="/logo.png">
${FONT}
<link rel="stylesheet" href="${v('bieb/app.css')}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body${view ? ` data-view="${view}"` : ''}${topic ? ` data-topic="${topic}"` : ''}>
<header class="top w"><a class="logo" href="/">${LOGO}<span>Easy <b>Unfold</b></span></a><nav class="soc" aria-label="Social">${soc}</nav><a class="btn" href="${esc(href('youtube'))}" rel="noopener">Subscribe</a></header>
<main>
<section class="hero w"><div><h1>${esc(h1)}</h1>
<form class="zoek" id="zf" role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><label class="vh" for="q">Search every video and guide</label><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Search any question"><button type="button" id="leegq" aria-label="Clear search" hidden>×</button><div class="tips" id="tips" hidden></div></form>
<p class="hint">Finds the exact second we say it. Try ${c.voorbeelden.map((q) => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}<button id="verras">or surprise me</button><button id="vraagaan">Ask for a video</button></p><button class="verder" id="verder" hidden></button></div>
<div class="podium"><div class="scenes" role="tablist" aria-label="Ways to explore"><button role="tab" data-scene="world" aria-selected="true">World</button><button role="tab" data-scene="house">House</button><button role="tab" data-scene="body">Body</button><button role="tab" data-scene="dive">Sky to sea</button><button role="tab" data-scene="quiz">True or false</button></div>
<div class="bol"><canvas id="bol" tabindex="0" role="img" aria-label="Globe with every place we made a video about"></canvas><div class="labels" id="labels"></div></div><p class="vraag" id="vraag"></p><div class="paneel" id="paneel"></div></div></section>
<section class="tijd"><div class="w"><div class="tr"><h2><label for="min">I have <output id="minuit" for="min">15</output> minutes</label></h2><input type="range" id="min" min="1" max="45" value="15"><label class="vh" for="tijdtopic">Topic</label><select id="tijdtopic"></select></div>
<div class="rol" id="rol"></div><div class="tr"><p id="tijdzin"></p><button class="btn stil" id="husselen">Shuffle</button><a class="btn" id="speelrol" target="_blank" rel="noopener" href="${esc(href('video'))}">Play all on YouTube</a></div></div></section>
<div id="lib"><div class="balk"><div class="w"><div class="tabs" role="tablist" aria-label="What to show"><button role="tab" data-view="videos">Videos<sup>${lang.length}</sup></button><button role="tab" data-view="shorts">Shorts<sup>${shorts.length}</sup></button><button role="tab" data-view="guides">Guides &amp; tools<sup>${D.gidsen.length}</sup></button><button role="tab" data-view="saved">Saved<sup id="nsaved">0</sup></button></div>
<div class="chips" id="topics" aria-label="Topics"></div></div></div>
<div class="w"><div class="fijn"><label class="vh" for="f-kind">Kind of question</label><select id="f-kind"><option value="">Any question</option><option value="howto">How to</option><option value="why">Why &amp; how it works</option><option value="myth">True or false?</option><option value="whatif">What if</option><option value="ranked">Ranked</option></select>
<label class="vh" for="f-len">Length</label><select id="f-len"><option value="">Any length</option><option value="4">Under 5 min</option><option value="6">5 to 6½ min</option><option value="9">Longer</option></select>
<label class="vh" for="f-tool">Kind of guide</label><select id="f-tool" hidden><option value="">Any kind</option><option value="calc">Calculators</option><option value="play">Interactive</option><option value="track">Timers &amp; trackers</option><option value="check">Checklists</option><option value="sheet">Cheat sheets</option></select>
<button class="chip" id="f-guide" aria-pressed="false" style="min-height:44px">With a free guide</button>
<label class="vh" for="f-sort">Order</label><select id="f-sort"><option value="new">Newest first</option><option value="popular">Most watched</option><option value="short">Shortest first</option><option value="old">Oldest first</option></select>
<button class="wis" id="wis" hidden>Clear</button><button class="wis" id="deelview">Copy link to this list</button><p id="telling" role="status"></p></div>
<section class="gezegd" id="gezegd" hidden></section><div class="rooster" id="rooster"></div><div class="leeg" id="leeg" hidden></div><button class="btn stil meer" id="meer" hidden></button></div></div>
<section class="aanvraag" id="ask"><div class="w"><div><h2>Ask for a video</h2><p>Type your question. If we already made it, you can watch it right now. If not, it goes on our list.</p></div>
<div><form id="af"><label class="vh" for="aq">Your question</label><input id="aq" type="text" maxlength="80" autocomplete="off" placeholder="How do magnets work?"><button class="btn">Ask for it</button></form><div id="auit" role="status"></div><div id="averz"></div></div></div></section>
</main>
<section class="index"><div class="w"><h2>${view === 'guides' ? 'Every guide' : 'Everything, unfolded'}</h2><div class="ko">${secties}</div></div></section>
<footer class="w"><p>What you watched and saved stays on this device. Videos play through YouTube.</p><a href="/">Library</a><a href="/guides/">Guides</a><a href="/#ask">Ask for a video</a><a href="${esc(href('instagram'))}" rel="noopener">Instagram</a><a href="${esc(href('tiktok'))}" rel="noopener">TikTok</a><a class="btn" href="${esc(href('youtube'))}" rel="noopener">Subscribe on YouTube</a></footer>
<dialog id="speler" aria-labelledby="stitel"><div class="blad" id="blad"></div></dialog>
<div class="toast" id="toast" role="status" hidden></div>
<script src="${v('bieb/data.js')}"></script>
<script src="${v('bieb/podium.js')}"></script>
<script src="${v('bieb/app.js')}"></script>
</body>
</html>
`;
}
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
