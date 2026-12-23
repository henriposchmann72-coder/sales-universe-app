const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const startinhalt = require('../src/startinhalt');
const vault = require('../src/vault');
const i18n = require('../src/i18n');
const en = require('../renderer/i18n-en.js');
const { parseQuiz, parseFragen, pruefeAntwort } = require('../src/wissen');
const { GEWOHNHEITEN } = require('../src/gespraech');
const { KETTE } = require('../src/wert');
const { STUFEN, ERGEBNISSE } = require('../src/aufstieg');

const de = startinhalt.fuer('de');
const eng = startinhalt.fuer('en');
const deutscheZeichen = /[äöüßÄÖÜ„]/;

test('Englischer Startinhalt: gleicher Umfang und gleicher Aufbau wie der deutsche', () => {
  assert.equal(startinhalt.fuer('fr'), de, 'unbekannte Sprache fällt auf Deutsch zurück');
  assert.equal(eng.VERSION, de.VERSION);
  assert.equal(eng.einwaende.length, de.einwaende.length);
  assert.equal(eng.kapitel.length, de.kapitel.length);
  assert.equal(eng.archetypen.length, de.archetypen.length);
  assert.equal(eng.phasen.length, de.phasen.length);
  assert.equal(parseQuiz(eng.quizText).length, parseQuiz(de.quizText).length);
  assert.deepEqual(parseFragen(eng.fragenText).map((b) => b.fragen.length), parseFragen(de.fragenText).map((b) => b.fragen.length));
  eng.einwaende.forEach((e, i) => {
    const d = de.einwaende[i];
    assert.equal(e.storytelling, d.storytelling, e.titel);
    assert.equal(de.phasen.findIndex((p) => p.name === d.phase), eng.phasen.findIndex((p) => p.name === e.phase), e.titel + ': gleiche Phase');
    assert.deepEqual(Object.keys(e.abschnitte), Object.keys(d.abschnitte), e.titel);
    for (const [name, text] of Object.entries(e.abschnitte)) {
      assert.ok(text.trim(), `${e.titel}: Abschnitt ${name} ist leer`);
      assert.equal(text.split('\n').length, d.abschnitte[name].split('\n').length, `${e.titel}: ${name} hat gleich viele Zeilen`);
      assert.ok(!deutscheZeichen.test(text), `${e.titel}: ${name} enthält noch Deutsch`);
    }
  });
  // Verweise zeigen auf Einwände, die es gibt
  const titel = eng.einwaende.map((e) => e.titel);
  assert.equal(new Set(titel).size, titel.length);
  for (const e of eng.einwaende) for (const m of e.abschnitte['Ähnliche Einwände'].matchAll(/\[\[(.+?)\]\]/g)) assert.ok(titel.includes(m[1]), `${e.titel} -> ${m[1]}`);
  for (const k of eng.kapitel) assert.ok(!deutscheZeichen.test(k.titel + k.kurz + k.text), k.titel);
  // Kundentypen: gleiche Farben und dieselben Abschnitts-Schlüssel, die die App nachschlägt
  eng.archetypen.forEach((t, i) => {
    assert.equal(t.farbe, de.archetypen[i].farbe);
    assert.deepEqual(Object.keys(t.abschnitte), Object.keys(de.archetypen[i].abschnitte));
  });
});

test('Englischer Vault: wird angelegt, gelesen und stört den deutschen nicht', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-en-'));
  vault.erzeugeStartVault(dir, eng);
  const v = vault.ladeVault(dir);
  assert.equal(v.einwaende.length, 33);
  assert.deepEqual(v.phasen, ['Opening', 'Discovery', 'Offer', 'Decision']);
  assert.equal(v.playbook.length, 25);
  assert.equal(v.playbook[0].titel, 'The foundation');
  assert.deepEqual(v.archetypen.map((a) => a.titel), ['Red – The Driver', 'Yellow – The Visionary', 'Green – The Relationship Builder', 'Blue – The Analyst']);
  const e = v.einwaende.find((x) => x.titel === 'Too expensive');
  assert.ok(e.abschnitte.Beispielantwort.includes('compared with which alternative'));
  assert.ok(e.abschnitte['Was dahinter steckt'].includes('What helps:'));
  assert.ok(v.archetypen[0].abschnitte['Typische Sätze'].includes('What is in it for me?'));
  // die Kapitel, auf die der Fokus verweist, gibt es im englischen Playbook unter dem übersetzten Titel
  for (const [, , , kapitel] of GEWOHNHEITEN) assert.ok(v.playbook.some((p) => p.titel === en.uebersetze(kapitel)), kapitel);
});

test('Wörterbuch: feste Texte, Texte mit Platzhaltern, Unbekanntes bleibt', () => {
  assert.equal(i18n.t('de', 'Speichern'), 'Speichern');
  assert.equal(i18n.t('en', 'Speichern'), 'Save');
  assert.equal(i18n.t('en', ' oder '), ' or ', 'Leerzeichen am Rand bleiben');
  assert.equal(i18n.t('en', '33 Einwände im Baum'), '33 objections in the tree');
  assert.equal(i18n.t('en', 'Strg + Umschalt + Leertaste'), 'Ctrl + Shift + Space');
  assert.equal(i18n.t('en', 'etwa 3.000 € im Monat, 36.000 € im Jahr'), 'about €3,000 per month, €36,000 per year');
  assert.equal(i18n.t('en', 'Statistiken · Oktober 2026'), 'Statistics · October 2026');
  assert.equal(i18n.t('en', 'Aufgestiegen: Der Wolf!'), 'Promoted: The Wolf!');
  assert.equal(i18n.t('en', '„Zu teuer“ in den Papierkorb verschieben?'), 'Move “Zu teuer” to the recycle bin?');
  assert.equal(i18n.t('en', 'Deine Antwort: Sehr gut (7 von 7)'), 'Your answer: Very good (7 of 7)');
  // Inhalte aus dem Vault stehen nicht im Wörterbuch und bleiben unangetastet
  for (const s of ['Too expensive', 'I understand, and it is good that you look closely at the cost.', 'Mein eigener Einwand über Preise', '']) assert.equal(i18n.t('en', s), s);
  assert.equal(i18n.t('en', null), null);
  // kein Eintrag ist leer oder identisch mit sich selbst vergessen worden
  for (const [k, v] of Object.entries(en.W)) assert.ok(typeof v === 'string' && v.trim(), 'leer: ' + k);
});

test('Wörterbuch: alles, was der Hauptprozess an Beschriftungen liefert, ist übersetzt', () => {
  const texte = [
    ...GEWOHNHEITEN.flatMap(([, satz, tipp, kapitel]) => [satz, tipp, kapitel]),
    ...KETTE.flatMap(([, satz, frage]) => [satz, frage]),
    ...STUFEN.flatMap(([, titel, text]) => [titel, text]),
    ...ERGEBNISSE.map(([, name]) => name),
    ...pruefeAntwort('x').punkte.flatMap((p) => [p.titel, p.gut, p.tipp]),
    ...pruefeAntwort(Array(80).fill('wort').join(' ')).punkte.map((p) => p.tipp),
    'Sehr gut', 'Guter Ansatz', 'Noch nicht ganz',
  ];
  const eigennamen = ['Cold Caller', 'Junior Broker', 'Broker', 'Senior Broker', 'Closer', 'Top Producer', 'Partner'];
  for (const s of texte) {
    if (eigennamen.includes(s)) continue;
    assert.notEqual(en.uebersetze(s), s, 'nicht übersetzt: ' + s);
  }
});

test('Antwort-Coach: englische Antworten werden nach denselben Regeln geprüft', () => {
  const gut = pruefeAntwort('I understand, and it is good that you look closely at the cost. When you say too expensive: compared with which alternative?', 'en');
  assert.equal(gut.erreicht, 7, JSON.stringify(gut.punkte.filter((p) => !p.ok).map((p) => p.schluessel)));
  const schlecht = pruefeAntwort('But that is not true, we are worth every cent. Our product is the best and we only have this special price today.', 'en');
  const durchgefallen = schlecht.punkte.filter((p) => !p.ok).map((p) => p.schluessel);
  for (const k of ['anerkennen', 'verteidigen', 'frage', 'kunde', 'druck']) assert.ok(durchgefallen.includes(k), k);
  // die deutsche Prüfung bleibt, wie sie war
  assert.equal(pruefeAntwort('Verstehe, und gut, dass Sie genau auf die Kosten schauen. Wenn Sie sagen zu teuer: im Vergleich zu welcher Alternative?').erreicht, 7);
});

test('Methoden: SPICED, MEDDIC und BANT in Playbook, Fragen, Quiz und Glossar, in beiden Sprachen gleich', () => {
  const m = { de: require('../src/methoden'), en: require('../src/en/methoden') };
  assert.equal(m.en.kapitel.length, m.de.kapitel.length);
  assert.deepEqual(m.en.fragen.map(([b, l]) => [b, l.length]), m.de.fragen.map(([b, l]) => [b, l.length]));
  assert.equal(m.en.quiz.length, m.de.quiz.length);
  assert.equal(m.en.begriffe.length, m.de.begriffe.length);
  for (const sprache of ['de', 'en']) {
    const inhalt = startinhalt.fuer(sprache);
    const titel = inhalt.kapitel.map((k) => k.titel);
    for (const k of m[sprache].kapitel) assert.ok(titel.includes(k.titel), k.titel);
    assert.deepEqual(parseFragen(inhalt.fragenText).slice(-3).map((b) => b.bereich), ['SPICED', 'MEDDIC', 'BANT']);
    for (const [frage, antworten] of m[sprache].quiz) assert.equal(antworten.length, 4, frage);
  }
  for (const k of m.en.kapitel) assert.ok(!deutscheZeichen.test(k.titel + k.kurz + k.text), k.titel);
});

test('Methoden-Training: jeder Teil hat Namen, Bedeutung und Beispielfrage, passend zueinander', () => {
  for (const sprache of ['de', 'en']) {
    const { rahmen, vorlagen } = startinhalt.fuer(sprache).methoden;
    assert.deepEqual(rahmen.map((r) => r.name + ':' + r.teile.map((t) => t.kuerzel).join('')), ['SPICED:SPICD', 'MEDDIC:MEDDIC', 'BANT:BANT'], 'bei SPICED steht CE zusammen für Critical Event');
    for (const r of rahmen) for (const t of r.teile) assert.ok(t.name && t.bedeutung && t.frage && t.kuerzel === t.name[0], `${sprache} ${r.name} ${t.name}`);
    const bant = Object.fromEntries(rahmen[2].teile.map((t) => [t.name, t.bedeutung]));
    assert.match(bant.Budget, sprache === 'de' ? /investieren/ : /invest/);
    assert.match(bant.Need, sprache === 'de' ? /Bedarf/ : /need/);
    for (const k of ['buchstabe', 'buchstabeStelle', 'frage', 'bedeutung', 'reihe', 'einwand', 'typ', 'typErklaerung']) assert.ok(vorlagen[k], k);
  }
});
