const test = require('node:test');
const assert = require('node:assert/strict');
const ki = require('../src/ki');

const TITEL = ['Zu teuer', 'Kein Budget'];
const antwortMit = (text, status = 200) => async () => ({ ok: status === 200, status, json: async () => ({ content: [{ type: 'text', text }] }) });

test('Anfrage enthält Eingabe, Titel und Produktinfos, aber sonst nichts', () => {
  const a = ki.baueAnfrage({ eingabe: 'lieferzeit', titel: TITEL, produkt: 'Preis: 50 €' });
  const text = a.messages[0].content;
  assert.match(text, /lieferzeit/);
  assert.match(text, /- Zu teuer/);
  assert.match(text, /Preis: 50 €/);
  assert.equal(a.model, ki.STANDARD_MODELL);
  assert.match(a.system, /Erfinde keine/);
});

test('Anfrage verlangt: Kunde ist der Held und kommt selbst auf die Idee', () => {
  const { system } = ki.baueAnfrage({ eingabe: 'x', titel: TITEL, produkt: '' });
  assert.match(system, /Der Kunde ist der Held/);
  assert.match(system, /Wegbegleiter/);
  assert.match(system, /selbst auf die Idee kommen/);
  assert.match(system, /offenen Frage/);
});

test('werteAus übernimmt die Storytelling-Einschätzung nur mit Antwort und nur gültige Werte', () => {
  assert.deepEqual(ki.werteAus('{"treffer":null,"antwort":"Text","storytelling":"muss"}', TITEL), { treffer: null, antwort: 'Text', storytelling: 'muss' });
  assert.deepEqual(ki.werteAus('{"treffer":null,"antwort":"Text","storytelling":"vielleicht"}', TITEL), { treffer: null, antwort: 'Text' });
  assert.deepEqual(ki.werteAus('{"treffer":"Zu teuer","antwort":null,"storytelling":"muss"}', TITEL), { treffer: 'Zu teuer', antwort: null });
});

test('werteAus: bekannter Treffer zählt, erfundener Titel nicht', () => {
  assert.deepEqual(ki.werteAus('{"treffer":"zu teuer","antwort":null}', TITEL), { treffer: 'Zu teuer', antwort: null });
  assert.deepEqual(ki.werteAus('{"treffer":"Gibt es nicht","antwort":"Ein Entwurf."}', TITEL), { treffer: null, antwort: 'Ein Entwurf.' });
  assert.deepEqual(ki.werteAus('Hier: {"treffer":null,"antwort":" Text "} Ende', TITEL), { treffer: null, antwort: 'Text' });
});

test('werteAus: kein JSON oder kaputtes JSON ergibt keinen Vorschlag', () => {
  assert.deepEqual(ki.werteAus('Ich weiß es nicht.', TITEL), { treffer: null, antwort: null });
  assert.deepEqual(ki.werteAus('{"treffer": ', TITEL), { treffer: null, antwort: null });
  assert.deepEqual(ki.werteAus('{"treffer":null,"antwort":""}', TITEL), { treffer: null, antwort: null });
});

const VOLL = JSON.stringify({
  treffer: null,
  titel: 'Lieferzeit zu lang.',
  formulierungen: ['lieferzeit', 'dauert zu lange', ''],
  phase: 'angebot',
  kategorie: 'Aufwand',
  ziel: 'Er will schnell starten.',
  argumente: [{ stichwort: 'Sein Zeitplan', erklaerung: 'Er nennt den Termin.' }, { stichwort: 'leer', erklaerung: '' }],
  antwort: 'Verstehe. Bis wann brauchen Sie es?',
  variationen: [{ name: 'Kurz', text: 'Bis wann?' }],
  storytelling: 'kann',
  storyGrund: 'Hilft, wenn er zweifelt.',
  hinweis: 'Nichts zusagen.',
  danach: ['zu teuer', 'Erfunden'],
});
const RAHMEN = { titel: TITEL, phasen: ['Einstieg', 'Angebot'] };

test('Erzeuge-Anfrage: Satz des Kunden, Held-Grundsatz, einfache Sprache, bekannte Phasen', () => {
  const a = ki.baueErzeugeAnfrage({ satz: 'Das dauert mir zu lange', titel: TITEL, produkt: 'Preis: 50 €', phasen: ['Einstieg', 'Angebot'], kategorien: ['Preis'] });
  assert.match(a.messages[0].content, /Der Kunde hat gesagt: Das dauert mir zu lange/);
  assert.match(a.messages[0].content, /- Zu teuer/);
  assert.match(a.system, /Der Kunde ist der Held/);
  assert.match(a.system, /selbst auf die Idee kommen/);
  assert.match(a.system, /keine Vertriebserfahrung/);
  assert.match(a.system, /Einstieg \| Angebot/);
  assert.equal(a.model, ki.AUTOR_MODELL);
  // genug Platz für Nachdenken plus Antwort, aber sparsam eingestellt
  assert.ok(a.max_tokens >= 4000);
  assert.deepEqual(a.output_config, { effort: 'low' });
  const haiku = ki.baueErzeugeAnfrage({ satz: 'x', titel: TITEL, produkt: '', phasen: [], kategorien: [], modell: 'claude-haiku-4-5' });
  assert.equal(haiku.output_config, undefined);
});

test('werteErzeugungAus: übernimmt nur geprüfte Felder', () => {
  const { einwand } = ki.werteErzeugungAus(VOLL, RAHMEN);
  assert.equal(einwand.titel, 'Lieferzeit zu lang');
  assert.deepEqual(einwand.formulierungen, ['lieferzeit', 'dauert zu lange']);
  assert.equal(einwand.phase, 'Angebot', 'Phase wird auf eine bekannte Phase abgebildet');
  assert.deepEqual(einwand.argumente, [['Sein Zeitplan', 'Er nennt den Termin.']]);
  assert.deepEqual(einwand.variationen, [['Kurz', 'Bis wann?']]);
  assert.equal(einwand.storytelling, 'kann');
  assert.deepEqual(einwand.danach, ['Zu teuer'], 'erfundene Verweise fallen weg');
});

test('werteErzeugungAus: bekannter Einwand, unbekannte Phase, unbrauchbare Antwort', () => {
  assert.deepEqual(ki.werteErzeugungAus('{"treffer":"kein budget"}', RAHMEN), { treffer: 'Kein Budget' });
  const ohnePhase = ki.werteErzeugungAus(VOLL.replace('"angebot"', '"Nachverhandlung"').replace('"kann"', '"immer"'), RAHMEN).einwand;
  assert.equal(ohnePhase.phase, '');
  assert.equal(ohnePhase.storytelling, '');
  assert.match(ki.werteErzeugungAus('Tut mir leid.', RAHMEN).fehler, /nichts Verwertbares/);
  assert.match(ki.werteErzeugungAus('{"titel":"Nur Titel"}', RAHMEN).fehler, /nichts Verwertbares/);
});

test('erzeuge: Erfolg und Fehler der Verbindung', async () => {
  const basis = { schluessel: 'k', satz: 'x', titel: TITEL, produkt: '', phasen: ['Angebot'], kategorien: [] };
  assert.equal((await ki.erzeuge({ ...basis, fetchImpl: antwortMit(VOLL) })).einwand.titel, 'Lieferzeit zu lang');
  assert.deepEqual(await ki.erzeuge({ ...basis, fetchImpl: antwortMit('', 401) }), { fehler: 'API-Schlüssel ungültig' });
});

test('frage: Erfolg, ungültiger Schlüssel, Serverfehler, kein Netz', async () => {
  const basis = { schluessel: 'k', eingabe: 'x', titel: TITEL, produkt: '' };
  assert.deepEqual(await ki.frage({ ...basis, fetchImpl: antwortMit('{"treffer":null,"antwort":"Entwurf"}') }), { treffer: null, antwort: 'Entwurf' });
  assert.deepEqual(await ki.frage({ ...basis, fetchImpl: antwortMit('', 401) }), { fehler: 'API-Schlüssel ungültig' });
  assert.deepEqual(await ki.frage({ ...basis, fetchImpl: antwortMit('', 529) }), { fehler: 'KI nicht erreichbar (529)' });
  const keinNetz = async () => {
    throw new TypeError('fetch failed');
  };
  assert.deepEqual(await ki.frage({ ...basis, fetchImpl: keinNetz }), { fehler: 'Keine Verbindung zur KI' });
});

test('frage: Timeout bricht ab und blockiert den Call nicht', async () => {
  const haengt = (_url, { signal }) =>
    new Promise((_ok, nein) => signal.addEventListener('abort', () => nein(Object.assign(new Error('abgebrochen'), { name: 'AbortError' }))));
  const start = Date.now();
  const r = await ki.frage({ schluessel: 'k', eingabe: 'x', titel: TITEL, produkt: '', timeoutMs: 50, fetchImpl: haengt });
  assert.deepEqual(r, { fehler: 'KI hat zu lange gebraucht' });
  assert.ok(Date.now() - start < 1000);
});

test('Feedback-Anfrage: Einwand, Antwort des Lernenden, Einwand-Formel und Held-Grundsatz', () => {
  const a = ki.baueFeedbackAnfrage({ einwand: 'Zu teuer', zitat: 'Das ist zu teuer.', antwort: 'Wir sind jeden Cent wert.', muster: 'Im Vergleich wozu?' });
  assert.match(a.messages[0].content, /Antwort des Lernenden: Wir sind jeden Cent wert\./);
  assert.match(a.messages[0].content, /Musterantwort zum Vergleich: Im Vergleich wozu\?/);
  assert.match(a.system, /Einwand-Formel/);
  assert.match(a.system, /Der Kunde ist der Held/);
  assert.match(a.system, /künstliche Verknappung/);
});

test('werteFeedbackAus: braucht eine verbesserte Fassung', async () => {
  assert.deepEqual(ki.werteFeedbackAus('{"gut":"Kurz.","besser":"Frag nach.","fassung":"Verstehe. Womit vergleichen Sie?"}'), { gut: 'Kurz.', besser: 'Frag nach.', fassung: 'Verstehe. Womit vergleichen Sie?' });
  assert.match(ki.werteFeedbackAus('{"gut":"Kurz."}').fehler, /nichts Verwertbares/);
  assert.match(ki.werteFeedbackAus('kein json').fehler, /nichts Verwertbares/);
  const r = await ki.feedback({ schluessel: 'k', einwand: 'x', antwort: 'y', fetchImpl: antwortMit('{"gut":"a","besser":"b","fassung":"c?"}') });
  assert.equal(r.fassung, 'c?');
});

test('Alle KI-Anfragen tragen Einwand-Formel und Ethik aus dem Playbook', () => {
  for (const system of [ki.baueAnfrage({ eingabe: 'x', titel: TITEL, produkt: '' }).system, ki.baueErzeugeAnfrage({ satz: 'x', titel: TITEL, produkt: '', phasen: [], kategorien: [] }).system]) {
    assert.match(system, /nicht verteidigen, anerkennen, präzisieren/);
    assert.match(system, /erfundene Zahlen/);
  }
});
