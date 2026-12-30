'use strict';
// Podium: één veld stippen dat zich omvouwt van wereldbol naar huis, lichaam, doorsnede en spel.
// Tekeningen staan op een raster van 96 × 80. Elke stip kan bij een plek horen (sleutel uit bieb.config.json) en licht dan op.
window.EUPodium = (() => {
const B = 96, H0 = 80;
function raster(maak) {
  const sh = new Float32Array(B * H0), tag = new Array(B * H0).fill(null); let T = null;
  const z = (x, y, s) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= B || y >= H0) return; const i = y * B + x; sh[i] = s; tag[i] = s ? T : null; };
  const g = {
    p: (k) => { T = k; }, z,
    r: (x, y, w, h, s) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z(x + i, y + j, s); },
    k: (x, y, w, h, s) => { for (let i = 0; i < w; i++) { z(x + i, y, s); z(x + i, y + h - 1, s); } for (let j = 0; j < h; j++) { z(x, y + j, s); z(x + w - 1, y + j, s); } },
    l: (x0, y0, x1, y1, s) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) z(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, s); },
    o: (cx, cy, rx, ry, s) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) z(x, y, s); },
    v: (pt, s) => { for (let y = 0; y < H0; y++) for (let x = 0; x < B; x++) { let b = false; for (let i = 0, j = pt.length - 1; i < pt.length; j = i++) { const [xi, yi] = pt[i], [xj, yj] = pt[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) b = !b; } if (b) z(x, y, s); } },
  };
  maak(g); const uit = []; for (let i = 0; i < sh.length; i++) if (sh[i]) uit.push([i % B, Math.floor(i / B), sh[i], tag[i]]); return uit;
}
const D1 = .22, D2 = .5, D3 = .8, D4 = 1; // van donker naar licht

const TEKEN = {
  house: raster((g) => {
    // grond en muren
    g.r(0, 59, 96, 1, D1); g.v([[0, 60], [96, 60], [96, 80], [0, 80]], .1); g.r(10, 60, 58, 17, 0);
    g.l(38, 3, 7, 23, D3); g.l(38, 3, 69, 23, D3); g.l(38, 4, 8, 23, D2); g.l(38, 4, 68, 23, D2);
    g.k(10, 23, 57, 55, D3); g.r(10, 41, 57, 1, D2); g.r(10, 59, 57, 1, D3); g.r(38, 23, 1, 55, D2);
    // garage
    g.l(67, 40, 93, 40, D3); g.l(93, 40, 93, 59, D3); for (let y = 42; y < 58; y += 2) g.z(92, y, D1);
    // dak
    g.p('solar'); for (let i = 0; i < 17; i++) { const y = 8 + i * .645; g.z(47 + i, y, D4); g.z(47 + i, y - 1, i % 4 ? D3 : D1); g.z(47 + i, y - 2, D4); }
    g.p('wifi'); g.r(33, 21, 9, 2, D4); g.r(34, 17, 1, 4, D3); g.r(40, 17, 1, 4, D3); g.z(36, 15, D4); g.z(37, 14, D4); g.z(38, 14, D4); g.z(39, 15, D4); g.z(34, 13, D3); g.z(35, 12, D3); g.z(36, 11, D3); g.z(37, 11, D3); g.z(38, 11, D3); g.z(39, 11, D3); g.z(40, 12, D3); g.z(41, 13, D3);
    // slaapkamer
    g.p('alarm'); g.r(28, 24, 6, 1, D4); g.r(29, 25, 4, 1, D3); g.z(31, 27, D2);
    g.p('window'); g.k(12, 26, 10, 9, D4); g.r(17, 27, 1, 7, D3); g.r(13, 30, 8, 1, D3); g.z(14, 28, D2); g.z(19, 32, D2); g.z(15, 33, D2);
    g.p('bed'); g.r(23, 35, 14, 3, D4); g.r(23, 38, 1, 3, D2); g.r(36, 38, 1, 3, D2); g.r(24, 33, 4, 2, D3); g.r(36, 32, 1, 3, D2);
    // badkamer
    g.p('toilet'); g.r(42, 29, 4, 6, D4); g.r(46, 34, 6, 2, D4); g.r(46, 36, 5, 2, D3); g.r(46, 38, 3, 3, D3);
    g.p('drain'); g.r(55, 31, 10, 2, D4); g.r(56, 33, 8, 1, D3); g.r(60, 27, 1, 4, D3); g.r(58, 27, 2, 1, D3); g.r(60, 34, 1, 3, D4); g.r(60, 37, 3, 1, D4); g.r(63, 35, 1, 3, D4); g.r(63, 35, 3, 1, D4);
    // woonkamer
    g.p('wall'); g.k(14, 44, 9, 7, D4); g.z(16, 48, D3); g.z(17, 47, D3); g.z(18, 48, D3); g.z(19, 47, D3); g.z(20, 46, D3); g.z(18, 42, D2);
    g.p('radiator'); for (let i = 0; i < 6; i++) g.r(25 + i * 2, 51, 1, 7, D4); g.r(25, 52, 11, 1, D3); g.r(25, 56, 11, 1, D3); g.r(24, 57, 1, 2, D2);
    // keuken
    g.p('microwave'); g.k(41, 45, 11, 6, D4); g.r(43, 47, 5, 2, D3); g.r(50, 46, 1, 4, D3); g.p(null); g.r(40, 51, 13, 1, D2); g.r(41, 52, 1, 7, D1); g.r(51, 52, 1, 7, D1);
    g.p('washer'); g.k(55, 48, 10, 11, D4); g.o(59.5, 54, 3, 3, D3); g.o(59.5, 54, 1.4, 1.4, D1); g.r(57, 50, 2, 1, D3);
    // buiten
    g.p('heatpump'); g.k(0, 50, 9, 9, D4); g.o(4, 54, 2.6, 2.6, D3); g.z(4, 54, D1);
    // kelder
    g.p('boiler'); g.r(19, 63, 9, 11, D4); g.r(21, 66, 3, 3, D1); g.r(22, 71, 4, 1, D1); g.r(21, 60, 1, 3, D3); g.r(25, 60, 1, 3, D3); g.r(23, 74, 1, 3, D3);
    g.p('breaker'); g.k(47, 63, 11, 11, D4); for (let i = 0; i < 3; i++) { g.r(49 + i * 3, 65, 2, 3, D3); g.r(49 + i * 3, 70, 2, 2, i === 1 ? D1 : D3); } g.r(52, 60, 1, 3, D3);
    // auto
    g.p('car'); g.r(70, 50, 20, 5, D4); g.v([[73, 50], [76, 44.5], [84, 44.5], [87, 50]], D4); g.r(76, 47, 4, 3, D1); g.r(81, 47, 4, 3, D1); g.o(74.5, 56, 2.5, 2.5, D3); g.o(85.5, 56, 2.5, 2.5, D3); g.z(74, 56, D1); g.z(85, 56, D1);
  }),
  body: raster((g) => {
    // romp, hals, hoofd en armen; rechterarm omhoog
    g.v([[33, 34], [63, 34], [60, 80], [36, 80]], D1); g.v([[44, 24], [52, 24], [54, 34], [42, 34]], D1); g.v([[42, 31], [54, 31], [67, 37], [66, 46], [60, 44], [36, 44], [29, 46], [29, 37]], D1);
    g.v([[29, 37], [36, 40], [32, 62], [29, 80], [23, 80], [25, 60]], D1);
    g.v([[60, 37], [67, 37], [77, 48], [73, 56], [70, 55], [60, 45]], D1); g.v([[71, 54], [77, 50], [82, 33], [77, 32]], D1);
    g.o(48, 14, 9.5, 12, D1); g.r(38, 13, 1, 4, D1); g.r(57, 13, 1, 4, D1);
    g.p('brain'); g.o(48, 7.5, 7, 4.6, D4); for (const [x, y] of [[44, 7], [45, 8], [47, 5], [48, 6], [48, 7], [48, 8], [51, 7], [52, 8], [50, 5], [46, 10], [51, 10]]) g.z(x, y, D2);
    g.p('brow'); g.r(42, 13, 4, 1, D3); g.r(50, 12, 4, 1, D4); g.z(54, 13, D4); g.p(null); g.r(43, 15, 2, 1, D3); g.r(51, 15, 2, 1, D3);
    g.p('nose'); g.r(47, 15, 2, 3, D3); g.r(46, 18, 4, 1, D4);
    g.p('mouth'); g.r(44, 21, 8, 1, D4); g.r(45, 22, 6, 1, D3);
    g.p('nerve'); for (const [x, y] of [[43, 25], [43, 26], [43, 27], [42, 28], [42, 29], [42, 30], [41, 31], [41, 32], [41, 33], [41, 34], [42, 35], [42, 36], [43, 37], [44, 25], [44, 26]]) g.z(x, y, D4);
    g.p('lungs'); g.o(40, 46, 5, 8, D2 + .1); g.o(57, 46, 4.6, 8, D2 + .1); g.r(48, 27, 1, 10, D3); g.l(48, 37, 43, 40, D3); g.l(48, 37, 53, 40, D3);
    g.p(null); g.o(48, 45, 4, 4, D1); g.o(52, 45, 4, 4, D1); g.v([[43, 47], [57, 47], [50, 56]], D1); g.p('heart'); g.o(48, 45, 2.6, 2.6, D4); g.o(52, 45, 2.6, 2.6, D4); g.v([[45, 46], [55, 46], [50, 53]], D4);
    g.p('stomach'); g.o(52, 60, 5, 4, D3); g.o(47, 63, 5, 3, D3); g.r(49, 54, 2, 4, D3); g.o(52, 59, 2, 1.6, D4);
    g.p('skin'); for (let y = 58; y < 74; y += 2) for (let x = 24 + (y % 4 ? 1 : 0); x < 32; x += 2) g.z(x, y, D3);
    g.p('blood'); g.l(32, 40, 29, 56, D4); g.l(33, 40, 31, 52, D3); g.l(30, 50, 27, 56, D3);
    g.p('muscle'); g.o(68, 45, 5, 3.6, D3); g.o(69, 44, 3, 2, D4);
    g.p('hand'); g.r(77, 25, 7, 8, D4); g.r(77, 18, 1, 7, D4); g.r(79, 16, 1, 9, D4); g.r(81, 17, 1, 8, D4); g.r(83, 19, 1, 6, D4); g.l(76, 30, 73, 26, D4); g.l(76, 31, 73, 27, D4);
  }),
  dive: raster((g) => {
    let q = 7; const toe = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) g.z(toe() * 96, toe() ** 1.6 * 26, toe() > .8 ? D3 : D1); // sterren
    for (let y = 26; y < 50; y += 3) for (let x = (y % 2) * 2; x < 96; x += 5) g.z(x, y, .13); // lucht
    // land links, zee rechts
    g.v([[0, 52], [6, 48], [12, 44], [16, 40], [20, 35], [24, 29], [27, 34], [31, 39], [35, 44], [38, 48], [42, 50], [54, 51], [57, 54], [60, 60], [64, 67], [72, 69], [80, 69], [83, 72], [85, 79], [88, 79], [90, 70], [96, 68], [96, 80], [0, 80]], D1);
    for (let x = 57; x < 96; x++) { g.z(x, 50 + (x % 6 < 3 ? 0 : 1), D3); } for (let y = 53; y < 66; y += 2) for (let x = 60 + (y % 4 ? 1 : 0); x < 96; x += 3) if (y < 56 + (x - 60) * 1.6) g.z(x, y, .16);
    g.p('hole'); for (let a = 0; a < 6.28; a += .06) { g.z(15 + Math.cos(a) * 11, 9 + Math.sin(a) * 2.6, D4); g.z(15 + Math.cos(a) * 9, 9 + Math.sin(a) * 1.9, D3); } for (let a = 3.14; a < 6.28; a += .08) { g.z(15 + Math.cos(a) * 6.4, 9 + Math.sin(a) * 6.6, D4); } g.o(15, 8.4, 5, 5, 0); g.p('hole'); for (let x = 5; x < 26; x++) g.z(x, 10, D4);
    g.p('gps'); g.r(69, 8, 4, 4, D4); g.r(61, 9, 7, 2, D3); g.r(74, 9, 7, 2, D3); g.z(71, 13, D4); g.z(69, 15, D2); g.z(71, 16, D2); g.z(73, 15, D2);
    g.p('vortex'); for (let a = 0; a < 15; a += .12) { const r = 1 + a * .72; g.z(46 + Math.cos(a) * r, 21 + Math.sin(a) * r * .32, a > 9 ? D4 : D3); }
    g.p('sky'); g.o(87, 24, 3.4, 3.4, D4); for (let i = 0; i < 8; i++) { const a = i * .785; g.z(87 + Math.cos(a) * 6, 24 + Math.sin(a) * 6, D3); g.z(87 + Math.cos(a) * 7, 24 + Math.sin(a) * 7, D2); }
    g.p('plane'); g.r(59, 35, 14, 2, D4); g.z(73, 36, D4); g.v([[63, 36], [68, 36], [63, 42], [61, 42]], D3); g.v([[58, 31], [60, 31], [63, 36], [59, 36]], D4); g.r(65, 34, 5, 1, D3);
    g.p('everest'); g.v([[17, 40], [20.5, 35], [24, 28.5], [27.5, 34], [32, 40], [28, 38], [25, 41], [22, 38]], D4);
    g.p('canyon'); g.r(41, 50, 4, 2, D4); g.r(44, 52, 1, 5, D4); g.r(45, 57, 2, 1, D3); g.r(46, 58, 1, 5, D3); g.r(47, 63, 3, 1, D4); g.r(50, 58, 1, 5, D3); g.r(50, 57, 2, 1, D3); g.r(52, 52, 1, 5, D4); g.r(52, 51, 4, 1, D4); g.p(null); g.r(45, 50, 7, 7, 0); g.r(47, 57, 3, 6, 0);
    g.p('magma'); for (let y = 64; y < 76; y++) for (let x = 7; x < 29; x++) if (((x - 18) / 11) ** 2 + ((y - 70) / 5.5) ** 2 < 1 && (x * 7 + y * 5) % 3) g.z(x, y, (x + y) % 4 ? D3 : D4); g.l(18, 64, 16, 58, D3); g.l(16, 58, 17, 52, D2);
    g.p('ice'); g.v([[0, 45], [5, 42], [10, 42], [12, 45], [7, 49], [0, 53]], D4); g.r(1, 49, 4, 1, D2);
    g.p('zealandia'); g.v([[66, 67], [69, 61], [76, 61], [80, 68]], D3); g.r(69, 60, 7, 1, D4);
    g.p('fall'); for (let i = 0; i < 3; i++) { g.l(60 + i * 1.6, 53, 62 + i * 1.6, 60 - i, D4); }
    g.p('cable'); g.l(57, 54, 60, 61, D4); g.l(60, 61, 64, 68, D4); g.l(64, 68, 72, 70, D4); g.l(72, 70, 80, 70, D4);
    g.p('trench'); g.l(82, 70, 85, 79, D4); g.l(83, 70, 86, 79, D3); g.l(91, 69, 88, 79, D4); g.l(90, 69, 87, 79, D3);
  }),
};
// labels: [x, y, lijn naar x, y] op het raster; zonder lijn staat het label bij de tekening zelf
const LABEL = {
  house: { solar: [58, 5, 'l'], wifi: [44, 18, 'l'], alarm: [27, 29, 'c'], window: [17, 38, 'c'], bed: [31, 38, 'c'], toilet: [45, 27, 'c'], drain: [59, 25, 'c'], wall: [17, 54, 'c'], radiator: [29, 47, 'c'], microwave: [46, 55, 'c'], washer: [60, 45, 'c'], heatpump: [0, 63, 'l'], boiler: [30, 69, 'l'], breaker: [59, 69, 'l'], car: [80, 64, 'c'] },
  body: { brain: [24, 6, 'r', 41, 7], brow: [72, 6, 'l', 54, 12], nose: [24, 15, 'r', 46, 17], mouth: [24, 24, 'r', 44, 21], nerve: [24, 32, 'r', 41, 30], blood: [19, 50, 'r', 30, 50], lungs: [19, 41, 'r', 37, 44], skin: [17, 65, 'r', 24, 65], heart: [80, 63, 'l', 53, 48], muscle: [81, 45, 'l', 71, 45], stomach: [80, 72, 'l', 55, 61], hand: [80, 38, 'l'] },
  dive: { hole: [15, 18, 'c'], gps: [70, 4, 'c'], vortex: [49, 29, 'c'], sky: [87, 14, 'c'], plane: [75, 38, 'l'], everest: [21, 25, 'c'], canyon: [48, 47, 'c'], magma: [18, 61, 'c'], ice: [0, 38, 'l'], zealandia: [74, 56, 'c'], fall: [66, 46, 'l', 62, 53], cable: [69, 72, 'c'], trench: [83, 79, 'r'] },
};
// letters en tekens (?, ✓, 5/7) uit het merklettertype naar stippen
function tekst(t) {
  const c = document.createElement('canvas'); c.width = B; c.height = H0; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const st = getComputedStyle(document.documentElement); x.font = `${st.getPropertyValue('--kg')} ${t.length > 2 ? 62 : 84}px ${st.getPropertyValue('--kop')}`; try { x.fontStretch = 'condensed'; } catch {} x.fillText(t, B / 2, H0 / 2 + 4, 92);
  const d = x.getImageData(0, 0, B, H0).data, uit = []; for (let i = 0; i < B * H0; i++) if (d[i * 4 + 3] > 120) uit.push([i % B, Math.floor(i / B), D3, 'teken']); return uit;
}
const TEKENS = {
  ja: raster((g) => { g.p('teken'); g.v([[20, 42], [28, 34], [41, 48], [69, 16], [77, 24], [41, 64]], D3); }),
  nee: raster((g) => { g.p('teken'); g.v([[26, 18], [34, 10], [48, 30], [62, 10], [70, 18], [56, 40], [70, 62], [62, 70], [48, 50], [34, 70], [26, 62], [40, 40]], D3); }),
};
return { B, H: H0, TEKEN, LABEL, TEKENS, RAND: {}, tekst, raster };
})();
