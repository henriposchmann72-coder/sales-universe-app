// Eigene Frameworks: Firmen nutzen oft ein eigenes Schema statt SPICED, MEDDIC
// oder BANT. Jedes eigene Framework ist eine Notiz im Ordner "Frameworks":
//
//   # CHAMP
//   Kurz: Qualifizieren nach Challenges, Authority, Money, Prioritization
//
//   ## Challenges
//   Kürzel: CH
//   Bedeutung: Welche Herausforderungen hat der Kunde?
//   Frage: Was hält Sie gerade am meisten auf?
//
// Daraus entstehen dieselben Übungskarten wie bei den Standard-Frameworks.
const fs = require('fs');
const path = require('path');
const vault = require('./vault');

const ORDNER = 'Frameworks';
const MAX = { name: 40, kurz: 200, teil: 40, kuerzel: 6, text: 400, teile: 12 };

const zeile = (s, max) => String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/^#+\s*/, '').trim().slice(0, max);

function parse(text, datei) {
  const zeilen = String(text || '').replace(/^﻿/, '').split(/\r?\n/);
  const fw = { name: '', kurz: '', teile: [], quiz: [], datei };
  let teil = null;
  let imQuiz = false;
  for (const roh of zeilen) {
    const z = roh.trim();
    const h1 = /^#\s+(.+)$/.exec(z);
    const h2 = /^##\s+(.+)$/.exec(z);
    const feld = /^(Kurz|Kürzel|Kuerzel|Bedeutung|Frage):\s*(.*)$/i.exec(z);
    if (h1 && !fw.name) fw.name = zeile(h1[1], MAX.name);
    else if (h2 && h2[1].trim().toLowerCase() === 'quiz') {
      imQuiz = true;
      teil = null;
    } else if (imQuiz && z.startsWith('?')) {
      const [frage, richtig, f1, f2, f3, erklaerung] = z.slice(1).split('|').map((s) => s.trim());
      fw.quiz.push({ frage, richtig, falsch: [f1, f2, f3], erklaerung: erklaerung || '' });
    } else if (h2) {
      imQuiz = false;
      teil = { name: zeile(h2[1], MAX.teil), kuerzel: '', bedeutung: '', frage: '' };
      fw.teile.push(teil);
    } else if (feld) {
      const schluessel = feld[1].toLowerCase().replace('ü', 'ue');
      const wert = feld[2].trim();
      if (schluessel === 'kurz' && !teil) fw.kurz = zeile(wert, MAX.kurz);
      else if (teil && schluessel === 'kuerzel') teil.kuerzel = zeile(wert, MAX.kuerzel);
      else if (teil && schluessel === 'bedeutung') teil.bedeutung = zeile(wert, MAX.text);
      else if (teil && schluessel === 'frage') teil.frage = zeile(wert, MAX.text);
    }
  }
  return pruefe(fw, false);
}

// Bringt ein Framework in Form: Kürzel aus dem Anfangsbuchstaben, wenn keins
// angegeben ist. Mit streng=true gibt es eine Fehlermeldung statt null.
function pruefe(fw, streng = true) {
  const name = zeile(fw && fw.name, MAX.name);
  const teile = (Array.isArray(fw && fw.teile) ? fw.teile : [])
    .map((t) => ({ name: zeile(t.name, MAX.teil), kuerzel: zeile(t.kuerzel, MAX.kuerzel), bedeutung: zeile(t.bedeutung, MAX.text), frage: zeile(t.frage, MAX.text) }))
    .filter((t) => t.name && t.bedeutung)
    .slice(0, MAX.teile)
    .map((t) => ({ ...t, kuerzel: t.kuerzel || t.name[0].toUpperCase() }));
  const fehler = !name ? 'Der Name fehlt.' : teile.length < 2 ? 'Ein Framework braucht mindestens zwei Teile mit Name und Bedeutung.' : null;
  if (fehler) {
    if (streng) throw new Error(fehler);
    return null;
  }
  const ohneStrich = (s, max) => zeile(s, max).replace(/\|/g, '/');
  const quiz = (Array.isArray(fw.quiz) ? fw.quiz : [])
    .map((q) => ({ frage: ohneStrich(q.frage, 300), richtig: ohneStrich(q.richtig, 200), falsch: (q.falsch || []).map((f) => ohneStrich(f, 200)).filter(Boolean).slice(0, 3), erklaerung: ohneStrich(q.erklaerung, 300) }))
    .filter((q) => q.frage && q.richtig && q.falsch.length === 3)
    .slice(0, 20);
  return { name, kurz: zeile(fw.kurz, MAX.kurz), teile, quiz, datei: fw.datei, eigen: true };
}

function serialisiere(fw) {
  const teile = [`# ${fw.name}`, fw.kurz ? `Kurz: ${fw.kurz}` : null, ''].filter((x) => x !== null);
  for (const t of fw.teile) teile.push(`## ${t.name}`, `Kürzel: ${t.kuerzel}`, `Bedeutung: ${t.bedeutung}`, t.frage ? `Frage: ${t.frage}` : null, '');
  if ((fw.quiz || []).length) {
    teile.push('## Quiz', 'Eine Frage je Zeile: ? Frage | richtig | falsch | falsch | falsch | Erklärung', '');
    for (const q of fw.quiz) teile.push(`? ${q.frage} | ${q.richtig} | ${q.falsch.join(' | ')} | ${q.erklaerung}`);
    teile.push('');
  }
  return teile.filter((x) => x !== null).join('\n');
}

// Nur Dateien direkt im Ordner Frameworks, nur .md.
function pfadVon(root, datei) {
  const teile = String(datei || '').split('/');
  if (teile.length !== 2 || teile[0] !== ORDNER || !teile[1].endsWith('.md') || teile[1].startsWith('.') || /[\\<>:"|?*]/.test(teile[1])) throw new Error('Framework nicht gefunden');
  return path.join(root, ORDNER, teile[1]);
}

function lade(root) {
  const ordner = path.join(root, ORDNER);
  if (!fs.existsSync(ordner)) return [];
  return fs
    .readdirSync(ordner)
    .filter((n) => n.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b, 'de'))
    .map((n) => parse(fs.readFileSync(path.join(ordner, n), 'utf8'), `${ORDNER}/${n}`))
    .filter(Boolean);
}

// Legt ein Framework an oder ändert es (mit "datei"). Namen der Standard-
// Frameworks und doppelte Namen sind nicht erlaubt, sonst gäbe es zwei
// Trainings mit demselben Namen.
function speichere(root, fw, vergeben = []) {
  const neu = pruefe(fw);
  const andere = lade(root).filter((x) => x.datei !== fw.datei);
  const gleich = (a) => a.toLowerCase() === neu.name.toLowerCase();
  if (vergeben.some(gleich) || andere.some((x) => gleich(x.name))) throw new Error('Diesen Namen gibt es schon.');
  let datei;
  if (fw.datei) {
    datei = pfadVon(root, fw.datei);
    if (!fs.existsSync(datei)) throw new Error('Framework nicht gefunden');
  } else {
    fs.mkdirSync(path.join(root, ORDNER), { recursive: true });
    let name = vault.sichererName(neu.name);
    datei = path.join(root, ORDNER, name + '.md');
    for (let i = 2; fs.existsSync(datei); i++) datei = path.join(root, ORDNER, `${name} ${i}.md`);
  }
  vault.schreibeAtomar(datei, serialisiere(neu));
  return `${ORDNER}/${path.basename(datei)}`;
}

module.exports = { ORDNER, parse, pruefe, serialisiere, pfadVon, lade, speichere };
