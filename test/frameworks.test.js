const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const fw = require('../src/frameworks');
const ki = require('../src/ki');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sg-fw-'));
const champ = { name: 'CHAMP', kurz: 'Qualifizieren', teile: [{ name: 'Challenges', bedeutung: 'Was drückt den Kunden?', frage: 'Was hält Sie auf?' }, { name: 'Authority', kuerzel: 'A', bedeutung: 'Wer entscheidet?' }, { name: '', bedeutung: '' }] };

test('Eigene Frameworks: speichern, lesen, Kürzel ergänzen, leere Teile weglassen', () => {
  const dir = tmp();
  const datei = fw.speichere(dir, champ);
  assert.equal(datei, 'Frameworks/CHAMP.md');
  const [r] = fw.lade(dir);
  assert.deepEqual([r.name, r.teile.length, r.teile[0].kuerzel, r.teile[1].frage, r.eigen], ['CHAMP', 2, 'C', '', true]);
  // bearbeiten behält die Datei
  assert.equal(fw.speichere(dir, { ...r, kurz: 'Neu' }), datei);
  assert.equal(fw.lade(dir)[0].kurz, 'Neu');
});

test('Eigene Frameworks: Fehler bei fehlendem Namen, zu wenig Teilen, doppelten Namen und fremden Pfaden', () => {
  const dir = tmp();
  assert.throws(() => fw.speichere(dir, { ...champ, name: '' }), /Name/);
  assert.throws(() => fw.speichere(dir, { name: 'X', teile: [{ name: 'A', bedeutung: 'B' }] }), /zwei Teile/);
  assert.throws(() => fw.speichere(dir, { ...champ, name: 'spiced' }, ['SPICED']), /gibt es schon/);
  fw.speichere(dir, champ);
  assert.throws(() => fw.speichere(dir, champ), /gibt es schon/);
  assert.throws(() => fw.speichere(dir, { ...champ, name: 'Y', datei: '../draussen.md' }), /nicht gefunden/);
  assert.throws(() => fw.pfadVon(dir, 'Frameworks/../x.md'), /nicht gefunden/);
  // kaputte Notiz wird übersprungen, statt alles zu blockieren
  fs.writeFileSync(path.join(dir, 'Frameworks', 'Kaputt.md'), 'nur Text');
  assert.equal(fw.lade(dir).length, 1);
});

test('KI: Framework aus Text wird geprüft, Erfundenes ohne Teile abgelehnt', () => {
  const ok = ki.werteFrameworkAus(JSON.stringify({ name: 'CHAMP', kurz: 'x', teile: [{ kuerzel: 'CH', name: 'Challenges', bedeutung: 'Was drückt?', frage: 'Was hält Sie auf?' }, { name: 'Money', bedeutung: 'Budget da?' }] }));
  assert.deepEqual([ok.name, ok.teile.length, ok.teile[1].kuerzel], ['CHAMP', 2, '']);
  assert.match(ki.werteFrameworkAus('{"fehler": "Kein Framework im Text"}').fehler, /Kein Framework/);
  assert.ok(ki.werteFrameworkAus('{"name": "X", "teile": []}').fehler);
  const a = ki.baueFrameworkAnfrage({ text: 'Wir nutzen CHAMP' });
  assert.ok(a.system.includes('Erfinde nichts'));
});

test('Eigene Frameworks: Quizfragen aus dem Dokument werden gespeichert und gelesen', () => {
  const dir = tmp();
  const quiz = [{ frage: 'Wann fragst du nach Authority?', richtig: 'Früh, sobald der Bedarf klar ist', falsch: ['Nie', 'Erst im Vertrag', 'Nur | beim Abschluss'], erklaerung: 'Steht so im Handbuch.' }, { frage: 'Kaputt', richtig: 'x', falsch: ['y'] }];
  fw.speichere(dir, { ...champ, quiz });
  const [r] = fw.lade(dir);
  assert.equal(r.quiz.length, 1);
  assert.deepEqual(r.quiz[0].falsch, ['Nie', 'Erst im Vertrag', 'Nur / beim Abschluss']);
  assert.equal(r.quiz[0].erklaerung, 'Steht so im Handbuch.');
  // ein PDF geht als Dokument an die KI
  const a = ki.baueFrameworkAnfrage({ pdf: 'JVBERi0x' });
  assert.equal(a.messages[0].content[0].type, 'document');
  assert.equal(a.messages[0].content[0].source.media_type, 'application/pdf');
  const x = ki.werteFrameworkAus(JSON.stringify({ name: 'CHAMP', teile: [{ name: 'A', bedeutung: 'b' }, { name: 'C', bedeutung: 'd' }], quiz: [{ frage: 'F', richtig: 'R', falsch: ['1', '2', '3'], erklaerung: 'E' }, { frage: 'unvollständig', richtig: 'R', falsch: ['1'] }] }));
  assert.equal(x.quiz.length, 1);
});
