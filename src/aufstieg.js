// Die Figur unter "Üben" (ein Broker, der Karriere macht) wächst mit dem, was man wirklich getan hat. Punkte
// gibt es nur für Ereignisse aus dem Protokoll: Übungen, gelesene Kapitel,
// Rückblicke und deren Ergebnis. Nichts ist Zufall, nichts lässt sich klicken.

// [Punkte ab, Titel, was die Figur dazubekommt]
const STUFEN = [
  [0, 'Cold Caller', 'Hemd, Telefonliste, los.'],
  [100, 'Junior Broker', 'Die erste Krawatte.'],
  [300, 'Broker', 'Das Telefon klebt am Ohr.'],
  [600, 'Senior Broker', 'Der erste richtige Anzug.'],
  [1000, 'Closer', 'Die Aktentasche mit den Verträgen.'],
  [1600, 'Top Producer', 'Nadelstreifen und Sonnenbrille.'],
  [2400, 'Partner', 'Goldene Uhr, die ersten Stapel.'],
  [3500, 'Der Wolf', 'Ganz oben.'],
];

const PUNKTE = { uebung: 5, gewusst: 5, profi: 5, kapitel: 20, rueckblick: 15, gewohnheit: 5, tag: 10, lektion: 10, perfekt: 5, wiederholung: 10 };

// Wie das Gespräch ausging. Ein ehrliches Nein zählt, weil es laut Playbook
// besser ist als ein schlechtes Ja.
const ERGEBNISSE = [
  ['abschluss', 'Abschluss', 50],
  ['termin', 'Nächster Termin steht', 20],
  ['nein', 'Ehrliches Nein: passt nicht', 15],
  ['offen', 'Noch offen', 0],
];
const ergebnisPunkte = (k) => (ERGEBNISSE.find(([s]) => s === k) || [0, 0, 0])[2];

const zwei = (n) => String(n).padStart(2, '0');
const tagVon = (d) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;

function rueckblickPunkte(r) {
  return PUNKTE.rueckblick + (r.check || []).length * PUNKTE.gewohnheit + ergebnisPunkte(r.ergebnis);
}

// Tagesziel in XP. Die Serie zählt einen Tag erst, wenn das Ziel erreicht ist.
const ZIELE = [
  [50, 'Locker', 'etwa eine halbe Lektion'],
  [100, 'Solide', 'etwa eine Lektion'],
  [200, 'Ernsthaft', 'etwa zwei Lektionen'],
  [300, 'Wolf', 'drei Lektionen und mehr'],
];
const STANDARD_ZIEL = 100;
// Serien-Schutz: für je 7 Tage am Stück einen, höchstens zwei auf Vorrat.
const SCHUTZ_ALLE = 7;
const SCHUTZ_MAX = 2;
const MEILENSTEINE = [3, 7, 14, 30, 50, 100, 200, 365];

// XP, die ein Ereignis an seinem Tag bringt. Kapitel zählen nur beim ersten Lesen.
function xpVon(e, gelesen) {
  if (e.art === 'uebung') return PUNKTE.uebung + (e.gewusst ? PUNKTE.gewusst + (e.stufe === 3 ? PUNKTE.profi : 0) : 0);
  if (e.art === 'gelesen') {
    if (!e.kapitel || gelesen.has(e.kapitel)) return 0;
    gelesen.add(e.kapitel);
    return PUNKTE.kapitel;
  }
  if (e.art === 'rueckblick') return rueckblickPunkte(e);
  if (e.art === 'lektion' && e.bestanden) return PUNKTE.lektion + (e.fehler === 0 ? PUNKTE.perfekt : 0);
  if (e.art === 'wiederholung') return PUNKTE.wiederholung;
  return 0;
}

function berechne(ereignisse, jetzt = new Date()) {
  const teile = { uebungen: 0, gewusst: 0, kapitel: 0, rueckblicke: 0, abschluesse: 0, termine: 0, lektionen: 0 };
  const gelesen = new Set();
  const tage = new Set();
  const xpTag = {};
  const zielWechsel = []; // [Tag, XP] in zeitlicher Reihenfolge
  const lektionen = new Set();
  let punkte = 0;
  const sortiert = ereignisse
    .map((e) => ({ e, t: new Date(e.t) }))
    .filter((x) => !Number.isNaN(x.t.getTime()))
    .sort((x, y) => x.t - y.t);
  for (const { e, t } of sortiert) {
    const tag = tagVon(t);
    if (e.art === 'tagesziel') {
      if (Number(e.xp) > 0) zielWechsel.push([tag, Number(e.xp)]);
      continue;
    }
    const xp = xpVon(e, gelesen);
    if (e.art === 'uebung') {
      teile.uebungen++;
      if (e.gewusst) teile.gewusst++;
    } else if (e.art === 'gelesen' && xp) teile.kapitel++;
    else if (e.art === 'rueckblick') {
      teile.rueckblicke++;
      if (e.ergebnis === 'abschluss') teile.abschluesse++;
      if (e.ergebnis === 'termin') teile.termine++;
    } else if (e.art === 'lektion' && e.bestanden) {
      teile.lektionen++;
      if (e.id) lektionen.add(String(e.id));
    }
    if (['uebung', 'gelesen', 'rueckblick', 'lektion', 'wiederholung'].includes(e.art) && (xp || e.art !== 'gelesen')) tage.add(tag);
    punkte += xp;
    if (xp) xpTag[tag] = (xpTag[tag] || 0) + xp;
  }
  punkte += tage.size * PUNKTE.tag;

  // Die Serie Tag für Tag nachrechnen. Vor dem ersten gesetzten Tagesziel
  // (ältere Versionen) zählte jeder Tag mit irgendeiner Übung.
  const heute = tagVon(jetzt);
  const zielAm = (tag) => {
    let z = null;
    for (const [ab, xp] of zielWechsel) if (ab <= tag) z = xp;
    return z;
  };
  let serie = 0;
  let rekord = 0;
  let schutz = 0;
  let zielTag = null;
  const gerettet = [];
  const erster = [...tage].sort()[0];
  if (erster) {
    const [j, m, tg] = erster.split('-').map(Number);
    for (let i = 0; ; i++) {
      const tag = tagVon(new Date(j, m - 1, tg + i));
      if (tag > heute) break;
      const ziel = zielAm(tag);
      const erreicht = ziel == null ? tage.has(tag) : (xpTag[tag] || 0) >= ziel;
      if (erreicht) {
        serie++;
        zielTag = tag;
        rekord = Math.max(rekord, serie);
        if (serie % SCHUTZ_ALLE === 0) schutz = Math.min(SCHUTZ_MAX, schutz + 1);
      } else if (tag !== heute) {
        if (serie > 0 && schutz > 0) {
          schutz--;
          gerettet.push(tag);
        } else serie = 0;
      }
    }
  }
  const ziel = zielAm(heute) || STANDARD_ZIEL;
  const woche = [];
  for (let i = 6; i >= 0; i--) {
    const tag = tagVon(new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - i));
    woche.push({ tag, xp: xpTag[tag] || 0, ziel: (zielAm(tag) || STANDARD_ZIEL) <= (xpTag[tag] || 0) });
  }

  let nr = 0;
  STUFEN.forEach(([ab], i) => {
    if (punkte >= ab) nr = i;
  });
  const naechste = STUFEN[nr + 1] || null;
  const ab = STUFEN[nr][0];
  return {
    punkte,
    stufe: { nr: nr + 1, von: STUFEN.length, titel: STUFEN[nr][1], text: STUFEN[nr][2] },
    naechste: naechste ? { titel: naechste[1], ab: naechste[0], fehlt: naechste[0] - punkte, text: naechste[2] } : null,
    anteil: naechste ? Math.round(((punkte - ab) / (naechste[0] - ab)) * 100) : 100,
    serie,
    rekord,
    schutz,
    // Tage, die der Serien-Schutz gerettet hat (die letzten drei)
    gerettet: gerettet.slice(-3),
    heute: tage.has(heute),
    heuteXP: xpTag[heute] || 0,
    ziel,
    zielHeute: (xpTag[heute] || 0) >= ziel,
    // letzter Tag mit erreichtem Ziel (JJJJ-MM-TT), für das Mac-Widget
    letzterTag: zielTag,
    // letzter Tag mit irgendeiner Aktivität
    aktivTag: [...tage].sort().pop() || null,
    woche,
    // XP je Tag (JJJJ-MM-TT), fürs Profil
    xpTage: xpTag,
    meilensteine: { erreicht: MEILENSTEINE.filter((m) => rekord >= m), naechster: MEILENSTEINE.find((m) => m > serie) || null },
    lektionen: [...lektionen],
    tage: tage.size,
    teile,
  };
}

module.exports = { STUFEN, PUNKTE, ERGEBNISSE, ZIELE, STANDARD_ZIEL, SCHUTZ_ALLE, SCHUTZ_MAX, MEILENSTEINE, berechne, rueckblickPunkte, tagVon };
