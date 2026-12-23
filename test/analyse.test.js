const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const analyse = require('../src/analyse');

// Ein Vault, in dem nur das Protokoll liegt: mehr braucht die Auswertung nicht.
function vault(ereignisse) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-an-'));
  fs.mkdirSync(path.join(dir, 'Protokoll'));
  fs.writeFileSync(path.join(dir, 'Protokoll', '2026-10-pc.md'), ereignisse.map((e) => '- ' + JSON.stringify(e)).join('\n') + '\n');
  return dir;
}
const am = (monat, tag, daten) => ({ v: 1, t: new Date(2026, monat - 1, tag, 12).toISOString(), ...daten });

const DATEN = [
  am(9, 20, { art: 'einwand', einwand: 'Zu teuer' }),
  am(9, 21, { art: 'rueckblick', check: ['gefragt'], lernpunkt: 'Mehr fragen', ergebnis: 'termin', kette: 2 }),
  am(10, 2, { art: 'einwand', einwand: 'Zu teuer' }),
  am(10, 2, { art: 'einwand', einwand: 'Zu teuer' }),
  am(10, 3, { art: 'einwand', einwand: 'Keine Zeit' }),
  am(10, 3, { art: 'neu', eingabe: 'wir warten aufs budget' }),
  am(10, 4, { art: 'uebung', bereich: 'einwand', einwand: 'Keine Zeit', gewusst: false }),
  am(10, 4, { art: 'uebung', bereich: 'einwand', einwand: 'Zu teuer', gewusst: true }),
  am(10, 5, { art: 'gelesen', kapitel: 'Das Fundament' }),
  am(10, 6, { art: 'rueckblick', check: ['gefragt', 'schritt'], lernpunkt: 'Früher nach den Kosten fragen', ergebnis: 'abschluss', kette: 6, fragen: 4, einwaende: 2, archetyp: 'Rot – Der Macher' }),
];

test('Analyse: Monat mit Einwänden, Rückblicken, Übungen und Vormonat', () => {
  const m = analyse.monat(vault(DATEN), '2026-10');
  assert.equal(m.monat, '2026-10');
  assert.deepEqual(m.monate_mit_daten, ['2026-10', '2026-09']);
  assert.equal(m.einwaende.nachgeschlagen, 3);
  assert.deepEqual(m.einwaende.rangliste[0], { titel: 'Zu teuer', anzahl: 2 });
  assert.equal(m.einwaende.unbekannte, 1);
  assert.equal(m.vormonat.einwandEreignisse, 1);
  assert.deepEqual([m.rueckblicke.anzahl, m.rueckblicke.abschluesse, m.rueckblicke.termine], [1, 1, 0]);
  assert.deepEqual(m.rueckblicke.vorsaetze, [{ datum: '2026-10-06', text: 'Früher nach den Kosten fragen' }]);
  assert.deepEqual(m.uebungen, { gesamt: 2, gewusst: 1 });
  // unbrauchbare Monatsangabe fällt auf den laufenden Monat zurück
  assert.equal(analyse.monat(vault(DATEN), 'Oktober', new Date(2026, 8, 25)).monat, '2026-09');
});

test('Analyse: Einwände über einen Zeitraum, Unbekannte im Wortlaut', () => {
  const dir = vault(DATEN);
  const alle = analyse.einwaende(dir);
  assert.equal(alle.nachgeschlagen, 4);
  assert.deepEqual(alle.rangliste.map((e) => [e.titel, e.anzahl]), [['Zu teuer', 3], ['Keine Zeit', 1]]);
  assert.deepEqual(alle.unbekannte, ['wir warten aufs budget']);
  assert.equal(analyse.einwaende(dir, { von: '2026-10-01' }).nachgeschlagen, 3);
  assert.equal(analyse.einwaende(dir, { bis: '2026-10-01' }).nachgeschlagen, 1);
});

test('Analyse: Training, Rückblicke und Verlauf', () => {
  const dir = vault(DATEN);
  const t = analyse.training(dir, new Date(2026, 9, 6, 18));
  assert.equal(t.stufe.titel, 'Junior Broker');
  assert.ok(t.punkte > 100 && t.bis_naechste_stufe.fehlen > 0);
  assert.deepEqual(t.kapitel_gelesen, ['Das Fundament']);
  assert.deepEqual(t.noch_unsicher.einwaende.map((k) => k.karte), ['Keine Zeit']);
  assert.equal(t.fokus.vorsatz, 'Früher nach den Kosten fragen');

  const r = analyse.rueckblicke(dir, { anzahl: 1 });
  assert.equal(r.length, 1);
  assert.deepEqual([r[0].datum, r[0].ergebnis, r[0].kundentyp, r[0].entscheidungskette], ['2026-10-06 12:00', 'Abschluss', 'Rot – Der Macher', 6]);
  assert.equal(r[0].gelungen.length + r[0].nicht_gelungen.length, 7);
  assert.equal(analyse.rueckblicke(dir, { monat: '2026-09' })[0].ergebnis, 'Nächster Termin steht');

  const v = analyse.verlauf(dir);
  assert.deepEqual(v.map((z) => [z.monat, z.einwaende_nachgeschlagen, z.rueckblicke, z.abschluesse, z.termine, z.uebungen]), [['2026-09', 1, 1, 0, 1, 0], ['2026-10', 3, 1, 1, 0, 2]]);
  assert.equal(v[1].gewohnheiten_im_schnitt, 2);
});

test('Analyse: leerer Vault liefert leere Ergebnisse statt Fehlern, und nichts wird geschrieben', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-an-leer-'));
  assert.equal(analyse.monat(dir, '2026-10').einwaende.nachgeschlagen, 0);
  assert.deepEqual(analyse.einwaende(dir).rangliste, []);
  assert.equal(analyse.training(dir).punkte, 0);
  assert.deepEqual(analyse.rueckblicke(dir), []);
  assert.deepEqual(analyse.verlauf(dir), []);
  assert.deepEqual(fs.readdirSync(dir), []);
});
