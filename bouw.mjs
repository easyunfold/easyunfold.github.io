// Bouwt index.html uit links.json. Gebruik: node bouw.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const c = JSON.parse(readFileSync(new URL('./links.json', import.meta.url)));
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ICON = {
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.1-2.8V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a7.9 7.9 0 0 0 4.6 1.5V6.8a4.6 4.6 0 0 1-4.6-4.8z"/></svg>',
  gids: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
};
const knoppen = c.links.filter(l => !l.uit).map(l => `  <a class="btn${l.hoofd ? ' main' : ''}" href="${esc(l.href)}" rel="noopener">
    ${ICON[l.type] || ICON.link}
    <span><b>${esc(l.titel)}</b><small>${esc(l.sub || '')}</small></span><span class="arr">→</span>
  </a>`).join('\n');
const [w1, ...rest] = c.titel.split(' ');
const host = c.url.replace(/^https?:\/\//, '').replace(/\/$/, '').toUpperCase();
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.titel)} · Links</title>
<meta name="description" content="${esc(c.intro)}">
<meta property="og:title" content="${esc(c.titel)} · ${esc(c.intro.split('.')[0])}.">
<meta property="og:description" content="${esc(c.intro)}">
<meta property="og:image" content="${esc(c.url)}logo.png">
<meta property="og:url" content="${esc(c.url)}">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" href="logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..100,800;62..100,900&family=Inter:wght@400;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>
:root{--volt:#D4FF00;--ink:#0A0A0A;--paper:#F2F2EE;--card:#141414;--line:#2a2a2a;--mute:#9a9b92}
*{box-sizing:border-box}
html,body{margin:0;background:var(--ink);color:var(--paper);font-family:Inter,system-ui,sans-serif}
body{min-height:100vh;display:flex;justify-content:center;padding:48px 20px 40px;background:radial-gradient(600px 300px at 50% -80px,rgba(212,255,0,.14),transparent 70%),var(--ink)}
main{width:100%;max-width:460px;text-align:center}
.logo{width:96px;height:96px;border-radius:50%;display:block;margin:0 auto 18px;box-shadow:0 0 0 3px var(--ink),0 0 0 5px var(--volt)}
h1{font-family:Archivo,sans-serif;font-weight:900;font-stretch:62%;font-size:44px;line-height:.95;margin:0;text-transform:uppercase;letter-spacing:.5px}
h1 span{color:var(--volt)}
.tag{font-family:"JetBrains Mono",monospace;font-size:13px;letter-spacing:3px;color:var(--volt);margin:12px 0 6px}
.sub{color:var(--mute);font-size:15px;line-height:1.5;margin:0 0 28px}
a.btn{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 12px;padding:16px 18px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--paper);text-decoration:none;text-align:left;transition:transform .12s,border-color .12s}
a.btn:hover,a.btn:focus-visible{border-color:var(--volt);transform:translateY(-2px);outline:none}
a.btn.main{background:var(--volt);color:var(--ink);border-color:var(--volt)}
a.btn.main small{color:#2b3300}
a.btn svg{flex:0 0 26px;width:26px;height:26px}
a.btn b{display:block;font-family:Archivo,sans-serif;font-weight:800;font-size:18px;line-height:1.1}
a.btn small{display:block;color:var(--mute);font-size:13px;margin-top:3px}
a.btn .arr{margin-left:auto;font-family:"JetBrains Mono",monospace;opacity:.7}
footer{margin-top:28px;color:#5d5e57;font-size:12px;font-family:"JetBrains Mono",monospace;letter-spacing:1px}
</style>
</head>
<body>
<main>
  <img class="logo" src="logo.png" alt="${esc(c.titel)} logo" width="96" height="96">
  <h1>${esc(w1)}${rest.length ? ' <span>' + esc(rest.join(' ')) + '</span>' : ''}</h1>
  <p class="tag">${esc(c.tagline)}</p>
  <p class="sub">${esc(c.intro)}</p>
${knoppen}
  <footer>${esc(host)}</footer>
</main>
</body>
</html>
`;
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`index.html gebouwd: ${c.links.filter(l => !l.uit).length} knoppen`);
