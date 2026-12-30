// Grab bag: een ton met kaartjes. Trek er een uit en hij vouwt open tot een video, Short, gids of waar/niet-waar-vraag.
// Kiest eerst wat je nog niet zag (window.EUA komt uit app.js).
(() => {
'use strict';
const ton = document.querySelector('#ton'), A = window.EUA; if (!ton || !A) return;
const { D, V, O, esc, tijd, yt, boek, kortT, gezien } = A, $ = (s) => ton.querySelector(s);
const kaarten = $('.tkaarten'), uit = $('.vangst'), rustig = matchMedia('(prefers-reduced-motion:reduce)');
const POT = {
  video: D.videos.filter((v) => !v.s).map((v) => ({ soort: 'video', id: v.id, v, rug: `${Math.round(v.d / 60)} min`, sub: 'video' })),
  kort: D.videos.filter((v) => v.s && v.c).map((v) => ({ soort: 'kort', id: v.id, v, rug: `${v.d} sec`, sub: 'Short' })),
  gids: D.gidsen.filter((g) => g.k).map((g) => ({ soort: 'gids', id: g.s, g, rug: 'Free', sub: 'guide' })),
  quiz: D.quiz.filter((q) => V[q[0]]).map((q) => ({ soort: 'quiz', id: 'q' + q[0], q, v: V[q[0]], rug: 'True or', sub: 'false?' })),
};
const gehad = new Set(); let hand = [], bezig = false;
const gok = (l) => l[Math.floor(Math.random() * l.length)];
function trek(soort) {
  const vrij = POT[soort].filter((x) => !gehad.has(x.id) && !hand.some((h) => h.id === x.id));
  if (!vrij.length) { POT[soort].forEach((x) => gehad.delete(x.id)); return gok(POT[soort]); }
  const nieuw = vrij.filter((x) => !x.v || !gezien.has(x.v.id)); return gok(nieuw.length ? nieuw : vrij);
}
function deel() { // vijf kaartjes: elke soort minstens een keer
  hand = []; const s = ['video', 'kort', 'gids', 'quiz', gok(['video', 'kort', 'video'])].sort(() => Math.random() - .5);
  for (const x of s) hand.push(trek(x));
  kaarten.innerHTML = hand.map((h, i) => `<button type="button" class="tk${i} ${h.soort}" data-i="${i}" aria-label="Pull out a card: ${esc(h.rug)} ${esc(h.sub)}"><b>${esc(h.rug)}</b><span>${esc(h.sub)}</span></button>`).join('');
  if (!rustig.matches) [...kaarten.children].forEach((b, i) => b.animate([{ translate: '0 70%' }, { translate: '0 -9%', offset: .7 }, { translate: '0 0' }], { duration: 420, delay: i * 45, easing: 'ease-out', fill: 'backwards' }));
}
const nog = '<button type="button" class="btn stil" data-nog>Grab another</button>';
function inhoud(h) {
  if (h.soort === 'gids') return `<div class="vg">${boek(h.g)}<div><p class="vs">Free guide</p><h3 tabindex="-1">${esc(kortT(h.g.t))}</h3></div></div><div class="vk"><a class="btn" href="/${h.g.s}/">Open the guide</a>${nog}</div>`;
  if (h.soort === 'quiz') return `<div class="vq"><p class="vs">True or false?</p><h3 tabindex="-1">${esc(h.q[1])}</h3></div><div class="vk"><button type="button" class="btn" data-tf="1">True</button><button type="button" class="btn" data-tf="0">False</button></div>`;
  const v = h.v, kort = h.soort === 'kort';
  return `<div class="${kort ? 'vg' : 'vv1'}"><button type="button" class="vb${kort ? ' st' : ''}" data-v="${v.id}" aria-label="Watch: ${esc(v.t)}"><img src="${kort ? `/bieb/shorts/${v.id}.webp` : `https://i.ytimg.com/vi/${v.id}/hq720.jpg`}" alt=""><span class="duur">${tijd(v.d)}</span></button><div><p class="vs">${esc(O[v.o].naam)}</p><h3 tabindex="-1">${esc(v.t)}</h3></div></div><div class="vk"><button type="button" class="btn" data-v="${v.id}">Watch it</button>${nog}</div>`;
}
function toon(h) {
  gehad.add(h.id); uit.innerHTML = inhoud(h); uit.dataset.soort = h.soort; uit.hidden = false; ton.classList.add('open');
  if (!rustig.matches) uit.animate([{ transform: 'perspective(1100px) rotateX(-92deg)', opacity: .3 }, { transform: 'perspective(1100px) rotateX(12deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' });
  uit.querySelector('h3').focus({ preventScroll: true });
}
async function pak(i) {
  if (bezig || !hand[i]) return; bezig = true; const b = kaarten.children[i], h = hand[i];
  if (h.v && h.soort === 'video') new Image().src = `https://i.ytimg.com/vi/${h.v.id}/hq720.jpg`; // vast ophalen tijdens de beweging
  try { navigator.vibrate?.(12); } catch {}
  if (!rustig.matches) { await b.animate([{ translate: '0 0' }, { translate: '0 -34%', rotate: '-5deg', offset: .45 }, { translate: '0 -78%', rotate: '4deg', scale: 1.12 }], { duration: 380, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }).finished.catch(() => {}); }
  toon(h); bezig = false;
}
function terug() { uit.hidden = true; ton.classList.remove('open'); deel(); }
function willekeurig() { if (bezig) return; if (!uit.hidden) terug(); setTimeout(() => pak(Math.floor(Math.random() * hand.length)), rustig.matches ? 0 : 480); }
ton.addEventListener('click', (e) => {
  const b = e.target.closest('[data-i],[data-nog],[data-tf],[data-gok]'); if (!b) return;
  if (b.dataset.i) return pak(+b.dataset.i);
  if (b.dataset.tf) {
    const q = D.quiz.find((x) => uit.querySelector('h3').textContent === x[1]), goed = +b.dataset.tf === q[2];
    uit.innerHTML = `<div class="vq"><p class="vs">${goed ? 'You got it' : 'Not quite'}</p><h3 tabindex="-1">${q[2] ? 'True' : 'False'}</h3><p class="vu">${esc(q[3])}</p></div><div class="vk"><button type="button" class="btn" data-v="${q[0]}">See why</button>${nog}</div>`;
    return uit.querySelector('h3').focus({ preventScroll: true });
  }
  willekeurig();
});
// het knopje onder de zoekbalk: naar de ton en meteen een kaartje eruit
window.EUA.grabbel = () => { ton.scrollIntoView({ behavior: rustig.matches ? 'auto' : 'smooth', block: 'center' }); setTimeout(willekeurig, rustig.matches ? 0 : 350); };
deel();
})();
