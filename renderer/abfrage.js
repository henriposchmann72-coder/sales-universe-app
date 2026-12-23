// Kleine Helfer fürs Abfragen unter „Üben“: getippte Antworten großzügig
// prüfen und entscheiden, welche Level frei sind. Geladen im großen Fenster
// (script-Tag) und in den Tests (require).
(function (wurzel) {
  // Klein, ohne Akzente, Satzzeichen und doppelte Leerzeichen.
  const normal = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9&]+/g, ' ')
      .trim();

  // Wie viele Buchstaben man ändern muss, um von a nach b zu kommen.
  function abstand(a, b) {
    if (a === b) return 0;
    let vor = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const jetzt = [i];
      for (let j = 1; j <= b.length; j++) jetzt[j] = Math.min(vor[j] + 1, jetzt[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      vor = jetzt;
    }
    return vor[b.length];
  }

  // Alle Schreibweisen, die als richtig gelten: der ganze Begriff, der Teil
  // vor der Klammer, der Inhalt der Klammer und die Teile bei „ / “.
  // "CAC (Customer Acquisition Cost)" -> CAC, Customer Acquisition Cost
  function loesungen(begriff) {
    const roh = String(begriff || '');
    const teile = [roh];
    const k = /^(.*?)\s*\((.+)\)\s*$/.exec(roh);
    if (k) teile.push(k[1], k[2].replace(/^ehemals\s+|^formerly\s+/i, ''));
    for (const t of [...teile]) if (t.includes(' / ')) teile.push(...t.split(' / '));
    return [...new Set(teile.map(normal).filter((t) => t.length > 1))];
  }

  // Ein Tippfehler pro sechs Buchstaben ist erlaubt, bei kurzen Wörtern keiner.
  function passt(eingabe, begriff) {
    const e = normal(eingabe);
    if (!e) return false;
    return loesungen(begriff).some((l) => {
      if (l === e) return true;
      const erlaubt = l.length < 5 ? 0 : Math.floor(l.length / 6) || 1;
      return abstand(e, l) <= erlaubt;
    });
  }

  // Level 1 und 2 sind immer offen. Level 3 wird frei, sobald mindestens die
  // Hälfte der Karten auf Level 2 oder höher richtig beantwortet wurde.
  function offenBis(stand, schluessel) {
    if (!schluessel.length) return 2;
    const sitzt = schluessel.filter((s) => stand && stand[s] && stand[s].stufe >= 2).length;
    return sitzt * 2 >= schluessel.length ? 3 : 2;
  }

  // Wie viele Karten noch fehlen, bis Level 3 frei ist.
  function fehltBis3(stand, schluessel) {
    const sitzt = schluessel.filter((s) => stand && stand[s] && stand[s].stufe >= 2).length;
    return Math.max(0, Math.ceil(schluessel.length / 2) - sitzt);
  }

  // "2026-10-22" minus n Tage, als Text im selben Format.
  function tagMinus(tag, n) {
    const [j, m, t] = String(tag).split('-').map(Number);
    const d = new Date(j, m - 1, t - n);
    const zwei = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
  }

  // Die tägliche Wiederholung: Karten, die gestern, vor 3, 7, 14 und 30 Tagen
  // dran waren. Was zuletzt falsch war, kommt zuerst; höchstens "max" Karten.
  // verlauf: { Tag: ['bereich|schlüssel', …] }, stand: Lernstand je Bereich.
  const ABSTAENDE = [1, 3, 7, 14, 30];
  function faellig(verlauf, stand, heute, max = 20) {
    const aus = [];
    ABSTAENDE.forEach((n, rang) => {
      for (const s of (verlauf || {})[tagMinus(heute, n)] || []) {
        if (aus.some((x) => x.s === s)) continue;
        const [bereich, ...rest] = s.split('|');
        const karte = rest.join('|');
        const x = ((stand || {})[bereich] || {})[karte];
        aus.push({ s, bereich, karte, falsch: Boolean(x && x.zuletzt === false), rang });
      }
    });
    aus.sort((a, b) => Number(b.falsch) - Number(a.falsch) || a.rang - b.rang);
    return aus.slice(0, max).map(({ bereich, karte }) => ({ bereich, karte }));
  }

  // Das Sales-Universum: jede geübte Karte ein Punkt, jede sitzende ein Stern.
  // Fester Zufall aus dem Namen, damit eine Karte immer am selben Platz steht.
  // Koordinaten im Raster 1060 x 340; "neu" = zum ersten Mal in den letzten 7 Tagen.
  const GALAXIEN = [
    ['wissen', 'Wissen', 95, 150],
    ['netzwerk', 'Netzwerk', 268, 172],
    ['einwand', 'Einwände', 441, 148],
    ['typ', 'Kundentypen', 614, 172],
    ['methode', 'Frameworks', 787, 150],
    ['vokabel', 'Vokabeln', 960, 170],
  ];
  function streuung(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return [((h >>> 0) % 10000) / 10000, ((Math.imul(h, 2654435761) >>> 0) % 10000) / 10000];
  }
  // "alle" (optional): { bereich: [schlüssel, …] } mit allen Karten; dann
  // kommen auch noch nie geübte Karten als unentdeckte Punkte dazu.
  // "netzwerk" (optional): Quizfragen, die zur Galaxie Netzwerk gehören statt zu Wissen.
  function sterne(stand, heute, alle, netzwerk) {
    const netz = new Set(netzwerk || []);
    const vorWoche = tagMinus(heute, 6);
    const punkte = [];
    const galaxien = [];
    for (const [b, name, cx, cy] of GALAXIEN) {
      const quelle = b === 'netzwerk' ? 'wissen' : b;
      const roh = (stand || {})[quelle] || {};
      const gehoert = (k) => (b === 'netzwerk' ? netz.has(k) : b === 'wissen' ? !netz.has(k) : true);
      const geuebt = Object.fromEntries(Object.entries(roh).filter(([k]) => gehoert(k)));
      const schluessel = [...new Set([...Object.keys(geuebt), ...((alle || {})[b] || []).filter(gehoert)])];
      let an = 0;
      let wackelt = 0;
      for (const k of schluessel) {
        const s = geuebt[k];
        const [x1, x2] = streuung(b + '|' + k);
        const winkel = x1 * Math.PI * 2;
        const r = 8 + Math.sqrt(x2) * 66;
        const sitzt = Boolean(s && s.zuletzt === true);
        if (sitzt) an++;
        if (s && !sitzt) wackelt++;
        punkte.push({
          b,
          s: k,
          x: Math.round((cx + Math.cos(winkel) * r * 1.05) * 10) / 10,
          y: Math.round((cy + Math.sin(winkel) * r * 0.95) * 10) / 10,
          r: sitzt ? [1.6, 1.6, 2.3, 3.1][s.stufe || 1] : 1.1,
          an: sitzt,
          geuebt: Boolean(s),
          stufe: s ? s.stufe || 0 : 0,
          neu: sitzt && ((stand.erst || {})[quelle + '|' + k] || '') >= vorWoche,
        });
      }
      galaxien.push({ b, name, x: cx, y: cy, anzahl: an, wackelt, geuebt: Object.keys(geuebt).length, gesamt: schluessel.length });
    }
    return { punkte, galaxien, anzahl: punkte.filter((p) => p.an).length, neu: punkte.filter((p) => p.neu).length };
  }

  const api = { normal, abstand, loesungen, passt, offenBis, fehltBis3, tagMinus, faellig, ABSTAENDE, GALAXIEN, sterne };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else wurzel.SG_ABFRAGE = api;
})(this);
