const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Protokoll, leseAlle, AUTO_ENDE_MS } = require('../src/protokoll');
const { berechne, monatsStatistik } = require('../src/statistik');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sg-prot-'));

function uhr(start) {
  let t = new Date(start).getTime();
  const jetzt = () => new Date(t);
  jetzt.vor = (ms) => (t += ms);
  return jetzt;
}

test('Ereignisse landen in der Datei des Geräts und des Monats', () => {
  const dir = tmp();
  const jetzt = uhr('2026-10-05T10:00:00');
  const p = new Protokoll(dir, 'Büro PC/1', jetzt);
  p.starteCall('Agentur');
  p.ereignis('einwand', { einwand: 'Zu teuer', eingabe: 'zu teuer' });
  p.beendeCall('termin');

  assert.deepEqual(fs.readdirSync(path.join(dir, 'Protokoll')), ['2026-10-B-ro-PC-1.md']);
  const { ereignisse, unlesbar } = leseAlle(dir);
  assert.equal(unlesbar, 0);
  assert.deepEqual(ereignisse.map((e) => e.art), ['call_start', 'einwand', 'call_ende']);
  assert.ok(ereignisse.every((e) => e.kundentyp === 'Agentur' && e.call === ereignisse[0].call));
  assert.equal(ereignisse[2].ausgang, 'termin');
});

test('Monatswechsel mitten im Call schreibt in die neue Monatsdatei', () => {
  const dir = tmp();
  const jetzt = uhr('2026-10-31T23:50:00');
  const p = new Protokoll(dir, 'pc', jetzt);
  p.starteCall(null);
  jetzt.vor(20 * 60 * 1000);
  p.ereignis('einwand', { einwand: 'Zu teuer' });
  assert.deepEqual(fs.readdirSync(path.join(dir, 'Protokoll')).sort(), ['2026-10-pc.md', '2026-11-pc.md']);
  assert.equal(leseAlle(dir).ereignisse[1].call, leseAlle(dir).ereignisse[0].call);
});

test('Auto-Ende: vergessener Call endet zum Zeitpunkt der letzten Eingabe', () => {
  const dir = tmp();
  const jetzt = uhr('2026-10-05T10:00:00');
  const p = new Protokoll(dir, 'pc', jetzt);
  p.starteCall('Agentur');
  jetzt.vor(5 * 60 * 1000);
  const letzte = p.ereignis('einwand', { einwand: 'Zu teuer' });
  jetzt.vor(AUTO_ENDE_MS + 1000);

  assert.equal(p.status().aktiv, false);
  const spaeter = p.ereignis('einwand', { einwand: 'Kein Budget' });
  assert.equal(spaeter.call, undefined, 'neuer Einwand gehört nicht zum alten Call');
  const ende = leseAlle(dir).ereignisse.find((e) => e.art === 'call_ende');
  assert.equal(ende.ausgang, 'offen');
  assert.equal(ende.t, letzte.t);
});

test('zweiter Start beendet den laufenden Call, unbekannter Ausgang wird offen', () => {
  const dir = tmp();
  const jetzt = uhr('2026-10-05T10:00:00');
  const p = new Protokoll(dir, 'pc', jetzt);
  p.starteCall('Agentur');
  jetzt.vor(1000);
  p.starteCall('Handwerk');
  jetzt.vor(1000);
  p.beendeCall('quatsch');
  const arten = leseAlle(dir).ereignisse.map((e) => `${e.art}:${e.ausgang || e.kundentyp}`);
  assert.deepEqual(arten, ['call_start:Agentur', 'call_ende:offen', 'call_start:Handwerk', 'call_ende:offen']);
  assert.equal(p.beendeCall('termin'), null);
});

test('Schreibfehler: Zeile bleibt in der Warteschlange und wird nachgetragen', () => {
  const dir = tmp();
  const p = new Protokoll(dir, 'pc', uhr('2026-10-05T10:00:00'));
  fs.writeFileSync(path.join(dir, 'Protokoll'), 'blockiert'); // Datei statt Ordner
  p.ereignis('einwand', { einwand: 'Zu teuer' });
  assert.ok(p.fehler);
  assert.equal(p.warteschlange.length, 1);

  fs.unlinkSync(path.join(dir, 'Protokoll'));
  p.ereignis('einwand', { einwand: 'Kein Budget' });
  assert.equal(p.fehler, null);
  assert.deepEqual(leseAlle(dir).ereignisse.map((e) => e.einwand), ['Zu teuer', 'Kein Budget']);
});

test('unlesbare Zeilen werden übersprungen und gezählt', () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'Protokoll'));
  fs.writeFileSync(
    path.join(dir, 'Protokoll', '2026-10-pc.md'),
    '- {"v":1,"t":"2026-10-05T08:00:00.000Z","art":"einwand","einwand":"Zu teuer"}\n<<<<<<< Konflikt\n- {"kaputt":\n\n- {"v":1}\n'
  );
  const r = leseAlle(dir);
  assert.equal(r.ereignisse.length, 1);
  assert.equal(r.unlesbar, 3);
});

test('Neustart mitten im Call nimmt den offenen Call wieder auf', () => {
  const dir = tmp();
  const jetzt = uhr('2026-10-05T10:00:00');
  const a = new Protokoll(dir, 'pc', jetzt);
  a.starteCall('Agentur');
  jetzt.vor(60 * 1000);

  const b = new Protokoll(dir, 'pc', jetzt);
  b.wiederaufnehmen();
  assert.equal(b.status().aktiv, true);
  assert.equal(b.status().kundentyp, 'Agentur');
  assert.equal(b.status().id, a.call.id);

  // ein anderes Gerät übernimmt den Call nicht
  const c = new Protokoll(dir, 'mac', jetzt);
  c.wiederaufnehmen();
  assert.equal(c.status().aktiv, false);
});

test('Statistik führt die Protokolle zweier Geräte zusammen', () => {
  const dir = tmp();
  const jetzt = uhr('2026-10-05T10:00:00');
  const pc = new Protokoll(dir, 'pc', jetzt);
  pc.starteCall('Agentur');
  pc.ereignis('einwand', { einwand: 'Zu teuer' });
  pc.ereignis('antwort_genutzt', { einwand: 'Zu teuer', antwort: 'Beispielantwort' });
  pc.beendeCall('termin');
  jetzt.vor(60 * 1000);
  const mac = new Protokoll(dir, 'mac', jetzt);
  mac.starteCall('Handwerk');
  mac.ereignis('einwand', { einwand: 'Zu teuer' });
  mac.ereignis('einwand', { einwand: 'Kein Budget' });
  mac.ereignis('neu', { eingabe: 'lieferzeit' });
  mac.beendeCall('kein_interesse');
  jetzt.vor(60 * 1000);
  mac.ereignis('einwand', { einwand: 'Keine Zeit' }); // ohne Call

  const s = berechne(leseAlle(dir).ereignisse);
  assert.equal(s.calls, 2);
  assert.equal(s.mitAusgang, 2);
  assert.equal(s.erfolgsquote, 50);
  assert.deepEqual(s.ausgaenge, { termin: 1, kein_interesse: 1 });
  assert.equal(s.einwandEreignisse, 4);
  assert.deepEqual(s.einwaende[0], { titel: 'Zu teuer', anzahl: 2, proKundentyp: { Agentur: 1, Handwerk: 1 } });
  assert.equal(s.einwaende.find((e) => e.titel === 'Keine Zeit').proKundentyp['Ohne Angabe'], 1);
  assert.deepEqual(s.kundentypen.find((k) => k.typ === 'Handwerk').top.map((t) => t.titel).sort(), ['Kein Budget', 'Zu teuer']);
  assert.deepEqual(s.antworten, [{ einwand: 'Zu teuer', antwort: 'Beispielantwort', genutzt: 1, erfolge: 1, bewertet: 1 }]);
  assert.equal(s.neu.length, 1);
});

test('Monatsstatistik: jeder Monat zählt für sich, Vormonat zum Vergleich', () => {
  // Ortszeit, damit der Test in jeder Zeitzone dieselben Monate trifft
  const am = (jahr, monat, tag, std = 12) => new Date(jahr, monat - 1, tag, std).toISOString();
  const ereignisse = [
    { t: am(2026, 8, 20), art: 'einwand', einwand: 'Zu teuer' },
    { t: am(2026, 9, 30, 23), art: 'einwand', einwand: 'Zu teuer' },
    { t: am(2026, 9, 15), art: 'einwand', einwand: 'Kein Budget' },
    { t: am(2026, 9, 16), art: 'antwort_genutzt', einwand: 'Kein Budget', antwort: 'Beispielantwort' },
    { t: am(2026, 10, 1, 0), art: 'einwand', einwand: 'Keine Zeit' },
    { t: am(2026, 10, 5), art: 'einwand', einwand: 'Keine Zeit' },
    { t: am(2026, 10, 6), art: 'neu', eingabe: 'lieferzeit' },
  ];
  const okt = monatsStatistik(ereignisse, '2026-10');
  assert.equal(okt.monat, '2026-10');
  assert.equal(okt.einwandEreignisse, 2);
  assert.deepEqual(okt.einwaende.map((e) => `${e.titel}:${e.anzahl}`), ['Keine Zeit:2']);
  assert.equal(okt.neu.length, 1);
  assert.deepEqual(okt.vormonat, { einwandEreignisse: 2, verschiedene: 2, neu: 0, benutzt: 1 });
  assert.deepEqual(okt.monate, ['2026-10', '2026-09', '2026-08']);

  // Monatsgrenze: 30.9. 23 Uhr gehört zum September, 1.10. 0 Uhr zum Oktober
  assert.equal(monatsStatistik(ereignisse, '2026-09').einwandEreignisse, 2);

  // neuer Monat ohne Daten beginnt bei null, Vormonat bleibt sichtbar
  const nov = monatsStatistik(ereignisse, '2026-11');
  assert.equal(nov.einwandEreignisse, 0);
  assert.equal(nov.vormonat.einwandEreignisse, 2);

  // Monat ohne Vormonat-Daten, Jahreswechsel, ungültige Angabe
  assert.equal(monatsStatistik(ereignisse, '2026-08').vormonat, null);
  assert.equal(monatsStatistik([{ t: am(2025, 12, 31), art: 'einwand', einwand: 'X' }], '2026-01').vormonat.einwandEreignisse, 1);
  assert.equal(monatsStatistik(ereignisse, 'quatsch', new Date(2026, 9, 6)).monat, '2026-10');
});

test('Statistik: Zeitraum filtert, leeres Protokoll ergibt Nullen', () => {
  const leer = berechne([]);
  assert.equal(leer.calls, 0);
  assert.equal(leer.erfolgsquote, null);
  assert.deepEqual(leer.einwaende, []);

  const ereignisse = [
    { t: '2026-09-01T10:00:00.000Z', art: 'einwand', einwand: 'Alt' },
    { t: '2026-10-05T10:00:00.000Z', art: 'einwand', einwand: 'Neu' },
  ];
  assert.deepEqual(berechne(ereignisse, { seit: '2026-10-01T00:00:00.000Z' }).einwaende.map((e) => e.titel), ['Neu']);
});
