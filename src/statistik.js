// Reine Auswertung der Protokoll-Ereignisse. Keine Dateizugriffe.

const ERFOLG = new Set(['termin', 'abschluss']);

function berechne(ereignisse, { seit, bis } = {}) {
  const liste = ereignisse.filter((e) => (!seit || e.t >= seit) && (!bis || e.t < bis));

  const calls = new Map();
  for (const e of liste) {
    if (!e.call) continue;
    if (!calls.has(e.call)) calls.set(e.call, { kundentyp: e.kundentyp || null, ausgang: null, einwaende: 0 });
    const c = calls.get(e.call);
    if (e.kundentyp) c.kundentyp = e.kundentyp;
    if (e.art === 'call_ende') c.ausgang = e.ausgang || 'offen';
    if (e.art === 'einwand' || e.art === 'neu') c.einwaende++;
  }

  const ausgaenge = {};
  let erfolge = 0;
  let mitAusgang = 0;
  const typen = new Map();
  const typ = (name) => {
    const k = name || 'Ohne Angabe';
    if (!typen.has(k)) typen.set(k, { typ: k, calls: 0, erfolge: 0, einwaende: {} });
    return typen.get(k);
  };
  for (const c of calls.values()) {
    const t = typ(c.kundentyp);
    t.calls++;
    if (c.ausgang && c.ausgang !== 'offen') {
      mitAusgang++;
      ausgaenge[c.ausgang] = (ausgaenge[c.ausgang] || 0) + 1;
      if (ERFOLG.has(c.ausgang)) {
        erfolge++;
        t.erfolge++;
      }
    }
  }

  const einwaende = new Map();
  const antworten = new Map();
  const neu = [];
  const uebungen = { gesamt: 0, gewusst: 0 };
  for (const e of liste) {
    if (e.art === 'uebung') {
      uebungen.gesamt++;
      if (e.gewusst) uebungen.gewusst++;
      continue;
    }
    if (e.art === 'einwand' && e.einwand) {
      if (!einwaende.has(e.einwand)) einwaende.set(e.einwand, { titel: e.einwand, anzahl: 0, proKundentyp: {} });
      const x = einwaende.get(e.einwand);
      const k = e.kundentyp || 'Ohne Angabe';
      x.anzahl++;
      x.proKundentyp[k] = (x.proKundentyp[k] || 0) + 1;
      const t = typ(e.kundentyp);
      t.einwaende[e.einwand] = (t.einwaende[e.einwand] || 0) + 1;
    } else if (e.art === 'neu') {
      neu.push({ t: e.t, eingabe: e.eingabe || '', kundentyp: e.kundentyp || null });
    } else if (e.art === 'antwort_genutzt' && e.einwand) {
      const schluessel = e.einwand + '\u0000' + (e.antwort || '');
      if (!antworten.has(schluessel)) {
        antworten.set(schluessel, { einwand: e.einwand, antwort: e.antwort || '', genutzt: 0, erfolge: 0, bewertet: 0 });
      }
      const a = antworten.get(schluessel);
      a.genutzt++;
      const c = e.call && calls.get(e.call);
      if (c && c.ausgang && c.ausgang !== 'offen') {
        a.bewertet++;
        if (ERFOLG.has(c.ausgang)) a.erfolge++;
      }
    }
  }

  const sortiert = [...einwaende.values()].sort((a, b) => b.anzahl - a.anzahl || a.titel.localeCompare(b.titel, 'de'));
  return {
    calls: calls.size,
    mitAusgang,
    erfolge,
    erfolgsquote: mitAusgang ? Math.round((erfolge / mitAusgang) * 100) : null,
    ausgaenge,
    einwandEreignisse: sortiert.reduce((s, e) => s + e.anzahl, 0),
    einwaende: sortiert,
    kundentypen: [...typen.values()]
      .map((t) => ({
        typ: t.typ,
        calls: t.calls,
        erfolge: t.erfolge,
        top: Object.entries(t.einwaende)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([titel, anzahl]) => ({ titel, anzahl })),
      }))
      .sort((a, b) => b.calls - a.calls || a.typ.localeCompare(b.typ, 'de')),
    antworten: [...antworten.values()].sort((a, b) => b.genutzt - a.genutzt),
    neu,
    uebungen,
  };
}

// ---- Monatsstatistik ----
// Ein Monat ist ein Kalendermonat in Ortszeit, geschrieben als "JJJJ-MM".

const zwei = (n) => String(n).padStart(2, '0');

function monatVon(zeit) {
  const d = new Date(zeit);
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}`;
}

function verschiebeMonat(monat, um) {
  const [jahr, m] = monat.split('-').map(Number);
  const d = new Date(jahr, m - 1 + um, 1);
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}`;
}

function grenzen(monat) {
  const [jahr, m] = monat.split('-').map(Number);
  return { seit: new Date(jahr, m - 1, 1).toISOString(), bis: new Date(jahr, m, 1).toISOString() };
}

// Statistik für genau einen Monat, dazu die Eckzahlen des Vormonats zum
// Vergleich und die Liste aller Monate, für die es Daten gibt.
function monatsStatistik(ereignisse, monat, jetzt = new Date()) {
  const gewaehlt = /^\d{4}-(0[1-9]|1[0-2])$/.test(monat || '') ? monat : monatVon(jetzt);
  const aktuell = berechne(ereignisse, grenzen(gewaehlt));
  const davor = berechne(ereignisse, grenzen(verschiebeMonat(gewaehlt, -1)));
  const hatDaten = davor.einwandEreignisse + davor.neu.length + davor.antworten.length > 0;
  return {
    ...aktuell,
    monat: gewaehlt,
    monate: [...new Set(ereignisse.map((e) => monatVon(e.t)))].sort().reverse(),
    vormonat: hatDaten
      ? {
          einwandEreignisse: davor.einwandEreignisse,
          verschiedene: davor.einwaende.length,
          neu: davor.neu.length,
          benutzt: davor.antworten.reduce((summe, a) => summe + a.genutzt, 0),
        }
      : null,
  };
}

// Rückblicke eines Monats: wie oft die Gewohnheiten gelungen sind und was man
// sich vorgenommen hat. Über Kunden steht hier nichts.
function rueckblickStatistik(ereignisse, monat, gewohnheiten) {
  const { seit, bis } = grenzen(monat);
  const liste = ereignisse.filter((e) => e.art === 'rueckblick' && e.t >= seit && e.t < bis);
  const typen = {};
  for (const e of liste) if (e.archetyp) typen[e.archetyp] = (typen[e.archetyp] || 0) + 1;
  const mitKette = liste.filter((e) => typeof e.kette === 'number' && e.kette > 0);
  return {
    anzahl: liste.length,
    gewohnheiten: gewohnheiten.map(([schluessel, satz]) => ({ schluessel, satz, anzahl: liste.filter((e) => (e.check || []).includes(schluessel)).length })),
    typen,
    abschluesse: liste.filter((e) => e.ergebnis === 'abschluss').length,
    termine: liste.filter((e) => e.ergebnis === 'termin').length,
    ketteSchnitt: mitKette.length ? Math.round((mitKette.reduce((a, e) => a + e.kette, 0) / mitKette.length) * 10) / 10 : null,
    lernpunkte: liste.filter((e) => e.lernpunkt).map((e) => ({ datum: e.t, text: e.lernpunkt })).reverse(),
  };
}

// Der Kreislauf Gespräch -> Rückblick -> üben: der letzte Vorsatz und die
// Gewohnheiten, die in den letzten Rückblicken am häufigsten gefehlt haben.
function fokus(ereignisse, gewohnheiten, letzte = 5) {
  const alle = ereignisse.filter((e) => e.art === 'rueckblick').sort((a, b) => String(a.t).localeCompare(String(b.t)));
  const mitVorsatz = alle.filter((e) => e.lernpunkt);
  const v = mitVorsatz[mitVorsatz.length - 1];
  const fenster = alle.slice(-letzte);
  const schwach = gewohnheiten
    .map(([schluessel, satz, tipp, kapitel]) => ({ schluessel, satz, tipp, kapitel, gelungen: fenster.filter((e) => (e.check || []).includes(schluessel)).length, von: fenster.length }))
    .filter((w) => w.von && w.gelungen * 2 <= w.von)
    .sort((a, b) => a.gelungen - b.gelungen)
    .slice(0, 2);
  return { vorsatz: v ? { text: v.lernpunkt, datum: v.t } : null, schwach, rueckblicke: alle.length };
}

// Übungsstand je Einwand über alle Zeit: wie oft gewusst, wie oft nicht, und
// das letzte Ergebnis.
const zweiStellen = (n) => String(n).padStart(2, '0');
const lokalerTag = (d) => `${d.getFullYear()}-${zweiStellen(d.getMonth() + 1)}-${zweiStellen(d.getDate())}`;

function uebungsStand(ereignisse) {
  // je Übungsbereich ein Stand pro Karte. "stufe" ist das höchste Level, auf
  // dem die Karte richtig beantwortet wurde; Übungen von vor den Levels zählen
  // als Level 2, weil sie dem heutigen "Mittel" entsprechen.
  // Dazu je Tag (JJJJ-MM-TT): welche Karten geübt wurden ("verlauf", für die
  // Wiederholung), Lernzeit in Sekunden, neue Karten, Lektionen und ob die
  // Wiederholung erledigt ist ("tage", fürs Profil). "erst" ist der Tag, an
  // dem eine Karte zum ersten Mal dran war.
  const stand = { einwand: {}, wissen: {}, typ: {}, methode: {}, vokabel: {}, gelesen: [], tests: {}, verlauf: {}, tage: {}, erst: {} };
  const tag = (k) => (stand.tage[k] = stand.tage[k] || { sekunden: 0, karten: 0, neu: 0, richtig: 0, lektionen: 0, wiederholung: false });
  const sortiert = ereignisse
    .map((e) => ({ e, t: new Date(e.t) }))
    .sort((x, y) => (Number.isNaN(x.t.getTime()) ? 0 : x.t) - (Number.isNaN(y.t.getTime()) ? 0 : y.t));
  for (const { e, t } of sortiert) {
    const k = Number.isNaN(t.getTime()) ? null : lokalerTag(t);
    if (e.art === 'gelesen' && e.kapitel && !stand.gelesen.includes(e.kapitel)) stand.gelesen.push(e.kapitel);
    if (e.art === 'test' && e.von > 0) {
      const lv = [1, 2, 3].includes(e.stufe) ? e.stufe : 2;
      const prozent = Math.round((e.richtig / e.von) * 100);
      const alt = stand.tests[lv];
      if (!alt || prozent > alt.prozent) stand.tests[lv] = { richtig: e.richtig, von: e.von, prozent };
    }
    if (k && e.art === 'lektion' && e.bestanden) tag(k).lektionen++;
    if (k && e.art === 'wiederholung') tag(k).wiederholung = true;
    if (e.art !== 'uebung') continue;
    const bereich = ['einwand', 'wissen', 'typ', 'methode', 'vokabel'].includes(e.bereich) ? e.bereich : 'einwand';
    const karte = e.einwand || e.thema;
    if (!karte) continue;
    const s = (stand[bereich][karte] = stand[bereich][karte] || { gewusst: 0, nicht: 0, zuletzt: null, stufe: 0 });
    if (e.gewusst) s.gewusst++;
    else s.nicht++;
    s.zuletzt = Boolean(e.gewusst);
    if (e.gewusst) s.stufe = Math.max(s.stufe, [1, 2, 3].includes(e.stufe) ? e.stufe : 2);
    if (!k) continue;
    const schluessel = bereich + '|' + karte;
    const tg = tag(k);
    tg.karten++;
    if (e.gewusst) tg.richtig++;
    tg.sekunden += Math.max(0, Math.min(300, Number(e.sekunden) || 0));
    if (!stand.erst[schluessel]) {
      stand.erst[schluessel] = k;
      tg.neu++;
    }
    const liste = (stand.verlauf[k] = stand.verlauf[k] || []);
    if (!liste.includes(schluessel)) liste.push(schluessel);
  }
  return stand;
}

module.exports = { berechne, monatsStatistik, monatVon, rueckblickStatistik, fokus, uebungsStand };
