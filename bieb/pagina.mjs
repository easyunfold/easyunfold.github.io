// Eén HTML-sjabloon voor de sites van alle kanalen (Easy Unfold, Why's Trending?, Sweataneous, Lost Encyclopedia).
// Per kanaal verschillen alleen de instellingen (k): menu, scènes, teksten, logo, lettertype en stijlbestand.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lijn = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const MENU = {
  '': lijn('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'), videos: lijn('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'), all: lijn('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
  shorts: lijn('<rect x="6.5" y="3" width="11" height="18" rx="2"/><path d="M10.5 9.5v5l4-2.5z" fill="currentColor"/>'), guides: lijn('<path d="M6 3h8l4 4v14H6z"/><path d="M9 11h6M9 15h6"/>'), saved: lijn('<path d="M6 3h12v18l-6-5-6 5z"/>'), sub: lijn('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10 21h4"/>'),
};
const ICOON = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.1-2.8V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a7.9 7.9 0 0 0 4.6 1.5V6.8a4.6 4.6 0 0 1-4.6-4.8z"/></svg>',
};
const NAAM = { instagram: 'Instagram', tiktok: 'TikTok' };
export function maakPagina(k) {
  const { c, D, v } = k, basis = c.url.replace(/\/$/, ''), href = (t) => c.links.find((l) => l.type === t)?.href;
  const lang = D.videos.filter((x) => !x.s), shorts = D.videos.filter((x) => x.s), gidsen = D.gidsen || [];
  const ytUrl = (x) => (x.s ? `https://www.youtube.com/shorts/${x.id}` : `https://www.youtube.com/watch?v=${x.id}`), sub = esc(href('youtube')), soc = ['instagram', 'tiktok'].filter(href);
  const duim = (x) => (x.s && x.c ? `/bieb/shorts/${x.id}.webp` : `https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`);
  const klein = D.videos.length < 12; // jong kanaal: geen filters, onderwerpen en tijdbalk
  const kop = { all: 'Every video', saved: 'Saved by you', ...k.kop }, tabs = klein ? [] : [['videos', 'Videos', lang.length], ['shorts', 'Shorts', shorts.length]];
  if (k.menu.some(([g]) => g === 'shorts')) tabs.reverse();
  const lijst = (o) => [...lang, ...shorts].filter((x) => x.o === o.id);
  return ({ url, titel, oms, h1, view = '', topic = '', beeld }) => {
    const secties = D.onderwerpen.filter((o) => !topic || o.id === topic).map((o) => {
      const vs = lijst(o).filter((x) => !x.s || topic || k.alles), gs = gidsen.filter((g) => g.o === o.id), items = view === 'guides' ? gs.map((g) => [`/${g.s}/`, g.t]) : [...vs.map((x) => [ytUrl(x), x.t]), ...(topic ? gs.map((g) => [`/${g.s}/`, `Free guide: ${g.t}`]) : [])];
      return items.length ? `<section><h3><a href="/t/${o.id}/">${esc(o.naam)}</a></h3><ul>${items.map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul></section>` : '';
    }).join('\n');
    const tegels = klein ? '' : D.onderwerpen.map((o) => { const l = lijst(o); if (!l.length) return ''; const top = [...l].sort((a, b) => (k.staand ? b.s - a.s : a.s - b.s) || a.r - b.r)[0]; return `<a href="/t/${o.id}/" data-topic="${o.id}"><img src="${duim(top)}" alt="" loading="lazy"><span>${esc(o.naam)}<small>${l.length}</small></span></a>`; }).join('');
    const ld = { '@context': 'https://schema.org', '@type': url === '/' ? 'WebSite' : 'CollectionPage', name: titel, url: basis + url, description: oms, publisher: { '@type': 'Organization', name: c.titel, logo: `${c.url}logo.png`, sameAs: [href('youtube').split('?')[0], ...soc.map(href)] } };
    const soort = k.soort !== undefined ? k.soort : { howto: 'How to', why: 'Why & how it works', myth: 'True or false?', whatif: 'What if', ranked: 'Ranked' };
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(oms)}">
<link rel="canonical" href="${basis}${url}">
<meta property="og:title" content="${esc(titel)}"><meta property="og:description" content="${esc(oms)}"><meta property="og:image" content="${esc(beeld)}"><meta property="og:url" content="${basis}${url}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${k.themaKleur}">
<link rel="icon" href="/logo.png">
${k.font}
${k.css.map((f) => `<link rel="stylesheet" href="${v(f)}">`).join('')}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body data-s="${url === '/' ? 'home' : 'lib'}"${view ? ` data-view="${view}"` : ''}${topic ? ` data-topic="${topic}"` : ''}${klein ? ' class="klein"' : ''}>
<header class="top w"><a class="logo" href="/" data-ga="">${k.logo}<span>${k.naam}</span></a>
<nav class="menu" aria-label="Main">${k.menu.map(([g, n]) => (g === 'ask' ? `<a class="askk" href="/?view=ask" data-ga="ask"><b aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"><path d="M12 4v16M4 12h16"/></svg></b><span>Request<i> a video</i></span></a>` : g === 'sub' ? `<a class="subk" href="${sub}" rel="noopener">${MENU.sub}<span>${n}</span></a>` : `<a href="${g ? `/?view=${g}` : '/'}" data-ga="${g}">${MENU[g]}<span>${n}</span>${g === 'saved' ? '<sup id="nsaved"></sup>' : ''}</a>`)).join('')}</nav>
<nav class="soc" aria-label="Social">${soc.map((t) => `<a class="m" href="${esc(href(t))}" rel="noopener" aria-label="${NAAM[t]}">${ICOON[t]}</a>`).join('')}</nav><a class="btn" href="${sub}" rel="noopener">Subscribe</a></header>
<main>
<section class="hero w sc s-home s-lib"><div><h1 id="kop"${Object.entries({ ...kop, home: kop.home }).map(([a, t]) => ` data-${a}="${esc(t)}"`).join('')}>${esc(h1)}</h1>
<form class="zoek" id="zf" role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><label class="vh" for="q">Search every video</label><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${esc(k.zoek)}"><button type="button" id="leegq" aria-label="Clear search" hidden>×</button><div class="tips" id="tips" hidden></div></form>
<div class="hint sc s-home"><button class="vraagknop" data-ga="ask">+ Request a video</button><button id="verras">${k.ton ? 'Grab bag' : 'Surprise me'}</button>${(c.voorbeelden || []).map((q) => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><button class="verder sc s-home" id="verder" hidden></button></div>
<div class="podium sc s-home"><div class="scenes" role="tablist" aria-label="Ways to explore">${k.scenes.map(([i, n], j) => `<button role="tab" data-scene="${i}" aria-selected="${!j}">${n}</button>`).join('')}</div>
<div class="bol"><canvas id="bol" tabindex="0" role="img"></canvas><div class="labels" id="labels"></div></div><p class="vraag" id="vraag"></p><div class="paneel" id="paneel"></div></div></section>
${k.ton ? `<section class="ton sc s-home" id="ton" aria-label="Grab bag"><div class="w"><div class="tkop"><h2>Grab bag</h2><p class="tuit">Pull out a card. It could be a video, a Short, a free guide or a true or false.</p><button type="button" class="btn tgok" data-gok>Grab one for me</button></div>
<div class="tst"><div class="bak"><div class="tbeeld"><div class="tkaarten"></div><div class="voor" aria-hidden="true">${k.logo}</div></div><div class="vangst" hidden aria-live="polite"></div></div><button type="button" class="btn tgok" data-gok>Grab one for me</button></div></div></section>` : ''}
<section class="blok sc s-home"${klein ? ' hidden' : ''}><div class="w"><h2>${esc(k.nieuw)}</h2><div class="nieuw${k.staand ? ' staand' : ''}" id="nieuw"></div></div></section>
${klein ? `<section class="blok sc s-home"><div class="w"><h2>${esc(k.nieuw)}</h2><div class="start">${[...lang.slice(0, 1), ...shorts.slice(0, 3)].map((x) => `<button data-v="${x.id}"${x.s ? ' class="s"' : ''}><span class="beeld"><img src="${x.s ? duim(x) : `https://i.ytimg.com/vi/${x.id}/maxresdefault.jpg`}" alt="" loading="lazy"><span class="duur">${Math.floor(x.d / 60)}:${String(x.d % 60).padStart(2, '0')}</span></span><b>${esc(x.t)}</b></button>`).join('')}</div></div></section>` : ''}
<section class="aanvraag sc s-home s-ask" id="ask"><div class="w"><div><div><h2>Request a video</h2><p class="uitleg">${esc(k.vraag.uitleg)}</p></div>
<div class="doen"><form id="af"><label for="aq">Which question should we answer?</label><input id="aq" type="text" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="e.g. ${esc(k.vraag.vb)}"><button class="btn">Request this video</button></form><div class="begin" aria-label="Start your question with">${k.vraag.begin.map((b) => `<button type="button" data-begin="${esc(b)}">${esc(b)}…</button>`).join('')}</div><div id="auit" role="status"></div></div>
<div class="hoe"><h3>How it works</h3><ol><li><b>Type your question</b>If we already made it, you can watch it right away.</li><li><b>Post it on YouTube</b>One tap copies your request. Paste it as a comment.</li><li><b>We pick the best ones</b>We check requests twice a day. Yours could be our next video.</li></ol><div id="averz"></div></div></div>
<figure class="kaartje"><div class="voorb">${k.logo}<span id="voorb" data-leeg="Your question here">Your question here</span></div><p>This could be our next video</p></figure></div></section>
${tegels ? `<section class="blok sc s-home"><div class="w"><h2>Pick a topic</h2><div class="tegels">${tegels}</div></div></section>` : ''}
<section class="tijd sc s-home"${k.tijd && !klein ? '' : ' hidden'}><div class="w"><div class="tr"><h2><label for="min">I have <output id="minuit" for="min">${(k.tijd || [1, 9, 5])[2]}</output> minutes</label></h2><input type="range" id="min" min="${(k.tijd || [1])[0]}" max="${(k.tijd || [1, 9])[1]}" value="${(k.tijd || [1, 9, 5])[2]}"><label class="vh" for="tijdtopic">Topic</label><select id="tijdtopic"></select></div>
<div class="rol" id="rol"></div><div class="tr"><p id="tijdzin"></p><button class="btn stil" id="husselen">Shuffle</button><a class="btn" id="speelrol" target="_blank" rel="noopener" href="${sub}">Play all on YouTube</a></div></div></section>
<div id="lib" class="sc s-lib"><div class="balk"${klein ? ' hidden' : ''}><div class="w"><div class="tabs" role="tablist" aria-label="What to show">${tabs.map(([i, n, a]) => `<button role="tab" data-view="${i}">${n}<sup>${a}</sup></button>`).join('')}</div>
<div class="chips" id="topics" aria-label="Topics"></div></div></div>
<div class="w"><div class="fijn"${klein ? ' hidden' : ''}><button id="filtknop">Filter &amp; sort</button><div class="filt" id="filt"><h2>Filter &amp; sort</h2><label class="vh" for="f-kind"${soort ? '' : ' hidden'}>Kind of question</label><select id="f-kind"${soort ? '' : ' class="nooit"'}><option value="">Any question</option>${Object.entries(soort || {}).map(([a, n]) => `<option value="${a}">${esc(n)}</option>`).join('')}</select>
<label class="vh" for="f-len">Length</label><select id="f-len"${gidsen.length ? '' : ' class="nooit"'}><option value="">Any length</option><option value="4">Under 5 min</option><option value="6">5 to 6½ min</option><option value="9">Longer</option></select>
<label class="vh" for="f-tool">Kind of guide</label><select id="f-tool" hidden><option value="">Any kind</option><option value="calc">Calculators</option><option value="play">Interactive</option><option value="track">Timers &amp; trackers</option><option value="check">Checklists</option><option value="sheet">Cheat sheets</option></select>
<label class="vh" for="f-sort">Order</label><select id="f-sort"><option value="new">Newest first</option><option value="popular">Most watched</option><option value="short">Shortest first</option><option value="old">Oldest first</option></select>
<button class="chip${gidsen.length ? '' : ' nooit'}" id="f-guide" aria-pressed="false" style="min-height:44px">With a free guide</button><button class="btn" id="filtklaar">Show</button></div><div id="filtbg"></div>
<button class="wis" id="wis" hidden>Clear</button><button class="wis" id="deelview">Copy link to this list</button><p id="telling" role="status"></p></div>
<section class="gezegd" id="gezegd" hidden></section><div class="rooster" id="rooster"></div><div class="leeg" id="leeg" hidden></div><button class="btn stil meer" id="meer" hidden></button></div></div>
</main>
${klein ? '' : `<details class="index sc s-home s-lib"><summary class="w"><h2>${view === 'guides' ? 'Every guide' : esc(k.lijst)}</h2></summary><div class="w"><div class="ko">${secties}</div></div></details>`}
<footer class="w"><p>${esc(k.voet)}</p>${soc.map((t) => `<a href="${esc(href(t))}" rel="noopener">${NAAM[t]}</a>`).join('')}<a class="btn" href="${sub}" rel="noopener">Subscribe on YouTube</a></footer>
<dialog id="speler" aria-labelledby="stitel"><div class="blad" id="blad"></div></dialog>
<div class="toast" id="toast" role="status" hidden></div>
${k.js.map((f) => `<script src="${v(f)}"></script>`).join('\n')}
</body>
</html>
`;
  };
}
