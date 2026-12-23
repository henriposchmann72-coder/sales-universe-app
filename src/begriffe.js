// Fachbegriffe mit Erklärung: das eigene Glossar. Alles steht in einer Notiz,
// Fachbegriffe.md: "## Begriff" gefolgt von der Erklärung. Die App legt an,
// ändert und löscht einzelne Begriffe; was oberhalb des ersten Begriffs steht,
// bleibt erhalten.
const fs = require('fs');
const path = require('path');
const vault = require('./vault');

const DATEI = 'Fachbegriffe.md';
const MAX_BEGRIFF = 80;
const MAX_ERKLAERUNG = 2000;

function parse(text) {
  const zeilen = String(text || '').replace(/^﻿/, '').split(/\r?\n/);
  const liste = [];
  const vorspann = [];
  let aktuell = null;
  for (const zeile of zeilen) {
    const h = /^##\s+(.+?)\s*$/.exec(zeile);
    if (h) {
      aktuell = { begriff: h[1], zeilen: [] };
      liste.push(aktuell);
    } else if (aktuell) aktuell.zeilen.push(zeile);
    else vorspann.push(zeile);
  }
  return {
    vorspann: vorspann.join('\n').trim(),
    begriffe: liste.map((b) => ({ begriff: b.begriff, erklaerung: b.zeilen.join('\n').trim() })),
  };
}

const gleich = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const sortiert = (liste) => [...liste].sort((a, b) => a.begriff.localeCompare(b.begriff, 'de', { sensitivity: 'base' }));

function serialisiere(vorspann, begriffe) {
  const teile = [vorspann || '# Fachbegriffe'];
  for (const b of sortiert(begriffe)) teile.push(`## ${b.begriff}\n${b.erklaerung}`);
  return teile.join('\n\n') + '\n';
}

function lies(root) {
  const datei = path.join(root, DATEI);
  return parse(fs.existsSync(datei) ? fs.readFileSync(datei, 'utf8') : '');
}

function lade(root) {
  return sortiert(lies(root).begriffe);
}

// Legt einen Begriff an oder ändert ihn. "alt" ist der bisherige Name beim
// Bearbeiten. Zwei Begriffe mit demselben Namen gibt es nicht.
function speichere(root, { alt, begriff, erklaerung }) {
  // Eine Zeile, die mit "## " beginnt, würde als neuer Begriff gelesen.
  const name = String(begriff || '').replace(/\s+/g, ' ').replace(/^#+\s*/, '').trim().slice(0, MAX_BEGRIFF);
  const text = String(erklaerung || '').replace(/\r\n/g, '\n').replace(/^##\s+/gm, '').trim().slice(0, MAX_ERKLAERUNG);
  if (!name) throw new Error('Der Begriff fehlt.');
  if (!text) throw new Error('Die Erklärung fehlt.');
  const stand = lies(root);
  // Beim Bearbeiten fällt nur der alte Eintrag weg; ein neuer Begriff darf
  // keinen vorhandenen stillschweigend überschreiben.
  const rest = alt ? stand.begriffe.filter((b) => !gleich(b.begriff, alt)) : stand.begriffe;
  if (alt && rest.length === stand.begriffe.length) throw new Error('Begriff nicht gefunden');
  if (rest.some((b) => gleich(b.begriff, name))) throw new Error('Diesen Begriff gibt es schon.');
  vault.schreibeAtomar(path.join(root, DATEI), serialisiere(stand.vorspann, [...rest, { begriff: name, erklaerung: text }]));
  return name;
}

function loesche(root, begriff) {
  const stand = lies(root);
  const rest = stand.begriffe.filter((b) => !gleich(b.begriff, begriff));
  if (rest.length === stand.begriffe.length) throw new Error('Begriff nicht gefunden');
  vault.schreibeAtomar(path.join(root, DATEI), serialisiere(stand.vorspann, rest));
}

// Startinhalt aus einer Liste [Begriff, Erklärung].
const startText = (titel, einleitung, paare) => serialisiere(`# ${titel}\n\n${einleitung}`, paare.map(([begriff, erklaerung]) => ({ begriff, erklaerung })));

module.exports = { DATEI, parse, serialisiere, lade, speichere, loesche, startText };
