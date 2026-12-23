// Lokale unscharfe Suche über Titel, Aliase und Zitat. Läuft komplett im
// Speicher, pro Tastendruck wird keine Datei gelesen.

const FUELLWOERTER = new Set([
  'der', 'die', 'das', 'ein', 'eine', 'einen', 'und', 'oder', 'ist', 'sind', 'wir', 'ich', 'sie', 'uns', 'mir',
  'es', 'zu', 'im', 'in', 'an', 'auf', 'mit', 'fuer', 'von', 'da', 'ja', 'mal', 'noch', 'auch', 'dass', 'man',
]);

function normalisiere(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function woerter(text) {
  const alle = normalisiere(text).split(' ').filter(Boolean);
  const ohne = alle.filter((w) => !FUELLWOERTER.has(w));
  return ohne.length ? ohne : alle;
}

function abstand(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const zeile = [i];
    for (let j = 1; j <= b.length; j++) {
      zeile[j] = Math.min(vorher[j] + 1, zeile[j - 1] + 1, vorher[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    vorher = zeile;
  }
  return vorher[b.length];
}

// Buchstabendreher ("budgte") sind beim schnellen Tippen der häufigste Fehler.
function vertauscht(a, b) {
  if (a.length !== b.length) return false;
  const i = [...a].findIndex((z, n) => z !== b[n]);
  return i >= 0 && i < a.length - 1 && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

function wortPasst(frage, ziel) {
  if (frage === ziel) return 1;
  if (ziel.startsWith(frage) && frage.length >= 2) return 0.9;
  if (frage.length >= 4 && ziel.includes(frage)) return 0.75;
  if (frage.length >= 5 && (abstand(frage, ziel) <= 1 || vertauscht(frage, ziel))) return 0.7;
  return 0;
}

function bewerteText(frageNorm, frageWoerter, text) {
  const ziel = normalisiere(text);
  if (!ziel) return 0;
  if (ziel === frageNorm) return 100;
  if (frageNorm.length >= 3 && ziel.includes(frageNorm)) return 85;
  // Ganzer Satz getippt, der eine bekannte Formulierung enthält ("das ist uns zu teuer")
  if (ziel.length >= 6 && ` ${frageNorm} `.includes(` ${ziel} `)) return 86;
  const zielWoerter = ziel.split(' ');
  let summe = 0;
  for (const f of frageWoerter) {
    let beste = 0;
    for (const z of zielWoerter) beste = Math.max(beste, wortPasst(f, z));
    summe += beste;
  }
  return Math.round((summe / frageWoerter.length) * 70);
}

const SCHWELLE = 35;

function suche(einwaende, eingabe, limit = 6) {
  const frageNorm = normalisiere(eingabe);
  if (!frageNorm) return [];
  const frageWoerter = woerter(eingabe);
  const treffer = [];
  for (const e of einwaende) {
    let punkte = bewerteText(frageNorm, frageWoerter, e.titel);
    let ueber = 'Titel';
    for (const alias of e.aliases || []) {
      const p = bewerteText(frageNorm, frageWoerter, alias);
      if (p > punkte) {
        punkte = p;
        ueber = alias;
      }
    }
    const pZitat = bewerteText(frageNorm, frageWoerter, e.zitat) - 5;
    if (pZitat > punkte) {
      punkte = pZitat;
      ueber = 'Zitat';
    }
    if (punkte >= SCHWELLE) treffer.push({ einwand: e, punkte, ueber });
  }
  treffer.sort((a, b) => b.punkte - a.punkte || a.einwand.titel.localeCompare(b.einwand.titel, 'de'));
  return treffer.slice(0, limit);
}

// Einwände, die zu den Treffern passen, ohne selbst Treffer zu sein: die im
// Treffer verlinkten ("Ähnliche Einwände"), dann dieselbe Kategorie. Gibt es
// gar keinen Treffer, wird im Wortlaut von Zitat, Ziel und Antwort gesucht.
function aehnliche(einwaende, eingabe, treffer, limit = 4) {
  const drin = new Set(treffer.map((t) => t.einwand.id));
  const aus = [];
  const nimm = (e) => {
    if (!e || drin.has(e.id) || aus.length >= limit) return;
    drin.add(e.id);
    aus.push(e);
  };
  for (const t of treffer.slice(0, 2)) {
    const verweise = String((t.einwand.abschnitte || {})['Ähnliche Einwände'] || '');
    for (const m of verweise.matchAll(/\[\[(.+?)\]\]/g)) nimm(einwaende.find((e) => e.titel === m[1]));
  }
  if (treffer[0] && treffer[0].einwand.kategorie) {
    for (const e of einwaende) if (e.kategorie === treffer[0].einwand.kategorie) nimm(e);
  }
  if (!treffer.length) {
    const fragen = woerter(eingabe).filter((w) => w.length >= 4);
    if (fragen.length) {
      const bewertet = [];
      for (const e of einwaende) {
        const a = e.abschnitte || {};
        const text = ' ' + normalisiere([e.titel, e.zitat, e.kategorie, (e.aliases || []).join(' '), a['Ziel der Antwort'], a.Beispielantwort, a.Variationen].join(' ')) + ' ';
        // Wortstamm statt ganzem Wort, damit "kündigen" auch "Kündigungsfrist" findet
        const punkte = fragen.filter((w) => text.includes(' ' + w.slice(0, Math.max(4, w.length - 2)))).length;
        if (punkte) bewertet.push({ e, punkte });
      }
      bewertet.sort((x, y) => y.punkte - x.punkte || x.e.titel.localeCompare(y.e.titel, 'de'));
      for (const b of bewertet) nimm(b.e);
    }
  }
  return aus;
}

module.exports = { normalisiere, suche, aehnliche, SCHWELLE };
