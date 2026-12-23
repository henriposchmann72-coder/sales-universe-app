const test = require('node:test');
const assert = require('node:assert/strict');
const e = require('../src/erinnerung');
const aufstieg = require('../src/aufstieg');
const en = require('../renderer/i18n-en.js');

const um = (h, m, tag = 18) => new Date(2026, 9, tag, h, m);

test('Erinnerung: nur nach der Uhrzeit, nur einmal am Tag, nicht wenn schon geübt', () => {
  const basis = { an: true, zeit: '18:00', erinnertAm: '', heuteGeuebt: false };
  assert.equal(e.entscheide({ ...basis, an: false }, um(19, 0)), 'aus');
  assert.equal(e.entscheide(basis, um(17, 59)), 'warten');
  assert.equal(e.entscheide(basis, um(18, 0)), 'erinnern');
  assert.equal(e.entscheide({ ...basis, heuteGeuebt: true }, um(20, 0)), 'erledigt');
  assert.equal(e.entscheide({ ...basis, erinnertAm: '2026-10-18' }, um(20, 0)), 'erledigt');
  assert.equal(e.entscheide({ ...basis, erinnertAm: '2026-10-17' }, um(20, 0)), 'erinnern', 'gestern erinnert zählt nicht');
  assert.equal(e.entscheide({ ...basis, zeit: '7:30' }, um(7, 30)), 'erinnern');
  assert.equal(e.entscheide({ ...basis, zeit: 'kaputt' }, um(17, 0)), 'warten', 'unbrauchbare Zeit wird 18:00');
  assert.equal(e.gueltigeZeit('23:59'), true);
  assert.equal(e.gueltigeZeit('24:00'), false);
});

test('Erinnerung: Text je nach Serie, auch auf Englisch', () => {
  assert.match(e.nachricht({ serie: 3 }), /3 Tage in Folge/);
  assert.match(e.nachricht({ serie: 1 }), /seit gestern/);
  assert.match(e.nachricht({ serie: 0 }), /noch nichts gemacht/);
  assert.match(e.nachricht(null), /noch nichts gemacht/);
  for (const s of [0, 1, 4]) assert.ok(!/[äöü]/.test(en.uebersetze(e.nachricht({ serie: s }))), 'übersetzt bei Serie ' + s);
});

test('Widget-Daten: Stand, letzter Tag und fertig übersetzte Texte', () => {
  const ereignisse = [
    { v: 1, t: new Date(2026, 9, 16, 12).toISOString(), art: 'uebung', gewusst: true },
    { v: 1, t: new Date(2026, 9, 17, 12).toISOString(), art: 'uebung', gewusst: false },
  ];
  const stand = aufstieg.berechne(ereignisse, um(9, 0));
  assert.equal(stand.letzterTag, '2026-10-17');
  const d = e.widgetDaten(stand, 'Früher nach den Kosten fragen', (s) => s, um(9, 0));
  assert.deepEqual([d.v, d.serie, d.letzterTag, d.stufe.titel, d.vorsatz], [2, 2, '2026-10-17', 'Cold Caller', 'Früher nach den Kosten fragen']);
  assert.ok(d.naechste.fehlt > 0);
  const englisch = e.widgetDaten(stand, '', en.uebersetze, um(9, 0));
  for (const [k, v] of Object.entries(englisch.texte)) assert.ok(!/[äöüÄÖÜ„]/.test(v), k + ': ' + v);
  assert.equal(englisch.texte.serieViele, '{n} days in a row');
  // Lernstand je Bereich und Vokabel des Tages
  const fortschritt = require('../src/fortschritt');
  const vok = [{ begriff: 'Runway', gebiet: 'Kennzahlen', erklaerung: 'a' }, { begriff: 'Churn Rate', gebiet: 'Kennzahlen', erklaerung: 'b' }, { begriff: 'Pivot', gebiet: 'Gründung & Szene', erklaerung: 'c' }];
  const lernen = { ...fortschritt.berechne({ vokabel: { Runway: { zuletzt: true } } }, { vokabeln: vok }), vokabeln: fortschritt.vokabelnDerTage(vok, um(9, 0)) };
  const mit = e.widgetDaten(stand, '', en.uebersetze, um(9, 0), lernen);
  assert.equal(mit.v, 2);
  assert.deepEqual(mit.bereiche, [{ name: 'Vocabulary', hat: 1, von: 3 }]);
  assert.equal(mit.gesamt, 33);
  assert.deepEqual(mit.vokabeln.map((v) => v.tag), ['2026-10-18', '2026-10-19', '2026-10-20']);
  assert.equal(mit.vokabeln[0].gebiet === 'Metrics' || mit.vokabeln[0].gebiet === 'Founding & ecosystem', true);
  assert.notEqual(mit.vokabeln[0].begriff, mit.vokabeln[1].begriff, 'jeden Tag ein anderes Wort');
  assert.deepEqual(fortschritt.vokabelnDerTage(vok, um(23, 0)), fortschritt.vokabelnDerTage(vok, um(1, 0)), 'gleicher Tag, gleiches Wort');
  // ohne Daten bleibt das Widget leer, statt abzustürzen
  assert.deepEqual([e.widgetDaten(null, '').serie, e.widgetDaten(null, '').stufe], [0, null]);
});
