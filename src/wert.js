// Die Entscheidungskette und die Wert-Rechnung fürs Gespräch.
// Gerechnet wird nur mit Zahlen, die der Kunde selbst genannt hat. Geht die
// Rechnung nicht auf, sagt das Ergebnis das offen.

// [Schlüssel, was erreicht sein muss, Frage, die dorthin führt]
const KETTE = [
  ['problem', 'Er hat sein Problem selbst benannt', 'Was läuft heute nicht so, wie Sie es sich wünschen?'],
  ['kosten', 'Er weiß, was es ihn kostet', 'Was passiert, wenn Sie die nächsten sechs Monate nichts verändern?'],
  ['ziel', 'Er hat beschrieben, wie es sein soll', 'Was wäre in sechs Monaten anders, wenn das gelöst ist?'],
  ['passung', 'Er sagt selbst, dass die Lösung passt', 'Was davon wäre für Ihre Situation am wichtigsten?'],
  ['wert', 'Der Wert ist für ihn größer als der Preis', 'Ab wie vielen zusätzlichen Kunden hätte es sich für Sie gelohnt?'],
  ['risiko', 'Das Risiko ist für ihn klein genug', 'Was müsste sichergestellt sein, damit Sie sich mit der Entscheidung wohlfühlen?'],
  ['schritt', 'Es gibt einen leichten nächsten Schritt', 'Wäre der nächste Schritt für Sie, dass wir gemeinsam starten?'],
];

// "1.500 €", "2,5", 1500 -> Zahl. Unlesbares wird 0.
function zahl(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? Math.min(v, 1e9) : 0;
  let s = String(v == null ? '' : v).replace(/[^\d.,]/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0;
}

const leer = () => ({ kundenwert: 0, verloren: 0, plaetze: 0 });

function normalisiere(w) {
  const q = w && typeof w === 'object' ? w : {};
  return { kundenwert: zahl(q.kundenwert), verloren: zahl(q.verloren), plaetze: Math.round(zahl(q.plaetze)) };
}

const hatWerte = (w) => Object.values(normalisiere(w)).some((x) => x > 0);

// preis: { preisProPlatz, mindestpreis } aus den Optionen.
function rechne(w, preis) {
  const { kundenwert, verloren, plaetze } = normalisiere(w);
  const proPlatz = zahl(preis && preis.preisProPlatz);
  const minimum = zahl(preis && preis.mindestpreis);
  const loesungMonat = plaetze && proPlatz ? Math.max(plaetze * proPlatz, minimum) : 0;
  const problemMonat = kundenwert * verloren;
  const r = {
    kundenwert,
    verloren,
    plaetze,
    problemMonat,
    problemJahr: problemMonat * 12,
    loesungMonat,
    loesungJahr: loesungMonat * 12,
    vollstaendig: Boolean(problemMonat && loesungMonat),
    lohnt: null,
    kundenProJahr: null,
  };
  if (loesungMonat && kundenwert) r.kundenProJahr = Math.ceil(r.loesungJahr / kundenwert);
  if (r.vollstaendig) r.lohnt = problemMonat > loesungMonat;
  return r;
}

module.exports = { KETTE, zahl, leer, normalisiere, hatWerte, rechne };
