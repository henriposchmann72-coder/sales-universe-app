const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const prompts = require('../src/prompts');
const paket = require('../src/paket');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sg-p-'));

test('Prompts: anlegen, lesen, bearbeiten; der Text bleibt wortwörtlich', () => {
  const dir = tmp();
  assert.deepEqual(prompts.lade(dir), []);
  const text = '# Rolle\nDu bist Sales-Coach.\n\n## Aufgabe\n- Werte das Gespräch aus\n> Zitat\n\n---\nEnde';
  const id = prompts.speichere(dir, { titel: '  Gespräch   auswerten ', text: text + '\r\n\n' });
  assert.equal(id, 'Prompts/Gespräch auswerten.md');
  let alle = prompts.lade(dir);
  assert.deepEqual([alle[0].id, alle[0].titel, alle[0].text], [id, 'Gespräch auswerten', text]);

  // gleicher Name bekommt eine eigene Datei
  assert.equal(prompts.speichere(dir, { titel: 'Gespräch auswerten', text: 'zweiter' }), 'Prompts/Gespräch auswerten 2.md');

  // Bearbeiten ändert Titel und Text, die Datei bleibt dieselbe
  assert.equal(prompts.speichere(dir, { id, titel: 'Neu', text: 'geändert' }), id);
  alle = prompts.lade(dir);
  assert.equal(alle.length, 2);
  assert.deepEqual([alle.find((p) => p.id === id).titel, alle.find((p) => p.id === id).text], ['Neu', 'geändert']);
});

test('Prompts: ohne Namen wird die erste Zeile zum Titel, Leeres und fremde Pfade werden abgelehnt', () => {
  const dir = tmp();
  const id = prompts.speichere(dir, { titel: '', text: 'Analysiere meine Zahlen\nund nenne drei Hebel.' });
  assert.equal(prompts.lade(dir)[0].titel, 'Analysiere meine Zahlen');
  assert.ok(id.startsWith('Prompts/'));
  assert.throws(() => prompts.speichere(dir, { titel: 'x', text: '   ' }), /leer/);
  assert.throws(() => prompts.pfadVon(dir, '../Einwaende/Zu teuer.md'), /nicht gefunden/);
  assert.throws(() => prompts.pfadVon(dir, 'Prompts/../x.md'), /nicht gefunden/);
  assert.throws(() => prompts.speichere(dir, { id: 'Prompts/Fehlt.md', titel: 'x', text: 'y' }), /nicht gefunden/);
});

test('Prompts: von Hand in Obsidian angelegte Notiz ohne Überschrift wird gelesen', () => {
  assert.deepEqual(prompts.parse('Nur Text\nzweite Zeile\n', 'Mein Prompt.md'), { titel: 'Mein Prompt', text: 'Nur Text\nzweite Zeile' });
  assert.deepEqual(prompts.parse('\uFEFF# Titel\r\n\r\nText\r\n', 'x.md'), { titel: 'Titel', text: 'Text' });
});

test('Prompts: kommen beim Export mit', () => {
  const dir = tmp();
  prompts.speichere(dir, { titel: 'Analyse', text: 'Text' });
  assert.equal(paket.packe(dir, {}).dateien['Prompts/Analyse.md'], '# Analyse\n\nText\n');
});
