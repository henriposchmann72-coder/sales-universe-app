const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const abfrage = require('../renderer/abfrage');
const vokabeln = require('../src/vokabeln');
const { uebungsStand } = require('../src/statistik');
const aufstieg = require('../src/aufstieg');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');

test('Tippen: Abkürzung, Langform, kleine Tippfehler zählen, Falsches nicht', () => {
  assert.ok(abfrage.passt('cac', 'CAC (Customer Acquisition Cost)'));
  assert.ok(abfrage.passt('Customer Acquisition Cost', 'CAC (Customer Acquisition Cost)'));
  assert.ok(abfrage.passt('Customer Aquisition Cost', 'CAC (Customer Acquisition Cost)'));
  assert.ok(abfrage.passt('Verwässerung', 'Dilution (Verwässerung)'));
  assert.ok(abfrage.passt('pitch deck', 'Pitch / Pitch Deck'));
  assert.ok(abfrage.passt('Integromat', 'Make (ehemals Integromat)'));
  assert.ok(abfrage.passt('Economic Buyr', 'Economic Buyer'));
  assert.ok(abfrage.passt('  burn-rate ', 'Burn Rate'));
  assert.ok(!abfrage.passt('LTV', 'CAC (Customer Acquisition Cost)'));
  assert.ok(!abfrage.passt('Pain', 'Paid'), 'kurze Wörter brauchen die genaue Schreibweise');
  assert.ok(!abfrage.passt('', 'Need'));
  assert.ok(!abfrage.passt('Decision Process', 'Decision Criteria'));
});

test('Level: Profi wird frei, wenn die Hälfte auf Mittel oder höher sitzt', () => {
  const schluessel = ['a', 'b', 'c', 'd'];
  assert.strictEqual(abfrage.offenBis({}, schluessel), 2);
  assert.strictEqual(abfrage.fehltBis3({}, schluessel), 2);
  const stand = { a: { stufe: 2 }, b: { stufe: 1 } };
  assert.strictEqual(abfrage.offenBis(stand, schluessel), 2);
  stand.b.stufe = 3;
  assert.strictEqual(abfrage.offenBis(stand, schluessel), 3);
  assert.strictEqual(abfrage.fehltBis3(stand, schluessel), 0);
});

test('Lernstand: höchstes Level je Karte, alte Übungen zählen als Mittel, Bestwert je Test-Level', () => {
  const s = uebungsStand([
    { art: 'uebung', bereich: 'vokabel', thema: 'Runway', gewusst: true, stufe: 1 },
    { art: 'uebung', bereich: 'vokabel', thema: 'Runway', gewusst: true, stufe: 3 },
    { art: 'uebung', bereich: 'vokabel', thema: 'Runway', gewusst: false, stufe: 3 },
    { art: 'uebung', bereich: 'wissen', thema: 'Alt', gewusst: true },
    { art: 'test', stufe: 2, richtig: 9, von: 15 },
    { art: 'test', stufe: 2, richtig: 13, von: 15 },
    { art: 'test', stufe: 2, richtig: 10, von: 15 },
  ]);
  assert.deepStrictEqual(s.vokabel.Runway, { gewusst: 2, nicht: 1, zuletzt: false, stufe: 3 });
  assert.strictEqual(s.wissen.Alt.stufe, 2);
  assert.deepStrictEqual(s.tests[2], { richtig: 13, von: 15, prozent: 87 });
});

test('Punkte: richtig auf Profi bringt einen Zuschlag', () => {
  const t = new Date().toISOString();
  const mittel = aufstieg.berechne([{ t, art: 'uebung', bereich: 'wissen', thema: 'x', gewusst: true, stufe: 2 }]);
  const profi = aufstieg.berechne([{ t, art: 'uebung', bereich: 'wissen', thema: 'x', gewusst: true, stufe: 3 }]);
  const falsch = aufstieg.berechne([{ t, art: 'uebung', bereich: 'wissen', thema: 'x', gewusst: false, stufe: 3 }]);
  assert.strictEqual(profi.punkte - mittel.punkte, 5);
  assert.ok(falsch.punkte < mittel.punkte);
});

test('Vokabeln: beide Sprachen gleich lang, gleiche Gebiete, keine doppelten Begriffe', () => {
  const de = require('../src/vokabelliste');
  const en = require('../src/en/vokabelliste');
  assert.ok(de.length >= 120);
  assert.strictEqual(de.length, en.length);
  de.forEach(([, gebiet, erklaerung], i) => {
    assert.strictEqual(en[i][1], gebiet, `${de[i][0]}: Gebiet`);
    assert.ok(erklaerung.length > 20 && en[i][2].length > 20, de[i][0]);
    assert.ok(!/[äöüÄÖÜß]/.test(en[i][2]), `${en[i][0]}: englische Erklärung enthält Umlaute`);
  });
  for (const liste of [de, en]) {
    const namen = liste.map(([b]) => b.toLowerCase());
    assert.strictEqual(new Set(namen).size, namen.length, 'doppelte Begriffe');
  }
});

test('Vokabeln: Notiz im Vault wird angelegt und mit Gebiet gelesen', () => {
  for (const sprache of ['de', 'en']) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-vokabel-'));
    vault.erzeugeStartVault(dir, startinhalt.fuer(sprache));
    const liste = vokabeln.lade(dir);
    assert.strictEqual(liste.length, require(sprache === 'en' ? '../src/en/vokabelliste' : '../src/vokabelliste').length);
    const runway = liste.find((v) => v.begriff === 'Runway');
    assert.strictEqual(runway.gebiet, 'Kennzahlen');
    assert.ok(!runway.erklaerung.includes('Gebiet:'));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Fortschritt fürs Widget: Framework-Karten wie im Training gezählt', () => {
  const fortschritt = require('../src/fortschritt');
  const methoden = require('../src/methoden');
  // SPICED 5 Teile -> 5*3+4, MEDDIC 6 -> 6*3+5, BANT 4 -> 4*3+3
  assert.strictEqual(fortschritt.methodenIds(methoden.rahmen).length, 19 + 23 + 15);
  const r = fortschritt.berechne({}, { rahmen: methoden.rahmen });
  assert.deepStrictEqual(r.teile.find((t) => t.schluessel === 'methode'), { schluessel: 'methode', name: 'Frameworks', hat: 0, von: 57 });
});

test('Wiederholung: gestern, vor 3, 7, 14, 30 Tagen; falsche zuerst; höchstens 20', () => {
  const verlauf = {
    '2026-10-21': ['wissen|A', 'vokabel|Runway'],
    '2026-10-19': ['typ|Satz'],
    '2026-10-15': ['wissen|B'],
    '2026-10-20': ['wissen|nicht dran'],
    '2026-09-22': ['methode|SPICED|frage|0'],
  };
  const stand = { wissen: { A: { zuletzt: true }, B: { zuletzt: false } } };
  const f = abfrage.faellig(verlauf, stand, '2026-10-22');
  assert.deepStrictEqual(f.map((x) => x.bereich + '|' + x.karte), ['wissen|B', 'wissen|A', 'vokabel|Runway', 'typ|Satz', 'methode|SPICED|frage|0']);
  assert.strictEqual(abfrage.tagMinus('2026-03-01', 1), '2026-02-28');
  const viel = { '2026-10-21': Array.from({ length: 30 }, (_, i) => 'wissen|' + i) };
  assert.strictEqual(abfrage.faellig(viel, {}, '2026-10-22').length, 20);
});

test('Lernstand: Verlauf je Tag, Lernzeit, neue Karten, Lektionen und Wiederholung', () => {
  const am = (tag, h, e) => ({ v: 1, t: new Date(2026, 9, tag, h).toISOString(), ...e });
  const s = uebungsStand([
    am(21, 9, { art: 'uebung', bereich: 'wissen', thema: 'A', gewusst: true, sekunden: 40 }),
    am(21, 10, { art: 'uebung', bereich: 'wissen', thema: 'A', gewusst: false, sekunden: 20 }),
    am(22, 9, { art: 'uebung', bereich: 'wissen', thema: 'A', gewusst: true, sekunden: 999 }),
    am(22, 9, { art: 'lektion', id: 'typ-1', bestanden: true }),
    am(22, 10, { art: 'wiederholung', anzahl: 1 }),
  ]);
  assert.deepStrictEqual(s.verlauf['2026-10-21'], ['wissen|A']);
  assert.deepStrictEqual(s.tage['2026-10-21'], { sekunden: 60, karten: 2, neu: 1, richtig: 1, lektionen: 0, wiederholung: false });
  assert.deepStrictEqual(s.tage['2026-10-22'], { sekunden: 300, karten: 1, neu: 0, richtig: 1, lektionen: 1, wiederholung: true });
  assert.strictEqual(s.erst['wissen|A'], '2026-10-21');
});

test('Netzwerk: Kapitel, Quiz und Vorlagen in beiden Sprachen gleich, Sterne in eigener Galaxie', () => {
  const de = require('../src/netzwerk');
  const en = require('../src/en/netzwerk');
  assert.strictEqual(de.kapitel.length, en.kapitel.length);
  assert.strictEqual(de.quiz.length, 50);
  assert.strictEqual(en.quiz.length, 50);
  assert.strictEqual(de.vorlagen.length, en.vorlagen.length);
  for (const [titel, wann, text] of en.vorlagen) assert.ok(titel && wann && text && !/[äöüß]/.test(titel + wann + text), titel);
  // Das letzte Kapitel ist neu: bestehende Kapitel-Nummern im Vault bleiben gleich
  assert.strictEqual(de.kapitel[6].titel, 'Netzwerk pflegen und nutzen');
  const netz = [de.quiz[0][0]];
  const s = abfrage.sterne({ wissen: { [netz[0]]: { zuletzt: true, stufe: 2 }, Andere: { zuletzt: true, stufe: 2 } }, erst: {} }, '2026-10-22', null, netz);
  const g = Object.fromEntries(s.galaxien.map((x) => [x.b, x.anzahl]));
  assert.strictEqual(g.netzwerk, 1);
  assert.strictEqual(g.wissen, 1);
});
