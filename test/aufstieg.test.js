const test = require('node:test');
const assert = require('node:assert/strict');
const a = require('../src/aufstieg');
const g = require('../src/gespraech');

const am = (tag, daten) => ({ v: 1, t: new Date(2026, 9, tag, 12).toISOString(), ...daten });

test('Aufstieg: ohne Ereignisse Stufe 1, keine Punkte, keine Serie', () => {
  const s = a.berechne([], new Date(2026, 9, 10));
  assert.deepEqual([s.punkte, s.stufe.nr, s.stufe.titel, s.serie, s.anteil], [0, 1, 'Cold Caller', 0, 0]);
  assert.equal(s.naechste.fehlt, 100);
});

test('Aufstieg: Punkte nur für Echtes, Kapitel zählen einmal', () => {
  const s = a.berechne(
    [
      am(8, { art: 'uebung', gewusst: true }), // 10
      am(8, { art: 'uebung', gewusst: false }), // 5
      am(8, { art: 'gelesen', kapitel: 'Das Fundament' }), // 20
      am(8, { art: 'gelesen', kapitel: 'Das Fundament' }), // doppelt: 0
      am(9, { art: 'rueckblick', check: ['gefragt', 'schritt'], ergebnis: 'abschluss' }), // 15 + 10 + 50
      am(9, { art: 'einwand' }), // zählt nicht
      { v: 1, t: 'kaputt', art: 'uebung', gewusst: true }, // zählt nicht
    ],
    new Date(2026, 9, 10, 9)
  );
  assert.equal(s.punkte, 10 + 5 + 20 + 75 + 2 * 10); // plus zwei aktive Tage
  assert.deepEqual(s.teile, { uebungen: 2, gewusst: 1, kapitel: 1, rueckblicke: 1, abschluesse: 1, termine: 0, lektionen: 0 });
  assert.equal(s.stufe.titel, 'Junior Broker');
  assert.equal(s.naechste.titel, 'Broker');
  assert.equal(s.serie, 2, 'heute noch nichts: die Serie bis gestern bleibt');
  assert.equal(s.heute, false);
});

test('Aufstieg: Serie reißt nach einem Tag Pause, höchste Stufe hat kein Nächstes', () => {
  const s = a.berechne([am(5, { art: 'uebung' }), am(6, { art: 'uebung' }), am(9, { art: 'uebung' })], new Date(2026, 9, 9, 20));
  assert.equal(s.serie, 1);
  assert.equal(s.heute, true);
  const viele = Array.from({ length: 400 }, (_, i) => am(1 + (i % 9), { art: 'uebung', gewusst: true }));
  const oben = a.berechne(viele, new Date(2026, 9, 10));
  assert.equal(oben.stufe.nr, a.STUFEN.length);
  assert.equal(oben.naechste, null);
  assert.equal(oben.anteil, 100);
});

test('Aufstieg: ein ehrliches Nein zählt, das Ergebnis nimmt nur Bekanntes an', () => {
  assert.equal(a.rueckblickPunkte({ check: [], ergebnis: 'nein' }), 30);
  assert.equal(a.rueckblickPunkte({ check: ['gefragt'], ergebnis: 'erfunden' }), 20);
  let x = g.wendeAn(g.leer(), { ergebnis: 'erfunden' });
  assert.equal(x.ergebnis, '');
  x = g.wendeAn(x, { ergebnis: 'termin' });
  assert.equal(g.rueckblick(x).ergebnis, 'termin');
  assert.equal(g.hatInhalt(x), true);
});

test('Tagesziel: die Serie zählt erst mit erreichtem Ziel, ältere Tage zählen wie früher', () => {
  const richtig = (tag) => am(tag, { art: 'uebung', gewusst: true }); // 10 XP
  const ereignisse = [
    richtig(1), // vor dem Tagesziel: jede Übung zählt
    richtig(2),
    am(3, { art: 'tagesziel', xp: 30 }),
    richtig(3), richtig(3), richtig(3), // 30 XP: Ziel erreicht
    richtig(4), // 10 XP: verfehlt, Serie reißt
    richtig(5), richtig(5), richtig(5),
    richtig(6), richtig(6),
  ];
  const s = a.berechne(ereignisse, new Date(2026, 9, 6, 20));
  assert.equal(s.ziel, 30);
  assert.equal(s.heuteXP, 20);
  assert.equal(s.zielHeute, false);
  assert.equal(s.serie, 1, 'nur der 5., heute fehlt noch');
  assert.equal(s.rekord, 3);
  assert.equal(s.letzterTag, '2026-10-05');
  assert.deepEqual(s.woche.at(-1), { tag: '2026-10-06', xp: 20, ziel: false });
});

test('Serien-Schutz: nach 7 Tagen einen verdient, er rettet einen verpassten Tag', () => {
  const ereignisse = [am(1, { art: 'tagesziel', xp: 10 })];
  for (let tag = 1; tag <= 7; tag++) ereignisse.push(am(tag, { art: 'uebung', gewusst: true }));
  // der 8. fällt aus, am 9. geht es weiter
  ereignisse.push(am(9, { art: 'uebung', gewusst: true }));
  const s = a.berechne(ereignisse, new Date(2026, 9, 9, 20));
  assert.equal(s.serie, 8);
  assert.equal(s.schutz, 0);
  assert.deepEqual(s.gerettet, ['2026-10-08']);
  assert.deepEqual(s.meilensteine.erreicht, [3, 7]);
  assert.equal(s.meilensteine.naechster, 14);
  // ohne Schutz reißt sie: zwei verpasste Tage
  const zwei = a.berechne([...ereignisse.slice(0, -1), am(10, { art: 'uebung', gewusst: true })], new Date(2026, 9, 10, 20));
  assert.equal(zwei.serie, 1);
});

test('Lektion: bestanden bringt Bonus-XP, perfekt noch mehr, und wird gemerkt', () => {
  const s = a.berechne([am(4, { art: 'lektion', id: 'typ-1', bestanden: true, fehler: 0 }), am(4, { art: 'lektion', id: 'wissen-1', bestanden: false, fehler: 5 })], new Date(2026, 9, 4, 20));
  assert.equal(s.heuteXP, a.PUNKTE.lektion + a.PUNKTE.perfekt);
  assert.deepEqual(s.lektionen, ['typ-1']);
  assert.equal(s.teile.lektionen, 1);
});
