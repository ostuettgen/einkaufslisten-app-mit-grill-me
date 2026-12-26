// Reine Rechenlogik ohne Oberfläche: Eingabe zerlegen, Produkte erkennen, Rhythmus und Laufweg lernen.
const TAG = 864e5;
const klein = s => s.toLowerCase().trim().replace(/\s+/g, ' ');
const stamm = s => klein(s).replace(/(en|n|e|s)$/, '');

// Echte Synonyme teilen sich einen Rhythmus; andere Namen im Katalog sind eigene Produkte.
const GLEICH = new Set('Apfel,Ei,Klopapier,WC-Papier,Karotten,Mohrrüben,Hack,Gehacktes,Zahncreme,Semmeln,Schrippen,H-Milch,Vollmilch,Pizza,TK-Pizza,Limo,Küchenpapier,Müllsäcke,Mülltüten,Spülitabs,Mayo,Sprudel,Mineralwasser,Toastbrot,Pilze,Pasta,Schoki,Weintrauben,Haferdrink,Konfitüre,TK-Gemüse'.split(',').map(klein));
const INDEX = new Map(), STAMM = new Map();
for (const k of KATALOG) for (const n of [k.name, ...k.auch]) { INDEX.set(klein(n), k); if (!STAMM.has(stamm(n))) STAMM.set(stamm(n), k); }
const LANG = [...INDEX.keys()].filter(n => n.length > 2).sort((a, b) => b.length - a.length);

function kennt(name) {
  const n = klein(name);
  let k = INDEX.get(n);
  if (k) return { k, kanon: klein(k.name) === n || GLEICH.has(n) ? k.name : name.trim() };
  k = STAMM.get(stamm(n));
  if (k) return { k, kanon: stamm(k.name) === stamm(n) || GLEICH.has(n) ? k.name : name.trim() };
  // Zusammensetzungen: "Bio-Milch", "Cherrytomaten", "Milch laktosefrei"
  const w = LANG.find(x => n.endsWith(x)) || LANG.find(x => n.startsWith(x + ' '));
  return { k: w ? INDEX.get(w) : null, kanon: name.trim() };
}

const EINHEIT = { kg: 'kg', kilo: 'kg', g: 'g', gr: 'g', gramm: 'g', l: 'l', liter: 'l', ml: 'ml', x: '', 'stück': '', stk: '', st: '',
  packung: 'Pck.', packungen: 'Pck.', pck: 'Pck.', pkg: 'Pck.', dose: 'Dosen', dosen: 'Dosen', flasche: 'Fl.', flaschen: 'Fl.', fl: 'Fl.',
  bund: 'Bund', kasten: 'Kästen', 'kästen': 'Kästen', becher: 'Becher', glas: 'Gläser', 'gläser': 'Gläser', netz: 'Netze', beutel: 'Beutel' };
const EINZAHL = { Dosen: 'Dose', 'Kästen': 'Kasten', 'Gläser': 'Glas', Netze: 'Netz' };
const EINHEITEN = ['', 'g', 'kg', 'ml', 'l', 'Pck.', 'Fl.', 'Dosen', 'Gläser', 'Becher', 'Bund', 'Kästen', 'Netze', 'Beutel'];
const WORTZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, 'fünf': 5, sechs: 6, zehn: 10 };
const ZAHL = '(\\d+(?:[.,]\\d+)?|' + Object.keys(WORTZAHL).sort((a, b) => b.length - a.length).join('|') + ')';
const EINH = '(' + Object.keys(EINHEIT).sort((a, b) => b.length - a.length).join('|') + ')';
const zahl = s => WORTZAHL[s.toLowerCase()] || parseFloat(s.replace(',', '.'));

const VORN = new RegExp('^' + ZAHL + '\\s*' + EINH + '\\.?\\s+(.+)$', 'i');
const VORN0 = new RegExp('^' + ZAHL + '\\s+(.+)$', 'i');
const HINTEN = new RegExp('^(.+?)\\s+' + ZAHL + '\\s*' + EINH + '?\\.?$', 'i');

function zerlege(text) {
  return text.split(/\n|;|,(?!\d)|(?<!\d),|\s+und\s+/i).map(s => s.trim()).filter(Boolean).map(s => {
    let m, n = null, e = '';
    if ((m = s.match(VORN))) { n = zahl(m[1]); e = EINHEIT[m[2].toLowerCase()]; s = m[3]; }
    else if ((m = s.match(VORN0))) { n = zahl(m[1]); s = m[2]; }
    else if ((m = s.match(HINTEN)) && /\d/.test(m[2])) { n = zahl(m[2]); e = m[3] ? EINHEIT[m[3].toLowerCase()] : ''; s = m[1]; }
    s = s.trim().slice(0, 60);
    return { name: s[0].toUpperCase() + s.slice(1), n: n > 0 ? Math.min(n, 9999) : null, e };
  });
}

const menge = (n, e) => !n || (n === 1 && !e) ? '' : String(n).replace('.', ',') + (e ? ' ' + (n === 1 && EINZAHL[e] || e) : '');
const schritt = (n, e, plus) => {
  const s = e === 'g' || e === 'ml' ? (n + plus > 100 ? 100 : 50) : e === 'kg' || e === 'l' ? .5 : 1;
  return Math.max(s, Math.round((n + plus * s) * 100) / 100);
};

const pid = name => 'p_' + klein(name).replace(/[^a-z0-9]/g, c => '-' + c.charCodeAt(0).toString(36)).slice(0, 150);

// Rhythmus: Schätzwert, der mit jedem Einkauf genauer wird.
function gekauft(p, wann) {
  if (p.last && wann - p.last < .75 * TAG) return { n: Math.max(1, p.n), last: Math.max(wann, p.last), schlaf: 0 };
  let every = p.every;
  if (p.last) { const d = (wann - p.last) / TAG; every = p.n < 2 ? (every + d) / 2 : every * .65 + d * .35; }
  return { every: Math.min(200, Math.max(1, Math.round(every * 10) / 10)), n: p.n + 1, last: wann, schlaf: 0 };
}
const nochDa = (p, jetzt) => ({ schlaf: jetzt + Math.max(1, p.every * (p.last ? .35 : .5)) * TAG, ...(p.last ? { every: Math.min(200, Math.round(p.every * 11) / 10) } : {}) });
function faelligkeit(p, jetzt, grundstock) {   // > 0: fällig, je größer desto dringender
  if (p.nie || p.schlaf > jetzt) return 0;
  if (!p.last) return grundstock ? .5 : 0;
  if (!p.bekannt && p.n < 2) return 0;       // Einmalkäufe nicht nachfragen
  const r = (jetzt - p.last) / (p.every * TAG);
  return r >= .9 ? r : 0;
}

// Laufweg: aus der Abhak-Reihenfolge. Erst zwei übereinstimmende Einkäufe verschieben eine Abteilung.
function lerneWeg(folge, stimmen, erledigt) {
  const zeiten = {};
  for (const i of erledigt) (zeiten[i.abt] ||= []).push(i.am);
  const besucht = Object.entries(zeiten).map(([a, t]) => [a, t.sort((x, y) => x - y)[t.length >> 1], t[0]]).sort((a, b) => a[1] - b[1]);
  const nichts = { folge, stimmen, gelernt: false, neu: null };
  if (besucht.length < 3) return nichts;
  const erste = besucht.map(b => b[2]).sort((a, b) => a - b);
  const luecken = erste.slice(1).map((t, i) => t - erste[i]).sort((a, b) => a - b);
  if (luecken[luecken.length >> 1] < 12e3) return nichts;   // gesammelt abgehakt, sagt nichts über den Weg
  const s = { ...stimmen };
  for (let i = 0; i < besucht.length; i++) for (let j = i + 1; j < besucht.length; j++) {
    const [a, b] = [besucht[i][0], besucht[j][0]], vor = a < b, key = vor ? a + '_' + b : b + '_' + a;
    s[key] = Math.max(-3, Math.min(3, (s[key] || 0) + (vor ? 1 : -1)));
  }
  const fuer = (a, b) => a < b ? s[a + '_' + b] || 0 : -(s[b + '_' + a] || 0);
  const da = new Set(besucht.map(b => b[0])), plaetze = folge.map((a, i) => da.has(a) ? i : -1).filter(i => i >= 0), teil = plaetze.map(i => folge[i]);
  let neu = null;
  for (let r = 0; r < teil.length; r++) for (let i = 0; i + 1 < teil.length; i++)
    if (fuer(teil[i + 1], teil[i]) >= 2) { neu = [teil[i + 1], teil[i]];[teil[i], teil[i + 1]] = neu; }
  const f = [...folge]; plaetze.forEach((p, i) => f[p] = teil[i]);
  return { folge: f, stimmen: s, gelernt: true, neu };
}
