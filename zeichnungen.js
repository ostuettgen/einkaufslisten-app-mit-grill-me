// Eigene Produktzeichnungen, Raster 64 x 64. Kontur kommt aus dem CSS (.z).
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const L = d => `<path d="${d}" fill="none"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const E = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const R = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const G = (t, s) => `<g transform="${t}">${s}</g>`;

const W = '#fffdf6', ROT = '#f0402c', GRUEN = '#3da33f', HELL = '#a5d84a', GELB = '#ffcf2e', ORANGE = '#ff8a1f',
  BRAUN = '#a8622f', KRUSTE = '#e09a45', BLAU = '#2f62e0', HIMMEL = '#8fd0f7', ROSA = '#ff9fb8', LILA = '#8a4fd0', GRAU = '#c5ccd6', DUNKEL = '#4a2c1d';

const flasche = (f, etikett, deckel = ROT) => P('M27 14h10v9c0 4 7 6 7 13v18c0 3-2 5-5 5H25c-3 0-5-2-5-5V36c0-7 7-9 7-13Z', f) + R(26, 6, 12, 8, 2, deckel) + R(20, 37, 24, 13, 0, etikett);
const karton = (f, dach, zier) => P('M17 24 24 12h16l7 12v34H17Z', f) + P('M17 24 24 12h16l7 12Z', dach) + R(24, 6, 16, 6, 1, dach) + zier;
const glas = (f, deckel, zier = '') => P('M18 20h28c3 3 4 6 4 10v22c0 4-3 6-6 6H20c-3 0-6-2-6-6V30c0-4 1-7 4-10Z', f) + R(16, 10, 32, 10, 3, deckel) + zier;
const dose = (f, zier) => P('M15 14v36c0 4 8 7 17 7s17-3 17-7V14Z', f) + E(32, 14, 17, 6, GRAU) + zier;
const beutel = (f, zier) => P('M14 12l4 3 5-3 4 3 5-3 5 3 4-3 5 3 4-3-2 14 2 32H14l2-32Z', f) + zier;
const schachtel = (f, seite, zier) => P('M12 18h30v40H12Z', f) + P('M42 18l10-7v40l-10 7Z', seite) + P('M12 18l10-7h30l-10 7Z', seite) + zier;
const becher = (f, deckel, zier = '') => P('M15 20h34l-5 34c0 3-2 4-4 4H24c-2 0-4-1-4-4Z', f) + R(12, 13, 40, 7, 3, deckel) + zier;
const blatt = (x, y, dreh = 0, f = GRUEN) => G(`translate(${x} ${y}) rotate(${dreh})`, P('M0 0C4-9 13-11 19-8 16 0 8 4 0 0Z', f));

const BILD = {
  apfel: P('M32 21c-7-6-21-3-21 13 0 13 9 23 15 23 3 0 4-1 6-1s3 1 6 1c6 0 15-10 15-23 0-16-14-19-21-13Z', ROT) + L('M32 21c0-6 1-9 3-13') + blatt(34, 15) + L('M18 31c1-3 3-5 5-5'),
  birne: P('M33 14c7 0 8 7 9 13 2 7 10 10 10 19 0 8-8 12-19 12s-19-4-19-12c0-9 8-12 10-19 1-6 2-13 9-13Z', '#c9d83a') + L('M33 14c0-4 1-7 4-9') + blatt(35, 12) ,
  banane: P('M15 9c1-2 6-2 6 1 1 17 12 29 31 31 4 1 4 6 1 8C32 61 9 43 14 13Z', GELB) + L('M21 24c4 13 14 21 27 24') + P('M15 9c1-2 6-2 6 1l0 4-7-1Z', BRAUN),
  orange: C(32, 35, 21, ORANGE) + blatt(32, 14) + L('M23 28h.1M29 45h.1M41 40h.1M39 28h.1'),
  zitrone: P('M9 42c-3-2-1-6 2-7 2-14 17-24 31-19 3-3 8-5 10-2 3 3 0 7-2 9 4 14-7 29-21 30-5 6-9 2-9-1-6-1-9-5-11-10Z', '#ffe23d') + L('M22 40c1-8 6-13 13-15'),
  traube: L('M32 18V6') + blatt(32, 12) + [[20,24],[32,22],[44,24],[26,34],[38,34],[32,45],[20,35],[44,36],[27,54]].slice(0,8).map(a => C(a[0], a[1], 7.5, LILA)).join(''),
  erdbeere: P('M32 57C20 52 10 38 13 26c2-8 13-9 19-5 6-4 17-3 19 5 3 12-7 26-19 31Z', ROT) + P('M16 19c6-3 10-2 14 0l2-9 3 9c4-2 8-3 13 0-4 6-10 7-16 5-6 2-12 1-16-5Z', GRUEN) + L('M22 34h.1M32 32h.1M42 34h.1M27 43h.1M37 43h.1'),
  tomate: C(32, 37, 21, ROT) + P('M32 23l-6 6-1-7-9-1 8-5 7 1 2-9 3 9 8-2 6 5-9 2-1 7Z', GRUEN),
  gurke: G('rotate(-38 32 32)', R(4, 21, 56, 22, 11, GRUEN) + L('M14 28h12M32 28h16M12 36h9M29 36h20')),
  moehre: L('M42 21c2-6 1-10-1-14M44 22c5-3 7-7 7-12M46 24c5 0 9-2 12-6') + P('M34 22c5-5 11-3 13 0 3 4 3 9-2 13L15 57c-4 3-8-1-5-5Z', ORANGE) + L('M30 30l6 5M23 40l5 4'),
  kartoffel: P('M12 40c-5-14 8-26 23-26 12 0 21 8 19 21-2 15-14 21-25 20-8 0-14-6-17-15Z', '#d9ab62') + L('M24 28h.1M38 24h.1M43 38h.1M27 43h.1M34 34h.1'),
  zwiebel: P('M32 9c1 9 6 11 12 16 11 9 6 29-12 29S9 34 20 25c6-5 11-7 12-16Z', '#dc8a3c') + L('M32 18c-10 10-11 26-3 35M32 18c10 10 11 26 3 35M27 54l-2 5M32 54v5M37 54l2 5'),
  knoblauch: P('M33 8c0 10 3 12 9 18 11 11 5 29-10 29S11 37 22 26c6-6 9-9 8-18Z', W) + L('M32 22c-9 9-9 25-3 33M32 22c9 9 9 25 3 33'),
  salat: P('M32 56c-14 2-25-8-22-20-4-10 6-17 11-16 3-9 18-10 22 0 9-1 14 7 11 16 3 12-8 22-22 20Z', HELL) + P('M32 55c-9-3-13-12-10-20 2-7 17-8 20 0 3 8-1 17-10 20Z', '#d8f08a') + L('M32 55V37M32 46l-5-4M32 43l5-4M14 37l5 3M50 37l-5 3'),
  paprika: P('M31 20c-9-6-21 0-20 13 1 14 7 24 13 24 4 0 5-3 8-3s4 3 8 3c6 0 12-10 13-24 1-13-12-19-22-13Z', ROT) + L('M24 24c-2 9 0 22 3 29M41 24c2 9 0 22-3 29') + P('M29 21c0-6-1-9-4-12l5-3c4 4 6 9 6 15Z', GRUEN),
  brokkoli: P('M27 36h12l-2 20c0 3-8 3-8 0Z', HELL) + P('M32 40c-8 5-14 1-14-3-10 0-12-11-5-14-1-9 10-13 15-8 5-7 17-3 16 5 9 0 11 12 3 15 0 7-10 9-15 5Z', GRUEN) + L('M22 26h.1M32 22h.1M41 28h.1M30 32h.1'),
  pilz: P('M25 35h14l3 17c1 6-21 6-20 0Z', W) + P('M8 35C8 19 19 10 32 10s24 9 24 25c0 4-48 4-48 0Z', '#cf9a68') + L('M20 24c2-3 4-5 7-6'),
  avocado: P('M32 7c9 0 11 9 14 17 9 17 0 33-14 33S9 41 18 24c3-8 5-17 14-17Z', '#2f6b35') + P('M32 14c6 0 7 7 9 13 6 14 0 24-9 24s-15-10-9-24c2-6 3-13 9-13Z', '#e4ec8b') + C(32, 39, 7.5, BRAUN),
  kraeuter: L('M32 58V22M32 40l-12-9M32 36l12-9M32 48l-10-4') + blatt(32, 24, -50) + blatt(43, 28, 10) + G('scale(-1 1)', blatt(-20, 32, 5) + blatt(-31, 23, -10)) + G('scale(-1 1)', blatt(-22, 45, 15)) + blatt(33, 44, 15),
  brot: P('M9 32c-5-9 3-17 13-17h22c10 0 17 8 12 17v18c0 3-2 5-5 5H14c-3 0-5-2-5-5Z', KRUSTE) + L('M22 24l5 9M33 24l5 9M44 24l5 9'),
  broetchen: P('M7 40c0-13 12-22 25-22s25 9 25 22c0 9-9 13-25 13S7 49 7 40Z', KRUSTE) + L('M15 36c9-7 25-8 34-2') + L('M27 45h.1M37 46h.1M32 26h.1'),
  brezel: `<path d="M22 53C5 43 7 17 21 17c11 0 13 17 21 36M42 53c17-10 15-36 1-36-11 0-13 17-21 36" fill="none" stroke-width="11"/><path d="M22 53C5 43 7 17 21 17c11 0 13 17 21 36M42 53c17-10 15-36 1-36-11 0-13 17-21 36" fill="none" style="stroke:${BRAUN}" stroke-width="6"/>`,
  croissant: P('M7 45c-1-16 11-29 25-29s26 13 25 29c0 6-7 6-9 1-3-7-9-11-16-11s-13 4-16 11c-2 5-9 5-9-1Z', KRUSTE) + L('M24 18l2 17M40 18l-2 17M12 29l8 10M52 29l-8 10'),
  milch: karton(W, BLAU, P('M17 42c6-6 9 4 15 0s9-5 15 0v16H17Z', HIMMEL)),
  hafermilch: karton('#f4dfae', GRUEN, L('M32 54V32M32 38l-6-4M32 38l6-4M32 46l-6-4M32 46l6-4')),
  saft: karton(ORANGE, W, C(32, 42, 9, GELB) + L('M32 33v18M23 42h18')),
  kaese: P('M7 34 40 13c10 2 16 10 17 21Z', '#ffe06b') + P('M7 34h50v19H7Z', GELB) + C(20, 43, 4, ORANGE) + C(39, 45, 5, ORANGE) + C(41, 25, 3, ORANGE),
  ei: E(21, 34, 11, 15, '#f3c99b') + E(43, 34, 11, 15, W) + P('M6 38c5 5 9-2 13 1s9 3 13 0 9-3 13 0 8 4 13-1l-4 18H10Z', GRAU),
  butter: P('M8 34l10-10h38v14L46 48H8Z', '#ffe06b') + L('M8 34h38v14M46 34l10-10') + P('M24 34l10-10h22v14L46 48H24Z', W) + L('M24 34h22v14M46 34l10-10M30 41h9'),
  joghurt: becher(W, ROSA, C(32, 38, 7, ROT) + blatt(32, 32, -5)),
  quark: becher(HIMMEL, W, E(32, 39, 10, 6, W)),
  sahne: becher(W, ROT, P('M22 42c0-5 5-5 6-8 1-4 6-4 8 0 1 3 6 3 6 8Z', '#ffe9b0')),
  wurst: P('M9 24c-4-7 5-14 11-8 9 12 17 16 31 15 9 0 10 14 1 16-19 3-35-6-43-23Z', '#d8503a') + L('M10 17 5 12M56 40l5 3M22 28l4-4M33 36l3-5M44 41v-5'),
  schinken: P('M12 22c8-13 34-13 41 3 6 15-6 29-21 30C15 56 4 37 12 22Z', ROSA) + P('M17 26c6-10 26-9 31 2 4 11-5 20-16 21-13 0-20-12-15-23Z', '#ffc3d0') + C(31, 34, 5, W),
  fleisch: P('M10 28c1-14 20-18 32-12 15 7 17 25 7 33-9 7-15 0-22 2C16 54 8 42 10 28Z', '#ffd5c9') + P('M16 29c1-9 16-12 24-7 11 6 11 17 5 22-5 4-11-1-18 0-8 1-12-7-11-15Z', '#e2453c') + C(28, 31, 4, W),
  hack: P('M7 44h50l-4 12H11Z', GRAU) + P('M11 44c-3-8 4-11 7-10 0-9 9-10 12-7 5-7 14-3 14 3 7-1 12 7 9 14Z', '#e2453c') + L('M20 39c2-3 5-3 7 0M31 34c2-3 5-3 7 0M36 41c2-3 5-3 7 0'),
  huhn: P('M30 41c-13 1-20-8-17-19C16 11 30 6 41 12c12 7 11 21 2 26-4 3-8 3-13 3Z', '#dc8a3c') + P('M30 38l6 6-14 9c1 5-6 7-7 3-5 1-6-6-1-7Z', W) + L('M22 21c2-4 6-6 10-6'),
  fisch: P('M8 34c9-15 27-17 38-3l11-9c-3 8-3 14 0 22l-11-8C35 50 17 49 8 34Z', '#ff9a7a') + C(19, 31, 1.8, '#1c1633') + L('M28 25c4 6 4 12 0 18M35 30h4M35 37h4'),
  tofu: P('M9 26l14-10h33v20L42 47H9Z', W) + L('M9 26h33v21M42 26l14-10M17 34h.1M30 40h.1M25 32h.1'),
  pizza: P('M8 17c15-9 33-9 48 0l-5 7c-12-7-26-7-38 0Z', KRUSTE) + P('M13 24c12-7 26-7 38 0L32 59Z', '#ffe06b') + C(27, 29, 4.5, ROT) + C(39, 31, 4.5, ROT) + C(32, 43, 4, ROT),
  eis: P('M20 34h24L32 60Z', KRUSTE) + L('M26 35l9 17M38 35l-9 17') + P('M17 34C12 18 21 7 32 7s20 11 15 27c-3 4-6 1-8 0-3 3-5 4-7 0-3 4-5 3-7 0-3 3-6 3-8 0Z', ROSA) + L('M26 17h.1M35 14h.1M39 24h.1M28 26h.1'),
  tkgemuese: beutel(HIMMEL, C(25, 40, 5, GRUEN) + C(37, 37, 5, GRUEN) + C(34, 47, 5, ORANGE) + L('M32 20v9M28 22l8 5M36 22l-8 5')),
  pommes: L('M22 28V10M29 28V7M36 28V9M43 28V13') + P('M19 9h6v24h-6ZM27 6h6v24h-6ZM35 9h6v24h-6ZM42 13h5v20h-5Z', GELB) + P('M12 27c12 7 28 7 40 0l-5 31H17Z', ROT),
  nudeln: beutel(BLAU, P('M23 32l18-0-4 7 4 7H23l4-7Z', GELB) + L('M32 33v12')),
  spaghetti: G('rotate(32 32 32)', L('M24 4v56M28 3v58M32 4v56M36 3v58M40 4v56') + R(19, 25, 26, 14, 2, ROT)),
  reis: beutel(W, P('M19 34h26v14H19Z', ROT) + L('M27 41h.1M32 39h.1M37 42h.1M27 25h10')),
  mehl: P('M14 15h36v43H14Z', W) + P('M14 15l4-7h28l4 7Z', '#ece3cf') + P('M14 30h36v17H14Z', '#7cc0e8') + L('M32 44V33M32 37l-4-3M32 37l4-3M32 42l-4-3M32 42l4-3'),
  zucker: P('M14 15h36v43H14Z', ROSA) + P('M14 15l4-7h28l4 7Z', W) + R(21, 31, 10, 10, 1, W) + R(33, 31, 10, 10, 1, W) + R(27, 42, 10, 10, 1, W),
  dose: dose(ROT, P('M15 26c10 5 24 5 34 0v17c-10 5-24 5-34 0Z', W) + C(32, 38, 6, ROT)),
  mais: dose(GRUEN, P('M15 26c10 5 24 5 34 0v17c-10 5-24 5-34 0Z', GELB) + L('M22 34h.1M28 36h.1M34 36h.1M41 34h.1M25 40h.1M38 40h.1M32 42h.1')),
  oel: flasche('#d8d23c', W, GRUEN),
  essig: flasche('#8a3b2a', W, '#1c1633'),
  ketchup: flasche(ROT, W, W),
  senf: glas(GELB, ROT, R(14, 34, 36, 13, 0, W)),
  gewuerz: P('M19 22h26v32c0 3-2 5-5 5H24c-3 0-5-2-5-5Z', W) + P('M19 36h26v18c0 3-2 5-5 5H24c-3 0-5-2-5-5Z', '#d8503a') + P('M19 22c0-18 26-18 26 0Z', GRAU) + L('M27 16h.1M32 14h.1M37 16h.1'),
  suppe: P('M8 32h48c0 14-9 24-24 24S8 46 8 32Z', BLAU) + E(32, 32, 24, 6, ORANGE) + L('M24 20c-4-5 4-7 0-12M35 20c-4-5 4-7 0-12'),
  kaffee: beutel(DUNKEL, G('rotate(30 32 39)', E(32, 39, 8, 11, KRUSTE) + L('M32 28c-4 7 4 14 0 22'))),
  tee: L('M32 28c0-12 14-8 16-20') + R(42, 5, 13, 11, 1, ROT) + P('M19 28h26l5 8v22H14v-22Z', W) + P('M19 44h26v9H19Z', '#c06a32'),
  muesli: schachtel(ORANGE, '#d86a10', P('M17 38h20c0 8-4 12-10 12s-10-4-10-12Z', W) + L('M21 34h.1M27 32h.1M33 34h.1')),
  marmelade: glas(ROT, W, R(20, 32, 24, 14, 0, W) + C(32, 39, 4, ROT)),
  honig: glas('#ffb01f', GELB, P('M32 29l9 5v10l-9 5-9-5V34Z', GELB)),
  nuss: glas(DUNKEL, W, R(14, 32, 36, 14, 0, W) + E(32, 39, 6, 4.5, BRAUN)),
  schokolade: R(14, 7, 36, 50, 3, '#7a4326') + L('M14 19h36M14 31h36M32 7v24') + P('M14 32l6 4 6-4 6 4 6-4 6 4 6-4v22c0 2-1 3-3 3H17c-2 0-3-1-3-3Z', LILA),
  chips: beutel(ROT, G('rotate(-15 32 38)', E(32, 38, 12, 8, GELB) + L('M24 38c4-4 11-4 16-1'))),
  keks: C(32, 33, 23, KRUSTE) + [[24, 24], [39, 25], [31, 36], [43, 39], [22, 41]].map(a => C(a[0], a[1], 3.4, DUNKEL)).join(''),
  gummi: [[18, 42, ROT], [32, 30, GRUEN], [46, 42, GELB]].map(a => G(`translate(${a[0]} ${a[1]})`, C(-5, -13, 3, a[2]) + C(5, -13, 3, a[2]) + C(0, -8, 7.5, a[2]) + E(0, 5, 8, 9.5, a[2]))).join(''),
  wasser: flasche(HIMMEL, W, BLAU),
  cola: flasche('#54231b', ROT, ROT),
  limo: flasche('#ffb01f', W, ORANGE),
  wein: P('M27 5h10v16c0 5 6 6 6 14v20c0 3-2 4-4 4H25c-2 0-4-1-4-4V35c0-8 6-9 6-14Z', '#28563a') + R(27, 5, 10, 9, 1, '#a11f3a') + R(21, 37, 22, 13, 0, W),
  bier: P('M42 27h7c7 0 7 20 0 20h-7', W) + P('M14 20h28v34c0 3-2 5-5 5H19c-3 0-5-2-5-5Z', '#ffb01f') + P('M11 22c-3-7 4-11 8-9 3-7 13-7 16 0 8-3 13 5 9 10-3 3-6 1-8 0-3 5-8 4-10 0-4 4-12 4-15-1Z', W) + L('M22 34v16M34 34v16'),
  klopapier: P('M20 11h26v44H20Z', W) + E(20, 33, 9, 22, W) + E(20, 33, 3, 7, KRUSTE) + P('M46 11c8 2 11 11 11 22v26l-4-3-4 3-3-4Z', W) + L('M46 24h9M46 40h11'),
  taschentuch: P('M20 26c-3-14 6-10 9-19 6 8 12 1 15 8 3 6-2 8 0 11Z', W) + R(9, 26, 46, 29, 3, HIMMEL) + E(32, 29, 14, 3, BLAU),
  zahnpasta: G('rotate(-40 32 32)', P('M10 21l34 5v12l-34 5Z', W) + P('M16 22l12 2v16l-12 2Z', ROT) + R(44, 26, 9, 12, 2, BLAU)),
  shampoo: P('M18 24h28v30c0 3-2 5-5 5H23c-3 0-5-2-5-5Z', LILA) + R(26, 14, 12, 10, 1, W) + P('M22 6h20v8H22Z', W) + E(32, 41, 8, 9, W),
  seife: R(8, 29, 48, 25, 11, ROSA) + R(17, 36, 30, 11, 5, '#ffc3d0') + C(20, 18, 6, W) + C(33, 13, 4, W) + C(42, 21, 5, W),
  spray: P('M20 28h24v27c0 3-2 4-4 4H24c-2 0-4-1-4-4Z', GRUEN) + P('M26 18h12v10H26Z', W) + P('M18 8h24c4 0 6 3 6 6h-8v4H26v-4h-8Z', ROT) + L('M10 8h.1M10 13h.1M5 11h.1') + R(20, 38, 24, 11, 0, W),
  schwamm: P('M8 30l10-9h38v13l-10 9H8Z', GELB) + P('M8 43h38l10-9v7l-10 10H8Z', GRUEN) + L('M20 34h.1M30 37h.1M38 33h.1M29 27h.1M42 26h.1'),
  waschmittel: P('M12 22h24c0-12 16-12 16 2v31c0 3-2 4-4 4H16c-2 0-4-1-4-4Z', BLAU) + P('M40 25c0-6 6-6 6 0v9h-6Z', W) + R(17, 11, 13, 11, 2, ORANGE) + C(26, 43, 9, W),
  muellbeutel: P('M20 22c-17 14-15 36 0 36h24c15 0 17-22 0-36Z', '#5a6474') + P('M20 22c-5-8 0-14 6-9 3-7 9-7 12 0 6-5 11 1 6 9Z', '#7d8899') + L('M20 22h24M22 34c-3 5-4 9-3 14'),
  tierfutter: dose(ORANGE, C(32, 41, 5.5, W) + C(24, 34, 2.8, W) + C(30, 30, 2.8, W) + C(37, 31, 2.8, W) + C(41, 37, 2.8, W)),
  batterie: R(20, 14, 24, 45, 3, '#2d3350') + P('M20 14h24v13H20Z', ORANGE) + R(27, 7, 10, 7, 1, GRAU) + P('M34 31l-8 12h6l-2 10 8-13h-6Z', GELB),
  rasierer: G('rotate(35 32 32)', R(28, 22, 8, 38, 4, BLAU) + R(15, 9, 34, 14, 3, GRAU) + L('M19 14h26M19 18h26')),
  backpapier: G('rotate(-25 32 32)', P('M12 30h40v22l-5-3-5 3-5-3-5 3-5-3-5 3-5-3-5 3Z', W) + R(7, 19, 50, 14, 7, KRUSTE)),
  buerste: G('rotate(40 32 32)', R(29, 6, 7, 54, 3.5, GRUEN) + P('M18 8h11v18H18Z', W) + L('M18 14h11M18 20h11')),
  gluehbirne: P('M32 5c12 0 19 9 19 18 0 11-9 13-10 22H23c-1-9-10-11-10-22 0-9 7-18 19-18Z', '#ffe86b') + R(23, 45, 18, 12, 3, GRAU) + L('M23 51h18M27 44l-2-16 7 5 7-5-2 16'),
  blumen: L('M32 58V34M32 50l-9-6') + blatt(32, 52, 5) + [0, 72, 144, 216, 288].map(w => G(`rotate(${w} 32 24)`, E(32, 13, 6.5, 8.5, ROSA))).join('') + C(32, 24, 6, GELB),
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Unbekannte Produkte bekommen ein handgeschriebenes Schild.
function zeichnung(bild, name) {
  const innen = BILD[bild] || L('M32 44v16') + G('rotate(-4 32 28)', R(6, 10, 52, 35, 3, W)) +
    `<text x="32" y="35" text-anchor="middle" class="schildtext" transform="rotate(-4 32 28)">${esc([...String(name)].slice(0, 4).join(''))}</text>`;
  return `<svg class="z" viewBox="0 0 64 64" aria-hidden="true">${innen}</svg>`;
}
