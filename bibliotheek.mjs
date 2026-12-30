#!/usr/bin/env node
// Haalt alles op voor de bibliotheek op easyunfold.github.io en schrijft bieb/data.js, bieb/zoek.json en de beelden.
//   node bibliotheek.mjs [--toon]     --toon = lijst met onderwerp, soort en gids per video
// Bronnen: openbare video's (YouTube Data API, alleen lezen, ±14 eenheden), gidsen (06-publicatie/site),
// ondertitels (SRT uit koppelingen.json) en Short-omslagen (covers/). Alleen video's die nu openbaar zijn komen erin.
// Lukt het ophalen niet, dan stopt het script vóór het schrijven en blijft de vorige versie staan.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const REPO = path.dirname(fileURLToPath(import.meta.url));
const YTMAP = path.join(os.homedir(), 'Documents/02-YouTube');
const SITE = path.join(YTMAP, 'easy-unfold/06-publicatie/site');
const BIEB = path.join(REPO, 'bieb');
const { KANALEN, accessToken, api } = await import(path.join(YTMAP, '_gedeeld/youtube-kanalen/lib.mjs'));
const draai = promisify(execFile);
// Vier tegelijk: snel genoeg, en er blijft ruimte over voor renders op dezelfde machine.
const pool = async (lijst, werk, n = 4) => { const rij = [...lijst]; await Promise.all(Array.from({ length: n }, async () => { while (rij.length) await werk(rij.shift()); })); };
const cfg = JSON.parse(fs.readFileSync(path.join(REPO, 'bieb.config.json'), 'utf8'));
const lees = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const schrijf = (p, t) => { if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === t) return false; fs.writeFileSync(p + '.tmp', t); fs.renameSync(p + '.tmp', p); return true; };
const ontsnap = (s) => { for (let i = 0; i < 2; i++) s = s.replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return s; };

// ---------- video's
const kanaal = KANALEN.find((k) => k.sleutel === 'EASYUNFOLD');
const token = await accessToken(kanaal);
const Y = 'https://www.googleapis.com/youtube/v3/';
const ids = [];
let pt = '';
do {
  const j = await api(token, `${Y}playlistItems?part=contentDetails&maxResults=50&playlistId=${kanaal.id.replace(/^UC/, 'UU')}${pt ? `&pageToken=${pt}` : ''}`);
  ids.push(...j.items.map((i) => i.contentDetails.videoId)); pt = j.nextPageToken || '';
} while (pt);
const ruw = [];
for (let i = 0; i < ids.length; i += 50) ruw.push(...(await api(token, `${Y}videos?part=snippet,contentDetails,status,statistics&id=${ids.slice(i, i + 50).join(',')}`)).items);
const live = ruw.filter((v) => v.status.privacyStatus === 'public' && v.snippet.liveBroadcastContent === 'none');
if (live.length < 100) throw new Error(`maar ${live.length} openbare video's gevonden: niets geschreven`);

const register = lees(path.join(YTMAP, '_gedeeld/youtube-kanalen/data/koppelingen.json'), {}).EASYUNFOLD?.videos || {};
const sec = (iso) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso) || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const onderwerp = (titel, ...sleutels) => { for (const s of sleutels) if (s && cfg.vast[s]) return cfg.vast[s]; return cfg.onderwerpen.find((o) => new RegExp(o.regel, 'i').test(titel)).id; };
// Soort vraag: precies één per video, in deze volgorde.
const soort = (t) => /ranked|best-selling|top 5/i.test(t) ? 'ranked'
  : /^what (if|happens)|disappeared|without ice|^can you survive|^should you/i.test(t) ? 'whatif'
  : /myth|we tested|7x rule|^(is|are|was|do|does|can(?!')|will)\b[^:]*\?/i.test(t) ? 'myth'
  : /^how to|^can't|step by step|for beginners/i.test(t) ? 'howto'
  : /^(why|what|how|when)\b/i.test(t) ? 'why'
  : /stop |fix|not (working|draining|heating)|keeps? |noise\?|air\?|cold (at|even)|too high|losing|trick|stuck|won't|ruined|wrong|low boiler|test your|iq test|memory test|chirp|beeping|condensation|knock before|tip:|throw this|with one/i.test(t) ? 'howto'
  : 'why';
const aliassen = Object.fromEntries([...(fs.readFileSync(path.join(SITE, '_redirects'), 'utf8')).matchAll(/^\/([\w-]+)\/?\s+\/([\w-]+)\/?\s+30/gm)].map((m) => [m[1], m[2]]));
const slugs = new Set(fs.readdirSync(SITE, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'links' && fs.existsSync(path.join(SITE, d.name, 'index.html'))).map((d) => d.name));
const gidsUit = (tekst) => { for (const m of tekst.matchAll(/easyunfold\.(?:github\.io|netlify\.app)\/([\w-]+)/g)) { const s = slugs.has(m[1]) ? m[1] : aliassen[m[1]]; if (slugs.has(s)) return s; } return null; };
const hoofdstukken = (d, duur) => {
  const uit = [...d.matchAll(/^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+[-–·]?\s*(.+)$/gm)].map((m) => [(+m[1] || 0) * 3600 + +m[2] * 60 + +m[3], m[4].trim()]).filter((h) => h[0] < duur);
  return uit.length >= 3 ? uit : [];
};
const kort1 = (d) => { const p = d.split('\n')[0].trim(); if (p.length <= 240) return p; const k = p.slice(0, 240), e = Math.max(k.lastIndexOf('. '), k.lastIndexOf('? ')); return e > 90 ? k.slice(0, e + 1) : k.replace(/\s+\S*$/, '') + '…'; };

const pubId = new Set(live.map((v) => v.id));
const videos = live.map((v) => {
  const reg = register[v.id] || {}, duur = sec(v.contentDetails.duration), d = v.snippet.description;
  const short = reg.vorm ? reg.vorm === 'short' : duur <= 90;
  const titel = v.snippet.title.replace(/\s*#shorts\s*$/i, '').trim();
  return { id: v.id, t: titel, d: duur, s: short ? 1 : 0, p: v.snippet.publishedAt.slice(0, 16), v: +v.statistics?.viewCount || 0, k: soort(titel), g: gidsUit(d) || cfg.gidsBijVideo[v.id] || null, h: short ? [] : hoofdstukken(d, duur), i: kort1(d),
    _lang: reg.losseShort ? null : (reg.lang || d.match(/(?:youtu\.be\/|watch\?v=)([\w-]{11})/)?.[1]), embed: v.status.embeddable };
}).sort((a, b) => b.p.localeCompare(a.p));
const opId = Object.fromEntries(videos.map((v) => [v.id, v]));
for (const v of videos) if (v.s && pubId.has(v._lang) && !opId[v._lang].s) { v.l = v._lang; (opId[v._lang].x ||= []).push(v.id); }
for (const v of videos) {
  const ouder = opId[v.l];
  v.o = onderwerp(v.t, v.id, ouder?.id); if (ouder && !cfg.vast[v.id]) v.o = onderwerp(ouder.t, ouder.id);
  if (!v.g && ouder?.g) v.g = ouder.g;
  const plek = cfg.plekken.findIndex((p) => new RegExp(p[1], 'i').test(v.t)); if (plek >= 0 && !v.s) v.w = plek;
}
// populairst: alleen de volgorde gaat mee, geen kijkcijfers
[...videos].sort((a, b) => b.v - a.v).forEach((v, n) => { v.r = n; });

// ---------- gidsen
const redVan = {};
for (const [a, s] of Object.entries(aliassen)) (redVan[s] ||= []).push(a);
const gidsen = [];
for (const s of slugs) {
  const h = fs.readFileSync(path.join(SITE, s, 'index.html'), 'utf8');
  const vol = ontsnap(/<title>([^<]*)/.exec(h)?.[1] || s).replace(/\s*[·|]\s*Easy Unfold.*$/i, '').trim();
  const pdf = fs.readdirSync(path.join(SITE, s)).find((f) => f.endsWith('.pdf')) || null;
  const lang = videos.find((v) => !v.s && v.g === s), kortV = videos.find((v) => v.s && v.g === s);
  const w = []; // wat je ermee kunt
  if (/calculator|\bhelper\b|\bchecker\b/i.test(vol)) w.push('calc');
  if (/timer|tracker|\blog\b|journal|planner|\bplan\b/i.test(vol)) w.push('track');
  if (/interactive|\bmap\b|\bgame\b|explorer|slider|time machine|finder|\btest\b|\btests\b|practice/i.test(vol)) w.push('play');
  if (/checklist/i.test(vol) || /type="?checkbox/.test(h)) w.push('check');
  if (/cheat sheet|one page|one-page|on one|printable|sheet/i.test(vol)) w.push('sheet');
  if (!w.length) w.push('sheet');
  gidsen.push({ s, t: vol, i: ontsnap(/name="description" content="([^"]*)/.exec(h)?.[1] || ''), f: pdf, w, v: lang?.id || null, sv: kortV?.id || null, o: lang ? lang.o : onderwerp(vol, s), p: lang?.p || '' });
}
// gids zonder live video: de gids is er al, de video volgt nog. Nieuwste bovenaan.
gidsen.sort((a, b) => (b.p || '9').localeCompare(a.p || '9') || a.s.localeCompare(b.s));

// ---------- beelden (alleen wat ontbreekt of veranderd is)
const oudBeeld = lees(path.join(REPO, '.beeldcache.json'), {}), beeld = {};
const nieuwBeeld = async (bron, doel, maak) => { const k = path.relative(REPO, doel), m = `${fs.statSync(bron).size}-${Math.round(fs.statSync(bron).mtimeMs)}`; beeld[k] = m; if (oudBeeld[k] === m && fs.existsSync(doel)) return; await maak(); };
for (const d of ['gids', 'kaart', 'shorts']) fs.mkdirSync(path.join(BIEB, d), { recursive: true });
await pool(gidsen, async (g) => {
  if (!g.f) return;
  const bron = path.join(SITE, g.s, g.f), doel = path.join(BIEB, 'gids', `${g.s}.webp`);
  try { await nieuwBeeld(bron, doel, async () => { const t = path.join(os.tmpdir(), `eu-${g.s}.png`); await draai('sips', ['-s', 'format', 'png', '--resampleWidth', '900', bron, '--out', t]); await draai('cwebp', ['-quiet', '-q', '78', '-resize', '480', '0', t, '-o', doel]); fs.unlinkSync(t); }); } catch (e) { console.error(`geen omslag voor gids ${g.s}: ${e.message.slice(0, 120)}`); }
  if (fs.existsSync(doel)) g.c = 1;
});
// omslag per gids: vierkante uitsnede uit thumbnail A van de video (cfg.kaarten), of de lokale thumbnail als de video nog niet live is
const PROD = path.join(os.homedir(), 'Documents/02-YouTube/easy-unfold/05-productie');
const prod = fs.existsSync(PROD) ? fs.readdirSync(PROD) : [];
await pool(gidsen, async (g) => {
  const [naam, x, y, b, bron] = cfg.kaarten?.[g.s] || [g.t.split(/:| [·+(]|\?/)[0].replace(/^(how to|how|what is|why do|why) /i, ''), 760, 100, 520];
  g.n = naam;
  const doel = path.join(BIEB, 'kaart', `${g.s}.webp`), k = path.relative(REPO, doel), m = [bron || g.v || 'lokaal', x, y, b].join();
  beeld[k] = m;
  if (oudBeeld[k] !== m || !fs.existsSync(doel)) try {
    const t = path.join(os.tmpdir(), `eu-kaart-${g.s}.jpg`), map = prod.find((d) => d.replace(/^\d+-/, '') === g.s), lokaal = bron ? path.join(PROD, bron) : map && path.join(PROD, map, 'export/thumb-A.jpg');
    if (g.v && !bron) await draai('curl', ['-sf', '-m', '30', '-o', t, `https://i.ytimg.com/vi/${g.v}/maxresdefault.jpg`]); else if (lokaal && fs.existsSync(lokaal)) await draai('sips', ['-s', 'format', 'jpeg', '-z', '720', '1280', lokaal, '--out', t]); else throw new Error('geen thumbnail');
    await draai('cwebp', ['-quiet', '-q', '80', '-crop', x, y, b, b, '-resize', '480', '480', t, '-o', doel].map(String)); fs.unlinkSync(t);
  } catch (e) { delete beeld[k]; console.error(`geen kaart voor gids ${g.s}: ${e.message.slice(0, 120)}`); }
  if (fs.existsSync(doel)) g.k = 1;
});
await pool(videos.filter((x) => x.s), async (v) => {
  const bron = path.join(REPO, 'covers', `${v.id}.jpg`); if (!fs.existsSync(bron)) return;
  const doel = path.join(BIEB, 'shorts', `${v.id}.webp`);
  try { await nieuwBeeld(bron, doel, () => draai('cwebp', ['-quiet', '-q', '74', '-resize', '360', '0', bron, '-o', doel])); v.c = 1; } catch (e) { console.error(`geen omslag voor Short ${v.id}`); }
});
fs.writeFileSync(path.join(REPO, '.beeldcache.json'), JSON.stringify(beeld));

// ---------- gesproken tekst (ondertitels), in stukjes van ±8 s
const oudZoek = lees(path.join(BIEB, 'zoek.json'), {}), zoek = {};
for (const v of videos) {
  const p = register[v.id]?.srt;
  if (!p || !fs.existsSync(p)) { if (oudZoek[v.id]) zoek[v.id] = oudZoek[v.id]; continue; }
  const uit = []; let cur = null;
  for (const m of fs.readFileSync(p, 'utf8').replace(/\r/g, '').matchAll(/(\d+):(\d+):(\d+)[,.]\d+ --> [^\n]*\n([\s\S]*?)(?:\n\n|$)/g)) {
    const t = +m[1] * 3600 + +m[2] * 60 + +m[3], tekst = m[4].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!tekst || t > v.d) continue;
    if (cur && t - cur[0] < 8) cur[1] += ' ' + tekst; else uit.push(cur = [t, tekst]);
  }
  if (uit.length) zoek[v.id] = uit;
}

// ---------- wegschrijven
for (const v of videos) { delete v.v; delete v._lang; if (v.embed) delete v.embed; else v.e = 0; delete v.embed; if (!v.h.length) delete v.h; if (!v.g) delete v.g; }
// podium: per plek de lange video's (nieuwste eerst), anders Shorts; lege plekken vallen weg
const podium = Object.fromEntries(Object.entries(cfg.podium).map(([scene, plekken]) => [scene, plekken.map(([k, naam, regel, sub]) => { const m = videos.filter((v) => new RegExp(regel, 'i').test(v.t)), l = m.filter((v) => !v.s); return [k, naam, (l.length ? l : m.slice(0, 3)).map((v) => v.id), sub]; }).filter((q) => q[2].length)]));
const quiz = cfg.quiz.filter(([id]) => pubId.has(id)).map(([id, s, w, u]) => [id, s, w ? 1 : 0, u]);
// verzoeken van kijkers die de drempel haalden, met hun stand (gefilterde vraag, nooit een naam)
const planning = Object.fromEntries((lees(path.join(os.homedir(), 'Documents/02-YouTube/easy-unfold/03-ideeen/planning.json'), {}).onderwerpen || []).map((o) => [o.slug, o.status]));
const verzoeken = Object.values(lees(path.join(os.homedir(), 'Documents/02-YouTube/_gedeeld/youtube-kanalen/data/verzoeken.json'), {})).filter((e) => e.status === 'planning' && ['open', 'bezig', 'klaar'].includes(planning[e.slug])).sort((a, b) => b.tijd.localeCompare(a.tijd)).slice(0, 8).map((e) => [e.vraag, planning[e.slug]]);
const data = { podium, quiz, verzoeken, onderwerpen: cfg.onderwerpen.map(({ id, naam, kop }) => ({ id, naam, kop })), plekken: cfg.plekken.map(([n, , la, lo]) => [n, la, lo]), uitgelicht: cfg.uitgelicht.filter((i) => pubId.has(i)), videos, gidsen };
const a = schrijf(path.join(BIEB, 'data.js'), 'window.EU=' + JSON.stringify(data).replace(/</g, '\\u003c') + ';\n');
const b = schrijf(path.join(BIEB, 'zoek.json'), JSON.stringify(zoek));
const lang = videos.filter((v) => !v.s);
console.log(`bibliotheek: ${lang.length} video's · ${videos.length - lang.length} Shorts · ${gidsen.length} gidsen (${gidsen.filter((g) => g.v).length} met video) · ${lang.filter((v) => v.h).length} met hoofdstukken · ${Object.keys(zoek).length} met gesproken tekst · ${lang.filter((v) => v.w != null).length} op de wereldbol${a || b ? '' : ' · niets veranderd'}`);
if (process.argv.includes('--toon')) {
  for (const o of cfg.onderwerpen) { console.log(`\n== ${o.naam}`); for (const v of videos.filter((x) => x.o === o.id)) console.log(`  ${v.s ? 'S' : 'L'} ${v.k.padEnd(6)} ${v.id} ${v.t} ${v.g ? '[' + v.g + ']' : ''}${v.s && !v.l ? ' (los)' : ''}`); }
  console.log('\n== gidsen'); for (const g of gidsen) console.log(`  ${g.s} · ${g.o} · ${g.w} · ${g.v}`);
}
