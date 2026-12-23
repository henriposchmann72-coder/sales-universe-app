// Tägliche Erinnerung ans Üben und die Daten für Menüleiste und Mac-Widget.
// Reine Logik ohne Electron, damit sie sich testen lässt.

const zwei = (n) => String(n).padStart(2, '0');
const tagVon = (d) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;

// "18:00" -> Minuten seit Mitternacht. Unbrauchbares wird 18:00.
function minuten(zeit) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(zeit || '').trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return 18 * 60;
  return Number(m[1]) * 60 + Number(m[2]);
}

const gueltigeZeit = (zeit) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(zeit || '').trim());

// Was jetzt zu tun ist:
//   'aus'      Erinnerung ausgeschaltet
//   'warten'   die Uhrzeit ist noch nicht erreicht
//   'erledigt' heute schon erinnert oder schon geübt
//   'erinnern' jetzt eine Mitteilung zeigen
function entscheide({ an, zeit, erinnertAm, heuteGeuebt }, jetzt = new Date()) {
  if (!an) return 'aus';
  if (erinnertAm === tagVon(jetzt)) return 'erledigt';
  if (jetzt.getHours() * 60 + jetzt.getMinutes() < minuten(zeit)) return 'warten';
  if (heuteGeuebt) return 'erledigt';
  return 'erinnern';
}

// Text der Mitteilung. Die Serie gibt es nur, wenn sie heute noch zu retten ist.
function nachricht(stand) {
  if (stand && stand.serie > 0) return `Du bist ${stand.serie === 1 ? 'seit gestern' : stand.serie + ' Tage in Folge'} dran. Zehn Minuten üben, damit die Serie hält?`;
  if (stand && stand.heuteXP > 0 && stand.ziel > stand.heuteXP) return `Noch ${stand.ziel - stand.heuteXP} XP bis zu deinem Tagesziel. Eine Lektion reicht meistens.`;
  return 'Zehn Minuten üben? Heute hast du noch nichts gemacht.';
}

// Was das Mac-Widget anzeigt. Die Texte kommen fertig übersetzt aus der App,
// "letzterTag" braucht das Widget, um selbst zu erkennen, ob heute schon
// geübt wurde und ob die Serie noch steht. "lernen" (aus src/fortschritt.js)
// bringt den Stand je Bereich und die Vokabeln der nächsten Tage.
function widgetDaten(stand, vorsatz, t = (s) => s, jetzt = new Date(), lernen = {}) {
  return {
    v: 2,
    stand: jetzt.toISOString(),
    letzterTag: stand ? stand.letzterTag || null : null,
    serie: stand ? stand.serie : 0,
    punkte: stand ? stand.punkte : 0,
    anteil: stand ? stand.anteil : 0,
    stufe: stand ? { nr: stand.stufe.nr, von: stand.stufe.von, titel: t(stand.stufe.titel) } : null,
    naechste: stand && stand.naechste ? { titel: t(stand.naechste.titel), fehlt: stand.naechste.fehlt } : null,
    vorsatz: vorsatz || '',
    // Tagesziel und Serien-Schutz (ab Sales Universe 1.2)
    heuteXP: stand ? stand.heuteXP || 0 : 0,
    zielXP: stand ? stand.ziel || 0 : 0,
    zielTag: stand ? stand.letzterTag || null : null,
    schutz: stand ? stand.schutz || 0 : 0,
    aktivTag: stand ? stand.aktivTag || null : null,
    // Fokus-Planer: laufender Block, nächster geplanter Block, Minuten heute
    fokus: lernen.fokus || null,
    fokusNaechster: lernen.fokusNaechster || null,
    fokusHeute: lernen.fokusHeute || 0,
    woche: stand && stand.woche ? stand.woche.map((w) => ({ tag: w.tag, xp: w.xp, ziel: w.ziel })) : [],
    wiederholung: lernen.wiederholung || 0,
    sterne: lernen.sterne || null,
    gesamt: lernen.gesamt || 0,
    bereiche: (lernen.teile || []).filter((b) => b.von).map((b) => ({ name: t(b.name), hat: b.hat, von: b.von })),
    vokabeln: (lernen.vokabeln || []).map((v) => ({ tag: v.tag, begriff: v.begriff, gebiet: t(v.gebiet), erklaerung: v.erklaerung })),
    texte: {
      serieEins: t('1 Tag in Folge'),
      serieViele: t('{n} Tage in Folge'),
      keineSerie: t('Noch keine Serie'),
      heuteJa: t('Tagesziel erreicht'),
      heuteNein: t('Tagesziel offen'),
      xp: t('{n} von {m} XP'),
      schutz: t('Serien-Schutz'),
      universum: t('Dein Sales-Universum'),
      sternAnzahl: t('{n} Sterne'),
      sternNeu: t('+{n} diese Woche'),
      woche: t('Deine Woche'),
      wdh: t('{n} Karten zum Wiederholen'),
      wdhFertig: t('Wiederholung erledigt'),
      rettenStunden: t('Noch {n} Stunden, um deine Serie zu retten'),
      rettenMinuten: t('Noch {n} Minuten, um deine Serie zu retten'),
      zurueckTage: t('{n} Tage ohne Lernen. Komm zurück, dein Universum wartet.'),
      zurueckGestern: t('Gestern Pause gemacht? Heute geht es weiter.'),
      geschafft: t('Ziel erreicht. Morgen wieder!'),
      start: t('Heute die erste Lektion?'),
      tage: t('Mo,Di,Mi,Do,Fr,Sa,So'),
      fokus: t('Fokus'),
      fokusNoch: t('noch'),
      fokusFertig: t('Block geschafft. Kurz Pause!'),
      fokusNaechster: t('Nächster Block'),
      fokusKeiner: t('Kein Block geplant. Plane deinen Tag in Sales Universe.'),
      fokusHeute: t('Heute {n} min fokussiert'),
      nochBis: t('Noch {n} XP bis „{t}“'),
      vorsatz: t('Dein Vorsatz'),
      ueben: t('Jetzt üben'),
      vokabel: t('Vokabel des Tages'),
      stand: t('Dein Lernstand'),
      punkte: t('{n} Punkte'),
      stufe: t('Stufe {n} von {m}'),
    },
  };
}

module.exports = { tagVon, minuten, gueltigeZeit, entscheide, nachricht, widgetDaten };
