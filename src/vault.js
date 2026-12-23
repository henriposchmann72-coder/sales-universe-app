// Der Vault ist ein Ordner mit Markdown-Notizen (Obsidian). Dieses Modul liest
// und schreibt ihn; es ist die einzige Stelle, die Notiz-Dateien anfasst.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const ABSCHNITTE = ['Ziel der Antwort', 'Was dahinter steckt', 'Kernargumente', 'Beispielantwort', 'Variationen', 'Geschichte', 'Hinweis', 'Ähnliche Einwände'];
const ORDNER = ['Einwaende', 'Eingang', 'Phasen', 'Archetypen', 'Playbook', 'Prompts', 'Protokoll'];

function trenneFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/.exec(text);
  return m ? { fm: m[1], body: text.slice(m[0].length) } : { fm: null, body: text };
}

function liste(v) {
  if (v == null) return [];
  return (Array.isArray(v) ? v : [v]).map((x) => String(x).trim()).filter(Boolean);
}

function parseNotiz(text, dateiname) {
  const basis = path.basename(dateiname, '.md');
  const { fm, body } = trenneFrontmatter(text.replace(/^﻿/, ''));
  let meta = {};
  let fehler = null;
  if (fm !== null) {
    try {
      const p = YAML.parse(fm);
      if (p && typeof p === 'object' && !Array.isArray(p)) meta = p;
      else if (p != null) fehler = 'Frontmatter enthält keine Felder';
    } catch (e) {
      fehler = 'Frontmatter nicht lesbar: ' + String(e.message).split('\n')[0];
    }
  }

  let titel = basis;
  let titelGefunden = false;
  let zitat = '';
  let aktuell = null;
  const abschnitte = {};
  for (const zeile of body.split(/\r?\n/)) {
    const h2 = /^##\s+(.+?)\s*$/.exec(zeile);
    if (h2) {
      aktuell = h2[1];
      abschnitte[aktuell] = [];
      continue;
    }
    if (aktuell !== null) {
      abschnitte[aktuell].push(zeile);
      continue;
    }
    const h1 = /^#\s+(.+?)\s*$/.exec(zeile);
    if (h1 && !titelGefunden) {
      titel = h1[1];
      titelGefunden = true;
      continue;
    }
    const z = /^>\s?(.*)$/.exec(zeile);
    if (z) zitat += (zitat ? ' ' : '') + z[1].trim();
  }
  for (const k of Object.keys(abschnitte)) abschnitte[k] = abschnitte[k].join('\n').trim();

  return {
    titel,
    zitat: zitat.replace(/^["„“»]+|["“”«]+$/g, '').trim(),
    aliases: liste(meta.aliases),
    kategorie: meta.kategorie ? String(meta.kategorie) : '',
    phase: meta.phase ? String(meta.phase) : '',
    kundentypen: liste(meta.kundentypen),
    status: meta.status ? String(meta.status) : 'geprueft',
    // muss | kann | nein: ob bei diesem Einwand eine Geschichte hilft
    storytelling: ['muss', 'kann', 'nein'].includes(meta.storytelling) ? meta.storytelling : '',
    reihenfolge: Number.isFinite(Number(meta.reihenfolge)) ? Number(meta.reihenfolge) : 99,
    abschnitte,
    meta,
    fehler,
  };
}

function serialisiereNotiz(n) {
  const meta = { ...(n.meta || {}) };
  meta.typ = meta.typ || 'einwand';
  meta.aliases = liste(n.aliases);
  meta.kategorie = n.kategorie || '';
  meta.phase = n.phase || '';
  meta.kundentypen = liste(n.kundentypen);
  meta.status = n.status || 'entwurf';
  if (n.storytelling) meta.storytelling = n.storytelling;
  else delete meta.storytelling;

  const teile = ['---\n' + YAML.stringify(meta).trimEnd() + '\n---', '# ' + String(n.titel).trim()];
  if (n.zitat && n.zitat.trim()) teile.push('> „' + n.zitat.trim() + '“');
  const abschnitte = n.abschnitte || {};
  const namen = [...ABSCHNITTE, ...Object.keys(abschnitte).filter((k) => !ABSCHNITTE.includes(k))];
  for (const name of namen) {
    const inhalt = (abschnitte[name] || '').trim();
    teile.push('## ' + name + (inhalt ? '\n' + inhalt : ''));
  }
  return teile.join('\n\n') + '\n';
}

// Getippter Text wird zum Dateinamen: alles entfernen, was Windows oder macOS
// in Dateinamen nicht erlauben.
function sichererName(titel) {
  let name = String(titel || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, 80)
    .trim();
  if (!name) name = 'Einwand';
  if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(name)) name = '_' + name;
  return name;
}

function freierPfad(ordner, name, ausser) {
  let kandidat = path.join(ordner, name + '.md');
  for (let i = 2; fs.existsSync(kandidat) && kandidat !== ausser; i++) {
    kandidat = path.join(ordner, `${name} ${i}.md`);
  }
  return kandidat;
}

function schreibeAtomar(datei, inhalt) {
  fs.mkdirSync(path.dirname(datei), { recursive: true });
  const tmp = `${datei}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, inhalt, 'utf8');
  fs.renameSync(tmp, datei);
}

// Ergänzt genau einen Alias. Die Datei wird direkt vorher neu gelesen und der
// Text unterhalb des Frontmatters bleibt Byte für Byte erhalten, weil die Notiz
// gleichzeitig in Obsidian offen sein kann.
function ergaenzeAlias(datei, alias) {
  const neu = String(alias || '').trim();
  if (!neu) return false;
  const text = fs.readFileSync(datei, 'utf8');
  const { fm, body } = trenneFrontmatter(text);
  if (fm === null) {
    schreibeAtomar(datei, '---\n' + YAML.stringify({ aliases: [neu] }).trimEnd() + '\n---\n' + text);
    return true;
  }
  const doc = YAML.parseDocument(fm);
  if (doc.errors.length) throw new Error('Frontmatter defekt, Notiz wird nicht verändert');
  const vorhanden = liste((doc.toJS() || {}).aliases);
  if (vorhanden.some((a) => a.toLowerCase() === neu.toLowerCase())) return false;
  doc.set('aliases', [...vorhanden, neu]);
  schreibeAtomar(datei, '---\n' + doc.toString().trimEnd() + '\n---\n' + body);
  return true;
}

// Fingerabdruck eines Notiztexts, unabhängig von Zeilenenden. Damit erkennt
// die App, ob eine Vorlage noch im Auslieferungszustand ist.
function fingerabdruck(text) {
  return crypto.createHash('sha1').update(String(text).replace(/\r\n/g, '\n')).digest('hex');
}

function mdDateien(ordner) {
  if (!fs.existsSync(ordner)) return [];
  const aus = [];
  for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
    const voll = path.join(ordner, e.name);
    if (e.isDirectory()) aus.push(...mdDateien(voll));
    else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) aus.push(voll);
  }
  return aus;
}

function ladeNotizen(root, ordner) {
  const aus = [];
  for (const datei of mdDateien(path.join(root, ordner))) {
    try {
      const n = parseNotiz(fs.readFileSync(datei, 'utf8'), datei);
      aus.push({ ...n, id: path.relative(root, datei).replace(/\\/g, '/'), ordner });
    } catch (e) {
      aus.push({
        ...parseNotiz('', datei),
        id: path.relative(root, datei).replace(/\\/g, '/'),
        ordner,
        fehler: 'Datei nicht lesbar: ' + e.message,
      });
    }
  }
  return aus;
}

function ladeVault(root) {
  const einwaende = [...ladeNotizen(root, 'Einwaende'), ...ladeNotizen(root, 'Eingang')];
  const phasenInfo = ladeNotizen(root, 'Phasen')
    .sort((a, b) => a.reihenfolge - b.reihenfolge || a.titel.localeCompare(b.titel, 'de'))
    .map((p) => ({ titel: p.titel, abschnitte: p.abschnitte, id: p.id }));
  const phasen = phasenInfo.map((p) => p.titel);
  const kundentypen = ladeNotizen(root, 'Kundentypen')
    .sort((a, b) => a.reihenfolge - b.reihenfolge || a.titel.localeCompare(b.titel, 'de'))
    .map((k) => k.titel);
  const produktDatei = path.join(root, 'Produkt.md');
  const produkt = fs.existsSync(produktDatei) ? fs.readFileSync(produktDatei, 'utf8') : '';
  const lies = (name) => {
    const datei = path.join(root, name);
    return fs.existsSync(datei) ? fs.readFileSync(datei, 'utf8') : '';
  };
  const archetypen = ladeNotizen(root, 'Archetypen')
    .sort((a, b) => a.reihenfolge - b.reihenfolge || a.titel.localeCompare(b.titel, 'de'))
    .map((n) => ({ id: n.id, titel: n.titel, kurz: String(n.meta.kurz || ''), farbe: String(n.meta.farbe || ''), frage: String(n.meta.frage || ''), abschnitte: n.abschnitte }));
  const playbook = ladeNotizen(root, 'Playbook')
    .sort((a, b) => a.reihenfolge - b.reihenfolge || a.id.localeCompare(b.id, 'de'))
    .map((n) => ({ id: n.id, titel: n.titel, kurz: String(n.meta.kurz || ''), abschnitte: n.abschnitte }));
  return { einwaende, phasen, phasenInfo, kundentypen, produkt, archetypen, playbook, fragenText: lies('Fragen.md'), quizText: lies('Quiz.md') };
}

// id ist ein Pfad relativ zum Vault. Alles außerhalb des Vaults wird abgelehnt.
function absolut(root, id) {
  const basis = path.resolve(root);
  const p = path.resolve(basis, id);
  if (!p.startsWith(basis + path.sep)) throw new Error('Pfad liegt außerhalb des Vaults');
  return p;
}

// Speichert eine Notiz aus dem Editor. Ohne id entsteht eine neue Datei;
// ändert sich Titel oder Ordner, zieht die Datei um.
// Einwände und Eingangs-Notizen liegen nur in diesen Ordnern. Was vom Fenster
// kommt, wird darauf geprüft, damit nie eine andere Datei geändert wird.
const NOTIZ_ORDNER = ['Einwaende', 'Eingang'];
function pruefeNotizId(id) {
  const teile = String(id || '').split('/');
  if (teile.length !== 2 || !NOTIZ_ORDNER.includes(teile[0]) || !teile[1].endsWith('.md') || teile[1].startsWith('.')) throw new Error('Notiz nicht gefunden');
  return id;
}

function speichereNotiz(root, { id, ordner, daten }) {
  if (!daten || !String(daten.titel || '').trim()) throw new Error('Titel fehlt');
  if (ordner != null && !NOTIZ_ORDNER.includes(ordner)) throw new Error('Unbekannter Ordner');
  const alt = id ? absolut(root, pruefeNotizId(id)) : null;
  let meta = {};
  if (alt && fs.existsSync(alt)) {
    const vorher = parseNotiz(fs.readFileSync(alt, 'utf8'), alt);
    if (vorher.fehler) throw new Error('Die Notiz hat einen defekten Kopf und wird nicht verändert.');
    meta = vorher.meta;
  }
  const zielOrdner = path.join(root, ordner || (id ? id.split('/')[0] : 'Einwaende'));
  const ziel = freierPfad(zielOrdner, sichererName(daten.titel), alt);
  if (alt && alt !== ziel && fs.existsSync(alt)) {
    fs.mkdirSync(zielOrdner, { recursive: true });
    fs.renameSync(alt, ziel);
  }
  schreibeAtomar(ziel, serialisiereNotiz({ ...daten, meta }));
  return path.relative(root, ziel).replace(/\\/g, '/');
}

// Alle Vorlagen als Tabelle "Pfad im Vault" -> "Text der Notiz".
function startDateien(inhalt) {
  const dateien = {};
  const abschnitte = (a) => Object.entries(a).map(([name, text]) => '## ' + name + '\n' + text);
  const kopf = (meta) => '---\n' + YAML.stringify(meta).trimEnd() + '\n---';
  inhalt.phasen.forEach((p, i) => {
    dateien[`Phasen/${sichererName(p.name)}.md`] = `---\ntyp: phase\nreihenfolge: ${i + 1}\n---\n# ${p.name}\n\n${abschnitte(p.abschnitte).join('\n\n')}\n`;
  });
  (inhalt.kundentypen || []).forEach((name, i) => {
    dateien[`Kundentypen/${sichererName(name)}.md`] = `---\ntyp: kundentyp\nreihenfolge: ${i + 1}\n---\n# ${name}\n`;
  });
  for (const e of inhalt.einwaende) {
    dateien[`Einwaende/${sichererName(e.titel)}.md`] = serialisiereNotiz({ status: 'entwurf', ...e });
  }
  dateien['Produkt.md'] = inhalt.produkt;
  dateien['Leitprinzipien.md'] = inhalt.leitprinzipien;
  if (inhalt.fragenText) dateien['Fragen.md'] = inhalt.fragenText;
  if (inhalt.quizText) dateien['Quiz.md'] = inhalt.quizText;
  if (inhalt.begriffeText) dateien['Fachbegriffe.md'] = inhalt.begriffeText;
  if (inhalt.vokabelnText) dateien['Startup-Vokabeln.md'] = inhalt.vokabelnText;
  (inhalt.archetypen || []).forEach((a, i) => {
    const meta = { typ: 'archetyp', reihenfolge: i + 1, kurz: a.kurz };
    if (a.farbe) meta.farbe = a.farbe;
    if (a.frage) meta.frage = a.frage;
    dateien['Archetypen/' + sichererName(a.name) + '.md'] = [kopf(meta), '# ' + a.name, ...abschnitte(a.abschnitte)].join('\n\n') + '\n';
  });
  (inhalt.kapitel || []).forEach((k, i) => {
    const nr = String(i + 1).padStart(2, '0');
    dateien[`Playbook/${nr} ${sichererName(k.titel)}.md`] = [kopf({ typ: 'playbook', reihenfolge: i + 1, kurz: k.kurz }), '# ' + k.titel, k.text].join('\n\n') + '\n';
  });
  return dateien;
}

// Legt fehlende Ordner und Notizen an. Vorhandene Dateien bleiben unberührt.
function erzeugeStartVault(root, inhalt) {
  for (const o of ORDNER) fs.mkdirSync(path.join(root, o), { recursive: true });
  for (const [rel, text] of Object.entries(startDateien(inhalt))) {
    const datei = path.join(root, rel);
    if (!fs.existsSync(datei)) schreibeAtomar(datei, text);
  }
}

// Bringt Vorlagen auf den neuen Stand, aber nur solche, die der Nutzer nie
// verändert hat: ihr Fingerabdruck entspricht einer früher ausgelieferten
// Fassung. Alles Bearbeitete bleibt, wie es ist. Zurück kommt, was
// aktualisiert wurde, und welche weggefallenen Vorlagen noch unverändert im
// Vault liegen (der Aufrufer legt sie in den Papierkorb).
function aktualisiereVorlagen(root, inhalt, alteFassungen, entfernt = []) {
  const unveraendert = (rel) => {
    const datei = path.join(root, rel);
    return fs.existsSync(datei) && (alteFassungen[rel] || []).includes(fingerabdruck(fs.readFileSync(datei, 'utf8')));
  };
  const aktualisiert = [];
  for (const [rel, text] of Object.entries(startDateien(inhalt))) {
    if (!unveraendert(rel) || fingerabdruck(text) === fingerabdruck(fs.readFileSync(path.join(root, rel), 'utf8'))) continue;
    schreibeAtomar(path.join(root, rel), text);
    aktualisiert.push(rel);
  }
  return { aktualisiert, ueberholt: entfernt.filter(unveraendert) };
}

// fs.watch mit recursive läuft nativ auf Windows und macOS. OneDrive und
// Obsidian lösen pro Speichern mehrere Ereignisse aus, darum wird gebündelt.
function beobachte(root, rueckruf, warteMs = 300) {
  let timer = null;
  const watcher = fs.watch(root, { recursive: true }, (_art, datei) => {
    const rel = String(datei || '').replace(/\\/g, '/');
    if (rel.startsWith('Protokoll/') || rel.startsWith('.obsidian/') || rel.includes('.tmp-')) return;
    clearTimeout(timer);
    timer = setTimeout(rueckruf, warteMs);
  });
  watcher.on('error', () => {});
  return watcher;
}

module.exports = {
  NOTIZ_ORDNER,
  pruefeNotizId,
  ABSCHNITTE,
  fingerabdruck,
  parseNotiz,
  serialisiereNotiz,
  sichererName,
  freierPfad,
  schreibeAtomar,
  ergaenzeAlias,
  ladeVault,
  absolut,
  speichereNotiz,
  erzeugeStartVault,
  startDateien,
  aktualisiereVorlagen,
  beobachte,
};
