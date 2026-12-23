// Begleitung für ein laufendes Gespräch: gestellte Fragen, Entscheidungskette,
// Wert-Rechnung und Kundentyp. Nichts davon wird über den Kunden gespeichert.
// Nach dem Gespräch bleibt nur der eigene Rückblick: Was ist mir gelungen,
// was mache ich nächstes Mal besser?
const wert = require('./wert');
const { ERGEBNISSE } = require('./aufstieg');

// Selbst-Check nach dem Gespräch: die Gewohnheiten, die laut Playbook gute
// Gespräche ausmachen. Über die Monate zeigt die Statistik, wo man besser wird.
// [Schlüssel, Satz, Tipp fürs nächste Gespräch, Playbook-Kapitel zum Nachlesen]
const GEWOHNHEITEN = [
  ['gefragt', 'Der Kunde hat mehr geredet als ich', 'Stell eine offene Frage und zähl innerlich bis drei, bevor du weitersprichst.', 'Discovery: verstehen, bevor du präsentierst'],
  ['diagnose', 'Ich habe erst verstanden, dann präsentiert', 'Zeig nichts, bevor du Situation, Problem und Ziel kennst.', 'Discovery: verstehen, bevor du präsentierst'],
  ['auswirkung', 'Ich kenne die Auswirkungen seines Problems', 'Frag: „Was bedeutet das für Ihr Team, Ihren Umsatz, Ihre Zeit?“', 'Discovery: verstehen, bevor du präsentierst'],
  ['zusammenfassung', 'Ich habe zusammengefasst, und er hat bestätigt', 'Fass vor dem Angebot zusammen und frag: „Habe ich das richtig verstanden?“', 'Von der Zusammenfassung zur Lösung'],
  ['relevant', 'Ich habe nur gezeigt, was für ihn wichtig ist', 'Zeig höchstens drei Dinge, und nur die, die zu seinem Problem passen.', 'Von der Zusammenfassung zur Lösung'],
  ['ehrlich', 'Ich war ehrlich, auch wo wir nicht passen', 'Sag offen, was die Lösung nicht kann. Das macht den Rest glaubwürdig.', 'Haltung und Ethik'],
  ['schritt', 'Es gibt einen festen nächsten Schritt mit Termin', 'Beende kein Gespräch ohne Termin: Wer macht was bis wann?', 'Closing, nächster Schritt, Follow-up'],
];

function leer(jetzt = new Date()) {
  const t = jetzt.toISOString();
  return { start: t, geaendert: t, kette: [], wert: wert.leer(), fragen: [], einwaende: [], archetyp: '', check: [], lernpunkt: '', ergebnis: '' };
}

const text = (v, max) => String(v == null ? '' : v).slice(0, max);
const nurBekannte = (paare, wahl) => paare.map(([k]) => k).filter((k) => (Array.isArray(wahl) ? wahl : []).includes(k));

// Kurze Texte ohne Leeres und ohne Doppelte (Groß/Klein egal).
function sauber(liste) {
  const gesehen = new Set();
  const aus = [];
  for (const roh of Array.isArray(liste) ? liste : []) {
    const s = String(roh == null ? '' : roh).replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!s || gesehen.has(s.toLowerCase())) continue;
    gesehen.add(s.toLowerCase());
    aus.push(s);
  }
  return aus;
}

// Übernimmt nur bekannte Felder und begrenzt ihre Länge. Felder aus älteren
// Versionen (Kundenname, Notizen, Kundenprofil) fallen dabei weg.
function wendeAn(g, patch, jetzt = new Date()) {
  const basis = leer(jetzt);
  const neu = { ...basis };
  for (const k of Object.keys(basis)) if (g && g[k] !== undefined) neu[k] = g[k];
  neu.wert = wert.normalisiere(neu.wert);
  if ('kette' in patch) neu.kette = nurBekannte(wert.KETTE, patch.kette);
  if (patch.wert) neu.wert = wert.normalisiere({ ...neu.wert, ...patch.wert });
  if ('fragen' in patch) neu.fragen = sauber(patch.fragen).slice(0, 80);
  if ('archetyp' in patch) neu.archetyp = text(patch.archetyp, 60);
  if ('check' in patch) neu.check = nurBekannte(GEWOHNHEITEN, patch.check);
  if ('ergebnis' in patch) neu.ergebnis = ERGEBNISSE.some(([k]) => k === patch.ergebnis) ? patch.ergebnis : '';
  if ('lernpunkt' in patch) neu.lernpunkt = text(patch.lernpunkt, 500);
  if ('einwand' in patch && patch.einwand && !neu.einwaende.includes(patch.einwand)) neu.einwaende = [...neu.einwaende, text(patch.einwand, 120)];
  neu.geaendert = jetzt.toISOString();
  return neu;
}

// Nachgeschlagene Einwände allein machen noch kein Gespräch, auf das man
// zurückblicken müsste.
function hatInhalt(g) {
  if (!g) return false;
  return Boolean(g.archetyp || (g.kette || []).length || wert.hatWerte(g.wert) || (g.fragen || []).length || (g.check || []).length || g.ergebnis || (g.lernpunkt || '').trim());
}

// Was nach dem Gespräch ins Protokoll kommt: nur der eigene Rückblick und ein
// paar Zahlen zum Verlauf, nichts über den Kunden.
function rueckblick(g) {
  return {
    check: nurBekannte(GEWOHNHEITEN, g.check),
    lernpunkt: text(g.lernpunkt, 500).trim(),
    kette: (g.kette || []).length,
    fragen: (g.fragen || []).length,
    einwaende: (g.einwaende || []).length,
    archetyp: g.archetyp || '',
    ergebnis: ERGEBNISSE.some(([k]) => k === g.ergebnis) ? g.ergebnis : '',
  };
}

module.exports = { GEWOHNHEITEN, leer, wendeAn, hatInhalt, rueckblick };
