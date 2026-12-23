// Auswertungen für das MCP: liest nur das Protokoll (Zahlen und Rückblicke)
// und gibt kompakte Ergebnisse zurück. Kein Zugriff auf Einwand-Texte,
// Playbook oder Prompts, und nichts wird geschrieben.
const { leseAlle } = require('./protokoll');
const { berechne, monatsStatistik, monatVon, rueckblickStatistik, fokus, uebungsStand } = require('./statistik');
const { GEWOHNHEITEN } = require('./gespraech');
const aufstieg = require('./aufstieg');

const MONAT = /^\d{4}-(0[1-9]|1[0-2])$/;

// Ortszeit statt UTC, damit ein Gespräch am späten Abend nicht auf den nächsten Tag rutscht.
const zwei = (n) => String(n).padStart(2, '0');
const tag = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
};
const zeitpunkt = (iso) => `${tag(iso)} ${zwei(new Date(iso).getHours())}:${zwei(new Date(iso).getMinutes())}`;

function grenzen(monat) {
  const [jahr, m] = monat.split('-').map(Number);
  return { seit: new Date(jahr, m - 1, 1).toISOString(), bis: new Date(jahr, m, 1).toISOString() };
}

// Ein Monat: Einwände, Rückblicke, Übungen. Ohne Angabe der laufende Monat.
function monat(root, wunsch, jetzt = new Date()) {
  const { ereignisse } = leseAlle(root);
  const s = monatsStatistik(ereignisse, MONAT.test(wunsch || '') ? wunsch : undefined, jetzt);
  const r = rueckblickStatistik(ereignisse, s.monat, GEWOHNHEITEN);
  const { seit, bis } = grenzen(s.monat);
  const uebungen = ereignisse.filter((e) => e.art === 'uebung' && e.t >= seit && e.t < bis);
  return {
    monat: s.monat,
    monate_mit_daten: s.monate,
    einwaende: {
      nachgeschlagen: s.einwandEreignisse,
      verschiedene: s.einwaende.length,
      rangliste: s.einwaende.map((e) => ({ titel: e.titel, anzahl: e.anzahl })),
      unbekannte: s.neu.length,
      antworten_benutzt: s.antworten.reduce((summe, a) => summe + a.genutzt, 0),
    },
    vormonat: s.vormonat,
    rueckblicke: {
      anzahl: r.anzahl,
      abschluesse: r.abschluesse,
      termine: r.termine,
      entscheidungskette_schnitt: r.ketteSchnitt,
      kundentypen: r.typen,
      gewohnheiten: r.gewohnheiten.map((g) => ({ satz: g.satz, gelungen: g.anzahl, von: r.anzahl })),
      vorsaetze: r.lernpunkte.map((l) => ({ datum: tag(l.datum), text: l.text })),
    },
    uebungen: { gesamt: uebungen.length, gewusst: uebungen.filter((e) => e.gewusst).length },
  };
}

// Alle Einwände über einen Zeitraum, häufigste zuerst.
function einwaende(root, { von, bis } = {}) {
  const { ereignisse } = leseAlle(root);
  const s = berechne(ereignisse, { seit: von ? new Date(von).toISOString() : undefined, bis: bis ? new Date(bis).toISOString() : undefined });
  return {
    zeitraum: { von: von || 'Anfang', bis: bis || 'heute' },
    nachgeschlagen: s.einwandEreignisse,
    rangliste: s.einwaende.map((e) => ({ titel: e.titel, anzahl: e.anzahl })),
    unbekannte: s.neu.map((n) => n.eingabe).filter(Boolean),
  };
}

// Training: Stufe, Punkte, Serie, was sitzt und was nicht, Fokus aus den Rückblicken.
function training(root, jetzt = new Date()) {
  const { ereignisse } = leseAlle(root);
  const a = aufstieg.berechne(ereignisse, jetzt);
  const u = uebungsStand(ereignisse);
  const f = fokus(ereignisse, GEWOHNHEITEN);
  const karten = (bereich) =>
    Object.entries(u[bereich] || {})
      .map(([karte, s]) => ({ karte, gewusst: s.gewusst, nicht: s.nicht }))
      .sort((x, y) => y.nicht - y.gewusst - (x.nicht - x.gewusst));
  const schwach = (bereich) => karten(bereich).filter((k) => k.nicht >= k.gewusst).slice(0, 10);
  return {
    stufe: { nr: a.stufe.nr, von: a.stufe.von, titel: a.stufe.titel },
    punkte: a.punkte,
    bis_naechste_stufe: a.naechste ? { titel: a.naechste.titel, fehlen: a.naechste.fehlt } : null,
    tage_in_folge: a.serie,
    aktive_tage: a.tage,
    summen: a.teile,
    kapitel_gelesen: u.gelesen,
    noch_unsicher: { einwaende: schwach('einwand'), wissen: schwach('wissen'), kundentypen: schwach('typ') },
    geuebt: { einwaende: karten('einwand').length, wissen: karten('wissen').length, kundentypen: karten('typ').length },
    fokus: { vorsatz: f.vorsatz ? f.vorsatz.text : null, schwache_gewohnheiten: f.schwach.map((w) => ({ satz: w.satz, gelungen: w.gelungen, von: w.von, tipp: w.tipp })) },
  };
}

// Die einzelnen Rückblicke, neueste zuerst.
function rueckblicke(root, { monat: m, anzahl = 30 } = {}) {
  const { ereignisse } = leseAlle(root);
  let liste = ereignisse.filter((e) => e.art === 'rueckblick');
  if (MONAT.test(m || '')) liste = liste.filter((e) => monatVon(e.t) === m);
  const satz = Object.fromEntries(GEWOHNHEITEN.map(([k, s]) => [k, s]));
  const ergebnis = Object.fromEntries(aufstieg.ERGEBNISSE.map(([k, name]) => [k, name]));
  return liste
    .reverse()
    .slice(0, Math.max(1, Math.min(200, Number(anzahl) || 30)))
    .map((e) => ({
      datum: zeitpunkt(e.t),
      gelungen: (e.check || []).map((k) => satz[k] || k),
      nicht_gelungen: GEWOHNHEITEN.filter(([k]) => !(e.check || []).includes(k)).map(([, s]) => s),
      ergebnis: ergebnis[e.ergebnis] || null,
      vorsatz: e.lernpunkt || null,
      entscheidungskette: e.kette ?? null,
      fragen_gestellt: e.fragen ?? null,
      einwaende_nachgeschlagen: e.einwaende ?? null,
      kundentyp: e.archetyp || null,
    }));
}

// Verlauf über die Monate, damit sich eine Entwicklung zeigen lässt.
function verlauf(root) {
  const { ereignisse } = leseAlle(root);
  const monate = [...new Set(ereignisse.map((e) => monatVon(e.t)))].sort();
  return monate.map((m) => {
    const { seit, bis } = grenzen(m);
    const im = ereignisse.filter((e) => e.t >= seit && e.t < bis);
    const r = im.filter((e) => e.art === 'rueckblick');
    const u = im.filter((e) => e.art === 'uebung');
    const mittel = r.length ? Math.round((r.reduce((s, e) => s + (e.check || []).length, 0) / r.length) * 10) / 10 : null;
    return {
      monat: m,
      einwaende_nachgeschlagen: berechne(im).einwandEreignisse,
      rueckblicke: r.length,
      gewohnheiten_im_schnitt: mittel,
      abschluesse: r.filter((e) => e.ergebnis === 'abschluss').length,
      termine: r.filter((e) => e.ergebnis === 'termin').length,
      uebungen: u.length,
      uebungen_gewusst: u.filter((e) => e.gewusst).length,
    };
  });
}

module.exports = { monat, einwaende, training, rueckblicke, verlauf };
