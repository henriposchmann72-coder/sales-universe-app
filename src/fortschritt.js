// Lernstand je Bereich für das Mac-Widget: wie viele Karten zuletzt richtig
// beantwortet wurden. Rechnet wie fortschritt() unter „Üben“ im großen Fenster
// (renderer/haupt.js), nur im Hauptprozess.

const sitzt = (stand, schluessel) => schluessel.filter((s) => stand && stand[s] && stand[s].zuletzt === true).length;

function typSaetze(archetypen) {
  const saetze = [];
  for (const t of archetypen || []) {
    for (const zeile of String((t.abschnitte || {})['Typische Sätze'] || '').split('\n')) {
      const satz = zeile.replace(/^[-*]\s+/, '').replace(/^[„“"]|[“”"]$/g, '').trim();
      if (satz) saetze.push(satz);
    }
  }
  return saetze;
}

// Die Karten-Kennungen des Framework-Trainings: je Teil Buchstabe, Bedeutung,
// Frage, und außer beim letzten Teil die Reihenfolge.
function methodenIds(rahmen) {
  const ids = [];
  for (const r of rahmen || []) {
    r.teile.forEach((_, i) => {
      ids.push(`${r.name}|buchstabe|${i}`, `${r.name}|bedeutung|${i}`);
      if (r.teile[i].frage) ids.push(`${r.name}|frage|${i}`);
      if (i < r.teile.length - 1) ids.push(`${r.name}|reihe|${i}`);
    });
    (r.quiz || []).forEach((_, i) => ids.push(`${r.name}|quiz|${i}`));
  }
  return ids;
}

function berechne(stand, { playbook = [], einwaende = [], quiz = [], archetypen = [], vokabeln = [], rahmen = [] }) {
  const s = stand || {};
  const geuebt = einwaende.filter((e) => e.ordner === 'Einwaende' && e.abschnitte && e.abschnitte.Beispielantwort).map((e) => e.titel);
  const ids = methodenIds(rahmen);
  const teile = [
    ['einwand', 'Einwände', sitzt(s.einwand, geuebt), geuebt.length],
    ['wissen', 'Wissen', sitzt(s.wissen, quiz.map((q) => q.frage)), quiz.length],
    ['typ', 'Kundentypen', sitzt(s.typ, typSaetze(archetypen)), typSaetze(archetypen).length],
    ['vokabel', 'Vokabeln', sitzt(s.vokabel, vokabeln.map((v) => v.begriff)), vokabeln.length],
    ['methode', 'Frameworks', sitzt(s.methode, ids), ids.length],
  ].map(([schluessel, name, hat, von]) => ({ schluessel, name, hat, von }));
  const gelesen = playbook.filter((k) => (s.gelesen || []).includes(k.titel)).length;
  const anteile = [[gelesen, playbook.length], ...teile.map((t) => [t.hat, t.von])].filter(([, von]) => von).map(([hat, von]) => hat / von);
  const gesamt = anteile.length ? Math.round((anteile.reduce((a, b) => a + b, 0) / anteile.length) * 100) : 0;
  return { teile, gesamt };
}

// Eine Vokabel pro Tag, für heute und die nächsten Tage, damit das Widget um
// Mitternacht ohne die App weiterblättern kann. Gleicher Tag, gleiches Wort.
function vokabelnDerTage(liste, jetzt = new Date(), tage = 3) {
  if (!liste || !liste.length) return [];
  const zwei = (n) => String(n).padStart(2, '0');
  const aus = [];
  for (let i = 0; i < tage; i++) {
    const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + i);
    const nr = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    // Mit einem Schritt, der kein Teiler der Länge ist, springt das Wort durch die Liste.
    const v = liste[(nr * 37) % liste.length];
    aus.push({ tag: `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`, begriff: v.begriff, gebiet: v.gebiet || '', erklaerung: v.erklaerung });
  }
  return aus;
}

module.exports = { berechne, vokabelnDerTage, methodenIds, typSaetze };
