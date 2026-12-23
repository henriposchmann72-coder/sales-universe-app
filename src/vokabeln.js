// Startup-Vokabeln für den Vokabeltrainer unter „Üben“. Sie stehen in der
// Notiz Startup-Vokabeln.md im selben Aufbau wie die Fachbegriffe
// („## Begriff“, darunter die Erklärung), mit einer Zeile „Gebiet: …“ vorweg.
// Wer die Notiz ändert, ändert den Trainer.
const fs = require('fs');
const path = require('path');
const begriffe = require('./begriffe');

const DATEI = 'Startup-Vokabeln.md';
const GEBIET = /^Gebiet:\s*(.+?)\s*$/m;

function parse(text) {
  return begriffe.parse(text).begriffe.map((b) => {
    const g = GEBIET.exec(b.erklaerung);
    return { begriff: b.begriff, gebiet: g ? g[1] : '', erklaerung: b.erklaerung.replace(GEBIET, '').trim() };
  }).filter((b) => b.begriff && b.erklaerung);
}

function lade(root) {
  const datei = path.join(root, DATEI);
  return fs.existsSync(datei) ? parse(fs.readFileSync(datei, 'utf8')) : [];
}

// Startinhalt aus einer Liste [Begriff, Gebiet, Erklärung].
const startText = (titel, einleitung, liste) => begriffe.startText(titel, einleitung, liste.map(([b, g, e]) => [b, `Gebiet: ${g}\n\n${e}`]));

module.exports = { DATEI, parse, lade, startText };
