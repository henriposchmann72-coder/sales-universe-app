// Lesen der Lern-Notizen aus dem Vault (Fragen.md, Quiz.md) und der Coach,
// der eine getippte Antwort auf einen Einwand gegen die Einwand-Formel prüft.
// Alles reine Funktionen ohne Dateizugriff.

// Fragen.md: "## Bereich" gefolgt von "- Frage".
function parseFragen(text) {
  const bereiche = [];
  let aktuell = null;
  for (const zeile of String(text || '').split(/\r?\n/)) {
    const h = /^##\s+(.+?)\s*$/.exec(zeile);
    if (h) {
      aktuell = { bereich: h[1], fragen: [] };
      bereiche.push(aktuell);
      continue;
    }
    const punkt = /^\s*[-*]\s+(.+?)\s*$/.exec(zeile);
    if (punkt && aktuell) aktuell.fragen.push(punkt[1]);
  }
  return bereiche.filter((b) => b.fragen.length);
}

// Schreibt Fragen.md neu. Was über dem ersten Bereich steht (Titel und
// Erklärung), bleibt erhalten. Leere Bereiche und leere Zeilen fallen weg.
function serialisiereFragen(bisher, bereiche) {
  const text = String(bisher || '').replace(/\r\n/g, '\n');
  const stelle = text.search(/^##\s+/m);
  const vorspann = (stelle < 0 ? text : text.slice(0, stelle)).trim() || '# Fragen im Gespräch';
  const sauber = (s, max) => String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/^[-*#>\s]+/, '').trim().slice(0, max);
  const teile = [vorspann];
  const namen = new Set();
  for (const b of Array.isArray(bereiche) ? bereiche.slice(0, 40) : []) {
    const name = sauber(b && b.bereich, 80);
    const fragen = [...new Set((Array.isArray(b && b.fragen) ? b.fragen : []).map((f) => sauber(f, 300)).filter(Boolean))].slice(0, 40);
    if (!name || !fragen.length || namen.has(name.toLowerCase())) continue;
    namen.add(name.toLowerCase());
    teile.push('## ' + name + '\n' + fragen.map((f) => '- ' + f).join('\n'));
  }
  return teile.join('\n\n') + '\n';
}

// Quiz.md: "## Frage", "- [x] richtig", "- [ ] falsch", "> Erklärung".
// Fragen ohne genau eine richtige Antwort oder mit weniger als zwei Antworten
// werden übersprungen, damit ein Tippfehler das Quiz nicht kaputt macht.
function parseQuiz(text) {
  const fragen = [];
  let aktuell = null;
  for (const zeile of String(text || '').split(/\r?\n/)) {
    const h = /^##\s+(.+?)\s*$/.exec(zeile);
    if (h) {
      aktuell = { frage: h[1], antworten: [], richtig: -1, erklaerung: '' };
      fragen.push(aktuell);
      continue;
    }
    if (!aktuell) continue;
    const antwort = /^\s*[-*]\s+\[( |x|X)\]\s+(.+?)\s*$/.exec(zeile);
    if (antwort) {
      if (antwort[1] !== ' ') aktuell.richtig = aktuell.richtig === -1 ? aktuell.antworten.length : -2;
      aktuell.antworten.push(antwort[2]);
      continue;
    }
    const erklaerung = /^>\s?(.*)$/.exec(zeile);
    if (erklaerung) aktuell.erklaerung += (aktuell.erklaerung ? ' ' : '') + erklaerung[1].trim();
  }
  return fragen.filter((f) => f.antworten.length >= 2 && f.richtig >= 0);
}

// ---------- Antwort-Coach ----------

const klein = (text) => ' ' + String(text || '').toLowerCase().replace(/[„“"»«]/g, '') + ' ';
const enthaelt = (text, liste) => liste.some((w) => text.includes(w));
const zaehle = (text, liste) => liste.reduce((n, w) => n + (text.split(w).length - 1), 0);

const ANERKENNEN = ['versteh', 'nachvollzieh', 'berechtigt', 'gut, dass', 'gut dass', 'danke', 'guter punkt', 'gute frage', 'faire', 'fairer', 'kann ich gut', 'das glaube ich', 'absolut', 'natürlich', 'gerne', 'gern.', 'gern,', 'richtig, dass', 'sinnvoll', 'respekt', 'das freut mich', 'das tut mir leid'];
const VERTEIDIGEN = [' aber ', 'das stimmt nicht', 'da irren sie', 'da liegen sie falsch', 'im gegenteil', 'nein,', ' doch ', 'sie müssen verstehen', 'das sehen sie falsch'];
const DRUCK = ['nur heute', 'nur noch bis', 'gilt nur', 'letzte chance', 'jetzt oder nie', 'sie müssen sich jetzt', 'sofort entscheiden', 'rabatt', 'sonderpreis', 'angebot läuft ab', 'nur noch wenige'];
const OFFEN = [' was ', ' wie ', ' woran ', ' welche', ' wann ', ' warum ', ' wer ', ' womit ', ' wobei ', ' wofür ', ' wovon ', ' worüber ', ' inwiefern ', ' wo '];
const KUNDE = [' sie ', ' ihnen ', ' ihr ', ' ihre ', ' ihrem ', ' ihren ', ' ihrer '];
// "ich" zählt bewusst nicht: "Das verstehe ich" ist Anteilnahme, kein Eigenlob.
const WIR = [' wir ', ' uns ', ' unser ', ' unsere ', ' unserem ', ' unseren ', ' unserer '];

// Dieselben Listen für englische Antworten.
const EN = {
  ANERKENNEN: ['understand', 'i see', 'fair', 'good point', 'good question', 'good that', 'glad', 'thanks', 'thank you', 'appreciate', 'makes sense', 'of course', 'absolutely', 'gladly', 'happy to', 'no problem', 'sorry to hear', 'i believe that', 'justified', 'respect', 'that is good', "that's good", 'right to'],
  VERTEIDIGEN: [' but ', 'that is not true', "that's not true", 'you are wrong', "you're wrong", 'on the contrary', 'no,', 'you have to understand', 'actually,', 'however'],
  DRUCK: ['only today', 'only until', 'only valid', 'last chance', 'now or never', 'you have to decide now', 'decide immediately', 'discount', 'special price', 'offer expires', 'only a few left', 'limited time'],
  OFFEN: [' what ', ' how ', ' which ', ' when ', ' why ', ' who ', ' where ', ' whom ', ' in what way '],
  KUNDE: [' you ', ' your ', ' yours ', ' yourself '],
  WIR: [' we ', ' us ', ' our ', ' ours '],
};

// Prüft eine getippte Antwort gegen die Einwand-Formel aus dem Playbook:
// anerkennen, nicht verteidigen, präzisieren (nachfragen), Kunde im
// Mittelpunkt, kein Druck, kurz. Ersetzt kein menschliches Urteil, zeigt aber
// zuverlässig die typischen Anfängerfehler.
function pruefeAntwort(antwort, sprache) {
  const L = sprache === 'en' ? EN : { ANERKENNEN, VERTEIDIGEN, DRUCK, OFFEN, KUNDE, WIR };
  const roh = String(antwort || '').trim();
  const t = klein(roh).replace(/[,;:?!]/g, (z) => (sprache === 'en' && z !== ',' ? ' ' + z + ' ' : z));
  const woerter = roh.split(/\s+/).filter(Boolean).length;
  const saetze = roh.split(/(?<=[.!?])\s+/).filter(Boolean);
  const letzter = saetze.length ? saetze[saetze.length - 1] : '';
  const fragen = saetze.filter((s) => s.trim().endsWith('?'));
  const punkte = [
    { schluessel: 'anerkennen', titel: 'Anerkennen', ok: enthaelt(t, L.ANERKENNEN), gut: 'Du nimmst den Einwand ernst, bevor du antwortest.', tipp: 'Fang mit Verständnis an, zum Beispiel „Das verstehe ich“ oder „Gut, dass Sie das ansprechen“.' },
    { schluessel: 'verteidigen', titel: 'Nicht verteidigen', ok: !enthaelt(t, L.VERTEIDIGEN), gut: 'Du widersprichst nicht und rechtfertigst dich nicht.', tipp: 'Lass „aber“, „doch“ und Widerspruch weg. Wer sich verteidigt, verliert das Vertrauen.' },
    { schluessel: 'frage', titel: 'Mit einer Frage enden', ok: letzter.trim().endsWith('?'), gut: 'Du gibst das Wort an den Kunden zurück.', tipp: 'Beende deine Antwort mit einer Frage. So redet der Kunde weiter, nicht du.' },
    { schluessel: 'offen', titel: 'Offen nachfragen', ok: fragen.some((s) => enthaelt(klein(s), L.OFFEN)), gut: 'Deine Frage lässt sich nicht mit Ja oder Nein abtun.', tipp: 'Stell eine offene Frage mit Was, Wie, Woran oder Welche, zum Beispiel „Im Vergleich wozu?“.' },
    { schluessel: 'kunde', titel: 'Der Kunde im Mittelpunkt', ok: zaehle(t, L.KUNDE) > zaehle(t, L.WIR) && zaehle(t, L.KUNDE) > 0, gut: 'Du sprichst über den Kunden, nicht über euch.', tipp: 'Sprich mehr über „Sie“ und „Ihr Ziel“ als über „wir“ und „unser Produkt“.' },
    { schluessel: 'druck', titel: 'Kein Druck', ok: !enthaelt(t, L.DRUCK), gut: 'Keine Verknappung, kein voreiliger Rabatt.', tipp: 'Kein Zeitdruck und kein Rabatt, bevor klar ist, worum es dem Kunden wirklich geht.' },
    { schluessel: 'kurz', titel: 'Kurz bleiben', ok: woerter >= 6 && woerter <= 60, gut: 'Kurz genug, dass der Kunde zuhört.', tipp: woerter < 6 ? 'Das ist sehr knapp. Ein Satz Verständnis und eine Frage dürfen es sein.' : 'Kürzer. Zwei bis drei Sätze reichen, der Rest ist Vortrag.' },
  ];
  const erreicht = punkte.filter((p) => p.ok).length;
  const urteil = erreicht >= 6 ? 'Sehr gut' : erreicht >= 4 ? 'Guter Ansatz' : 'Noch nicht ganz';
  return { leer: woerter === 0, erreicht, gesamt: punkte.length, urteil, stufe: erreicht >= 6 ? 'ok' : erreicht >= 4 ? 'warn' : 'err', punkte };
}

module.exports = { parseFragen, serialisiereFragen, parseQuiz, pruefeAntwort };
