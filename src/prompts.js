// Eigene Prompts für ChatGPT und andere KI-Chats, zum Beispiel für
// Verkaufsanalysen. Jeder Prompt ist eine Notiz im Ordner "Prompts":
// erste Zeile "# Titel", danach der Prompt wortwörtlich. Der Text wird nicht
// als Markdown gelesen, damit Überschriften und Listen im Prompt heil bleiben.
const fs = require('fs');
const path = require('path');
const vault = require('./vault');

const ORDNER = 'Prompts';
const MAX_TITEL = 120;
const MAX_TEXT = 50000;

function parse(inhalt, dateiname) {
  const roh = String(inhalt).replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const m = /^#[ \t]+(.+?)[ \t]*(\n|$)/.exec(roh);
  const titel = m ? m[1] : path.basename(dateiname, '.md');
  const text = (m ? roh.slice(m[0].length) : roh).replace(/^\n+/, '').replace(/\s+$/, '');
  return { titel, text };
}

const serialisiere = (titel, text) => `# ${titel}\n\n${text}\n`;

// Neueste zuerst.
function lade(root) {
  const dir = path.join(root, ORDNER);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((n) => n.endsWith('.md') && !n.startsWith('.'))
    .map((n) => {
      const datei = path.join(dir, n);
      return { id: `${ORDNER}/${n}`, ...parse(fs.readFileSync(datei, 'utf8'), n), geaendert: fs.statSync(datei).mtimeMs };
    })
    .sort((a, b) => b.geaendert - a.geaendert);
}

// Nur Dateien direkt im Ordner Prompts sind gültige Ziele.
function pfadVon(root, id) {
  const teile = String(id || '').split('/');
  if (teile.length !== 2 || teile[0] !== ORDNER || !teile[1].endsWith('.md') || teile[1].includes('..') || /[\\<>:"|?*]/.test(teile[1])) throw new Error('Prompt nicht gefunden');
  return path.join(root, ORDNER, teile[1]);
}

// Legt einen Prompt an oder überschreibt den mit dieser id. Die Datei behält
// beim Bearbeiten ihren Namen, auch wenn sich der Titel ändert.
function speichere(root, { id, titel, text }) {
  const t = String(titel || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TITEL);
  const inhalt = String(text || '').replace(/\r\n/g, '\n').replace(/\s+$/, '').slice(0, MAX_TEXT);
  if (!inhalt.trim()) throw new Error('Der Prompt ist leer.');
  const name = t || inhalt.trim().split('\n')[0].slice(0, 60);
  let datei;
  if (id) {
    datei = pfadVon(root, id);
    if (!fs.existsSync(datei)) throw new Error('Prompt nicht gefunden');
  } else {
    fs.mkdirSync(path.join(root, ORDNER), { recursive: true });
    datei = vault.freierPfad(path.join(root, ORDNER), vault.sichererName(name));
  }
  vault.schreibeAtomar(datei, serialisiere(name, inhalt));
  return `${ORDNER}/${path.basename(datei)}`;
}

module.exports = { ORDNER, parse, lade, speichere, pfadVon };
