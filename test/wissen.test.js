const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { parseFragen, parseQuiz, pruefeAntwort } = require('../src/wissen');
const paket = require('../src/paket');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sg-w-'));

test('Fragen: Bereiche mit ihren Fragen, leere Bereiche fallen weg', () => {
  const b = parseFragen('# Titel\n- ohne Bereich\n\n## Problem\n- Wo hakt es?\n* Was nervt?\n\n## Leer\n\n## Ziel\n- Was wäre ideal?\n');
  assert.deepEqual(b, [
    { bereich: 'Problem', fragen: ['Wo hakt es?', 'Was nervt?'] },
    { bereich: 'Ziel', fragen: ['Was wäre ideal?'] },
  ]);
  assert.deepEqual(parseFragen(''), []);
});

test('Fragen-Vorlage deckt die ganze Discovery ab', () => {
  const namen = parseFragen(startinhalt.fragenText).map((b) => b.bereich);
  for (const n of ['Aktuelle Situation', 'Problem', 'Ursache', 'Auswirkung', 'Persönlich', 'Dringlichkeit', 'Zielbild', 'Entscheidung']) assert.ok(namen.includes(n), n);
});

test('Quiz: richtige Antwort, Erklärung, kaputte Fragen werden übersprungen', () => {
  const q = parseQuiz(
    [
      '## Was kommt zuerst?', '- [ ] Präsentation', '- [x] Diagnose', '> Erst verstehen,', '> dann zeigen.', '',
      '## Zwei richtige', '- [x] a', '- [x] b', '',
      '## Keine richtige', '- [ ] a', '- [ ] b', '',
      '## Nur eine Antwort', '- [x] a', '',
      '## Großes X geht auch', '- [X] ja', '- [ ] nein',
    ].join('\n')
  );
  assert.deepEqual(q, [
    { frage: 'Was kommt zuerst?', antworten: ['Präsentation', 'Diagnose'], richtig: 1, erklaerung: 'Erst verstehen, dann zeigen.' },
    { frage: 'Großes X geht auch', antworten: ['ja', 'nein'], richtig: 0, erklaerung: '' },
  ]);
});

test('Quiz-Vorlage: alle Fragen gültig, mit Erklärung und vier Antworten', () => {
  const q = parseQuiz(startinhalt.quizText);
  assert.ok(q.length >= 30);
  assert.ok(q.every((f) => f.antworten.length === 4 && f.erklaerung && f.richtig === 0));
});

const ergebnis = (text) => Object.fromEntries(pruefeAntwort(text).punkte.map((p) => [p.schluessel, p.ok]));

test('Antwort-Coach: die Musterantwort aus dem Playbook besteht alle Punkte', () => {
  const r = pruefeAntwort('Verstehe, und gut, dass Sie genau auf die Kosten schauen. Wenn Sie sagen zu teuer: im Vergleich zu welcher Alternative?');
  assert.deepEqual([r.erreicht, r.gesamt, r.urteil, r.stufe], [7, 7, 'Sehr gut', 'ok']);
});

test('Antwort-Coach: erkennt die typischen Anfängerfehler', () => {
  const verteidigt = ergebnis('Nein, das stimmt nicht, aber unser System ist jeden Cent wert und wir haben die besten Funktionen.');
  assert.deepEqual([verteidigt.anerkennen, verteidigt.verteidigen, verteidigt.frage, verteidigt.offen, verteidigt.kunde], [false, false, false, false, false]);

  const druck = ergebnis('Das verstehe ich. Ich kann Ihnen einen Rabatt geben, aber das Angebot gilt nur heute. Wollen Sie unterschreiben?');
  assert.equal(druck.druck, false);
  assert.equal(druck.frage, true, 'endet mit einer Frage');
  assert.equal(druck.offen, false, 'aber keiner offenen');

  assert.equal(ergebnis('Verstehe. Womit vergleichen Sie den Preis?').kurz, true);
  assert.equal(ergebnis('Warum?').kurz, false, 'zu knapp');
  assert.equal(ergebnis(('Verstehe, das ist wichtig für Sie. ' + 'Wir schauen uns das gemeinsam ganz genau an. '.repeat(12) + 'Was meinen Sie?')).kurz, false, 'zu lang');
});

test('Antwort-Coach: Anteilnahme mit „ich“ zählt nicht als Reden über sich selbst', () => {
  const r = pruefeAntwort('Das verstehe ich gut. Was genau ist Ihnen dabei am wichtigsten?');
  assert.equal(r.erreicht, 7);
  assert.equal(ergebnis('Wir haben das beste System und unser Team hilft Ihnen. Was meinen Sie?').kunde, false);
});

test('Antwort-Coach: leere Eingabe, Urteil nach Punkten', () => {
  const leer = pruefeAntwort('   ');
  assert.equal(leer.leer, true);
  assert.equal(pruefeAntwort('Verstehe. Was genau meinen Sie damit?').leer, false);
  assert.equal(pruefeAntwort('Unser Produkt ist das beste auf dem Markt und wir sind günstiger als alle anderen Anbieter.').urteil, 'Noch nicht ganz');
});

test('Paket: Export enthält das Wissen, aber nichts Persönliches', () => {
  const dir = tmp();
  vault.erzeugeStartVault(dir, startinhalt);
  fs.writeFileSync(path.join(dir, 'Einwaende', 'Mein eigener.md'), '# Mein eigener\n');
  fs.mkdirSync(path.join(dir, 'Gespraeche'));
  fs.writeFileSync(path.join(dir, 'Gespraeche', '2026-10-06 Kunde.md'), 'geheim');
  fs.writeFileSync(path.join(dir, 'ICP.md'), 'altes Kundenprofil');
  fs.writeFileSync(path.join(dir, 'Protokoll', '2026-10-pc.md'), '- {}');
  fs.writeFileSync(path.join(dir, 'Eingang', 'Offen.md'), 'x');

  const p = paket.packe(dir, { von: 'Henri', jetzt: new Date(2026, 9, 7) });
  const namen = Object.keys(p.dateien);
  assert.equal(p.format, 'salesguide-paket');
  assert.equal(p.von, 'Henri');
  assert.ok(namen.includes('Einwaende/Mein eigener.md') && namen.includes('Playbook/01 Das Fundament.md') && namen.includes('Fragen.md') && namen.includes('Quiz.md'));
  assert.ok(!namen.some((n) => n === 'ICP.md' || n.startsWith('Gespraeche/') || n.startsWith('Protokoll/') || n.startsWith('Eingang/')));
});

test('Paket: Import ergänzt Neues, behält Eigenes, ersetzt nur auf Wunsch', () => {
  const quelle = tmp();
  vault.erzeugeStartVault(quelle, startinhalt);
  fs.writeFileSync(path.join(quelle, 'Einwaende', 'Von Henri.md'), '# Von Henri\n');
  fs.writeFileSync(path.join(quelle, 'Leitprinzipien.md'), '# Leitprinzipien\n- Henris Profil\n');
  const p = JSON.parse(JSON.stringify(paket.packe(quelle, {})));

  const ziel = tmp();
  vault.erzeugeStartVault(ziel, startinhalt);
  fs.writeFileSync(path.join(ziel, 'Einwaende', 'Eigener.md'), '# Eigener\n');

  const plan = paket.plane(ziel, p);
  assert.deepEqual(plan.neu, ['Einwaende/Von Henri.md']);
  assert.deepEqual(plan.anders, ['Leitprinzipien.md']);

  const r = paket.entpacke(ziel, p);
  assert.deepEqual([r.neu, r.ersetzt, r.behalten], [1, 0, 1]);
  assert.ok(fs.existsSync(path.join(ziel, 'Einwaende', 'Von Henri.md')));
  assert.ok(fs.existsSync(path.join(ziel, 'Einwaende', 'Eigener.md')), 'Eigenes bleibt');
  assert.doesNotMatch(fs.readFileSync(path.join(ziel, 'Leitprinzipien.md'), 'utf8'), /Henris Profil/);

  const r2 = paket.entpacke(ziel, p, { ersetzen: true });
  assert.deepEqual([r2.neu, r2.ersetzt], [0, 1]);
  assert.match(fs.readFileSync(path.join(ziel, 'Leitprinzipien.md'), 'utf8'), /Henris Profil/);
});

test('Paket: fremde Pfade und falsche Dateien werden abgelehnt', () => {
  const ziel = tmp();
  assert.throws(() => paket.pruefe({ format: 'anderes', dateien: {} }), /keine Sales Universe-Datei/);
  assert.throws(() => paket.pruefe(null), /keine Sales Universe-Datei/);
  assert.throws(() => paket.pruefe({ format: paket.FORMAT, dateien: { '../boese.md': 'x', 'Gespraeche/x.md': 'x' } }), /keine Inhalte/);

  const p = { format: paket.FORMAT, dateien: { 'Einwaende/Gut.md': '# Gut\n', '../draussen.md': 'x', 'Einwaende/../../weg.md': 'x', 'Einwaende/unter/ordner.md': 'x', 'Protokoll/2026.md': 'x', 'Einwaende/skript.exe': 'x', 'C:\\Windows\\x.md': 'x', 'Einwaende/Zahl.md': 5 } };
  assert.deepEqual(Object.keys(paket.pruefe(p).dateien), ['Einwaende/Gut.md']);
  paket.entpacke(ziel, p);
  assert.deepEqual(fs.readdirSync(ziel), ['Einwaende']);
  assert.deepEqual(fs.readdirSync(path.join(ziel, 'Einwaende')), ['Gut.md']);
  assert.equal(fs.existsSync(path.join(ziel, '..', 'draussen.md')), false);
});
