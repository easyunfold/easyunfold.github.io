#!/usr/bin/env node
// Zet de Easy Unfold-gidsen uit 06-publicatie/site op easyunfold.github.io (sinds 5 dec 2026, Netlify-tegoed op).
//   node gidsen.mjs          kopieert elke gidsmap naar <repo>/<slug>/, het overzicht naar /guides/,
//                            en maakt van elke interne regel in site/_redirects een doorstuurpagina (/tire → /change-a-tire/).
// Daarna ./publiceer.sh (doet deploy-gids.sh in de easy-unfold-skill vanzelf).
// Wat dit script maakt staat in gidsen.json, zodat het alleen zijn eigen mappen vervangt of weghaalt.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.join(os.homedir(), 'Documents/02-YouTube/easy-unfold/06-publicatie/site');
const REG = path.join(REPO, 'gidsen.json');
const EIGEN = new Set(['.git', 'index.html', 'logo.png', 'README.md', '.nojekyll', 'links.json', 'bouw.mjs', 'publiceer.sh', 'gidsen.mjs', 'gidsen.json', 'covers']); // covers/ = Instagram-omslagen (omslag-host.mjs, 8 dec 2026)
const OVERSLAAN = new Set(['links']); // oude Netlify-linkpagina: de root is nu de linkpagina

const oud = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, 'utf8')) : { mappen: [] };
const nieuw = [];
const veilig = (n) => /^[a-z0-9][a-z0-9-]*$/.test(n) && !EIGEN.has(n);

// 1. gidsmappen
const gidsen = fs.readdirSync(SITE, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !OVERSLAAN.has(d.name) && fs.existsSync(path.join(SITE, d.name, 'index.html')))
  .map((d) => d.name);
for (const g of gidsen) {
  if (!veilig(g)) { console.error(`overgeslagen (naam botst of is ongeldig): ${g}`); continue; }
  const doel = path.join(REPO, g);
  fs.rmSync(doel, { recursive: true, force: true });
  fs.cpSync(path.join(SITE, g), doel, { recursive: true, filter: (p) => !path.basename(p).startsWith('.') });
  nieuw.push(g);
}

// 2. overzicht van alle gidsen op /guides/
if (fs.existsSync(path.join(SITE, 'index.html'))) {
  const doel = path.join(REPO, 'guides');
  fs.rmSync(doel, { recursive: true, force: true });
  fs.mkdirSync(doel, { recursive: true });
  fs.copyFileSync(path.join(SITE, 'index.html'), path.join(doel, 'index.html'));
  nieuw.push('guides');
}

// 3. aliassen uit _redirects (alleen interne doelen; GitHub Pages kent geen _redirects)
let aliassen = 0;
const red = path.join(SITE, '_redirects');
if (fs.existsSync(red)) {
  for (const r of fs.readFileSync(red, 'utf8').split('\n')) {
    const m = r.trim().match(/^\/([a-z0-9-]+)\/?\s+(\/[^\s]*)\s+30[12]$/i);
    if (!m) continue;
    const [, naam, doelUrl] = m;
    if (!veilig(naam) || nieuw.includes(naam)) continue;
    const doel = path.join(REPO, naam);
    fs.rmSync(doel, { recursive: true, force: true });
    fs.mkdirSync(doel, { recursive: true });
    const u = JSON.stringify(doelUrl);
    fs.writeFileSync(path.join(doel, 'index.html'),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Easy Unfold</title>` +
      `<link rel="canonical" href="https://easyunfold.github.io${doelUrl}"><meta name="robots" content="noindex">` +
      `<meta http-equiv="refresh" content="0;url=${doelUrl}"><script>location.replace(${u})</script></head>` +
      `<body><a href="${doelUrl}">Continue</a></body></html>\n`);
    nieuw.push(naam);
    aliassen++;
  }
}

// 4. mappen die vorige keer van dit script waren en nu niet meer: weg (alleen eigen registratie)
for (const m of oud.mappen) if (!nieuw.includes(m) && veilig(m)) fs.rmSync(path.join(REPO, m), { recursive: true, force: true });
fs.writeFileSync(REG, JSON.stringify({ _uitleg: 'Mappen die gidsen.mjs beheert (gidsen, /guides/, aliassen). Niet met de hand aanpassen.', bijgewerkt: new Date().toISOString(), mappen: nieuw.sort() }, null, 1) + '\n');
console.log(`gidsen: ${gidsen.length} · aliassen: ${aliassen} · overzicht: /guides/`);
