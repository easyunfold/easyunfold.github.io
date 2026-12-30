'use strict';
(() => {
const D = window.EU, $ = (s, w = document) => w.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const V = Object.fromEntries(D.videos.map((v) => [v.id, v])), G = Object.fromEntries(D.gidsen.map((g) => [g.s, g])), O = Object.fromEntries(D.onderwerpen.map((o) => [o.id, o]));
const lang = D.videos.filter((v) => !v.s), shorts = D.videos.filter((v) => v.s);
// instellingen per kanaal (D.k uit bieb.config.json); zonder D.k is dit Easy Unfold
const C = Object.assign({ volt: '#D4FF00', op: '#0A0A0A', bol: '#141413', lijn: '#5b5c55', grijs: ['#262624', '#4e4f4a', '#7c7d75', '#b2b3aa', '#e9eae2'], view: 'videos', alles: 0, gezien: 'Unfolded', al: 'Already unfolded:', bijna: 'We already unfolded something close:', prefix: 'Unfold this', nog: 'Nice, we do not have that one yet.', voorbeeld: 'Write it as a short question in plain English, like “How do magnets work?” or “Why do cats purr?”', leesbelofte: 'We read requests every morning and evening. The ones many people wonder about get made.', leeg: "We haven't unfolded that yet", schaal: 1 }, D.k);
const bron0 = C.alles ? D.videos : lang; // een kanaal met vooral Shorts kiest overal uit alles
const SOORT = D.k?.soort || { howto: 'How to', why: 'Why & how it works', myth: 'True or false?', whatif: 'What if', ranked: 'Ranked' };
const WAT = { calc: 'Calculators', play: 'Interactive', track: 'Timers & trackers', check: 'Checklists', sheet: 'Cheat sheets' };
const WAT1 = { calc: 'Calculator', play: 'Interactive', track: 'Tracker', check: 'Checklist', sheet: 'Cheat sheet' };
const tijd = (s) => { const u = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = String(Math.floor(s % 60)).padStart(2, '0'); return u ? `${u}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`; };
const duim = (v, g) => v.s && v.c ? `/bieb/shorts/${v.id}.webp` : `https://i.ytimg.com/vi/${v.id}/${g ? 'maxresdefault' : 'mqdefault'}.jpg`;
const yt = (v, t) => (v.s ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}${t ? `&t=${t}s` : ''}`);
// opslag blijft in deze browser; geblokkeerde opslag mag de pagina niet breken
const op = { lees(k) { try { return new Set(JSON.parse(localStorage.getItem(k)) || []); } catch { return new Set(); } }, zet(k, s) { try { localStorage.setItem(k, JSON.stringify([...s])); } catch {} } };
const gezien = op.lees('eu-seen'), bewaard = op.lees('eu-saved');
const I = {
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  speel: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  bew: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
};
const meld = (t) => { const d = $('#toast'); d.textContent = t; d.hidden = false; clearTimeout(meld.t); meld.t = setTimeout(() => { d.hidden = true; }, 2200); };
const DEEL = matchMedia('(pointer:coarse)').matches && !!navigator.share;
const kopieer = async (u) => { if (DEEL) { try { await navigator.share({ url: u }); } catch {} return; } try { await navigator.clipboard.writeText(u); meld('Link copied'); } catch { prompt('Copy this link', u); } };

// ---------- stand (staat in de URL, dus elke weergave is te delen)
const START = document.body.dataset;
const LIB = ['videos', 'shorts', 'guides', 'saved', 'all'];
const leeg = () => ({ view: '', topic: '', kind: '', len: '', guide: '', sort: 'new', tool: '', q: '' });
let S = leeg(), aantal = 24;
function leesUrl() {
  const p = new URLSearchParams(location.search); S = leeg();
  if (location.pathname !== '/') { if (START.view) S.view = START.view; if (START.topic) S.topic = START.topic; }
  for (const k of Object.keys(S)) if (p.has(k)) S[k] = p.get(k);
  if (location.hash === '#ask') S.view = 'ask';
  if (S.view !== 'ask' && !LIB.includes(S.view)) S.view = S.topic || S.q || S.kind || S.guide || S.len ? C.view : '';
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
const zet = (w, scroll) => { Object.assign(S, w); aantal = 24; history.replaceState(null, '', maakUrl()); teken(); if (scroll) scrollTo(0, 0); };
// menu: elk item is een eigen scherm met een eigen adres, dus de terugknop van de telefoon werkt gewoon
function ga(view, w = {}) {
  const doe = () => { S = { ...leeg(), ...w, view }; $('#q').value = S.q; aantal = 24; filterDicht(); history.pushState({}, '', maakUrl()); teken(); scrollTo(0, 0); };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) return document.startViewTransition(doe).updateCallbackDone; doe(); return Promise.resolve();
}
const filterDicht = () => document.body.classList.remove('filt-open');

// ---------- zoeken
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '');
const STOP = new Set('a an the to of in on at for and or is are was do does did how why what when where who can i my me you your it its this that with from as be if so not cant dont doesnt wont isnt arent didnt couldnt im ive youre its whats whys hows'.split(' '));
const stam = (w) => (w.length > 4 ? w.replace(/(ies|ing|es|ed|s|y)$/, '') : w);
const woorden = (q) => { const a = norm(q).split(/[^a-z0-9]+/).filter(Boolean), k = a.filter((w) => !STOP.has(w)); return (k.length ? k : a).map(stam); };
const bev = (tekst, ws) => { const t = ' ' + norm(tekst).replace(/[^a-z0-9]+/g, ' '); return ws.every((w) => t.includes(' ' + w)); };
for (const v of D.videos) v._z = [v.t, O[v.o].naam, SOORT[v.k] || '', v.i, ...(v.h || []).map((h) => h[1])].join(' ');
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
  let l = S.view === 'saved' ? D.videos.filter((v) => bewaard.has(v.id)) : S.view === 'shorts' ? shorts : S.view === 'all' ? lang.concat(shorts) : lang;
  l = l.filter((v) => t(v) && (!S.kind || v.k === S.kind) && (!S.guide || v.g) && (S.view !== 'videos' || !S.len || (S.len === '4' ? v.d < 300 : S.len === '6' ? v.d >= 300 && v.d < 390 : v.d >= 390)));
  if (ws.length) { const inT = (v) => (bev(v.t, ws) ? 0 : 1); l = [...l].sort((a, b) => inT(a) - inT(b)); }
  else if (S.sort === 'popular') l = [...l].sort((a, b) => a.r - b.r); else if (S.sort === 'short') l = [...l].sort((a, b) => a.d - b.d); else if (S.sort === 'old') l = [...l].reverse();
  return l;
}
const bewKnop = (v) => `<button class="bw" data-bew="${v.id}" aria-pressed="${bewaard.has(v.id)}" aria-label="Save ${esc(v.t)}">${I.bew}</button>`;
function kaart(v, groot) {
  const g = G[v.g], vel = g && g.c && !v.s;
  return `<article class="k${groot ? ' groot' : ''}${v.s ? ' sh' : ''}"><div class="beeld">${vel ? `<img class="vel" src="/bieb/gids/${g.s}.webp" alt="" loading="lazy">` : ''}<img src="${duim(v, groot)}" alt="" loading="${groot ? 'eager' : 'lazy'}"><span class="duur">${tijd(v.d)}</span>${gezien.has(v.id) ? `<span class="gezien">${C.gezien}</span>` : ''}</div>
<h3><a class="open" href="${yt(v)}" data-v="${v.id}">${esc(v.t)}</a></h3><p class="meta">${esc(O[v.o].naam)}</p>${groot ? `<p class="intro">${esc(v.i.split('\n')[0])}</p>` : ''}${vel ? `<p class="gl">+ free ${esc(WAT1[g.w[0]].toLowerCase())}</p>` : ''}${bewKnop(v)}</article>`;
}
// omslag: korte naam groot, het onderwerp in beeld en het echte PDF-blad dat erachter uitsteekt
const hoofd = (g) => ['calc', 'play', 'track'].find((w) => g.w.includes(w)) || g.w[0];
function boek(g) {
  const live = !['check', 'sheet'].includes(hoofd(g)), regels = [[]];
  for (const w of g.n.split(' ')) { const r = regels[regels.length - 1]; if (r.length && (r.join(' ') + ' ' + w).length > Math.max(9, ...g.n.split(' ').map((x) => x.length))) regels.push([w]); else r.push(w); }
  const lang = Math.max(...regels.map((r) => r.join(' ').length));
  return `<div class="boek${live ? ' live' : ''}" aria-hidden="true">${g.c ? `<img class="blad" src="/bieb/gids/${g.s}.webp" alt="" loading="lazy">` : ''}<div class="omslag"><p style="--n:${lang};--r:${regels.length}">${regels.map((r) => esc(r.join(' '))).join('<br>')}</p><div class="foto">${g.k ? `<img src="/bieb/kaart/${g.s}.webp" alt="" loading="lazy">` : ''}<span>${esc(WAT1[hoofd(g)])}</span></div></div></div>`;
}
const kortT = (t) => (/^(.{12,}?)(?:: | · |(?<=\?) | \+ | \()/.exec(t)?.[1] || t);
function gidsKaart(g) {
  const v = V[g.v], over = g.w.filter((w) => w !== hoofd(g));
  return `<article class="k">${boek(g)}
<h3><a class="open" href="/${g.s}/">${esc(kortT(g.t))}</a></h3>${over.length ? `<p class="meta">+ ${over.map((w) => esc(WAT1[w].toLowerCase())).join(', ')}</p>` : ''}<div class="acties">${g.f ? `<a href="/${g.s}/${esc(g.f)}" download aria-label="Download the PDF: ${esc(g.n)}">${I.pdf}PDF</a>` : ''}${v ? `<button data-v="${v.id}" aria-label="Watch the video: ${esc(g.n)}">${I.speel}Video</button>` : ''}</div></article>`;
}
function teken() {
  const sch = S.view === '' ? 'home' : S.view === 'ask' ? 'ask' : 'lib', menu = [...document.querySelectorAll('.menu [data-ga]')];
  document.body.dataset.s = sch; $('#nsaved').textContent = bewaard.size || '';
  const nu1 = menu.find((b) => b.dataset.ga === S.view) || (S.view === 'shorts' && menu.find((b) => b.dataset.ga === 'videos')); menu.forEach((b) => (b === nu1 ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  $('#kop').textContent = sch === 'home' ? $('#kop').dataset.home : S.topic ? O[S.topic].kop : S.q ? `“${S.q}”` : $('#kop').dataset[S.view] || '';
  if (sch !== 'lib') { if (document.activeElement !== $('#q')) $('#q').value = S.q; $('#leegq').hidden = !S.q; return; }
  $('.tabs').hidden = !document.querySelector(`.tabs [data-view=${S.view}]`);
  const l = lijst(), ws = woorden(S.q), gids = S.view === 'guides', schoon = !S.q && !S.topic && !S.kind && !S.len && !S.guide && S.sort === 'new' && (S.view === 'all' || (S.view === C.view && !D.k));
  document.querySelectorAll('.tabs [data-view]').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === S.view));
  const bron = gids ? D.gidsen : S.view === 'shorts' ? shorts : S.view === 'saved' ? D.videos.filter((v) => bewaard.has(v.id)) : S.view === 'all' ? D.videos : lang;
  $('#topics').innerHTML = `<button class="chip" data-topic="" aria-pressed="${!S.topic}">Everything</button>` + D.onderwerpen.map((o) => {
    const x = bron.filter((v) => v.o === o.id), n = x.length, z = gids ? 0 : x.filter((v) => gezien.has(v.id)).length;
    return n || S.topic === o.id ? `<a class="chip" role="button" href="/t/${o.id}/" data-topic="${o.id}" aria-pressed="${S.topic === o.id}">${esc(o.naam)} <small>${z ? `${z}/${n}` : n}</small>${z ? `<i style="width:${z / n * 100}%"></i>` : ''}</a>` : '';
  }).join('');
  const ak = $('#topics [aria-pressed=true]'), tb = $('#topics'); if (ak) tb.scrollLeft = ak.offsetLeft - tb.offsetLeft - 20;
  $('#f-kind').hidden = $('#f-guide').hidden = $('#f-sort').hidden = gids; $('#f-len').hidden = S.view !== 'videos'; $('#f-tool').hidden = !gids;
  $('#f-kind').value = S.kind; $('#f-len').value = S.len; $('#f-sort').value = S.sort; $('#f-tool').value = S.tool; $('#f-guide').setAttribute('aria-pressed', !!S.guide);
  const af = [S.kind, S.len, S.guide, S.tool, S.sort === 'new' ? '' : 1].filter(Boolean).length; $('#filtknop').textContent = af ? `Filter & sort (${af})` : 'Filter & sort'; $('#filtklaar').textContent = `Show ${l.length}`;
  $('#wis').hidden = !(S.q || S.topic || S.kind || S.len || S.guide || S.tool);
  $('#telling').textContent = `${l.length} ${gids ? (l.length === 1 ? 'guide' : 'guides') : S.view === 'shorts' ? (l.length === 1 ? 'Short' : 'Shorts') : l.length === 1 ? 'video' : 'videos'}`;
  if (document.activeElement !== $('#q')) $('#q').value = S.q; $('#leegq').hidden = !S.q;
  const r = $('#rooster'); r.className = 'rooster' + (gids ? ' gidsen' : S.view === 'shorts' ? ' shorts' : '');
  r.innerHTML = l.slice(0, aantal).map((x, i) => (gids ? gidsKaart(x) : kaart(x, schoon && !i))).join('');
  $('#meer').hidden = l.length <= aantal; $('#meer').textContent = `Show more (${l.length - aantal} left)`;
  const m = S.view === 'saved' ? [] : momenten(ws), gz = $('#gezegd'); gz.hidden = !m.length;
  if (m.length) gz.innerHTML = `<h2>Said in ${m.length === 1 ? 'one video' : `${m.length} videos`}</h2><ul>${m.slice(0, 8).map(([v, t, x]) => `<li><button data-v="${v.id}" data-t="${Math.max(0, t - 1)}"><span class="mb"><img src="${duim(v)}" alt="" loading="lazy"><span>${tijd(t)}</span></span><span><q>${kleur(x, ws)}</q><b>${esc(v.t)}</b></span></button></li>`).join('')}</ul>`;
  const lg = $('#leeg'); lg.hidden = l.length > 0 || m.length > 0;
  if (!lg.hidden) lg.innerHTML = S.view === 'saved' && !bewaard.size ? '<h2>Your list is empty</h2><p>Tap the bookmark on any video and it will wait for you here, on this device.</p>' : `<h2>${C.leeg}</h2><p>Try a shorter word, or clear the filters. Or request it.</p><p><button class="btn" id="vraagaan">Request this video</button></p>`;
}

// ---------- "ik heb x minuten"
let rol = [];
function vulTijd(opnieuw) {
  const min = +$('#min').value, o = $('#tijdtopic').value, max = min * 60;
  $('#minuit').textContent = min;
  if (opnieuw) vulTijd.zaad = Math.random();
  const kans = (v) => { let h = 0; for (const c of v.id + (vulTijd.zaad || new Date().toDateString())) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h / 2 ** 32 + (gezien.has(v.id) ? 2 : 0) + v.r / 900; };
  const pot = (C.alles ? D.videos : lang.concat(min < 8 ? shorts : [])).filter((v) => !o || v.o === o).sort((a, b) => kans(a) - kans(b));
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
<div class="in"><div><h2 id="stitel" tabindex="-1">${esc(v.t)}</h2><div class="knop"><a class="btn" id="opyt" href="${yt(v, t)}" target="_blank" rel="noopener">${I.play}Watch on YouTube</a><button class="btn stil" data-bew="${v.id}" aria-pressed="${bewaard.has(v.id)}">${bewaard.has(v.id) ? 'Saved' : 'Save'}</button><button class="btn stil" id="deel">${DEEL ? 'Share' : 'Copy link'}</button>${verder[0] ? `<button class="btn stil" data-v="${verder[0].id}">Next one</button>` : ''}</div><p class="tk">${esc(v.i)}</p>
${v.h ? `<h3 style="margin-top:30px">Jump to</h3><ol class="hfd">${v.h.map((h) => `<li><button data-sec="${h[0]}"><span>${tijd(h[0])}</span>${esc(h[1])}</button></li>`).join('')}</ol>` : ''}</div>
<div>${g ? `<div class="gk">${g.k ? `<img src="/bieb/kaart/${g.s}.webp" alt="">` : g.c ? `<img src="/bieb/gids/${g.s}.webp" alt="">` : '<span></span>'}<div><h3>${esc(kortT(g.t))}</h3><p>${esc(g.w.map((w) => WAT1[w]).join(', '))}. Free, no sign-up.</p><a class="btn" href="/${g.s}/">Open the guide</a>${g.f ? `<a class="btn stil" href="/${g.s}/${esc(g.f)}" download>PDF</a>` : ''}</div></div>` : ''}
${anders.length ? `<h3>${v.s ? 'The full story' : 'The short version'}</h3><ul class="vv">${anders.map((x) => rij(x)).join('')}</ul>` : ''}
${verder.length ? `<h3>More ${esc(O[v.o].naam.toLowerCase())}</h3><ul class="vv">${verder.map((x) => rij(x)).join('')}</ul>` : ''}</div></div>`;
  if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
  dlg.scrollTop = 0; $('#dicht').focus({ preventScroll: true });
  const f = $('iframe', dlg); if (f) f.onload = () => f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: v.id }), '*');
  if (duw) history[history.state?.v ? 'replaceState' : 'pushState']({ v: id }, '', maakUrl({ v: id }));
}
function sluit() { if (!dlg.open) return; dlg.close(); $('#blad').innerHTML = ''; nu = null; document.documentElement.style.overflow = ''; teken(); vulTijd(); verder(); if (vorigeFocus?.isConnected) vorigeFocus.focus({ preventScroll: true }); }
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
  if (!nu.s && Math.abs(t - (nu._b || 0)) > 4) { nu._b = t; if (t > 20 && t < nu.d * .85) bewaarPlek(nu.id, t); else if (t >= nu.d * .85) bewaarPlek(nu.id, 0); }
  if (t > nu.d * .8 && !gezien.has(nu.id)) { gezien.add(nu.id); op.zet('eu-seen', gezien); meld(`${C.gezien}: ${gezien.size} of ${D.videos.length}`); }
});

// ---------- klikken en typen
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ga],[data-begin],#filtknop,#filtklaar,#filtbg,[data-vraag],[data-bew],[data-sec],[data-v],[data-topic],[data-view],[data-q],#dicht,#deel,#wis,#meer,#leegq,#verras,#husselen,#f-guide,#deelview,#alles,#vraagaan'); if (!b || b === document.body) return;
  if ((e.metaKey || e.ctrlKey || e.shiftKey) && b.href) return;
  const d = b.dataset;
  if (d.ga !== undefined) { e.preventDefault(); ga(d.ga); if (d.ga === 'ask' && !matchMedia('(pointer:coarse)').matches) $('#aq').focus({ preventScroll: true }); return; }
  if (d.begin) { const a = $('#aq'); a.value = d.begin + ' '; a.focus(); a.setSelectionRange(a.value.length, a.value.length); aanvraag(); return; }
  if (d.vraag) { vraagAan(d.vraag.replace(/\?$/, '')); return; }
  if (d.bew) { const aan = !bewaard.has(d.bew); aan ? bewaard.add(d.bew) : bewaard.delete(d.bew); op.zet('eu-saved', bewaard); document.querySelectorAll(`[data-bew="${d.bew}"]`).forEach((x) => { x.setAttribute('aria-pressed', aan); if (x.classList.contains('btn')) x.textContent = aan ? 'Saved' : 'Save'; }); $('#nsaved').textContent = bewaard.size || ''; if (S.view === 'saved' && !dlg.open) teken(); return; }
  if (d.sec) { stuur('seekTo', [+d.sec, true]); stuur('playVideo'); dlg.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (d.v) { e.preventDefault(); tipsDicht(); open(d.v, +d.t || 0); return; }
  if (d.topic !== undefined) { e.preventDefault(); if (!LIB.includes(S.view)) ga(C.view, { topic: d.topic }); else zet({ topic: S.topic === d.topic ? '' : d.topic }, true); return; }
  if (d.view) { zet({ view: d.view, tool: '', len: '' }, true); return; }
  if (d.q) { $('#q').value = d.q; laadSpraak().then(() => ga(C.view, { q: d.q })); return; }
  switch (b.id) {
    case 'dicht': terug(); break;
    case 'vraagaan': vraagAan($('#q').value.trim()); break;
    case 'alles': naarLijst(); break;
    case 'filtknop': document.body.classList.add('filt-open'); $('#filtklaar').focus({ preventScroll: true }); break;
    case 'filtklaar': case 'filtbg': filterDicht(); break;
    case 'deel': kopieer(`${location.origin}/?v=${nu.id}`); break;
    case 'deelview': kopieer(location.origin + maakUrl()); break;
    case 'wis': $('#q').value = ''; zet({ ...leeg(), view: S.view }); break;
    case 'leegq': $('#q').value = ''; zet({ q: '' }); $('#q').focus(); tips(); break;
    case 'meer': aantal += 24; teken(); break;
    case 'verras': { if (window.EUA.grabbel) { window.EUA.grabbel(); break; } const p = bron0.filter((v) => !gezien.has(v.id)); open((p.length ? p : bron0)[Math.floor(Math.random() * (p.length || bron0.length))].id); break; }
    case 'husselen': vulTijd(true); break;
    case 'f-guide': zet({ guide: S.guide ? '' : '1' }); break;
  }
});
for (const k of ['kind', 'len', 'sort', 'tool']) $(`#f-${k}`).addEventListener('change', (e) => zet({ [k]: e.target.value }));
$('#q').addEventListener('focus', () => { laadSpraak(); tips(); });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#zf')) tipsDicht(); });
$('#zf').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('#zf')) tipsDicht(); });
$('#zf').addEventListener('keydown', (e) => { if (e.key === 'Escape') return tipsDicht(); if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const l = [$('#q'), ...$('#tips').querySelectorAll('button,a')], i = l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); if (l[i]) { e.preventDefault(); l[i].focus(); } });
$('#q').addEventListener('input', (e) => { clearTimeout(zet.t); zet.t = setTimeout(async () => { const q = e.target.value.trim(); zet({ q }); tips(); if (q && !spraak) { await laadSpraak(); teken(); if (!$('#tips').hidden) tips(); } }, 140); });
$('#zf').addEventListener('submit', (e) => { e.preventDefault(); naarLijst(); });
function naarLijst() { const q = $('#q').value.trim(); clearTimeout(zet.t); tipsDicht(); $('#q').blur(); if (LIB.includes(S.view)) zet({ q }, true); else ga(C.view, { q }); }
$('#min').addEventListener('input', () => vulTijd()); $('#tijdtopic').addEventListener('change', () => vulTijd());
addEventListener('keydown', (e) => { if (e.key === 'Escape') filterDicht(); if (e.key === '/' && !dlg.open && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); scrollTo({ top: 0, behavior: 'smooth' }); } });

// ---------- podium: wereldbol, huis, lichaam, doorsnede en spel in één veld stippen
const SCENES = [...document.querySelectorAll('[data-scene]')].map((b) => b.dataset.scene);
const VRAAG = { world: 'Spin it. Every pin is a story.', house: 'What is broken? Tap it.', body: 'Tap where it happens.', dive: 'From a black hole to the deepest sea.', quiz: 'True or false?', ...D.k?.vraag };
let podium = null;
function maakPodium() {
  const c = $('#bol'), lab = $('#labels'), paneel = $('#paneel'), P0 = window.EUPodium; if (!c || !P0) return null;
  const x = c.getContext('2d'), rust = matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.PI / 180, N = 3500, { B, H: HH } = P0;
  const P = bron0.filter((v) => v.w != null).map((v) => ({ v, n: D.plekken[v.w][0], la: D.plekken[v.w][1], lo: D.plekken[v.w][2] }));
  for (const [n, la, lo, vraag] of D.leeg || []) P.push({ n, la, lo, vraag }); // plek zonder video: aan te vragen
  if (C.alles) { const per = {}; for (const p of P) { if (!p.v) continue; const e = per[p.n]; if (e) e.meer.push(p.v); else per[p.n] = Object.assign(p, { meer: [p.v] }); } for (const p of Object.values(per)) { p.meer.sort((a, b) => a.s - b.s); p.v = p.meer[0]; } P.splice(0, P.length, ...Object.values(per), ...P.filter((p) => !p.v)); }
  let scene = 'world', land = [], W = 0, H = 0, k = 1, r = 0, px = 1, ox = 0, oy = 0, lon = 24, lat = 24, doelLon = null, doelLat = 24;
  let sleep = null, zicht = true, laatst = 0, wacht = 0, raf = 0, t0 = -1e9, vorm = null, plekken = [], sel = null, zweef = null;
  let wsel = P.find((p) => p.n === C.start) || [...P].sort((a, b) => Math.hypot(a.la - 40, a.lo + 10) - Math.hypot(b.la - 40, b.lo + 10))[0];
  // per stip: vorige en huidige stand (x, y, grootte, helderheid)
  const van = new Float32Array(N * 4), nu4 = new Float32Array(N * 4), gril = Float32Array.from({ length: N }, () => Math.random());
  const ease = (e) => (e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2);
  const proj = (la, lo) => { const a = la * R, b = (lo + lon) * R, t = lat * R, X = Math.cos(a) * Math.sin(b), y0 = Math.sin(a), z0 = Math.cos(a) * Math.cos(b); return [W / 2 + X * r, H / 2 - (y0 * Math.cos(t) - z0 * Math.sin(t)) * r, y0 * Math.sin(t) + z0 * Math.cos(t)]; };
  const GRIJS = C.grijs, duur = 850, traag = 450;
  function maat() {
    const b = c.getBoundingClientRect(); if (!b.width) return; k = Math.min(devicePixelRatio || 1, 2); W = b.width; H = b.height; c.width = W * k; c.height = H * k;
    r = Math.min(W * .48, H * .485); px = Math.min(W / B, H / HH); ox = (W - B * px) / 2; oy = (H - HH * px) / 2; zetLabels(); verf(performance.now());
  }
  function verf(t) {
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
    const m = rust ? 1 : Math.min(1, (t - t0) / (duur + traag)), bol = scene === 'world', aan = zweef || sel?.k, klop = rust ? 1 : 1 + Math.sin(t / 260) * .13;
    if (bol) { x.globalAlpha = m; x.fillStyle = C.bol; x.beginPath(); x.arc(W / 2, H / 2, r, 0, 7); x.fill(); x.globalAlpha = 1; }
    const lijn = P0.LABEL[scene]; if (lijn && m === 1) for (const p of plekken) { const l = lijn[p.k]; if (!l || l[3] == null) continue; x.strokeStyle = p.k === aan ? C.volt : C.lijn; x.lineWidth = p.k === aan ? 2 : 1; x.beginPath(); x.moveTo(ox + (l[0] + (l[2] === 'r' ? 1 : -1)) * px, oy + (l[1] + .5) * px); x.lineTo(ox + (l[3] + .5) * px, oy + (l[4] + .5) * px); x.stroke(); }
    const gm = r / 105, M = vorm?.length || 0; let kl = '';
    for (let i = 0; i < N; i++) {
      let a, b, s, h, volt = false; const j = i * 4;
      if (bol) { if (i * 2 < land.length) { const q = proj(land[i * 2] / 10, land[i * 2 + 1] / 10), z = q[2]; a = q[0]; b = q[1]; s = z > 0 ? gm * (.45 + z * .75) : 0; h = z > .62 ? .86 : z > .3 ? .55 : .3; } else { a = W / 2; b = H / 2; s = 0; h = 0; } }
      else { const q = vorm[M > N ? Math.floor(i * M / N) : i % M]; a = ox + (q[0] + .5) * px; b = oy + (q[1] + .5) * px; h = q[2]; s = i < M ? px * (.42 + h * .34) : 0; if (q[3] && (q[3] === aan || q[3] === 'teken')) { volt = true; s *= q[3] === 'teken' ? 1.1 : 1.12 * klop; } }
      if (m < 1) { const e = ease(Math.max(0, Math.min(1, (m * (duur + traag) - gril[i] * traag) / duur))), w = Math.sin(e * Math.PI) * 22 * (gril[i] - .5); a = van[j] + (a - van[j]) * e + w; b = van[j + 1] + (b - van[j + 1]) * e - w; s = van[j + 2] + (s - van[j + 2]) * e; h = van[j + 3] + (h - van[j + 3]) * e; if (e < .6) volt = false; }
      nu4[j] = a; nu4[j + 1] = b; nu4[j + 2] = s; nu4[j + 3] = h; if (s < .15) continue;
      const kk = volt ? C.volt : GRIJS[Math.min(4, Math.floor(h * 5))]; if (kk !== kl) x.fillStyle = kl = kk; x.fillRect(a - s / 2, b - s / 2, s, s);
    }
    if (bol) { x.globalAlpha = Math.max(0, m * 2 - 1); for (const p of P) { const [a, b, z] = proj(p.la, p.lo); p.x = a; p.y = b; p.z = z; if (z < .08) continue; const s = p === wsel ? 1.75 : 1, h = r * .075 * s, w = h * .62; // speld = de klep uit het logo
      x.fillStyle = x.strokeStyle = C.volt; x.beginPath(); if (C.speld === 'rond') x.arc(a, b, h * .42, 0, 7); else { x.moveTo(a, b); x.lineTo(a + w, b); x.lineTo(a + w + h * .577, b - h); x.lineTo(a + h * .577, b - h); x.closePath(); } if (p.v) x.fill(); else { x.fillStyle = C.bol; x.fill(); x.lineWidth = p === wsel ? 4 : 2; x.stroke(); } if (p === wsel && p.v) { x.strokeStyle = C.op; x.lineWidth = 2; x.stroke(); } } x.globalAlpha = 1; }
    const rand = P0.RAND[scene]; if (rand && m === 1) { x.fillStyle = GRIJS[3]; x.textBaseline = 'middle'; for (const [t, a, b, wat] of rand) { x.textAlign = wat || 'center'; x.font = `600 ${Math.max(11, Math.min(15, px * 3))}px ${getComputedStyle(document.body).fontFamily}`; x.fillText(t, ox + a * px, oy + b * px); } }
    if (m === 1 && lab.dataset.toon !== scene) { lab.dataset.toon = scene; lab.classList.add('aan'); }
  }
  function stap(t) {
    raf = 0; if (!zicht) return; const dt = Math.min(50, t - laatst); laatst = t;
    if (scene === 'world') { if (doelLon != null) { let d = ((doelLon - lon + 540) % 360) - 180; if (d < -180) d += 360; lon += d * .09; lat += (doelLat - lat) * .09; if (Math.abs(d) < .3) doelLon = null; } else if (!sleep && !rust && t > wacht) lon -= dt * .007; }
    verf(t); if (!rust || doelLon != null || sleep) raf = requestAnimationFrame(stap);
  }
  const loop = () => { if (!raf) { laatst = performance.now(); raf = requestAnimationFrame(stap); } };
  const vouw = (naar) => { van.set(nu4); vorm = naar; t0 = performance.now(); if (rust) verf(t0); loop(); };

  // labels op de tekening
  function zetLabels() { for (const b of lab.children) { const l = P0.LABEL[scene]?.[b.dataset.plek]; if (l) { b.style.left = `${ox + (l[0] + .5) * px}px`; b.style.top = `${oy + (l[1] + .5) * px}px`; } } }
  const merk = () => { for (const b of lab.children) b.setAttribute('aria-pressed', b.dataset.plek === sel?.k); };
  const strook = (l) => { paneel.innerHTML = `<div class="strook">${l.map(([v, n, t]) => !v ? `<button class="vraagje" data-vraag="${esc(t)}"><span><small>${esc(n)}</small><b>${esc(t)}</b><em>Not made yet. Tap to request it</em></span></button>` : `<button data-v="${v.id}"${t ? ` data-t="${t}"` : ''}${v.s && v.c ? ' class="s"' : ''}><img src="${duim(v)}" alt=""><span><small>${esc(n)}</small><b>${esc((t && v.h?.find((h) => h[0] === +t)?.[1]) || v.t)}</b></span></button>`).join('')}</div>`; };
  const kaartWereld = () => { const af = (p) => Math.hypot(p.la - wsel.la, ((p.lo - wsel.lo + 540) % 360 - 180) * Math.cos(wsel.la * R)); strook([...P].sort((a, b) => af(a) - af(b)).slice(0, 6).flatMap((p) => (p === wsel && p.meer ? p.meer.slice(0, 10).map((v) => [v, p.n]) : [[p.v, p.n, p.vraag]]))); };
  function kiesPlek(p) { if (!p) return; sel = p; merk(); strook(p.ids.length ? p.ids.map((i) => { const [id, t] = i.split('@'); return [V[id], p.sub ? `${p.n}, ${p.sub}` : p.n, t]; }) : [[null, p.sub ? `${p.n}, ${p.sub}` : p.n, p.vraag]]); if (rust) verf(performance.now()); }
  const kiesWereld = (p, draai) => { wsel = p; kaartWereld(); if (draai) { doelLon = -p.lo; doelLat = Math.max(-45, Math.min(45, p.la * .7)); } wacht = performance.now() + 9000; loop(); };

  // waar of niet waar
  let ronde = [], nr = 0, goed = 0; const RONDE = 7;
  const schud = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function begin() { ronde = schud(D.quiz).slice(0, RONDE); nr = goed = 0; stel(); }
  function stel() { const [, s] = ronde[nr]; vouw(P0.tekst('?')); paneel.innerHTML = `<div class="spel"><p class="tel">${nr + 1} of ${ronde.length}</p><p class="stelling">${esc(s)}</p><div class="knop"><button class="btn" data-antw="1">True</button><button class="btn stil" data-antw="0">False</button></div></div>`; }
  function antwoord(a) {
    const [id, , waar, uitleg] = ronde[nr], ok = a === !!waar; if (ok) goed++; vouw(P0.TEKENS[ok ? 'ja' : 'nee']); nr++;
    paneel.innerHTML = `<div class="spel" role="status"><p class="tel">${ok ? 'You got it' : 'Fooled you'}: it is ${waar ? 'true' : 'false'}.</p><p class="stelling klein">${esc(uitleg)}</p><div class="knop"><button class="btn" data-spel="verder">${nr < ronde.length ? 'Next one' : 'See your score'}</button><button class="btn stil" data-v="${id}">Watch why</button></div></div>`; $('[data-spel]', paneel).focus({ preventScroll: true });
  }
  function uitslag() { vouw(P0.tekst(`${goed}/${ronde.length}`)); paneel.innerHTML = `<div class="spel"><p class="stelling">${goed === ronde.length ? 'Nothing fools you.' : goed > ronde.length / 2 ? 'Hard to fool.' : 'These fool almost everyone.'}</p><div class="knop"><button class="btn" data-spel="weer">Play again</button><button class="btn stil" data-spel="deel">Challenge a friend</button></div></div>`; }

  function toon(naam, eerste) {
    if (!SCENES.includes(naam)) naam = SCENES[0]; if ((naam !== 'world' && naam !== 'quiz' && !D.podium[naam])) naam = SCENES[0];
    scene = naam; zweef = sel = null; doelLon = null; lab.classList.remove('aan'); lab.dataset.toon = '';
    document.querySelectorAll('[data-scene]').forEach((b) => b.setAttribute('aria-selected', b.dataset.scene === naam));
    const at = $(`[data-scene=${naam}]`), rij = at.parentElement; rij.scrollLeft = at.offsetLeft - rij.offsetLeft - 30;
    $('#vraag').textContent = VRAAG[naam]; c.className = naam; c.setAttribute('aria-label', `${at.textContent}. Use the arrow keys to move between places and Enter to play.`);
    plekken = (D.podium[naam] || []).map(([kk, n, ids, sub, vraag]) => ({ k: kk, n, ids, sub, vraag }));
    lab.innerHTML = plekken.map((p) => { const l = P0.LABEL[naam][p.k]; return l ? `<button data-plek="${p.k}" class="${l[2]}${p.ids.length ? '' : ' nog'}" aria-pressed="false">${esc(p.n)}</button>` : ''; }).join('');
    zetLabels();
    if (naam === 'quiz') begin(); else if (naam === 'world') { vouw(null); kaartWereld(); wacht = performance.now() + 1500; } else { vouw(P0.TEKEN[naam]); kiesPlek(plekken.find((p) => p.k === C.eerst?.[naam]) || plekken[Math.floor(Math.random() * plekken.length)]); }
    if (eerste) t0 = -1e9;
  }
  const raak = (e) => { const b = c.getBoundingClientRect(), X = (e.clientX - b.left - ox) / px - .5, Y = (e.clientY - b.top - oy) / px - .5; let n = null, d = 4.5; for (const q of vorm || []) if (q[3] && q[3] !== 'teken') { const a = Math.hypot(q[0] - X, q[1] - Y); if (a < d) { d = a; n = q[3]; } } return plekken.find((p) => p.k === n); };
  c.addEventListener('pointerdown', (e) => { sleep = { x: e.clientX, y: e.clientY, lon, lat, ver: 0 }; if (scene === 'world') { doelLon = null; c.setPointerCapture(e.pointerId); } loop(); });
  c.addEventListener('pointermove', (e) => {
    if (scene !== 'world') { if (e.pointerType === 'mouse' && scene !== 'quiz') { const p = raak(e); zweef = p?.k || null; c.style.cursor = p ? 'pointer' : ''; if (rust) verf(performance.now()); } if (sleep) sleep.ver = Math.max(sleep.ver, Math.hypot(e.clientX - sleep.x, e.clientY - sleep.y)); return; }
    c.style.cursor = ''; if (!sleep) return; const dx = e.clientX - sleep.x, dy = e.clientY - sleep.y; sleep.ver = Math.max(sleep.ver, Math.hypot(dx, dy)); lon = sleep.lon + dx / r * 57; if (e.pointerType === 'mouse') lat = Math.max(-60, Math.min(60, sleep.lat + dy / r * 57));
  });
  const los = (e) => {
    if (!sleep) return; const tik = sleep.ver < 6; sleep = null; wacht = performance.now() + 5000; if (!tik || e.type === 'pointercancel') return;
    if (scene !== 'world') { if (scene !== 'quiz') kiesPlek(raak(e)); return; }
    const b = c.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top, n = P.filter((p) => p.z > .08).map((p) => [Math.hypot(p.x + 8 - X, p.y - 10 - Y), p]).sort((a, q) => a[0] - q[0])[0]; if (n && n[0] < 34) kiesWereld(n[1], true);
  };
  c.addEventListener('pointerup', los); c.addEventListener('pointercancel', los); c.addEventListener('pointerleave', () => { zweef = null; });
  c.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'Enter'].includes(e.key) || scene === 'quiz') return; e.preventDefault(); const d = e.key === 'ArrowRight' ? 1 : -1;
    if (scene === 'world') { if (e.key === 'Enter') return wsel.v ? open(wsel.v.id) : vraagAan(wsel.vraag); kiesWereld(P[(P.indexOf(wsel) + d + P.length) % P.length], true); } else { if (e.key === 'Enter') return sel.ids.length ? open(...sel.ids[0].split('@').map((q, i) => (i ? +q : q))) : vraagAan(sel.vraag); kiesPlek(plekken[(plekken.indexOf(sel) + d + plekken.length) % plekken.length]); }
  });
  lab.addEventListener('pointerover', (e) => { zweef = e.target.dataset?.plek || null; }); lab.addEventListener('pointerleave', () => { zweef = null; });
  lab.addEventListener('click', (e) => { const p = plekken.find((q) => q.k === e.target.dataset?.plek); zweef = null; kiesPlek(p); });
  paneel.addEventListener('click', (e) => { const b = e.target.closest('[data-antw],[data-spel]'); if (!b) return; if (b.dataset.antw) return antwoord(b.dataset.antw === '1'); if (b.dataset.spel === 'verder') return nr < ronde.length ? stel() : uitslag(); if (b.dataset.spel === 'weer') return begin(); kopieer(`${location.origin}/?scene=quiz`); });
  $('.scenes').addEventListener('click', (e) => { const b = e.target.closest('[data-scene]'); if (!b) return; toon(b.dataset.scene); history.replaceState(history.state, '', b.dataset.scene === SCENES[0] ? maakUrl() : maakUrl({ scene: b.dataset.scene })); });
  new ResizeObserver(maat).observe(c); new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht) loop(); }).observe(c);
  fetch('/bieb/land.json').then((q) => q.json()).then((j) => { land = j; verf(performance.now()); }).catch(() => {});
  return { toon };
}

// ---------- directe resultaten onder de zoekbalk
const knip = (x, ws) => { const w = x.split(' '), i = Math.max(0, w.findIndex((y) => ws.some((z) => norm(y).replace(/[^a-z0-9]/g, '').startsWith(z))) - 4); let u = ''; for (const y of w.slice(i)) { if (u.length + y.length > 72) { u += '…'; break; } u += (u ? ' ' : '') + y; } return (i ? '…' : '') + u; };
function tips() {
  const u = $('#tips'), q = $('#q').value.trim(), ws = woorden(q); let h = '';
  const rijtje = (v, sub, t) => `<button data-v="${v.id}"${t != null ? ` data-t="${t}"` : ''}><img src="${duim(v)}" alt=""><span><b>${kleur(v.t, ws)}</b><small>${sub}</small></span></button>`;
  if (!q) h = `<p>Most watched</p>${[...bron0].sort((a, b) => a.r - b.r).slice(0, 4).map((v) => rijtje(v, tijd(v.d))).join('')}`;
  else {
    const alle = lang.concat(shorts), l = alle.filter((v) => bev(v.t, ws)).concat(C.tekst ? alle.filter((v) => !bev(v.t, ws) && bev(v._z, ws)) : []), g = D.gidsen.filter((x) => bev(x.t, ws)).slice(0, 2), al = new Set(l.map((v) => v.id)), m = momenten(ws).filter(([v]) => !al.has(v.id)).slice(0, l.length > 2 ? 1 : 3);
    h = l.slice(0, 4).map((v) => rijtje(v, v.s ? `Short, ${tijd(v.d)}` : tijd(v.d))).join('') + m.map(([v, t, x]) => rijtje(v, `${tijd(t)} “${kleur(knip(x, ws), ws)}”`, Math.max(0, t - 1))).join('') + g.map((x) => `<a href="/${x.s}/">${x.c ? `<img class="g" src="/bieb/gids/${x.s}.webp" alt="">` : '<i></i>'}<span><b>${kleur(x.t, ws)}</b><small>Free ${esc(WAT1[x.w[0]].toLowerCase())}</small></span></a>`).join('');
    h = h ? `${h}<button class="alles" id="alles">See everything for “${esc(q)}”</button>${l.length ? '' : '<button class="alles" id="vraagaan">Not it? Request this video</button>'}` : '<p>Nothing on that yet. Try one shorter word, or request it.</p><button class="alles" id="vraagaan">Request this video</button>';
  }
  u.innerHTML = h; u.hidden = false;
}
const tipsDicht = () => { $('#tips').hidden = true; };

// ---------- video aanvragen: eerst kijken of hij er al is, anders als reactie op YouTube (die leest de planning, zie README)
const VRAAGWOORD = /^(should|how|why|what|when|where|who|which|is|are|can|could|do|does|did|was|were|will|would)\b/i;
function lijktOp(q) { // minstens de helft van de woorden, zeldzame woorden wegen zwaarder
  const ws = woorden(q); if (!ws.length || ws.join('').length < 3) return [];
  const w = ws.map((x) => 1 / (1 + bron0.filter((v) => bev(v.t, [x])).length)), som = w.reduce((a, b) => a + b, 0);
  return bron0.map((v) => [ws.reduce((s, x, i) => s + (bev(v.t, [x]) ? w[i] : 0), 0) / som, v]).filter(([s]) => s > .5).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, v]) => v);
}
function aanvraag(stuur) {
  const vb = $('#voorb'), ruw = $('#aq').value.trim().replace(/\s+/g, ' '); vb.textContent = ruw ? ruw[0].toUpperCase() + ruw.slice(1).replace(/[?!. ]*$/, '?') : vb.dataset.leeg; vb.style.setProperty('--n', Math.max(16, vb.textContent.length)); vb.classList.toggle('vol', !!ruw);
  const q = $('#aq').value.trim().replace(/\s+/g, ' '), u = $('#auit'), l = lijktOp(q); let h = '';
  if (l.length) h = `<p>${stuur ? C.bijna : C.al}</p><ul class="vv">${l.map((v) => rij(v)).join('')}</ul>`;
  if (stuur) {
    const kaal = q.replace(/[’‘]/g, "'").replace(/[?!. ]+$/, '');
    if (!VRAAGWOORD.test(kaal) || kaal.split(' ').length < 3 || kaal.length < 10 || !/^[a-z0-9' -]+$/i.test(kaal)) h = `<p>${C.voorbeeld}</p>`;
    else { const t = `${C.prefix}: ${kaal[0].toUpperCase()}${kaal.slice(1)}?`; h += `<div class="stuur"><h3>${l.length ? 'Not what you meant?' : 'One step left'}</h3><p>${l.length ? '' : `${C.nog} `}Post this as a comment on YouTube and your request is in:</p><p class="tk">${esc(t)}</p><a class="btn" id="stuur" data-tekst="${esc(t)}" href="${yt(bron0[0])}" target="_blank" rel="noopener">Copy and open YouTube</a><p class="klein">${C.leesbelofte}</p></div>`; }
  }
  u.innerHTML = h;
}
$('#aq').addEventListener('input', () => { clearTimeout(aanvraag.t); aanvraag.t = setTimeout(aanvraag, 200); });
$('#af').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(aanvraag.t); aanvraag(true); $('#aq').blur(); ($('#stuur')?.closest('.stuur') || $('#auit')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); });
$('#auit').addEventListener('click', (e) => { const b = e.target.closest('#stuur'); if (b) navigator.clipboard?.writeText(b.dataset.tekst).then(() => meld('Copied. Now paste it as a comment.'), () => {}); });
if ($('#averz') && D.verzoeken?.length) $('#averz').innerHTML = `<h3>Asked by viewers</h3><ul>${D.verzoeken.map(([q, s]) => `<li>${esc(q[0].toUpperCase() + q.slice(1))}?<span>${s === 'open' ? 'On the list' : s === 'bezig' ? 'Being made' : 'Almost live'}</span></li>`).join('')}</ul>`;
const vraagAan = (q) => ga('ask').then(() => { tipsDicht(); $('#aq').value = q; aanvraag(VRAAGWOORD.test(q)); if (!q || !matchMedia('(pointer:coarse)').matches) $('#aq').focus({ preventScroll: true }); });

// ---------- verder kijken
let gebleven = {}; try { gebleven = JSON.parse(localStorage.getItem('eu-pos')) || {}; } catch {}
const bewaarPlek = (id, t) => { if (t) gebleven[id] = [Math.floor(t), Date.now()]; else delete gebleven[id]; const l = Object.entries(gebleven).sort((a, b) => b[1][1] - a[1][1]).slice(0, 20); gebleven = Object.fromEntries(l); try { localStorage.setItem('eu-pos', JSON.stringify(gebleven)); } catch {} };
function verder() {
  const b = $('#verder'), e = Object.entries(gebleven).filter(([id]) => V[id]).sort((a, q) => q[1][1] - a[1][1])[0]; b.hidden = !e; if (!e) return; const v = V[e[0]], t = e[1][0];
  b.dataset.v = v.id; b.dataset.t = t; b.innerHTML = `<img src="${duim(v)}" alt=""><span><small>Keep watching, ${tijd(v.d - t)} left</small><b>${esc(v.t)}</b></span><i style="width:${t / v.d * 100}%"></i>`;
}

window.EUA = { D, V, O, esc, tijd, yt, boek, kortT, gezien }; // voor grabbel.js
// ---------- start
const eerste = leesUrl();
$('#tijdtopic').innerHTML = '<option value="">about anything</option>' + D.onderwerpen.map((o) => `<option value="${o.id}">about ${esc(o.naam.toLowerCase())}</option>`).join('');
if (S.topic) $('#tijdtopic').value = S.topic;
if (S.view === 'ask' && location.hash) history.replaceState(null, '', maakUrl());
$('#nieuw').innerHTML = (C.view === 'shorts' ? shorts : bron0).slice(0, 12).map((v) => `<button data-v="${v.id}"><span class="beeld"><img src="${duim(v)}" alt="" loading="lazy"><span class="duur">${tijd(v.d)}</span></span><b>${esc(v.t)}</b></button>`).join('');
teken(); vulTijd(); verder(); aanvraag();
const wens = new URLSearchParams(location.search).get('scene'); podium = maakPodium(); podium?.toon(wens || SCENES[0], true); if (S.q) laadSpraak().then(teken);
if (eerste && V[eerste]) { history.replaceState(null, '', maakUrl()); open(eerste); }
// een link opent altijd helemaal bovenaan (Instagram plakt ?fbclid= achter de link); alleen terug/vooruit houdt zijn plek, en #ask gaat naar het aanvraagvak
if (performance.getEntriesByType('navigation')[0]?.type !== 'back_forward' && !location.hash) { history.scrollRestoration = 'manual'; scrollTo(0, 0); addEventListener('load', () => { scrollTo(0, 0); history.scrollRestoration = 'auto'; }, { once: true }); }
})();
