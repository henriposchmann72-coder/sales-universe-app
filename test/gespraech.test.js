const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const g = require('../src/gespraech');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');
const { rueckblickStatistik } = require('../src/statistik');

test('Gespräch: nur bekannte Felder, Einwände ohne Doppelte, Inhalt erkennen', () => {
  const jetzt = new Date(2026, 9, 6, 10, 0);
  let x = g.leer(jetzt);
  assert.equal(g.hatInhalt(x), false);
  x = g.wendeAn(x, { einwand: 'Zu teuer' }, jetzt);
  x = g.wendeAn(x, { einwand: 'Zu teuer' }, jetzt);
  assert.deepEqual(x.einwaende, ['Zu teuer']);
  assert.equal(g.hatInhalt(x), false, 'nachgeschlagene Einwände allein sind noch kein Gespräch');

  x = g.wendeAn(x, { fragen: ['Wie lösen Sie das heute?', 'wie lösen sie das heute?', ''], archetyp: 'Rot – Der Macher', check: ['gefragt', 'erfunden'], boese: 'x', name: 'Muster GmbH', notizen: 'geheim' }, jetzt);
  assert.deepEqual(x.fragen, ['Wie lösen Sie das heute?']);
  assert.deepEqual(x.check, ['gefragt']);
  assert.equal(x.boese, undefined);
  assert.equal(x.name, undefined, 'über den Kunden wird nichts festgehalten');
  assert.equal(x.notizen, undefined);
  assert.equal(g.hatInhalt(x), true);
  assert.equal(g.GEWOHNHEITEN.length, 7);
});

test('Gespräch: ein Entwurf aus einer älteren Version verliert die Kundendaten', () => {
  const alt = { start: new Date(2026, 9, 1).toISOString(), geaendert: new Date(2026, 9, 1).toISOString(), name: 'Alt GmbH', stand: 'Zusage', notizen: 'vertraulich', gut: ['x'], icp: { muss: ['Echtes Problem'] }, quali: ['problem'], fragen: ['Frage'], einwaende: ['Zu teuer'], check: [] };
  const x = g.wendeAn(alt, {});
  assert.deepEqual(Object.keys(x).sort(), Object.keys(g.leer()).sort());
  assert.deepEqual(x.fragen, ['Frage']);
  assert.equal(x.start, alt.start);
  assert.ok(!JSON.stringify(x).includes('Alt GmbH') && !JSON.stringify(x).includes('vertraulich'));
});

test('Rückblick: enthält nur Eigenes und Zahlen, nichts über den Kunden', () => {
  let x = g.leer(new Date(2026, 9, 6, 10, 0));
  x = g.wendeAn(x, { einwand: 'Zu teuer', fragen: ['A', 'B'], kette: ['problem', 'kosten'], wert: { kundenwert: '1.500', verloren: 2 }, archetyp: 'Blau – Der Analyst', check: ['gefragt', 'schritt'], lernpunkt: '  Früher nach den Kosten fragen  ' });
  const r = g.rueckblick(x);
  assert.deepEqual(r, { check: ['gefragt', 'schritt'], lernpunkt: 'Früher nach den Kosten fragen', kette: 2, fragen: 2, einwaende: 1, archetyp: 'Blau – Der Analyst', ergebnis: '' });
  assert.ok(!JSON.stringify(r).includes('1500'), 'Kundenzahlen werden nicht gespeichert');
});

test('Rückblick-Statistik: Gewohnheiten, Lernpunkte und Kette je Monat', () => {
  const e = (tag, daten) => ({ v: 1, t: new Date(2026, 9, tag, 12).toISOString(), art: 'rueckblick', ...daten });
  const ereignisse = [
    e(2, { check: ['gefragt'], lernpunkt: 'Erster', kette: 3, archetyp: 'Rot – Der Macher' }),
    e(5, { check: ['gefragt', 'schritt'], lernpunkt: '', kette: 6, archetyp: 'Rot – Der Macher' }),
    e(7, { check: [], lernpunkt: 'Dritter', kette: 0, archetyp: '' }),
    { v: 1, t: new Date(2026, 8, 30, 12).toISOString(), art: 'rueckblick', check: ['gefragt'], lernpunkt: 'September', kette: 7 },
    { v: 1, t: new Date(2026, 9, 3, 12).toISOString(), art: 'uebung' },
  ];
  const s = rueckblickStatistik(ereignisse, '2026-10', g.GEWOHNHEITEN);
  assert.equal(s.anzahl, 3);
  assert.equal(s.gewohnheiten.find((w) => w.schluessel === 'gefragt').anzahl, 2);
  assert.equal(s.gewohnheiten.find((w) => w.schluessel === 'schritt').anzahl, 1);
  assert.deepEqual(s.lernpunkte.map((l) => l.text), ['Dritter', 'Erster'], 'neueste zuerst');
  assert.deepEqual(s.typen, { 'Rot – Der Macher': 2 });
  assert.equal(s.ketteSchnitt, 4.5);
  assert.equal(rueckblickStatistik([], '2026-10', g.GEWOHNHEITEN).ketteSchnitt, null);
});

test('Start-Vault: Playbook, Kundentypen, Fragen und Quiz, aber nichts Kundenbezogenes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-g-'));
  vault.erzeugeStartVault(dir, startinhalt);
  const v = vault.ladeVault(dir);
  assert.deepEqual(v.archetypen.map((a) => a.titel), ['Rot – Der Macher', 'Gelb – Der Visionär', 'Grün – Der Beziehungsmensch', 'Blau – Der Analyst']);
  assert.ok(v.archetypen.every((a) => a.kurz && a.frage && a.farbe && a.abschnitte['Typische Sätze'] && a.abschnitte['So sprichst du mit ihm'] && a.abschnitte['Das vermeidest du']));
  assert.equal(v.playbook.length, 25);
  assert.equal(v.playbook[0].titel, 'Das Fundament');
  assert.ok(v.playbook.every((k) => k.kurz && Object.keys(k.abschnitte).length >= 2));
  assert.ok(v.fragenText.includes('## Dringlichkeit') && v.quizText.includes('- [x] '));
  assert.ok(!fs.existsSync(path.join(dir, 'ICP.md')) && !fs.existsSync(path.join(dir, 'Gespraeche')));
  assert.equal(v.gespraeche, undefined);
});

test('Vorlagen aktualisieren: nur Unverändertes wird ersetzt, Bearbeitetes bleibt', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-akt-'));
  const alt = { ...startinhalt, leitprinzipien: '# Leitprinzipien\n\nalte Fassung\n', ENTFERNT: undefined };
  vault.erzeugeStartVault(dir, alt);
  const lies = (rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
  const fassungen = { 'Leitprinzipien.md': [vault.fingerabdruck(lies('Leitprinzipien.md'))], 'Fragen.md': [vault.fingerabdruck(lies('Fragen.md'))], 'Archetypen/Alt.md': [vault.fingerabdruck('alt\n')] };

  // der Nutzer hat seine Fragen bearbeitet und eine alte Vorlage liegt noch da
  fs.writeFileSync(path.join(dir, 'Fragen.md'), '## Meine\n- Meine Frage\n');
  fs.writeFileSync(path.join(dir, 'Archetypen', 'Alt.md'), 'alt\r\n');
  fs.writeFileSync(path.join(dir, 'Archetypen', 'Bearbeitet.md'), 'meins\n');
  // Kundenprofil und Gespräche aus einer älteren Version bleiben unangetastet liegen
  fs.writeFileSync(path.join(dir, 'ICP.md'), 'altes Profil\n');

  const neu = { ...startinhalt, fragenText: '## Neu\n- Neue Frage\n' };
  const r = vault.aktualisiereVorlagen(dir, neu, fassungen, ['Archetypen/Alt.md', 'Archetypen/Bearbeitet.md', 'Archetypen/Fehlt.md']);
  assert.deepEqual(r.aktualisiert, ['Leitprinzipien.md']);
  assert.equal(lies('Leitprinzipien.md'), startinhalt.leitprinzipien);
  assert.match(lies('Fragen.md'), /Meine Frage/, 'bearbeitete Fragen bleiben');
  assert.equal(lies('ICP.md'), 'altes Profil\n');
  assert.deepEqual(r.ueberholt, ['Archetypen/Alt.md'], 'nur unveränderte Altvorlagen, Zeilenenden egal');

  // zweiter Lauf ändert nichts mehr
  assert.deepEqual(vault.aktualisiereVorlagen(dir, neu, fassungen, []).aktualisiert, []);
});

test('Fokus: letzter Vorsatz und die Punkte, die zuletzt am häufigsten fehlten', () => {
  const { fokus } = require('../src/statistik');
  const e = (tag, check, lernpunkt) => ({ v: 1, t: new Date(2026, 9, tag, 12).toISOString(), art: 'rueckblick', check, lernpunkt });
  assert.deepEqual(fokus([], g.GEWOHNHEITEN), { vorsatz: null, schwach: [], rueckblicke: 0 });
  const alle = g.GEWOHNHEITEN.map(([k]) => k);
  const f = fokus([e(3, alle.filter((k) => k !== 'schritt'), 'Älterer Vorsatz'), e(5, alle.filter((k) => k !== 'schritt' && k !== 'gefragt'), 'Früher nach den Kosten fragen'), e(6, alle.filter((k) => k !== 'schritt'), '')], g.GEWOHNHEITEN);
  assert.equal(f.vorsatz.text, 'Früher nach den Kosten fragen');
  assert.equal(f.rueckblicke, 3);
  assert.deepEqual(f.schwach.map((w) => [w.schluessel, w.gelungen, w.von]), [['schritt', 0, 3]], 'gefragt gelang in 2 von 3 und gilt nicht als schwach');
  assert.ok(f.schwach[0].tipp && f.schwach[0].kapitel);
  // jeder Tipp verweist auf ein Kapitel, das es im Playbook gibt
  for (const [, , tipp, kapitel] of g.GEWOHNHEITEN) assert.ok(tipp && startinhalt.kapitel.some((k) => k.titel === kapitel), kapitel);
});
