'use strict';
(() => {
const D = window.EU, $ = (s, w = document) => w.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const V = Object.fromEntries(D.videos.map((v) => [v.id, v])), G = Object.fromEntries(D.gidsen.map((g) => [g.s, g])), O = Object.fromEntries(D.onderwerpen.map((o) => [o.id, o]));
const lang = D.videos.filter((v) => !v.s), shorts = D.videos.filter((v) => v.s);
const SOORT = { howto: 'How to', why: 'Why & how it works', myth: 'True or false?', whatif: 'What if', ranked: 'Ranked' };
const WAT = { calc: 'Calculators', play: 'Interactive', track: 'Timers & trackers', check: 'Checklists', sheet: 'Cheat sheets' };
const WAT1 = { calc: 'Calculator', play: 'Interactive', track: 'Tracker', check: 'Checklist', sheet: 'Cheat sheet' };
const tijd = (s) => { const u = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = String(Math.floor(s % 60)).padStart(2, '0'); return u ? `${u}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`; };
const duim = (v, g) => v.s && v.c ? `/bieb/shorts/${v.id}.webp` : `https://i.ytimg.com/vi/${v.id}/${g ? 'maxresdefault' : 'mqdefault'}.jpg`;
const yt = (v, t) => (v.s ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}${t ? `&t=${t}s` : ''}`);
// opslag blijft in deze browser; geblokkeerde opslag mag de pagina niet breken
const op = { lees(k) { try { return new Set(JSON.parse(localStorage.getItem(k)) || []); } catch { return new Set(); } }, zet(k, s) { try { localStorage.setItem(k, JSON.stringify([...s])); } catch {} } };
const gezien = op.lees('eu-seen'), bewaard = op.lees('eu-saved');
const I = {
  bew: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
};
const meld = (t) => { const d = $('#toast'); d.textContent = t; d.hidden = false; clearTimeout(meld.t); meld.t = setTimeout(() => { d.hidden = true; }, 2200); };
const kopieer = async (u) => { try { await navigator.clipboard.writeText(u); meld('Link copied'); } catch { prompt('Copy this link', u); } };

// ---------- stand (staat in de URL, dus elke weergave is te delen)
const START = document.body.dataset;
const leeg = () => ({ view: 'videos', topic: '', kind: '', len: '', guide: '', sort: 'new', tool: '', q: '' });
let S = leeg(), aantal = 24;
function leesUrl() {
  const p = new URLSearchParams(location.search); S = leeg();
  if (location.pathname !== '/') { if (START.view) S.view = START.view; if (START.topic) S.topic = START.topic; }
  for (const k of Object.keys(S)) if (p.has(k)) S[k] = p.get(k);
  if (!['videos', 'shorts', 'guides', 'saved'].includes(S.view)) S.view = 'videos';
  if (S.topic && !O[S.topic]) S.topic = ''; if (!SOORT[S.kind]) S.kind = ''; if (!WAT[S.tool]) S.tool = '';
  if (!['new', 'popular', 'short', 'old'].includes(S.sort)) S.sort = 'new'; if (!['4', '6', '9'].includes(S.len)) S.len = '';
  return p.get('v');
}
function maakUrl(extra = {}) {
  const p = new URLSearchParams(), b = leeg();
  for (const k of Object.keys(S)) if (S[k] !== b[k]) p.set(k, S[k]);
  for (const [k, w] of Object.entries(extra)) if (w) p.set(k, w);
  return '/' + (String(p) ? '?' + p : '');
}
const zet = (w, scroll) => { Object.assign(S, w); aantal = 24; history.replaceState(null, '', maakUrl()); teken(); if (scroll) $('#lib').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };

// ---------- zoeken
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '');
const STOP = new Set('a an the to of in on at for and or is are was do does did how why what when where who can i my me you your it its this that with from as be if so not cant dont doesnt wont isnt arent didnt couldnt im ive youre its whats whys hows'.split(' '));
const stam = (w) => (w.length > 4 ? w.replace(/(ies|ing|es|ed|s|y)$/, '') : w);
const woorden = (q) => { const a = norm(q).split(/[^a-z0-9]+/).filter(Boolean), k = a.filter((w) => !STOP.has(w)); return (k.length ? k : a).map(stam); };
const bev = (tekst, ws) => { const t = ' ' + norm(tekst).replace(/[^a-z0-9]+/g, ' '); return ws.every((w) => t.includes(' ' + w)); };
for (const v of D.videos) v._z = [v.t, O[v.o].naam, SOORT[v.k], v.i, ...(v.h || []).map((h) => h[1])].join(' ');
for (const g of D.gidsen) g._z = [g.t, g.i, O[g.o].naam, ...g.w.map((w) => WAT[w])].join(' ');
let spraak = null, laadt = null;
const laadSpraak = () => (laadt ||= fetch('/bieb/zoek.json').then((r) => (r.ok ? r.json() : {})).then((j) => { spraak = j; }).catch(() => { laadt = null; }));
function momenten(ws) {
  if (!spraak || !ws.length || ws.join('').length < 3) return [];
  const uit = [];
  for (const v of lang.concat(shorts)) {
    const s = spraak[v.id]; if (!s || (S.topic && v.o !== S.topic)) continue;
    const i = s.findIndex((x) => bev(x[1], ws)); if (i >= 0) uit.push([v, s[i][0], s[i][1]]);
    if (uit.length >= 60) break;
  }
  const gehad = new Set(); return uit.filter(([v]) => { const k = v.l || v.id; if (gehad.has(k)) return false; gehad.add(k); return true; });
}
const kleur = (t, ws) => t.split(/(\s+)/).map((w) => { const n = norm(w).replace(/[^a-z0-9]/g, ''); return n && ws.some((x) => n.startsWith(x)) ? `<mark>${esc(w)}</mark>` : esc(w); }).join('');

// ---------- lijst
function lijst() {
  const ws = woorden(S.q), t = (x) => (!S.topic || x.o === S.topic) && (!ws.length || bev(x._z, ws));
  if (S.view === 'guides') return D.gidsen.filter((g) => t(g) && (!S.tool || g.w.includes(S.tool)));
  let l = S.view === 'saved' ? D.videos.filter((v) => bewaard.has(v.id)) : S.view === 'shorts' ? shorts : lang;
  l = l.filter((v) => t(v) && (!S.kind || v.k === S.kind) && (!S.guide || v.g) && (S.view !== 'videos' || !S.len || (S.len === '4' ? v.d < 300 : S.len === '6' ? v.d >= 300 && v.d < 390 : v.d >= 390)));
  if (ws.length) { const inT = (v) => (bev(v.t, ws) ? 0 : 1); l = [...l].sort((a, b) => inT(a) - inT(b)); }
  else if (S.sort === 'popular') l = [...l].sort((a, b) => a.r - b.r); else if (S.sort === 'short') l = [...l].sort((a, b) => a.d - b.d); else if (S.sort === 'old') l = [...l].reverse();
  return l;
}
const bewKnop = (v) => `<button class="bw" data-bew="${v.id}" aria-pressed="${bewaard.has(v.id)}" aria-label="Save ${esc(v.t)}">${I.bew}</button>`;
function kaart(v, groot) {
  const g = G[v.g], vel = g && g.c && !v.s;
  return `<article class="k${groot ? ' groot' : ''}"><div class="beeld">${vel ? `<img class="vel" src="/bieb/gids/${g.s}.webp" alt="" loading="lazy">` : ''}<img src="${duim(v, groot)}" alt="" loading="${groot ? 'eager' : 'lazy'}"><span class="duur">${tijd(v.d)}</span>${gezien.has(v.id) ? '<span class="gezien">Unfolded</span>' : ''}</div>
<h3><a class="open" href="${yt(v)}" data-v="${v.id}">${esc(v.t)}</a></h3><p class="meta">${esc(O[v.o].naam)}</p>${groot ? `<p class="intro">${esc(v.i)}</p>` : ''}${vel ? `<p class="gl">+ free ${esc(WAT1[g.w[0]].toLowerCase())}</p>` : ''}${bewKnop(v)}</article>`;
}
function gidsKaart(g) {
  const v = V[g.v], b = g.c ? `/bieb/gids/${g.s}.webp` : '';
  return `<article class="k"><div class="beeld">${b ? `<img class="a" src="${b}" alt="" loading="lazy"><img class="b" src="${b}" alt="" loading="lazy">` : ''}</div>
<h3><a class="open" href="/${g.s}/">${esc(g.t)}</a></h3><p class="meta">${g.w.map((w) => esc(WAT1[w])).join(', ')}</p><div class="acties">${g.f ? `<a href="/${g.s}/${esc(g.f)}" download>PDF</a>` : ''}${v ? `<button data-v="${v.id}">Watch the video</button>` : '<span class="meta">Video coming soon</span>'}</div></article>`;
}
function teken() {
  const l = lijst(), ws = woorden(S.q), gids = S.view === 'guides', schoon = !S.q && !S.topic && !S.kind && !S.len && !S.guide && S.sort === 'new' && S.view === 'videos';
  document.querySelectorAll('.tabs [data-view]').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === S.view));
  $('#nsaved').textContent = bewaard.size;
  const bron = gids ? D.gidsen : S.view === 'shorts' ? shorts : S.view === 'saved' ? D.videos.filter((v) => bewaard.has(v.id)) : lang;
  $('#topics').innerHTML = `<button class="chip" data-topic="" aria-pressed="${!S.topic}">Everything</button>` + D.onderwerpen.map((o) => {
    const x = bron.filter((v) => v.o === o.id), n = x.length, z = gids ? 0 : x.filter((v) => gezien.has(v.id)).length;
    return n || S.topic === o.id ? `<a class="chip" role="button" href="/t/${o.id}/" data-topic="${o.id}" aria-pressed="${S.topic === o.id}">${esc(o.naam)} <small>${z ? `${z}/${n}` : n}</small>${z ? `<i style="width:${z / n * 100}%"></i>` : ''}</a>` : '';
  }).join('');
  const ak = $('#topics [aria-pressed=true]'), tb = $('#topics'); if (ak) tb.scrollLeft = ak.offsetLeft - tb.offsetLeft - 20;
  $('#f-kind').hidden = $('#f-guide').hidden = $('#f-sort').hidden = gids; $('#f-len').hidden = S.view !== 'videos'; $('#f-tool').hidden = !gids;
  $('#f-kind').value = S.kind; $('#f-len').value = S.len; $('#f-sort').value = S.sort; $('#f-tool').value = S.tool; $('#f-guide').setAttribute('aria-pressed', !!S.guide);
  $('#wis').hidden = !(S.q || S.topic || S.kind || S.len || S.guide || S.tool);
  $('#telling').textContent = `${l.length} ${gids ? (l.length === 1 ? 'guide' : 'guides') : S.view === 'shorts' ? (l.length === 1 ? 'Short' : 'Shorts') : l.length === 1 ? 'video' : 'videos'}`;
  if (document.activeElement !== $('#q')) $('#q').value = S.q; $('#leegq').hidden = !S.q;
  const r = $('#rooster'); r.className = 'rooster' + (gids ? ' gidsen' : S.view === 'shorts' ? ' shorts' : '');
  r.innerHTML = l.slice(0, aantal).map((x, i) => (gids ? gidsKaart(x) : kaart(x, schoon && !i))).join('');
  $('#meer').hidden = l.length <= aantal; $('#meer').textContent = `Show more (${l.length - aantal} left)`;
  const m = S.view === 'saved' ? [] : momenten(ws), gz = $('#gezegd'); gz.hidden = !m.length;
  if (m.length) gz.innerHTML = `<h2>Said in ${m.length === 1 ? 'one video' : `${m.length} videos`}</h2><ul>${m.slice(0, 8).map(([v, t, x]) => `<li><button data-v="${v.id}" data-t="${Math.max(0, t - 1)}"><span class="mb"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy"><span>${tijd(t)}</span></span><span><q>${kleur(x, ws)}</q><b>${esc(v.t)}</b></span></button></li>`).join('')}</ul>`;
  const lg = $('#leeg'); lg.hidden = l.length > 0 || m.length > 0;
  if (!lg.hidden) lg.innerHTML = S.view === 'saved' && !bewaard.size ? '<h2>Nothing saved yet</h2><p>Tap the bookmark on any video and it will wait for you here, on this device.</p>' : `<h2>We haven't unfolded that yet</h2><p>Try a shorter word, or clear the filters. Want it as a video? Ask in the comments on YouTube: viewer questions go to the top of our list.</p><p><a class="btn" href="https://www.youtube.com/@EasyUnfold/videos" rel="noopener">Ask on YouTube</a></p>`;
}

// ---------- "ik heb x minuten"
let rol = [];
function vulTijd(opnieuw) {
  const min = +$('#min').value, o = $('#tijdtopic').value, max = min * 60;
  $('#minuit').textContent = min;
  if (opnieuw) vulTijd.zaad = Math.random();
  const kans = (v) => { let h = 0; for (const c of v.id + (vulTijd.zaad || new Date().toDateString())) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h / 2 ** 32 + (gezien.has(v.id) ? 2 : 0) + v.r / 900; };
  const pot = lang.concat(min < 8 ? shorts : []).filter((v) => !o || v.o === o).sort((a, b) => kans(a) - kans(b));
  rol = []; let som = 0; const tel = {};
  for (const v of pot) if (som + v.d <= max && (o || (tel[v.o] || 0) < 2)) { rol.push(v); som += v.d; tel[v.o] = (tel[v.o] || 0) + 1; }
  // de laatste ruimte zo goed mogelijk vullen
  const over = pot.filter((v) => !rol.includes(v) && v.d <= max - som).sort((a, b) => b.d - a.d)[0]; if (over) { rol.push(over); som += over.d; }
  if (rol.length < 9 && max - som >= 35) for (const v of [...shorts].sort((a, b) => kans(a) - kans(b))) { if (rol.length >= 9) break; if ((!o || v.o === o) && !rol.some((x) => x.id === v.l || x.id === v.id) && som + v.d <= max) { rol.push(v); som += v.d; if (max - som < 35) break; } }
  $('#rol').innerHTML = rol.map((v) => `<button data-v="${v.id}" style="--d:${Math.max(v.d, max / 14)};background-image:url(${duim(v)})" title="${esc(v.t)}"><span><b>${esc(v.t)}</b></span></button>`).join('');
  $('#tijdzin').textContent = rol.length ? `${rol.length} ${rol.length === 1 ? 'video' : 'videos'}, ${tijd(som)} in total` : 'Nothing that short here yet. Add a few minutes.';
  const a = $('#speelrol'); a.hidden = !rol.length; a.href = `https://www.youtube.com/watch_videos?video_ids=${rol.map((v) => v.id).join(',')}`;
}

// ---------- speler
const dlg = $('#speler'); let nu = null, vorigeFocus = null;
function stuur(func, args = []) { const f = $('iframe', dlg); f?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); }
const rij = (v, tekst) => `<li class="${v.s ? 's' : ''}"><button data-v="${v.id}"><img src="${duim(v)}" alt="" loading="lazy"><span>${esc(v.t)}<small>${tekst || tijd(v.d)}</small></span></button></li>`;
function open(id, t = 0, duw = true) {
  const v = V[id]; if (!v) return;
  if (!dlg.open) vorigeFocus = document.activeElement;
  nu = v; const g = G[v.g], anders = (v.x || []).map((i) => V[i]).concat(v.l ? [V[v.l]] : []);
  const verder = (v.s ? shorts : lang).filter((x) => x.o === v.o && x.id !== v.id).sort((a, b) => gezien.has(a.id) - gezien.has(b.id) || a.r - b.r).slice(0, 5);
  const src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${t ? `&start=${t}` : ''}`;
  $('#blad').innerHTML = `<div class="speler${v.s ? ' st' : ''}"><button class="dicht" id="dicht" aria-label="Close">×</button><div class="vak">${v.e === 0 ? `<a class="uit" href="${yt(v)}" rel="noopener"><span class="btn">Watch on YouTube</span></a>` : `<iframe src="${src}" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}</div></div>
<div class="in"><div><h2 id="stitel" tabindex="-1">${esc(v.t)}</h2><div class="knop"><a class="btn" id="opyt" href="${yt(v, t)}" target="_blank" rel="noopener">${I.play}Watch on YouTube</a><button class="btn stil" data-bew="${v.id}" aria-pressed="${bewaard.has(v.id)}">${bewaard.has(v.id) ? 'Saved' : 'Save'}</button><button class="btn stil" id="deel">Copy link</button></div><p class="tk">${esc(v.i)}</p>
${v.h ? `<h3 style="margin-top:30px">Jump to</h3><ol class="hfd">${v.h.map((h) => `<li><button data-sec="${h[0]}"><span>${tijd(h[0])}</span>${esc(h[1])}</button></li>`).join('')}</ol>` : ''}</div>
<div>${g ? `<div class="gk">${g.c ? `<img src="/bieb/gids/${g.s}.webp" alt="">` : '<span></span>'}<div><h3>${esc(g.t)}</h3><p>${esc(g.w.map((w) => WAT1[w]).join(', '))}. Free, no sign-up.</p><a class="btn" href="/${g.s}/">Open the guide</a>${g.f ? `<a class="btn stil" href="/${g.s}/${esc(g.f)}" download>PDF</a>` : ''}</div></div>` : ''}
${anders.length ? `<h3>${v.s ? 'The full story' : 'The short version'}</h3><ul class="vv">${anders.map((x) => rij(x)).join('')}</ul>` : ''}
${verder.length ? `<h3>More ${esc(O[v.o].naam.toLowerCase())}</h3><ul class="vv">${verder.map((x) => rij(x)).join('')}</ul>` : ''}</div></div>`;
  if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
  dlg.scrollTop = 0; $('#dicht').focus({ preventScroll: true });
  const f = $('iframe', dlg); if (f) f.onload = () => f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: v.id }), '*');
  if (duw) history[history.state?.v ? 'replaceState' : 'pushState']({ v: id }, '', maakUrl({ v: id }));
}
function sluit() { if (!dlg.open) return; dlg.close(); $('#blad').innerHTML = ''; nu = null; document.documentElement.style.overflow = ''; teken(); vulTijd(); if (vorigeFocus?.isConnected) vorigeFocus.focus({ preventScroll: true }); }
const terug = () => { if (history.state?.v && history.length > 1) history.back(); else { history.replaceState(null, '', maakUrl()); sluit(); } };
dlg.addEventListener('cancel', (e) => { e.preventDefault(); terug(); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) terug(); });
addEventListener('popstate', () => { const v = leesUrl(); if (v && V[v]) open(v, 0, false); else { sluit(); teken(); } });
// YouTube meldt de speeltijd: hoofdstuk licht op, en na 80% telt de video als bekeken
addEventListener('message', (e) => {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || !nu) return;
  let i; try { i = JSON.parse(e.data).info; } catch { return; } const t = i?.currentTime; if (typeof t !== 'number') return;
  if (nu.h) { let n = -1; nu.h.forEach((h, k) => { if (h[0] <= t + .3) n = k; }); dlg.querySelectorAll('.hfd button').forEach((b, k) => b.classList.toggle('nu', k === n)); }
  if (!nu.s) $('#opyt').href = yt(nu, Math.floor(t));
  if (t > nu.d * .8 && !gezien.has(nu.id)) { gezien.add(nu.id); op.zet('eu-seen', gezien); meld(`Unfolded: ${gezien.size} of ${D.videos.length}`); }
});

// ---------- klikken en typen
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-bew],[data-sec],[data-v],[data-topic],[data-view],[data-q],#dicht,#deel,#wis,#meer,#leegq,#verras,#husselen,#f-guide,#deelview'); if (!b || b === document.body) return;
  if ((e.metaKey || e.ctrlKey || e.shiftKey) && b.href) return;
  const d = b.dataset;
  if (d.bew) { const aan = !bewaard.has(d.bew); aan ? bewaard.add(d.bew) : bewaard.delete(d.bew); op.zet('eu-saved', bewaard); document.querySelectorAll(`[data-bew="${d.bew}"]`).forEach((x) => { x.setAttribute('aria-pressed', aan); if (x.classList.contains('btn')) x.textContent = aan ? 'Saved' : 'Save'; }); $('#nsaved').textContent = bewaard.size; if (S.view === 'saved' && !dlg.open) teken(); return; }
  if (d.sec) { stuur('seekTo', [+d.sec, true]); stuur('playVideo'); dlg.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (d.v) { e.preventDefault(); open(d.v, +d.t || 0); return; }
  if (d.topic !== undefined) { e.preventDefault(); zet({ topic: S.topic === d.topic ? '' : d.topic }, true); return; }
  if (d.view) { zet({ view: d.view, tool: '', len: '' }, true); return; }
  if (d.q) { $('#q').value = d.q; laadSpraak().then(() => zet({ q: d.q, view: 'videos' }, true)); return; }
  switch (b.id) {
    case 'dicht': terug(); break;
    case 'deel': kopieer(`${location.origin}/?v=${nu.id}`); break;
    case 'deelview': kopieer(location.origin + maakUrl()); break;
    case 'wis': $('#q').value = ''; zet({ ...leeg(), view: S.view }); break;
    case 'leegq': $('#q').value = ''; zet({ q: '' }); $('#q').focus(); break;
    case 'meer': aantal += 24; teken(); break;
    case 'verras': { const p = lang.filter((v) => !gezien.has(v.id)); open((p.length ? p : lang)[Math.floor(Math.random() * (p.length || lang.length))].id); break; }
    case 'husselen': vulTijd(true); break;
    case 'f-guide': zet({ guide: S.guide ? '' : '1' }); break;
  }
});
for (const k of ['kind', 'len', 'sort', 'tool']) $(`#f-${k}`).addEventListener('change', (e) => zet({ [k]: e.target.value }));
$('#q').addEventListener('focus', laadSpraak);
$('#q').addEventListener('input', (e) => { clearTimeout(zet.t); zet.t = setTimeout(async () => { const q = e.target.value.trim(); zet({ q }); if (q && !spraak) { await laadSpraak(); teken(); } }, 140); });
$('#zf').addEventListener('submit', (e) => { e.preventDefault(); $('#q').blur(); $('#lib').scrollIntoView({ behavior: 'smooth' }); });
$('#min').addEventListener('input', () => vulTijd()); $('#tijdtopic').addEventListener('change', () => vulTijd());
addEventListener('keydown', (e) => { if (e.key === '/' && !dlg.open && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); scrollTo({ top: 0, behavior: 'smooth' }); } });

// ---------- wereldbol
function bol() {
  const c = $('#bol'); if (!c) return; const x = c.getContext('2d'), P = lang.filter((v) => v.w != null).map((v) => ({ v, n: D.plekken[v.w][0], la: D.plekken[v.w][1], lo: D.plekken[v.w][2] }));
  if (!P.length) { c.parentElement.hidden = true; return; }
  const rust = matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.PI / 180;
  let land = [], W = 0, H = 0, r = 0, lon = 24, lat = 24, doelLon = null, doelLat = 24, sel = [...P].sort((a, b) => Math.hypot(a.la - 40, a.lo + 10) - Math.hypot(b.la - 40, b.lo + 10))[0], sleep = null, zicht = true, laatst = 0, wacht = 0, raf = 0, k = 1;
  const kaartje = () => { $('#plek').innerHTML = `<img src="https://i.ytimg.com/vi/${sel.v.id}/mqdefault.jpg" alt=""><span><span>${esc(sel.n)}</span><b>${esc(sel.v.t)}</b></span>`; $('#plek').dataset.v = sel.v.id; };
  const proj = (la, lo) => { const a = la * R, b = (lo + lon) * R, t = lat * R, X = Math.cos(a) * Math.sin(b), y0 = Math.sin(a), z0 = Math.cos(a) * Math.cos(b); return [W / 2 + X * r, H / 2 - 14 - (y0 * Math.cos(t) - z0 * Math.sin(t)) * r, y0 * Math.sin(t) + z0 * Math.cos(t)]; };
  const maat = () => { const b = c.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, 2); W = b.width; H = b.height; c.width = W * k; c.height = H * k; r = Math.min(W * .47, H * .44); verf(); };
  function verf() {
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
    x.fillStyle = '#141413'; x.beginPath(); x.arc(W / 2, H / 2 - 14, r, 0, 7); x.fill();
    const m = r / 105;
    for (let i = 0; i < land.length; i += 2) { const [a, b, z] = proj(land[i] / 10, land[i + 1] / 10); if (z <= 0) continue; const s = m * (.45 + z * .75); x.fillStyle = z > .62 ? '#d8d9d0' : z > .3 ? '#94958c' : '#4e4f4a'; x.fillRect(a - s / 2, b - s / 2, s, s); }
    for (const p of P) { const [a, b, z] = proj(p.la, p.lo); p.x = a; p.y = b; p.z = z; if (z < .08) continue; const s = p === sel ? 1.75 : 1, h = r * .075 * s, w = h * .62; // speld = de klep uit het logo
      x.fillStyle = '#D4FF00'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + w, b); x.lineTo(a + w + h * .577, b - h); x.lineTo(a + h * .577, b - h); x.fill(); if (p === sel) { x.strokeStyle = '#0A0A0A'; x.lineWidth = 2; x.stroke(); } }
  }
  function stap(t) {
    raf = 0; if (!zicht) return; const dt = Math.min(50, t - laatst); laatst = t;
    if (doelLon != null) { let d = ((doelLon - lon + 540) % 360) - 180; if (d < -180) d += 360; lon += d * .09; lat += (doelLat - lat) * .09; if (Math.abs(d) < .3) doelLon = null; }
    else if (!sleep && !rust && t > wacht) lon -= dt * .007;
    verf(); if (!rust || doelLon != null || sleep) raf = requestAnimationFrame(stap);
  }
  const loop = () => { if (!raf) { laatst = performance.now(); raf = requestAnimationFrame(stap); } };
  const kies = (p, draai) => { sel = p; kaartje(); if (draai) { doelLon = -p.lo; doelLat = Math.max(-45, Math.min(45, p.la * .7)); } wacht = performance.now() + 9000; loop(); };
  c.addEventListener('pointerdown', (e) => { sleep = { x: e.clientX, y: e.clientY, lon, lat, ver: 0 }; doelLon = null; c.setPointerCapture(e.pointerId); loop(); });
  c.addEventListener('pointermove', (e) => { if (!sleep) return; const dx = e.clientX - sleep.x, dy = e.clientY - sleep.y; sleep.ver = Math.max(sleep.ver, Math.hypot(dx, dy)); lon = sleep.lon + dx / r * 57; if (e.pointerType === 'mouse') lat = Math.max(-60, Math.min(60, sleep.lat + dy / r * 57)); });
  const los = (e) => { if (!sleep) return; const tik = sleep.ver < 6; sleep = null; wacht = performance.now() + 5000; if (!tik || e.type === 'pointercancel') return; const b = c.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top; const n = P.filter((p) => p.z > .08).map((p) => [Math.hypot(p.x + 8 - X, p.y - 10 - Y), p]).sort((a, q) => a[0] - q[0])[0]; if (n && n[0] < 34) kies(n[1], true); };
  c.addEventListener('pointerup', los); c.addEventListener('pointercancel', los);
  c.addEventListener('keydown', (e) => { if (!['ArrowRight', 'ArrowLeft', 'Enter'].includes(e.key)) return; e.preventDefault(); if (e.key === 'Enter') return open(sel.v.id); kies(P[(P.indexOf(sel) + (e.key === 'ArrowRight' ? 1 : P.length - 1)) % P.length], true); });
  $('#volgende').addEventListener('click', () => kies(P[(P.indexOf(sel) + 1) % P.length], true));
  new ResizeObserver(maat).observe(c); new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht) loop(); }).observe(c);
  kaartje(); fetch('/bieb/land.json').then((q) => q.json()).then((j) => { land = j; verf(); }).catch(() => {});
}

// ---------- start
const eerste = leesUrl();
$('#tijdtopic').innerHTML = '<option value="">about anything</option>' + D.onderwerpen.map((o) => `<option value="${o.id}">about ${esc(o.naam.toLowerCase())}</option>`).join('');
if (S.topic) $('#tijdtopic').value = S.topic;
teken(); vulTijd(); bol(); if (S.q) laadSpraak().then(teken);
if (eerste && V[eerste]) { history.replaceState(null, '', maakUrl()); open(eerste); } else if (location.search && !START.topic) $('#lib').scrollIntoView();
})();
