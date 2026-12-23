const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const wert = require('../src/wert');
const g = require('../src/gespraech');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');
const psychologie = require('../src/psychologie');
const { parseQuiz } = require('../src/wissen');

const PREIS = { preisProPlatz: 50, mindestpreis: 200 };

test('Wert: Zahlen werden so gelesen, wie man sie im Gespräch tippt', () => {
  assert.equal(wert.zahl('1.500 €'), 1500);
  assert.equal(wert.zahl('2,5'), 2.5);
  assert.equal(wert.zahl('12.000,50'), 12000.5);
  assert.equal(wert.zahl(300), 300);
  assert.equal(wert.zahl('abc'), 0);
  assert.equal(wert.zahl(-5), 0);
  assert.equal(wert.zahl(null), 0);
});

test('Wert: Rechnung mit den Zahlen des Kunden, Mindestpreis greift', () => {
  const r = wert.rechne({ kundenwert: '1.500', verloren: 2, plaetze: 3 }, PREIS);
  assert.equal(r.problemMonat, 3000);
  assert.equal(r.problemJahr, 36000);
  assert.equal(r.loesungMonat, 200); // 3 x 50 liegt unter dem Mindestpreis
  assert.equal(r.kundenProJahr, 2); // 2400 € im Jahr / 1500 € pro Kunde, aufgerundet
  assert.equal(r.lohnt, true);
  assert.equal(wert.rechne({ kundenwert: 1500, verloren: 2, plaetze: 10 }, PREIS).loesungMonat, 500);
});

test('Wert: geht die Rechnung nicht auf, sagt das Ergebnis das offen', () => {
  const r = wert.rechne({ kundenwert: 50, verloren: 1, plaetze: 4 }, PREIS);
  assert.equal(r.lohnt, false);
  assert.equal(r.kundenProJahr, 48);
});

test('Wert: unvollständige Angaben ergeben kein Urteil', () => {
  const r = wert.rechne({ kundenwert: 1500 }, PREIS);
  assert.equal(r.vollstaendig, false);
  assert.equal(r.lohnt, null);
  assert.equal(r.kundenProJahr, null);
  assert.equal(wert.hatWerte({}), false);
  assert.equal(wert.hatWerte({ plaetze: 4 }), true);
});

test('Gespräch: Entscheidungskette und Wert-Rechnung werden sauber übernommen', () => {
  let s = g.leer(new Date(2026, 9, 7, 10, 0));
  assert.equal(g.hatInhalt(s), false);
  s = g.wendeAn(s, { kette: ['problem', 'kosten', 'erfunden'], wert: { kundenwert: '1.500', verloren: '2' } });
  s = g.wendeAn(s, { wert: { plaetze: '3' } });
  assert.deepEqual(s.kette, ['problem', 'kosten']);
  assert.deepEqual(s.wert, { kundenwert: 1500, verloren: 2, plaetze: 3 });
  assert.equal(g.hatInhalt(s), true);
  assert.equal(g.rueckblick(s).kette, 2);
});

test('Psychologie: jeder Einwand erklärt, was dahinter steckt, und das Quiz ist gültig', () => {
  assert.equal(startinhalt.einwaende.length, 33);
  for (const e of startinhalt.einwaende) {
    assert.ok(e.abschnitte['Was dahinter steckt'].includes('Was hilft:'), e.titel);
  }
  const zuTeuer = startinhalt.einwaende.find((e) => e.titel === 'Zu teuer');
  assert.ok(zuTeuer.abschnitte.Variationen.includes('**Preis neben das Problem:**'));
  const quiz = parseQuiz(startinhalt.quizText);
  assert.equal(quiz.length, 110);
  assert.ok(psychologie.quiz.every(([frage]) => quiz.some((q) => q.frage === frage)));
});

test('Psychologie: Kapitel im Vault, Abschnitt übersteht Schreiben und Lesen', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-w-'));
  vault.erzeugeStartVault(dir, startinhalt);
  const v = vault.ladeVault(dir);
  const k = v.playbook.find((p) => p.titel.startsWith('Verkaufspsychologie'));
  assert.equal(k.titel, 'Verkaufspsychologie: warum Menschen Ja sagen');
  assert.ok(k.abschnitte['Die Entscheidungskette'] && k.abschnitte['Wo die Grenze liegt']);
  const e = v.einwaende.find((x) => x.titel === 'Zu teuer');
  assert.ok(e.abschnitte['Was dahinter steckt'].startsWith('Der Preis steht für ihn allein da'));
  assert.equal(vault.ABSCHNITTE[1], 'Was dahinter steckt');
});
