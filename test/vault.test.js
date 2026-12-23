const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sg-vault-'));

const NOTIZ = `---
typ: einwand
aliases:
  - haben schon crm
  - nutzen hubspot
kategorie: Wettbewerb
phase: Bedarf ermitteln
kundentypen: [Agentur]
status: geprueft
eigenes: bleibt
---
# Wir haben schon ein CRM

> „Wir haben bereits ein CRM.“

## Beispielantwort
Das ist gut.

## Eigener Abschnitt
Bleibt erhalten.
`;

test('parseNotiz liest Frontmatter, Titel, Zitat und Abschnitte', () => {
  const n = vault.parseNotiz(NOTIZ, 'x/Datei.md');
  assert.equal(n.titel, 'Wir haben schon ein CRM');
  assert.equal(n.zitat, 'Wir haben bereits ein CRM.');
  assert.deepEqual(n.aliases, ['haben schon crm', 'nutzen hubspot']);
  assert.deepEqual(n.kundentypen, ['Agentur']);
  assert.equal(n.phase, 'Bedarf ermitteln');
  assert.equal(n.abschnitte.Beispielantwort, 'Das ist gut.');
  assert.equal(n.abschnitte['Eigener Abschnitt'], 'Bleibt erhalten.');
  assert.equal(n.fehler, null);
});

test('kaputtes Frontmatter: Notiz bleibt lesbar und wird markiert', () => {
  const n = vault.parseNotiz('---\naliases: [offen\n---\n# Titel\n\n## Beispielantwort\nText\n', 'Datei.md');
  assert.match(n.fehler, /Frontmatter/);
  assert.equal(n.titel, 'Titel');
  assert.equal(n.abschnitte.Beispielantwort, 'Text');
  assert.deepEqual(n.aliases, []);
});

test('Notiz ohne Frontmatter und ohne Überschrift nimmt den Dateinamen', () => {
  const n = vault.parseNotiz('nur Text\n', 'Ordner/Zu teuer.md');
  assert.equal(n.titel, 'Zu teuer');
  assert.equal(n.status, 'geprueft');
  assert.equal(n.fehler, null);
});

test('serialisieren und parsen ergibt dieselben Daten, fremde Felder bleiben', () => {
  const a = vault.parseNotiz(NOTIZ, 'Datei.md');
  const b = vault.parseNotiz(vault.serialisiereNotiz(a), 'Datei.md');
  for (const k of ['titel', 'zitat', 'aliases', 'kategorie', 'phase', 'kundentypen', 'status']) assert.deepEqual(b[k], a[k], k);
  assert.equal(b.meta.eigenes, 'bleibt');
  assert.equal(b.abschnitte['Eigener Abschnitt'], 'Bleibt erhalten.');

  // Storytelling-Markierung übersteht das Speichern und lässt sich wieder entfernen
  const c = vault.parseNotiz(vault.serialisiereNotiz({ ...a, storytelling: 'muss' }), 'Datei.md');
  assert.equal(c.storytelling, 'muss');
  assert.equal(vault.parseNotiz(vault.serialisiereNotiz({ ...c, storytelling: '' }), 'Datei.md').storytelling, '');
});

test('sichererName entfernt verbotene Zeichen und fängt Sonderfälle ab', () => {
  assert.equal(vault.sichererName('Was kostet das? 50€/Seat: "zu viel"'), 'Was kostet das 50€ Seat zu viel');
  assert.equal(vault.sichererName('   '), 'Einwand');
  assert.equal(vault.sichererName('con'), '_con');
  assert.equal(vault.sichererName('Punkt am Ende...'), 'Punkt am Ende');
  assert.ok(vault.sichererName('x'.repeat(300)).length <= 80);
});

test('ergaenzeAlias ändert nur das Frontmatter und fügt nichts doppelt ein', () => {
  const dir = tmp();
  const datei = path.join(dir, 'n.md');
  fs.writeFileSync(datei, NOTIZ);
  const koerper = NOTIZ.slice(NOTIZ.indexOf('# Wir'));

  assert.equal(vault.ergaenzeAlias(datei, 'sind versorgt'), true);
  const danach = fs.readFileSync(datei, 'utf8');
  assert.ok(danach.endsWith(koerper), 'Text unter dem Frontmatter unverändert');
  assert.deepEqual(vault.parseNotiz(danach, datei).aliases, ['haben schon crm', 'nutzen hubspot', 'sind versorgt']);
  assert.equal(vault.parseNotiz(danach, datei).meta.eigenes, 'bleibt');

  assert.equal(vault.ergaenzeAlias(datei, 'Sind Versorgt'), false);
  assert.equal(fs.readFileSync(datei, 'utf8'), danach);
});

test('ergaenzeAlias lässt eine Notiz mit defektem Frontmatter unangetastet', () => {
  const dir = tmp();
  const datei = path.join(dir, 'n.md');
  const kaputt = '---\naliases: [offen\n---\n# Titel\n';
  fs.writeFileSync(datei, kaputt);
  assert.throws(() => vault.ergaenzeAlias(datei, 'neu'), /defekt/);
  assert.equal(fs.readFileSync(datei, 'utf8'), kaputt);
});

test('ergaenzeAlias legt Frontmatter an, wenn keines da ist', () => {
  const dir = tmp();
  const datei = path.join(dir, 'n.md');
  fs.writeFileSync(datei, '# Titel\n\nText\n');
  vault.ergaenzeAlias(datei, 'neu');
  const n = vault.parseNotiz(fs.readFileSync(datei, 'utf8'), datei);
  assert.deepEqual(n.aliases, ['neu']);
  assert.equal(n.titel, 'Titel');
});

test('Start-Vault: alle Einwände landen im Baum und überschreiben nichts', () => {
  const dir = tmp();
  vault.erzeugeStartVault(dir, startinhalt);
  const v = vault.ladeVault(dir);
  assert.equal(v.einwaende.length, startinhalt.einwaende.length);
  assert.deepEqual(v.phasen, startinhalt.phasen.map((p) => p.name));
  assert.ok(v.phasenInfo.every((p) => p.abschnitte['So gehst du vor'] && p.abschnitte.Storytelling && p.abschnitte['Der Kunde ist der Held']));
  // jeder Einwand sagt, ob eine Geschichte hilft, und begründet es
  assert.ok(v.einwaende.every((e) => ['muss', 'kann', 'nein'].includes(e.storytelling) && e.abschnitte.Geschichte));
  assert.ok(fs.existsSync(path.join(dir, 'Leitprinzipien.md')));
  assert.deepEqual(v.kundentypen, startinhalt.kundentypen);
  assert.ok(v.einwaende.every((e) => e.ordner === 'Einwaende' && !e.fehler && e.status === 'entwurf'));
  assert.ok(v.einwaende.every((e) => e.abschnitte.Beispielantwort && e.aliases.length));
  assert.match(v.produkt, /50 €/);

  const datei = path.join(dir, 'Einwaende', 'Zu teuer.md');
  fs.writeFileSync(datei, '# Zu teuer\n\nmeine Fassung\n');
  vault.erzeugeStartVault(dir, startinhalt);
  assert.match(fs.readFileSync(datei, 'utf8'), /meine Fassung/);
});

test('speichereNotiz: neu anlegen, Dublette, umbenennen und aus dem Eingang verschieben', () => {
  const dir = tmp();
  const daten = { titel: 'Zu teuer?', aliases: ['teuer'], status: 'entwurf', abschnitte: { Beispielantwort: 'A' } };
  const a = vault.speichereNotiz(dir, { ordner: 'Eingang', daten });
  const b = vault.speichereNotiz(dir, { ordner: 'Eingang', daten });
  assert.equal(a, 'Eingang/Zu teuer.md');
  assert.equal(b, 'Eingang/Zu teuer 2.md');

  const c = vault.speichereNotiz(dir, { id: a, ordner: 'Einwaende', daten: { ...daten, titel: 'Preis zu hoch', status: 'geprueft' } });
  assert.equal(c, 'Einwaende/Preis zu hoch.md');
  assert.equal(fs.existsSync(path.join(dir, a)), false);
  const v = vault.ladeVault(dir);
  assert.equal(v.einwaende.find((e) => e.id === c).status, 'geprueft');

  // unverändert speichern behält den Dateinamen
  assert.equal(vault.speichereNotiz(dir, { id: c, daten: { ...daten, titel: 'Preis zu hoch' } }), c);
});

test('speichereNotiz lehnt Pfade außerhalb des Vaults und leere Titel ab', () => {
  const dir = tmp();
  assert.throws(() => vault.speichereNotiz(dir, { id: '../draussen.md', daten: { titel: 'x' } }), /nicht gefunden|außerhalb/);
  assert.throws(() => vault.speichereNotiz(dir, { id: 'Einwaende/../../draussen.md', daten: { titel: 'x' } }), /nicht gefunden|außerhalb/);
  // Nur Einwände und Eingang: keine anderen Notizen, keine anderen Ordner
  assert.throws(() => vault.speichereNotiz(dir, { id: 'Fachbegriffe.md', daten: { titel: 'x' } }), /nicht gefunden/);
  assert.throws(() => vault.speichereNotiz(dir, { id: 'Playbook/01 Das Fundament.md', daten: { titel: 'x' } }), /nicht gefunden/);
  assert.throws(() => vault.speichereNotiz(dir, { ordner: '../draussen', daten: { titel: 'x' } }), /Ordner/);
  assert.throws(() => vault.speichereNotiz(dir, { ordner: 'Playbook', daten: { titel: 'x' } }), /Ordner/);
  assert.throws(() => vault.speichereNotiz(dir, { daten: { titel: '  ' } }), /Titel/);
});

test('speichereNotiz überschreibt keine Notiz mit defektem Frontmatter', () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'Einwaende'));
  const kaputt = '---\naliases: [offen\n---\n# Titel\n';
  fs.writeFileSync(path.join(dir, 'Einwaende', 'k.md'), kaputt);
  assert.throws(() => vault.speichereNotiz(dir, { id: 'Einwaende/k.md', daten: { titel: 'Titel' } }), /defekt/);
  assert.equal(fs.readFileSync(path.join(dir, 'Einwaende', 'k.md'), 'utf8'), kaputt);
});
