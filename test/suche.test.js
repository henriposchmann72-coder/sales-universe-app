const test = require('node:test');
const assert = require('node:assert/strict');
const { suche, normalisiere } = require('../src/suche');
const startinhalt = require('../src/startinhalt');

const einwaende = startinhalt.einwaende.map((e, i) => ({ ...e, id: 'e' + i }));
const erster = (text) => {
  const r = suche(einwaende, text);
  return r.length ? r[0].einwand.titel : null;
};

test('normalisiere: Umlaute, Groß/Klein, Satzzeichen', () => {
  assert.equal(normalisiere('  Zu TEUER?! '), 'zu teuer');
  assert.equal(normalisiere('Überlegen & Größe'), 'ueberlegen groesse');
});

// Die Formulierungen, die im Call realistisch getippt werden. Jede Zeile ist
// ein Fall, der bei einer Änderung der Bewertung brechen würde.
const FAELLE = [
  ['zu teuer', 'Zu teuer'],
  ['ZU TEUER', 'Zu teuer'],
  ['haben schon crm', 'Wir haben schon ein CRM'],
  ['nutzen hubspot', 'Wir haben schon ein CRM'],
  ['excel', 'Wir arbeiten mit Excel'],
  ['kein budget', 'Kein Budget'],
  ['keine zeit', 'Keine Zeit'],
  ['datenschutz', 'Datenschutz bei KI'],
  ['dsgvo', 'Datenschutz bei KI'],
  ['überlegen', 'Das muss ich mir überlegen'],
  ['ueberlegen', 'Das muss ich mir überlegen'],
  ['mit chef besprechen', 'Das muss ich intern abstimmen'],
  ['unterlagen', 'Schicken Sie mir Unterlagen'],
  ['migration', 'Wechsel ist zu aufwendig'],
  ['nächstes jahr', 'Melden Sie sich später noch einmal'],
  ['kein interesse', 'Kein Interesse'],
  ['budgte', 'Kein Budget'],
  ['Das ist uns zu teuer', 'Zu teuer'],
  ['ganz ehrlich wir haben dafür kein budget mehr', 'Kein Budget'],
  ['woanders günstiger', 'Andere sind günstiger'],
  ['rabatt', 'Gibt es einen Rabatt'],
  ['schlechte erfahrungen', 'Wir haben schlechte Erfahrungen gemacht'],
  ['nicht zuständig', 'Ich bin nicht zuständig'],
  ['datenschuz', 'Datenschutz bei KI'],
];

for (const [eingabe, erwartet] of FAELLE) {
  test(`„${eingabe}“ findet „${erwartet}“`, () => assert.equal(erster(eingabe), erwartet));
}

test('keine Treffer bei Unbekanntem, leerer Eingabe und leerem Vault', () => {
  assert.deepEqual(suche(einwaende, 'lieferzeit container hamburg'), []);
  assert.deepEqual(suche(einwaende, '   '), []);
  assert.deepEqual(suche([], 'zu teuer'), []);
});

test('wörtlicher Treffer steht vor Teiltreffern, Limit greift', () => {
  const r = suche(einwaende, 'kein', 3);
  assert.ok(r.length <= 3);
  assert.ok(r.every((t, i) => i === 0 || r[i - 1].punkte >= t.punkte));
  const exakt = suche(einwaende, 'kein budget');
  assert.equal(exakt[0].punkte, 100);
});

test('ein ganzer Satz mit bekannter Formulierung gilt als sicherer Treffer', () => {
  // ab 85 Punkten legt "Neuer Einwand" keine Dublette an
  assert.ok(suche(einwaende, 'Das ist uns zu teuer')[0].punkte >= 85);
  assert.ok(suche(einwaende, 'Wir brauchen das erst wenn der Neubau steht').every((t) => t.punkte < 85));
});

test('Treffer nennt den Alias, über den er gefunden wurde', () => {
  const r = suche(einwaende, 'nutzen hubspot');
  assert.equal(r[0].ueber, 'nutzen hubspot');
});
