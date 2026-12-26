const $ = id => document.getElementById(id);
const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
const jetzt = () => Date.now();
const ABTNAME = Object.fromEntries(ABT.map(a => [a[0], a[1]]));
const FOLGE = ABT.map(a => a[0]);
const LAEDEN = [{ id: 's1', name: 'Aldi' }, { id: 's2', name: 'Edeka' }];

/* ---------- Speicher: sofort lokal, danach ins Konto. Offene Änderungen überleben Funklöcher. ---------- */
let docs = {}, server = {}, offen = {}, uid = null, ort = null, bereit = false, nurHier = false, stoerung = '';
const SCHLUESSEL = 'marktgang1';
try { const c = JSON.parse(localStorage.getItem(SCHLUESSEL) || '{}'); server = c.server || {}; offen = c.offen || {}; uid = c.uid || null; } catch { }
let aktiv = null; try { aktiv = localStorage.getItem('marktgang-laden'); } catch { }

const angewandt = (basis, op) => op.weg ? null : op.voll ? op.voll : basis || op.teil.art ? { ...basis, ...op.teil } : null;
function mische() {
  docs = { ...server };
  for (const [id, op] of Object.entries(offen)) { const d = angewandt(server[id], op); if (d) docs[id] = d; else delete docs[id]; }
}
const EIGEN = !window.claude;   // eigene Adresse statt Claude: Daten liegen nur auf diesem Gerät
function merke() {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify({ uid, server, offen })); }
  catch { if (EIGEN) { stoerung = 'Dein Browser speichert gerade nichts. Einträge gehen beim Schließen verloren.'; zeigeKopf(); } }
}
function teil(id, felder) {
  const o = offen[id];
  docs[id] = { ...docs[id], ...felder };
  offen[id] = o && (o.voll || o.weg) ? { voll: { ...o.voll, ...felder } } : { teil: { ...(o && o.teil), ...felder } };
}
function voll(id, d) { docs[id] = d; offen[id] = { voll: d }; }
function weg(id) { delete docs[id]; offen[id] = { weg: 1 }; }

let sendet = false, wieder = null;
async function sende() {
  merke();
  if (nurHier) { for (const [id, op] of Object.entries(offen)) { const d = angewandt(server[id], op); if (d) server[id] = d; else delete server[id]; } offen = {}; merke(); return; }
  if (!ort || !bereit || sendet) return;
  sendet = true; clearTimeout(wieder);
  try {
    while (Object.keys(offen).length) {
      await Promise.all(Object.entries(offen).slice(0, 4).map(async ([id, op]) => {
        const d = angewandt(server[id], op);
        if (d) await ort.doc(id).set(d); else if (server[id] || op.weg) await ort.doc(id).delete();
        if (d) server[id] = d; else delete server[id];
        if (offen[id] === op) delete offen[id];
      }));
      merke();
    }
    if (stoerung) { stoerung = ''; zeigeKopf(); }
  } catch (e) {
    stoerung = e && e.code === 'quota_exceeded' ? 'Der Speicher ist voll. Neue Einträge bleiben vorerst nur auf diesem Gerät.' : 'Gerade keine Verbindung. Deine Änderungen werden nachgereicht.';
    zeigeKopf(); wieder = setTimeout(sende, 8000);
  } finally { sendet = false; }
}
addEventListener('online', sende);

async function verbinde() {
  const wacht = setTimeout(() => { if (!bereit) { stoerung = 'Dein Konto antwortet noch nicht. Du kannst schon loslegen.'; zeigeKopf(); } }, 10000);
  let db = null, id = null;
  try { const [d, u] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); db = d; id = u && await u.id(); } catch { }
  if (!db || !id) {
    clearTimeout(wacht); nurHier = true; bereit = true;
    stoerung = EIGEN ? '' : 'Deine Liste liegt nur auf diesem Gerät, weil gerade kein Konto verbunden ist.'; sende(); aufraeumenWennAlt(); zeige(); return;
  }
  if (uid && uid !== id) { server = {}; offen = {}; mische(); zeige(); }
  uid = id; ort = db.collection('data/users/' + id);
  ort.onSnapshot(s => {
    if (s.metadata.fromCache && (bereit || Object.keys(server).length)) return;
    const vorher = JSON.stringify(docs);
    server = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    mische();
    if (!s.metadata.fromCache) {
      clearTimeout(wacht);
      const erstes = !bereit; bereit = true; if (erstes) { stoerung = ''; aufraeumenWennAlt(); zeigeKopf(); }
      sende();
    }
    if (JSON.stringify(docs) !== vorher) zeige();
  }, () => { clearTimeout(wacht); stoerung = 'Die Verbindung zum Konto ist weg. Lade die Seite neu, sobald du wieder Netz hast.'; ort = null; zeigeKopf(); });
}

/* ---------- Abfragen ---------- */
const laeden = () => docs.laeden?.liste || LAEDEN;
const laden = () => laeden().find(l => l.id === aktiv) || laeden()[0];
const dinge = (l = laden().id) => Object.entries(docs).filter(([, d]) => d.art === 'i' && (d.laden === l || (l === laeden()[0].id && !laeden().some(x => x.id === d.laden)))).map(([id, d]) => ({ id, ...d }));
const folge = (l = laden().id) => { const f = (docs['weg_' + l]?.folge || []).filter(a => ABTNAME[a]); return [...f, ...FOLGE.filter(a => !f.includes(a))]; };
function produkt(name) {
  const { k, kanon } = kennt(name), d = docs[pid(kanon)];
  return { name: kanon, abt: k ? k.abt : 'sonst', every: k ? k.tage : 14, last: 0, n: 0, schlaf: 0, nie: false, bekannt: !!k, bild: k?.bild, ...d };
}
function produktTeil(name, felder) {
  const p = produkt(name), id = pid(p.name);
  if (docs[id]) teil(id, felder);
  else voll(id, { art: 'p', name: p.name, abt: p.abt, every: p.every, last: 0, n: 0, schlaf: 0, nie: false, laden: laden().id, ...felder });
}
const bildVon = name => zeichnung(kennt(name).k?.bild, name);
const suche = (name, l) => { const k = kennt(name).kanon; return dinge(l).find(i => kennt(i.name).kanon === k); };
function faellige() {
  const t = jetzt();   // gilt für alle Läden: Was zu Hause fehlt, hängt nicht am Laden
  const auf = new Set(Object.values(docs).filter(d => d.art === 'i').map(d => pid(kennt(d.name).kanon)));
  const namen = new Set(Object.values(docs).filter(d => d.art === 'p').map(d => d.name));
  const grund = new Set(GRUNDSTOCK);
  return [...new Set([...namen, ...grund])].filter(n => !auf.has(pid(n))).map(n => { const p = produkt(n); return { ...p, r: faelligkeit(p, t, grund.has(n)) }; }).filter(p => p.r > 0).sort((a, b) => b.r - a.r).slice(0, 14);
}

/* ---------- Handlungen mit Rückgängig ---------- */
let mUhr;
function melde(text, zurueck) {
  const m = $('meldung'); m.textContent = ''; m.append(Object.assign(document.createElement('span'), { textContent: text }));
  if (zurueck) { const b = document.createElement('button'); b.textContent = 'Rückgängig'; b.onclick = () => { zurueck(); m.classList.remove('an'); }; m.append(b); }
  m.classList.add('an'); clearTimeout(mUhr); mUhr = setTimeout(() => m.classList.remove('an'), 5500);
}
function tu(fn) {
  const vorher = { ...docs }; const text = fn();
  const ids = [...new Set([...Object.keys(vorher), ...Object.keys(docs)])].filter(i => vorher[i] !== docs[i]);
  const zurueck = () => { for (const i of ids) { if (vorher[i]) voll(i, vorher[i]); else weg(i); } zeige(); sende(); };
  zeige(); sende();
  if (text) melde(text, zurueck);
  return zurueck;
}
let zaehler = 0;
function lege(name, n, e, l = laden().id) {
  const da = suche(name, l), p = produkt(name);
  if (p.nie) produktTeil(name, { nie: false });
  if (da) {
    if (da.done || da.fehlt) teil(da.id, { done: false, fehlt: false, n: n || 1, e: e || '' });
    else if (n && (da.e || '') === (e || '')) teil(da.id, { n: Math.round((da.n + n) * 100) / 100 });
    else if (n) teil(da.id, { n, e: e || '' });
    else return 'schon';
    return 'mehr';
  }
  voll('i_' + jetzt().toString(36) + (zaehler++).toString(36) + Math.random().toString(36).slice(2, 5),
    { art: 'i', name, abt: p.abt, laden: l, n: n || 1, e: e || '', done: false, am: 0, fehlt: false, t: jetzt() + zaehler / 1000 });
  return 'neu';
}
function trageEin(teile) {
  if (!teile.length) return;
  tu(() => {
    const r = teile.map(x => [x.name, lege(x.name, x.n, x.e)]);
    if (r.length > 1) return r.length + ' Sachen eingetragen';
    const auch = r[0][1] === 'neu' && laeden().find(l => l.id !== laden().id && suche(r[0][0], l.id));
    if (auch) return `Notiert: ${r[0][0]}. Steht auch bei ${auch.name}`;
    return { neu: 'Notiert: ', mehr: 'Menge angepasst: ', schon: 'Schon auf der Liste: ' }[r[0][1]] + r[0][0];
  });
}

const gesetzt = new Set(); let setzUhr;   // Abgehaktes rutscht erst nach einer kurzen Pause ans Ende
function hake(id) {
  const d = docs[id]; if (!d) return;
  const an = !d.done;
  gesetzt.delete(id);
  tu(() => { teil(id, { done: an, am: an ? jetzt() : 0, fehlt: false }); return an ? 'Im Korb: ' + d.name : ''; });
  clearTimeout(setzUhr); setzUhr = setTimeout(() => { for (const i of dinge()) if (i.done) gesetzt.add(i.id); zeige(); }, 1400);
}
const fehlt = id => tu(() => { teil(id, { fehlt: true, done: false, am: 0 }); return 'Fürs nächste Mal gemerkt: ' + docs[id].name; });

function raeumeAuf(l) {
  return tu(() => {
    const alle = dinge(l), fertig = alle.filter(i => i.done);
    if (!fertig.length) return '';
    for (const i of fertig) { produktTeil(i.name, { ...gekauft(produkt(i.name), i.am), laden: l, abt: i.abt }); weg(i.id); }
    for (const i of alle) if (i.fehlt) teil(i.id, { fehlt: false });
    const w = docs['weg_' + l] || {}, r = lerneWeg(folge(l), w.stimmen || {}, fertig);
    if (r.gelernt) voll('weg_' + l, { art: 'w', folge: r.folge, stimmen: r.stimmen, touren: (w.touren || 0) + 1 });
    return r.neu ? `Eingeräumt. Neu im Laufweg: ${ABTNAME[r.neu[0]]} vor ${ABTNAME[r.neu[1]]}` : fertig.length === 1 ? 'Eingeräumt: ' + fertig[0].name : fertig.length + ' Sachen eingeräumt';
  });
}
// Der fertige Bon wird abgerissen, darunter druckt der nächste.
function reisseAb() {
  if (!ruhig.matches) {
    const alt = $('bon'), r = alt.getBoundingClientRect(), k = alt.cloneNode(true);
    k.removeAttribute('id'); k.className = 'abriss'; k.inert = true; k.setAttribute('aria-hidden', 'true');
    for (const e of k.querySelectorAll('[id]')) { e.classList.add('k-' + e.id); e.removeAttribute('id'); }
    for (const e of k.querySelectorAll('[data-k]')) e.removeAttribute('data-k');
    k.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px`;
    document.body.append(k);
    k.animate([{ transform: 'none' }, { transform: 'translateY(14px) rotate(-1.5deg)', offset: .25 }, { transform: 'translate(-12vw,110vh) rotate(-13deg)' }], { duration: 800, easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.finally(() => k.remove());
  }
  raeumeAuf(laden().id); scrollTo(0, 0);
  if (!ruhig.matches) $('bon').animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 900, easing: 'steps(14)' });
}
function aufraeumenWennAlt() {
  for (const l of laeden()) { const f = dinge(l.id).filter(i => i.done); if (f.length && jetzt() - Math.max(...f.map(i => i.am)) > 4 * 36e5) raeumeAuf(l.id); }
}

/* ---------- Anzeige ---------- */
const HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-12"/></svg>';
const PUNKTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="19" cy="12" r="2.3"/></svg>';
const sachen = n => n === 1 ? 'Eine Sache' : n + ' Sachen';
function zeigeKopf() {
  $('laeden').innerHTML = laeden().map(l => `<button data-laden="${esc(l.id)}" ${l.id === laden().id ? 'aria-current="true"' : ''}>${esc(l.name)}</button>`).join('') + '<button class="mehr" data-weg>Laufweg</button>';
  const a = dinge(), offene = a.filter(i => !i.done && !i.fehlt).length, fertig = a.filter(i => i.done).length;
  $('titel').textContent = laden().name;
  $('datum').innerHTML = `<span>${new Date().toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })}</span><b>${offene ? offene + ' offen' : fertig ? 'Alles im Korb' : 'Noch leer'}</b>`;
  $('unter').textContent = stoerung; $('unter').hidden = !stoerung;
  const f = fertig ? [] : faellige(), erst = !Object.values(docs).some(d => d.art === 'p');
  $('einladung').innerHTML = f.length ? `<button data-check>${bildVon(f[0].name)}<span>${erst ? 'Kurz nachsehen, was zu Hause fehlt' : f.length === 1 ? 'Vielleicht bald alle: ' + esc(f[0].name) : f.length + ' Sachen gehen vielleicht aus. Nachsehen'}</span></button>` : '';
}
// Strichcode aus den Einträgen: Jeder gescannte Eintrag druckt seine Striche.
function strichcode(a) {
  return `<div class="code" aria-hidden="true">${a.map(i => {
    let h = 7; for (const c of i.name) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return `<span class="${i.done ? 'da' : ''}">${[0, 1, 2, 3].map(n => `<i style="flex-grow:${1 + (h >>> n * 3) % 3};margin-right:${1 + (h >>> n * 2 + 5) % 3}px"></i>`).join('')}</span>`;
  }).join('')}</div>`;
}
const zeile = i => `<div class="zeile ${i.done ? 'fertig' : ''}" data-k="${i.id}"><span class="weg">Gibt’s nicht</span><div class="vorn">
<button class="haken" id="h${i.id}" data-hake="${i.id}" aria-pressed="${!!i.done}">${bildVon(i.name)}<b>${esc(i.name)}</b><span class="punkte"></span><span class="preis">${esc(menge(i.n, i.e) || '1')}</span></button>
<button class="mehr3" id="m${i.id}" data-blatt="${i.id}" aria-label="${esc(i.name)} bearbeiten">${PUNKTE}</button></div></div>`;
function zeigeListe() {
  const a = dinge(), da = a.filter(i => !i.fehlt), weg = a.filter(i => i.fehlt);
  const unten = i => i.done && gesetzt.has(i.id) ? 1 : 0;
  let h = folge().map(abt => {
    const s = da.filter(i => i.abt === abt).sort((x, y) => unten(x) - unten(y) || x.t - y.t); if (!s.length) return '';
    const o = s.filter(i => !i.done).length;
    return `<section class="band"><h2>${ABTNAME[abt]}<small>${o ? 'noch ' + o : 'erledigt'}</small></h2>${s.map(zeile).join('')}</section>`;
  }).join('');
  if (weg.length) h += `<section class="band"><h2>Gab’s nicht</h2><p class="klein">Bleibt für den nächsten Einkauf stehen.</p>${weg.map(zeile).join('')}</section>`;
  if (!a.length) h = `<div class="leer"><h2>Leerer Bon</h2>Schreib unten rein, was du brauchst, gern mehreres auf einmal. Oder nimm es dir aus dem Regal.</div>`;
  else {
    const n = da.filter(i => i.done).length, reihe = folge();
    h += `<div class="summe"><span>Gescannt</span><b>${n} von ${da.length}</b></div>${strichcode([...da].sort((x, y) => reihe.indexOf(x.abt) - reihe.indexOf(y.abt) || x.t - y.t))}`;
  }
  if (a.some(i => i.done)) h += `<div id="schluss"><button class="knopf" data-fertig>Einkauf fertig</button><span>${da.some(i => !i.done) ? 'Reißt den Bon ab. Offenes kommt auf den nächsten.' : 'Reißt den Bon ab.'}</span></div>`;
  $('liste').innerHTML = h;
}
function zeige() {
  const alt = {}, fokus = document.activeElement?.id, bew = !ruhig.matches && !document.querySelector('dialog[open]');
  const haken = bew && Object.fromEntries([...document.querySelectorAll('.zeile')].map(e => [e.dataset.k, e.classList.contains('fertig')]));
  if (bew) for (const e of document.querySelectorAll('[data-k]')) alt[e.dataset.k] = e.getBoundingClientRect();
  zeigeKopf(); zeigeListe();
  if (fokus && /^[hm]i_/.test(fokus)) $(fokus)?.focus({ preventScroll: true });
  if (!bew) return;
  for (const e of document.querySelectorAll('[data-k]')) {
    const v = alt[e.dataset.k], n = e.getBoundingClientRect();
    if (!v) e.animate([{ transform: 'translateY(-26px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    else if (Math.abs(v.top - n.top) + Math.abs(v.left - n.left) > 1 && Math.abs(v.top - n.top) < 1200) e.animate([{ transform: `translate(${v.left - n.left}px,${v.top - n.top}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (haken[e.dataset.k] === false && e.classList.contains('fertig')) {
      e.querySelector('b').animate([{ backgroundSize: '0 4px' }, { backgroundSize: '100% 4px' }], { duration: 280 });
      e.animate([{ top: '0', opacity: 1 }, { top: '100%', opacity: 1, offset: .9 }, { top: '100%', opacity: 0 }], { duration: 360, easing: 'ease-in-out', pseudoElement: '::after' });
    }
  }
}

/* ---------- Eingabe und Vorschläge ---------- */
const feld = $('feld');
const letztes = () => { const t = feld.value, m = t.match(/^([\s\S]*(?:\n|;|,(?!\d)|\sund\s))?([\s\S]*)$/i); return [m[1] || '', m[2].trim()]; };
function haeufig() {
  const eig = Object.values(docs).filter(d => d.art === 'p' && d.n > 0 && !d.nie).sort((a, b) => b.n - a.n || b.last - a.last).map(d => d.name);
  return [...new Set([...eig, ...GRUNDSTOCK, 'Tomaten', 'Joghurt', 'Salat', 'Paprika', 'Wasser', 'Brötchen', 'Reis', 'Schokolade', 'Hackfleisch', 'Gurke', 'Müsli', 'Tee'])];
}
function schlageVor() {
  const [, l] = letztes(); let namen = [];
  if (l) {
    const w = klein(zerlege(l)[0]?.name || '');
    if (w.length) {
      const alle = [...new Set([...haeufig(), ...Object.values(docs).filter(d => d.art === 'p').map(d => d.name), ...KATALOG.flatMap(k => [k.name, ...k.auch])])];
      namen = [...alle.filter(n => klein(n).startsWith(w)), ...(w.length > 2 ? alle.filter(n => klein(n).indexOf(w) > 0) : [])].slice(0, 8);
    }
  } else if (document.activeElement === feld) namen = haeufig().filter(n => !suche(n)).slice(0, 10);
  $('vorschlaege').innerHTML = namen.map(n => `<button type="button" data-vor="${esc(n)}">${bildVon(n)}${esc(n)}</button>`).join('');
  $('vorschlaege').scrollLeft = 0;
}
feld.addEventListener('input', schlageVor); feld.addEventListener('focus', schlageVor);
feld.addEventListener('blur', () => setTimeout(() => { if (!feld.value && document.activeElement !== feld) $('vorschlaege').innerHTML = ''; }, 150));
$('vorschlaege').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') e.preventDefault(); });
$('vorschlaege').addEventListener('click', e => {
  const b = e.target.closest('[data-vor]'); if (!b) return;
  const [vor, l] = letztes(), z = l ? zerlege(l)[0] : {};
  feld.value = ''; feld.focus(); trageEin([...zerlege(vor), { name: b.dataset.vor, n: z.n, e: z.e }]); schlageVor();
});
$('neu').addEventListener('submit', e => { e.preventDefault(); const t = zerlege(feld.value); feld.value = ''; feld.focus(); trageEin(t); schlageVor(); });

/* ---------- Tippen und Wischen in der Liste ---------- */
let wisch = null, geradeGewischt = 0;
$('liste').addEventListener('pointerdown', e => { const z = e.target.closest('.zeile'); if (z && e.button === 0) wisch = { z, x: e.clientX, y: e.clientY, d: 0, id: e.pointerId }; });
addEventListener('pointermove', e => {
  if (!wisch || e.pointerId !== wisch.id) return;
  const dx = e.clientX - wisch.x;
  if (!wisch.an) { if (dx > -12 || Math.abs(e.clientY - wisch.y) > -dx) return; wisch.an = true; wisch.z.classList.add('zieht'); }
  wisch.d = Math.min(0, dx); wisch.z.querySelector('.vorn').style.transform = `translateX(${Math.max(-150, wisch.d)}px)`;
});
function wischEnde(e) {
  if (!wisch) return; const w = wisch; wisch = null; if (!w.an) return;
  geradeGewischt = jetzt(); w.z.classList.remove('zieht'); w.z.querySelector('.vorn').style.transform = '';
  if (e.type === 'pointerup' && w.d < -90 && docs[w.z.dataset.k] && !docs[w.z.dataset.k].fehlt) fehlt(w.z.dataset.k);
}
addEventListener('pointerup', wischEnde); addEventListener('pointercancel', wischEnde);
$('liste').addEventListener('click', e => {
  if (jetzt() - geradeGewischt < 250) return;
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.hake) hake(b.dataset.hake);
  else if (b.dataset.blatt) oeffneBlatt(b.dataset.blatt);
  else if ('fertig' in b.dataset) reisseAb();
});
document.addEventListener('click', e => {
  const b = e.target.closest('#kopf button, #einladung button'); if (!b) return;
  if (b.dataset.laden) { aktiv = b.dataset.laden; try { localStorage.setItem('marktgang-laden', aktiv); } catch { } zeige(); }
  else if ('weg' in b.dataset) oeffneLaden();
  else if ('check' in b.dataset) starteCheck();
});

function auf(d) { d.showModal(); d.scrollTop = 0; d.querySelector('h2')?.focus({ preventScroll: true }); }
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-zu]')) d.close(); });
  d.addEventListener('close', () => { zeige(); schlageVor(); });
}

/* ---------- Eintrag bearbeiten ---------- */
let bid = null;
function oeffneBlatt(id) { bid = id; maleBlatt(); auf($('blatt')); }
function maleBlatt() {
  const i = docs[bid]; if (!i) return $('blatt').close(); const p = produkt(i.name);
  $('blatt').innerHTML = `<div class="kante"><h2 tabindex="-1">Eintrag ändern</h2><button class="zu" data-zu>Fertig</button></div><div class="inhalt">
<div class="gross">${bildVon(i.name)}<label style="flex:1;margin:0" for="bname">Name<input class="eing" id="bname" maxlength="60" value="${esc(i.name)}"></label></div>
<div class="reihe"><div><label style="margin-bottom:4px">Menge</label><div class="stufen"><button data-m="-1" aria-label="Weniger">−</button><output id="bmenge">${String(i.n).replace('.', ',')}</output><button data-m="1" aria-label="Mehr">+</button></div></div>
<label for="beinheit">Einheit<select class="eing" id="beinheit">${EINHEITEN.map(e => `<option value="${e}" ${e === i.e ? 'selected' : ''}>${e || 'Stück'}</option>`).join('')}</select></label></div>
<div class="reihe"><label for="babt">Abteilung<select class="eing" id="babt">${ABT.map(a => `<option value="${a[0]}" ${a[0] === i.abt ? 'selected' : ''}>${esc(a[1])}</option>`).join('')}</select></label>
<label for="bladen">Laden<select class="eing" id="bladen">${laeden().map(l => `<option value="${esc(l.id)}" ${l.id === i.laden ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></label></div>
<label for="btage">Geht aus nach etwa … Tagen<input class="eing" id="btage" type="number" inputmode="numeric" min="1" max="200" value="${Math.round(p.every)}"></label>
<p class="klein">${p.n > 1 ? `Gelernt aus ${p.n} Einkäufen.` : p.bekannt ? 'Noch geschätzt. Wird mit jedem Einkauf genauer.' : 'Danach frage ich erst, wenn du es zweimal gekauft hast.'}</p>
<div class="taten"><button class="knopf hell" data-t="fehlt">${i.fehlt ? 'Doch wieder suchen' : 'Gibt’s nicht'}</button><button class="knopf hell" data-t="weg">Löschen</button></div></div>`;
}
$('blatt').addEventListener('click', e => {
  const b = e.target.closest('button'), i = docs[bid]; if (!b || !i) return;
  if (b.dataset.m) { const n = schritt(i.n, i.e, +b.dataset.m); teil(bid, { n }); $('bmenge').textContent = String(n).replace('.', ','); sende(); }
  else if (b.dataset.t === 'fehlt') { $('blatt').close(); if (i.fehlt) tu(() => { teil(bid, { fehlt: false }); }); else fehlt(bid); }
  else if (b.dataset.t === 'weg') { $('blatt').close(); tu(() => { weg(bid); return 'Gelöscht: ' + i.name; }); }
});
$('blatt').addEventListener('change', e => {
  const v = e.target.value, i = docs[bid]; if (!i) return;
  switch (e.target.id) {
    case 'bname': if (v.trim()) { const name = v.trim(); teil(bid, { name, abt: kennt(name).k ? produkt(name).abt : i.abt }); } break;
    case 'beinheit': teil(bid, { e: v, n: (v === 'g' || v === 'ml') && i.n < 50 ? 500 : v !== 'g' && v !== 'ml' && i.n >= 50 ? 1 : i.n }); break;
    case 'babt': teil(bid, { abt: v }); produktTeil(i.name, { abt: v }); break;
    case 'bladen': teil(bid, { laden: v }); break;
    case 'btage': produktTeil(i.name, { every: Math.min(200, Math.max(1, +v || 7)) }); break;
  }
  sende(); maleBlatt(); $(e.target.id)?.focus();
});
$('blatt').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'bname') { e.preventDefault(); e.target.blur(); $('blatt').close(); } });

/* ---------- Regal ---------- */
let regalAbt = 'oft';
$('regalauf').onclick = () => { feld.blur(); $('regal').innerHTML = `<div class="kante"><h2 id="regalh" tabindex="-1">Aus dem Regal</h2><button class="zu" data-zu>Fertig</button><div id="wahl">${[['oft', 'Häufig'], ...ABT.filter(a => a[0] !== 'sonst')].map(a => `<button data-r="${a[0]}">${esc(a[1])}</button>`).join('')}</div></div><div class="inhalt"><div class="brett" id="brett"></div></div>`; maleRegal(); auf($('regal')); };
function maleRegal() {
  const eig = Object.values(docs).filter(d => d.art === 'p');
  const namen = regalAbt === 'oft' ? haeufig().slice(0, 48) : [...new Set([...eig.filter(d => d.abt === regalAbt && d.n > 0).sort((a, b) => b.n - a.n).map(d => d.name), ...KATALOG.filter(k => k.abt === regalAbt).map(k => k.name)])];
  for (const b of $('wahl').children) b.setAttribute('aria-pressed', b.dataset.r === regalAbt);
  $('brett').innerHTML = namen.map(n => { const i = suche(n); return `<button data-p="${esc(n)}" aria-pressed="${!!i && !i.done}">${bildVon(n)}${esc(n)}<i>${HAKEN}</i></button>`; }).join('');
}
$('regal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.r) { regalAbt = b.dataset.r; maleRegal(); $('regal').scrollTop = 0; b.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  else if (b.dataset.p) {
    const i = suche(b.dataset.p), an = b.getAttribute('aria-pressed') !== 'true';
    if (an) lege(b.dataset.p); else if (i) weg(i.id);
    b.setAttribute('aria-pressed', an); sende();
  }
});

/* ---------- Läden und Laufweg ---------- */
const PFEIL = d => `<svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function oeffneLaden() { maleLaden(); auf($('laden')); }
function maleLaden() {
  const l = laden(), w = docs['weg_' + l.id], f = folge();
  $('laden').innerHTML = `<div class="kante"><h2 id="ladenh" tabindex="-1">Laufweg</h2><button class="zu" data-zu>Fertig</button></div><div class="inhalt">
<label for="lname" style="margin-top:0">Name des Ladens<input class="eing" id="lname" maxlength="30" value="${esc(l.name)}"></label>
<p class="klein">Zieh die Abteilungen in die Reihenfolge, in der du durchläufst. ${w?.touren ? `Aus ${w.touren === 1 ? 'einem Einkauf' : w.touren + ' Einkäufen'} mitgelernt.` : 'Hakst du direkt am Regal ab, lerne ich deinen Weg mit.'}</p>
<ul id="weg">${f.map((a, i) => `<li data-a="${a}"><div class="griff"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M5 16h14"/></svg></div><span>${esc(ABTNAME[a])}</span><button class="pfeil" data-s="-1" aria-label="${esc(ABTNAME[a])} nach oben" ${i ? '' : 'disabled'}>${PFEIL('M6 15l6-6 6 6')}</button><button class="pfeil" data-s="1" aria-label="${esc(ABTNAME[a])} nach unten" ${i < f.length - 1 ? '' : 'disabled'}>${PFEIL('M6 9l6 6 6-6')}</button></li>`).join('')}</ul>
<div class="taten">${laeden().length < 4 ? '<button class="knopf hell" data-l="neu">Weiterer Laden</button>' : ''}${laeden().length > 1 ? '<button class="knopf hell" data-l="weg">Diesen Laden entfernen</button>' : ''}</div>
${EIGEN ? `<h2 style="font-size:20px;margin-top:30px">Sicherung</h2><p class="klein">Deine Daten liegen nur auf diesem Gerät. Speichere ab und zu eine Sicherung, zum Beispiel vor einem Handywechsel.</p>
<div class="taten"><button class="knopf hell" data-l="sichern">Sicherung speichern</button><button class="knopf hell" data-l="holen">Sicherung einspielen</button></div><input type="file" id="sicherung" accept=".json,application/json" hidden>` : ''}</div>`;
}
const wegSpeichern = f => { const w = docs['weg_' + laden().id] || {}; voll('weg_' + laden().id, { art: 'w', folge: f, stimmen: {}, touren: w.touren || 0 }); sende(); };
$('laden').addEventListener('change', e => {
  if (e.target.id !== 'lname' || !e.target.value.trim()) return;
  voll('laeden', { art: 's', liste: laeden().map(l => l.id === laden().id ? { ...l, name: e.target.value.trim() } : l) }); sende();
});
$('laden').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.s) {
    const f = folge(), a = b.closest('li').dataset.a, i = f.indexOf(a), j = i + +b.dataset.s;
    [f[i], f[j]] = [f[j], f[i]]; wegSpeichern(f); maleLaden(); const n = document.querySelector(`#weg [data-a="${a}"] [data-s="${b.dataset.s}"]`); (n.disabled ? n.parentNode.querySelector('.pfeil:not(:disabled)') : n).focus();
  } else if (b.dataset.l === 'neu') {
    const id = 's' + jetzt().toString(36); voll('laeden', { art: 's', liste: [...laeden(), { id, name: 'Neuer Laden' }] });
    aktiv = id; try { localStorage.setItem('marktgang-laden', id); } catch { } sende(); maleLaden(); $('lname').focus(); $('lname').select();
  } else if (b.dataset.l === 'sichern') {
    const a = document.createElement('a'), d = new Date(), z = n => String(n).padStart(2, '0');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'marktgang', docs })], { type: 'application/json' }));
    a.download = `marktgang-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  } else if (b.dataset.l === 'holen') { $('sicherung').click();
  } else if (b.dataset.l === 'weg') {
    const l = laden(); $('laden').close();
    tu(() => {
      const rest = laeden().filter(x => x.id !== l.id); for (const i of dinge(l.id)) teil(i.id, { laden: rest[0].id });
      voll('laeden', { art: 's', liste: rest }); aktiv = rest[0].id; return `${l.name} entfernt, Einträge stehen jetzt bei ${rest[0].name}`;
    });
  }
});
// Nur Einträge übernehmen, deren Felder zur App passen: Die Datei kann von überall kommen.
function pruefeSicherung(j) {
  if (j?.app !== 'marktgang' || !j.docs || typeof j.docs !== 'object') return null;
  const text = v => typeof v === 'string' && v.length > 0 && v.length <= 60, zahlen = (d, ...f) => f.every(k => Number.isFinite(d[k]));
  const gut = {
    i: (id, d) => /^i_[a-z0-9]+$/.test(id) && text(d.name) && ABTNAME[d.abt] && text(d.laden) && typeof d.e === 'string' && zahlen(d, 'n', 'am', 't'),
    p: (id, d) => /^p_[a-z0-9-]+$/.test(id) && text(d.name) && ABTNAME[d.abt] && zahlen(d, 'every', 'last', 'n', 'schlaf'),
    w: (id, d) => /^weg_[a-z0-9]+$/.test(id) && Array.isArray(d.folge) && d.stimmen && typeof d.stimmen === 'object',
    s: (id, d) => id === 'laeden' && Array.isArray(d.liste) && d.liste.length > 0 && d.liste.every(l => /^s[a-z0-9]+$/.test(l?.id) && text(l.name)),
  };
  return Object.entries(j.docs).filter(([id, d]) => d && Object.hasOwn(gut, d.art) && gut[d.art](id, d));
}
$('laden').addEventListener('change', async e => {
  if (e.target.id !== 'sicherung' || !e.target.files[0]) return;
  let neu = null; try { neu = pruefeSicherung(JSON.parse(await e.target.files[0].text())); } catch { }
  $('laden').close();
  if (!neu) return melde('Das ist keine Sicherung von Marktgang');
  tu(() => { for (const id of Object.keys(docs)) weg(id); for (const [id, d] of neu) voll(id, d); return 'Sicherung eingespielt'; });
});
let zug = null;
$('laden').addEventListener('pointerdown', e => { const g = e.target.closest('.griff'); if (!g) return; e.preventDefault(); g.setPointerCapture(e.pointerId); zug = g.closest('li'); zug.classList.add('zieht'); });
$('laden').addEventListener('pointermove', e => {
  if (!zug) return; const v = zug.previousElementSibling, n = zug.nextElementSibling, mitte = x => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; };
  const ziel = v && e.clientY < mitte(v) ? v : n && e.clientY > mitte(n) ? n : null; if (!ziel) return;
  // Den Nachbarn umsetzen, nicht das gegriffene Element, sonst verliert der Finger den Griff.
  if (ziel === v) zug.after(v); else zug.before(n);
});
const zugEnde = () => { if (!zug) return; zug.classList.remove('zieht'); zug = null; wegSpeichern([...$('weg').children].map(l => l.dataset.a)); maleLaden(); };
$('laden').addEventListener('pointerup', zugEnde); $('laden').addEventListener('pointercancel', zugEnde);

/* ---------- Check vor dem Einkauf ---------- */
let ck = null;
function starteCheck() { ck = { karten: faellige(), i: 0, zurueck: [], dazu: [] }; $('check').innerHTML = '<div class="kante"><h2 id="checkh" tabindex="-1"></h2><button class="zu" data-zu>Schließen</button></div><div id="stapel"></div><div id="urteil"></div>'; maleCheck(); auf($('check')); }
const tage = d => d < 1 ? 'heute' : d < 2 ? 'gestern' : `vor ${Math.floor(d)} Tagen`;
const grund = p => p.last ? `Zuletzt ${tage((jetzt() - p.last) / TAG)} gekauft,<br>hält bei dir etwa ${Math.round(p.every)} ${Math.round(p.every) === 1 ? 'Tag' : 'Tage'}` : 'Noch genug zu Hause?';
function maleCheck() {
  const rest = ck.karten.slice(ck.i, ck.i + 3), n = ck.karten.length - ck.i;
  $('checkh').textContent = n ? (n === 1 ? 'Letzte Karte' : 'Noch ' + n + ' Karten') : '';
  $('stapel').innerHTML = rest.length ? rest.map((p, j) => `<div class="karte" style="z-index:${3 - j};transform:translateY(${-j * 13}px) scale(${1 - j * .05}) rotate(${[0, 2.5, -2][j]}deg)"><em class="nein">Brauche ich</em><em class="ja">Noch da</em>${bildVon(p.name)}<b>${esc(p.name)}</b><p>${grund(p)}</p></div>`).join('')
    : `<div id="fertigbild"><div class="korb">${ck.dazu.map(bildVon).join('')}</div><h2>${ck.dazu.length ? sachen(ck.dazu.length) + ' dazu' : 'Alles noch da'}</h2><p>${ck.dazu.length ? 'Steht jetzt auf deiner Liste.' : 'Dann brauchst du nur, was schon auf der Liste steht.'}</p></div>`;
  $('urteil').innerHTML = rest.length ? `<button class="knopf hell" data-u="da">Noch da</button><button class="knopf ja" data-u="los">Brauche ich</button><button class="zu" data-u="zurueck" ${ck.i ? '' : 'disabled style="visibility:hidden"'}>Zurück</button><button class="zu" data-u="nie">Kaufe ich nie</button>`
    : `<button class="knopf ja" data-zu>Zur Liste</button>`;
}
let flug = false;
function urteile(u) {
  if (!ck || flug) return;
  if (u === 'zurueck') { const z = ck.zurueck.pop(); if (z) { z.fn(); ck.dazu = z.dazu; ck.i--; maleCheck(); } return; }
  const p = ck.karten[ck.i]; if (!p) return;
  const vorher = [...ck.dazu];
  const fn = tu(() => { if (u === 'los') { lege(p.name); ck.dazu.push(p.name); } else if (u === 'nie') produktTeil(p.name, { nie: true }); else produktTeil(p.name, nochDa(produkt(p.name), jetzt())); });
  ck.zurueck.push({ fn, dazu: vorher }); ck.i++;
  const k = $('stapel').firstElementChild; k.classList.remove('greift');
  k.style.transform = u === 'nie' ? 'translateY(120vh) rotate(10deg)' : `translateX(${u === 'los' ? '' : '-'}110vw) rotate(${u === 'los' ? 24 : -24}deg)`;
  flug = true; setTimeout(() => { flug = false; if (ck) maleCheck(); }, ruhig.matches ? 0 : 230);
}
$('check').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) urteile(b.dataset.u); });
document.addEventListener('keydown', e => { if (!ck) return; if (e.key === 'ArrowRight') urteile('los'); else if (e.key === 'ArrowLeft') urteile('da'); });
$('check').addEventListener('close', () => { ck = null; });
let griff = null;
$('check').addEventListener('pointerdown', e => { const k = e.target.closest('.karte'); if (!k || flug || k !== $('stapel').firstElementChild) return; griff = { k, x: e.clientX, y: e.clientY, d: 0 }; k.setPointerCapture(e.pointerId); k.classList.add('greift'); });
$('check').addEventListener('pointermove', e => {
  if (!griff) return; const d = griff.d = e.clientX - griff.x;
  griff.k.style.transform = `translate(${d}px,${(e.clientY - griff.y) * .4}px) rotate(${d / 16}deg)`;
  griff.k.querySelector('.nein').style.opacity = Math.max(0, Math.min(1, -(-d) / 90)); griff.k.querySelector('.ja').style.opacity = Math.max(0, Math.min(1, -d / 90));
});
const loslassen = e => { if (!griff) return; const { k, d } = griff; griff = null; k.classList.remove('greift'); if (e.type === 'pointerup' && Math.abs(d) > 90) urteile(d > 0 ? 'los' : 'da'); else { k.style.transform = ''; for (const m of k.querySelectorAll('em')) m.style.opacity = 0; } };
$('check').addEventListener('pointerup', loslassen); $('check').addEventListener('pointercancel', loslassen);

/* ---------- Start ---------- */
mische(); for (const [id, d] of Object.entries(docs)) if (d.done) gesetzt.add(id);
zeige(); verbinde();
document.addEventListener('visibilitychange', () => { if (!document.hidden && bereit && !document.querySelector('dialog[open]')) { aufraeumenWennAlt(); zeige(); sende(); } });
if (EIGEN) {
  navigator.serviceWorker?.register('sw.js').catch(() => { });
  navigator.storage?.persist?.().catch(() => { });
}
const heiss = window.claude?.hot;
heiss?.snapshot?.(() => ({ entwurf: feld.value }));
heiss?.ready?.(d => { if (d?.entwurf && !feld.value) feld.value = d.entwurf; });
