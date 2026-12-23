const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const begriffe = require('../src/begriffe');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');
const { suche, aehnliche } = require('../src/suche');
const { parseFragen, serialisiereFragen } = require('../src/wissen');
const { Einstellungen } = require('../src/einstellungen');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sg-b-'));

test('Fachbegriffe: Start-Glossar in beiden Sprachen, alphabetisch', () => {
  for (const sprache of ['de', 'en']) {
    const dir = tmp();
    vault.erzeugeStartVault(dir, startinhalt.fuer(sprache));
    const liste = begriffe.lade(dir);
    assert.equal(liste.length, 34, sprache);
    assert.ok(liste.every((b) => b.begriff && b.erklaerung.length > 15));
    assert.deepEqual(liste.map((b) => b.begriff), [...liste.map((b) => b.begriff)].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' })));
  }
});

test('Fachbegriffe: anlegen, ändern, umbenennen, löschen; der Vorspann bleibt', () => {
  const dir = tmp();
  assert.deepEqual(begriffe.lade(dir), []);
  begriffe.speichere(dir, { begriff: '  Churn ', erklaerung: 'Kunden, die kündigen.\nZweite Zeile.' });
  begriffe.speichere(dir, { begriff: 'ARR', erklaerung: 'Jährlich wiederkehrender Umsatz.' });
  assert.deepEqual(begriffe.lade(dir).map((b) => b.begriff), ['ARR', 'Churn']);
  assert.equal(begriffe.lade(dir)[1].erklaerung, 'Kunden, die kündigen.\nZweite Zeile.');

  // doppelt (Groß/Klein egal) und leer werden abgelehnt
  assert.throws(() => begriffe.speichere(dir, { begriff: 'churn', erklaerung: 'x' }), /gibt es schon/);
  assert.throws(() => begriffe.speichere(dir, { begriff: '', erklaerung: 'x' }), /Begriff fehlt/);
  assert.throws(() => begriffe.speichere(dir, { begriff: 'X', erklaerung: '  ' }), /Erklärung fehlt/);

  // ändern und umbenennen
  begriffe.speichere(dir, { alt: 'Churn', begriff: 'Churn', erklaerung: 'Neu erklärt.' });
  begriffe.speichere(dir, { alt: 'ARR', begriff: 'Jahresumsatz (ARR)', erklaerung: 'Jährlich wiederkehrender Umsatz.' });
  assert.deepEqual(begriffe.lade(dir).map((b) => [b.begriff, b.erklaerung]), [['Churn', 'Neu erklärt.'], ['Jahresumsatz (ARR)', 'Jährlich wiederkehrender Umsatz.']]);
  assert.throws(() => begriffe.speichere(dir, { alt: 'Fehlt', begriff: 'Neu', erklaerung: 'x' }), /nicht gefunden/);
  assert.throws(() => begriffe.speichere(dir, { alt: 'Churn', begriff: 'Jahresumsatz (ARR)', erklaerung: 'x' }), /gibt es schon/);

  // eine Überschrift in der Erklärung darf keinen zweiten Begriff erzeugen
  begriffe.speichere(dir, { begriff: 'Trick', erklaerung: 'Text\n## Eingeschleust\nmehr' });
  assert.equal(begriffe.lade(dir).length, 3);

  begriffe.loesche(dir, 'trick');
  assert.throws(() => begriffe.loesche(dir, 'Trick'), /nicht gefunden/);

  // eigener Text über dem ersten Begriff bleibt beim Speichern stehen
  const datei = path.join(dir, begriffe.DATEI);
  fs.writeFileSync(datei, '# Mein Glossar\n\nEigene Einleitung.\n\n## Lead\nMöglicher Kunde.\n');
  begriffe.speichere(dir, { begriff: 'Demo', erklaerung: 'Vorführung.' });
  assert.ok(fs.readFileSync(datei, 'utf8').startsWith('# Mein Glossar\n\nEigene Einleitung.\n\n## Demo\nVorführung.\n\n## Lead\n'));
});

test('Fragen bearbeiten: Themen und Fragen werden gespeichert, Vorspann bleibt, Unbrauchbares fällt weg', () => {
  const alt = startinhalt.fragenText;
  const text = serialisiereFragen(alt, [
    { bereich: '  Budget ', fragen: ['Haben Sie einen Rahmen vorgesehen?', '', '- Wer gibt frei?', 'Wer gibt frei?'] },
    { bereich: '', fragen: ['ohne Thema'] },
    { bereich: 'Leer', fragen: ['  '] },
    { bereich: 'budget', fragen: ['doppeltes Thema'] },
    { bereich: '## Zeit', fragen: ['Bis wann?'] },
  ]);
  assert.ok(text.startsWith('# Fragen im Gespräch\n'), 'Titel und Erklärung bleiben');
  assert.deepEqual(parseFragen(text), [
    { bereich: 'Budget', fragen: ['Haben Sie einen Rahmen vorgesehen?', 'Wer gibt frei?'] },
    { bereich: 'Zeit', fragen: ['Bis wann?'] },
  ]);
  assert.deepEqual(parseFragen(serialisiereFragen('', [{ bereich: 'A', fragen: ['B?'] }])), [{ bereich: 'A', fragen: ['B?'] }]);
  assert.deepEqual(parseFragen(serialisiereFragen(alt, null)), []);
  // unverändert speichern ändert den Inhalt nicht
  assert.deepEqual(parseFragen(serialisiereFragen(alt, parseFragen(alt))), parseFragen(alt));
});

test('Ähnliche Einwände: verlinkte zuerst, dann gleiche Kategorie, ohne Treffer im Wortlaut', () => {
  const alle = startinhalt.einwaende.map((e, i) => ({ ...e, id: 'Einwaende/' + i + '.md', ordner: 'Einwaende' }));
  const treffer = suche(alle, 'zu teuer');
  assert.equal(treffer[0].einwand.titel, 'Zu teuer');
  const nah = aehnliche(alle, 'zu teuer', treffer);
  assert.ok(nah.length > 0 && nah.length <= 4);
  assert.ok(nah.every((e) => !treffer.some((t) => t.einwand.id === e.id)), 'kein Treffer doppelt');
  const titel = nah.map((e) => e.titel);
  assert.ok(titel.includes('Kein Budget') || treffer.some((t) => t.einwand.titel === 'Kein Budget'), 'der verlinkte Einwand ist dabei');
  assert.ok(nah.every((e) => e.kategorie === 'Preis' || ['Kein Budget', 'Das muss ich mir überlegen'].includes(e.titel)));

  // kein direkter Treffer: Suche im Wortlaut der Antworten
  const ohne = suche(alle, 'kündigungsfristen');
  assert.equal(ohne.length, 0);
  assert.ok(aehnliche(alle, 'kündigungsfristen', ohne).some((e) => e.titel === 'Die Vertragslaufzeit ist zu lang'));
  assert.deepEqual(aehnliche(alle, 'xyzqq', []), []);
  assert.deepEqual(aehnliche(alle, '', []), []);
});

test('Bereiche ausblenden: nur bekannte Form, Baum und Optionen bleiben immer', () => {
  const dir = tmp();
  const e = new Einstellungen(path.join(dir, 'e.json'), {});
  assert.deepEqual(e.werte.ausgeblendet, []);
  e.speichere({ ausgeblendet: ['playbook', 'playbook', 'mini:typ', 'baum', 'einstellungen', 'mini:einwand', '../x', 42] });
  assert.deepEqual(e.werte.ausgeblendet, ['playbook', 'mini:typ']);
  e.speichere({ ausgeblendet: 'kaputt' });
  assert.deepEqual(e.werte.ausgeblendet, []);
  // überlebt einen Neustart
  e.speichere({ ausgeblendet: ['hilfe'] });
  assert.deepEqual(new Einstellungen(path.join(dir, 'e.json'), {}).werte.ausgeblendet, ['hilfe']);
});
