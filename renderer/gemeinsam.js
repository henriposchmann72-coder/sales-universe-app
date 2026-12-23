// Gemeinsame Helfer für beide Fenster. Inhalte aus Notizen werden nie als HTML
// eingesetzt, sondern immer als Textknoten aufgebaut.

// ---------- Sprache ----------
// Die Oberfläche ist auf Deutsch geschrieben. Für Englisch wird jeder Text
// beim Einsetzen übersetzt (Wörterbuch in i18n-en.js). Inhalte aus dem Vault
// stehen nicht im Wörterbuch und bleiben deshalb, wie sie sind.
let SPRACHE = 'de';
const UEBERSETZT = ['text', 'title', 'placeholder', 'aria-label'];
function tx(text) {
  return SPRACHE === 'en' && typeof text === 'string' && window.SG_EN ? window.SG_EN.uebersetze(text) : text;
}

function el(tag, attrs, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = tx(v);
    else if (UEBERSETZT.includes(k)) e.setAttribute(k, tx(v));
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    // Stil über das Objekt setzen: style-Attribute blockiert die CSP
    else if (k === 'style') e.style.cssText = v;
    else if (k === 'checked' || k === 'selected' || k === 'disabled') e[k] = Boolean(v);
    else e.setAttribute(k, v);
  }
  for (const kind of kinder.flat()) {
    if (kind == null || kind === false) continue;
    e.append(kind.nodeType ? kind : document.createTextNode(tx(String(kind))));
  }
  return e;
}

async function ruf(name, ...args) {
  const r = await window.sg.ruf(name, ...args);
  if (r && r.fehler) throw new Error(r.fehler);
  return r;
}

// **fett** und [[Verweis]] innerhalb einer Zeile
function zeileZuKnoten(text) {
  text = tx(String(text == null ? '' : text));
  const teile = [];
  const muster = /\*\*(.+?)\*\*|\[\[(.+?)\]\]/g;
  let pos = 0;
  let m;
  while ((m = muster.exec(text))) {
    if (m.index > pos) teile.push(text.slice(pos, m.index));
    teile.push(m[1] ? el('strong', { text: m[1] }) : el('span', { class: 'link', text: m[2], 'data-ziel': m[2], role: 'link', tabindex: '0' }));
    pos = m.index + m[0].length;
  }
  if (pos < text.length) teile.push(text.slice(pos));
  return teile;
}

// Kleiner Markdown-Auszug: Absätze, nummerierte Listen, Aufzählungen.
function md(text) {
  text = tx(String(text || ''));
  const wurzel = el('div', { class: 'md' });
  let liste = null;
  let absatz = [];
  const schliesseAbsatz = () => {
    if (absatz.length) wurzel.append(el('p', null, zeileZuKnoten(absatz.join(' '))));
    absatz = [];
  };
  for (const roh of String(text || '').split(/\r?\n/)) {
    const zeile = roh.trim();
    const nummer = /^\d+[.)]\s+(.*)$/.exec(zeile);
    const strich = /^[-*]\s+(.*)$/.exec(zeile);
    if (nummer || strich) {
      schliesseAbsatz();
      const art = nummer ? 'ol' : 'ul';
      if (!liste || liste.tagName.toLowerCase() !== art) {
        liste = el(art);
        wurzel.append(liste);
      }
      liste.append(el('li', null, zeileZuKnoten((nummer || strich)[1])));
    } else if (!zeile) {
      schliesseAbsatz();
      liste = null;
    } else {
      liste = null;
      absatz.push(zeile.replace(/^>\s?/, ''));
    }
  }
  schliesseAbsatz();
  return wurzel;
}

// Beispielantwort plus Variationen als durchnummerierte Antworten.
function antwortenVon(einwand) {
  const aus = [];
  const a = einwand.abschnitte || {};
  if (a.Beispielantwort) aus.push({ name: 'Beispielantwort', text: a.Beispielantwort });
  for (const zeile of String(a.Variationen || '').split(/\r?\n/)) {
    const m = /^[-*]\s+(?:\*\*(.+?):?\*\*:?\s*)?(.+)$/.exec(zeile.trim());
    if (m) aus.push({ name: m[1] || 'Variation', text: m[2] });
  }
  return aus;
}

const STATUS = {
  geprueft: { text: 'Geprüft', klasse: 'ok' },
  entwurf: { text: 'Vorlage, noch nicht geprüft', klasse: 'warn' },
  'ki-entwurf': { text: 'KI-Entwurf, ungeprüft', klasse: 'warn' },
};

function statusChip(einwand) {
  if (einwand.fehler) return el('span', { class: 'chip err', text: 'Notiz defekt' });
  const s = STATUS[einwand.status] || { text: einwand.status, klasse: '' };
  return el('span', { class: 'chip ' + s.klasse, text: s.text });
}

const AUSGANG_TEXT = { termin: 'Termin', abschluss: 'Abschluss', followup: 'Follow-up', kein_interesse: 'Kein Interesse', offen: 'Offen' };

// replaceChildren würde null als Text "null" einsetzen; leere Einträge fallen hier weg.
function fuelle(ziel, ...kinder) {
  ziel.replaceChildren(...kinder.flat().filter((k) => k != null && k !== false));
}

// Die Überschriften in den Notizen bleiben, wie sie sind. Angezeigt werden
// Namen, die auch ohne Vertriebserfahrung verständlich sind.
const ANZEIGE = {
  'Ziel der Antwort': 'Worum es geht',
  'Was dahinter steckt': 'Was im Kopf des Kunden passiert',
  Kernargumente: 'Warum das funktioniert',
  Beispielantwort: 'Das sagst du',
  Variationen: 'Andere Wege, es zu sagen',
  Geschichte: 'Geschichte erzählen?',
  Hinweis: 'Achte darauf',
  'Ähnliche Einwände': 'Kommt oft danach',
};
const anzeige = (name) => tx(ANZEIGE[name] || name);

const STORY = {
  muss: { text: 'Geschichte erzählen', klasse: 'gold', lang: 'Hier brauchst du eine Geschichte' },
  kann: { text: 'Geschichte möglich', klasse: '', lang: 'Eine Geschichte kann helfen' },
  nein: { text: 'Keine Geschichte', klasse: '', lang: 'Hier keine Geschichte' },
};

function storyChip(einwand, auchNein) {
  const s = STORY[einwand.storytelling];
  if (!s || (einwand.storytelling === 'nein' && !auchNein)) return null;
  return el('span', { class: 'chip ' + s.klasse, text: s.text });
}

// "CommandOrControl+Shift+Space" -> "Strg + Umschalt + Leertaste"
function kuerzelText(kuerzel, mac) {
  const namen = { CommandOrControl: mac ? 'Cmd' : 'Strg', Control: 'Strg', Ctrl: 'Strg', Command: 'Cmd', Shift: 'Umschalt', Space: 'Leertaste', Alt: 'Alt' };
  return String(kuerzel || '').split('+').map((t) => namen[t] || t).join(' + ');
}

// Akzentfarbe aus den Optionen. Gesetzt wird über das Stil-Objekt, weil die
// CSP style-Attribute blockiert.
const AKZENT = { gold: [212, 175, 124], blau: [124, 180, 228], gruen: [124, 212, 160], violett: [180, 156, 232], rot: [232, 144, 124] };

// Feste Texte aus der HTML-Datei (Menü, Suchfeld). Das Original wird gemerkt,
// damit ein Sprachwechsel in beide Richtungen geht.
function uebersetzeSeite() {
  for (const e of document.querySelectorAll('button, [placeholder], [title], .marke')) {
    for (const attr of ['placeholder', 'title']) {
      if (!e.hasAttribute(attr)) continue;
      const merk = 'de' + attr[0].toUpperCase() + attr.slice(1);
      if (e.dataset[merk] === undefined) e.dataset[merk] = e.getAttribute(attr);
      e.setAttribute(attr, tx(e.dataset[merk]));
    }
    if (!e.closest('.seite, header, .leiste') || e.closest('#flaeche, #inhalt, #reiter')) continue;
    const knoten = [...e.childNodes].find((k) => k.nodeType === 3 && k.textContent.trim());
    if (!knoten) continue;
    if (e.dataset.deText === undefined) e.dataset.deText = knoten.textContent;
    knoten.textContent = tx(e.dataset.deText);
  }
}

function wendeAussehenAn(einstellungen) {
  const neu = einstellungen && einstellungen.sprache === 'en' ? 'en' : 'de';
  if (neu !== SPRACHE || !document.documentElement.dataset.sprache) {
    SPRACHE = neu;
    document.documentElement.lang = neu;
    document.documentElement.dataset.sprache = neu;
    uebersetzeSeite();
  }
  const [r, g, b] = AKZENT[einstellungen && einstellungen.akzent] || AKZENT.gold;
  const stil = document.documentElement.style;
  stil.setProperty('--gold', `rgb(${r}, ${g}, ${b})`);
  for (const [name, deckkraft] of [['dim', 0.14], ['line', 0.38], ['halb', 0.55], ['zart', 0.08], ['hauch', 0.02]]) {
    stil.setProperty('--gold-' + name, `rgba(${r}, ${g}, ${b}, ${deckkraft})`);
  }
}

// ---------- Die Figur ----------
// Ein Broker, der Karriere macht. Mit jeder Stufe kommt etwas dazu: Krawatte,
// Telefon am Ohr, Anzug, Aktentasche, Nadelstreifen und Sonnenbrille, goldene
// Uhr und Geldstapel.

function svg(tag, attrs, ...kinder) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) e.setAttribute(k, v);
  e.append(...kinder.flat().filter(Boolean));
  return e;
}

function figur(nr, klasse) {
  const p = (d, k) => svg('path', { d, class: k });
  const anzug = nr >= 4;
  const stoff = anzug ? 'anzug' : 'hemd';
  const telefon = nr >= 3;
  const stapel = (y) => svg('rect', { x: 88, y, width: 22, height: 5, rx: 1, class: 'schein' });
  const s = (0.8 + 0.028 * (nr - 1)).toFixed(3);
  const teile = [
    nr >= 8 ? [p('M16 24 L18 31 L25 33 L18 35 L16 42 L14 35 L7 33 L14 31 Z', 'goldf'), p('M104 60 L105.5 65 L111 66.5 L105.5 68 L104 73 L102.5 68 L97 66.5 L102.5 65 Z', 'goldf')] : null,
    nr >= 7 ? [stapel(139), stapel(133), stapel(127), nr >= 8 ? [stapel(121), stapel(115)] : null] : null,
    // Hose und Schuhe
    p('M45 97 L43 141 H56 L60 110 L64 141 H77 L75 97 Z', 'hose'),
    p('M40 141 H57 V145 H40 Z M63 141 H80 V145 H63 Z', 'schuh'),
    // Arme hinter dem Oberkörper
    p('M42 60 L34 95', 'aermel ' + stoff),
    p(telefon ? 'M78 60 L90 76 L76 44' : 'M78 60 L86 95', 'aermel ' + stoff),
    // Oberkörper
    p('M39 60 Q41 52 52 51 L68 51 Q79 52 81 60 L77 100 H43 Z', stoff),
    anzug ? [p('M53 51 L60 71 L67 51 Z', 'hemd'), p('M53 51 L60 71 L67 51', 'revers')] : null,
    nr >= 6 ? [p('M47 62 V99 M53.5 73 V99 M66.5 73 V99 M73 62 V99', 'streifen'), p('M67 66 h6 l-1 3 h-4 Z', 'goldf')] : null,
    nr >= 2 ? p(anzug ? 'M60 53 L57.6 58 L60 69 L62.4 58 Z' : 'M60 53 L57.4 58 L60 80 L62.6 58 Z', 'goldf') : null,
    // Kopf
    svg('rect', { x: 56, y: 44, width: 8, height: 8, class: 'haut' }),
    svg('circle', { cx: 60, cy: 35, r: 11.5, class: 'haut' }),
    p('M48.2 35 Q46.5 21.5 60 22 Q73.5 22.5 71.8 35 Q68 27.5 60 28 Q53 28.5 48.2 35 Z', 'haar'),
    nr >= 6 ? p('M50 33.5 h9 v3.5 q-4.5 3.5 -9 0 Z M61 33.5 h9 v3.5 q-4.5 3.5 -9 0 Z M59 34.5 h2 v1 h-2 Z', 'brille') : null,
    // Hände, Telefon, Tasche, Uhr
    svg('circle', { cx: 34, cy: 96.5, r: 3.6, class: 'haut' }),
    telefon ? [svg('circle', { cx: 76, cy: 43, r: 3.6, class: 'haut' }), svg('rect', { x: 72, y: 30, width: 5, height: 14, rx: 1.5, class: 'goldf' })] : svg('circle', { cx: 86, cy: 96.5, r: 3.6, class: 'haut' }),
    nr >= 5 ? [svg('rect', { x: 21, y: 101, width: 26, height: 17, rx: 2, class: 'tasche' }), p('M29 101 V97 H39 V101', 'griff'), p('M21 108 H47', 'griff')] : null,
    nr >= 7 ? svg('rect', { x: 32, y: 88, width: 6, height: 4, rx: 1, class: 'goldf' }) : null,
  ];
  return svg('svg', { viewBox: '0 0 120 150', class: 'figur ' + (klasse || '') + (nr >= 8 ? ' glanz' : ''), role: 'img', 'aria-label': tx('Deine Figur, Stufe ' + nr) }, svg('g', { transform: `translate(60 146) scale(${s}) translate(-60 -146)` }, ...teile));
}
