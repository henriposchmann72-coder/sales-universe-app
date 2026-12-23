// Neue Inhalte auch in Notizen bringen, die der Nutzer schon bearbeitet hat.
// Die normale Aktualisierung ersetzt nur unveränderte Vorlagen; wer seine
// Fragen, sein Quiz oder sein Glossar angepasst hat, bekäme neue Themen sonst
// nie zu sehen. Hier wird nur ergänzt, was fehlt, und nichts überschrieben.
const fs = require('fs');
const path = require('path');
const vault = require('./vault');
const begriffe = require('./begriffe');
const { parseFragen, parseQuiz } = require('./wissen');

const lies = (root, name) => {
  const datei = path.join(root, name);
  return fs.existsSync(datei) ? fs.readFileSync(datei, 'utf8') : null;
};
const gleich = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const anhaengen = (text, teil) => text.replace(/\s+$/, '') + '\n\n' + teil + '\n';

// methoden: { fragen: [[Thema, [Fragen]]], quiz: [[Frage, Antworten, Erklärung]], begriffe: [[Begriff, Erklärung]] }
// Gibt zurück, wie viel ergänzt wurde.
function ergaenzeMethoden(root, methoden) {
  const ergebnis = { themen: 0, quizfragen: 0, begriffe: 0 };

  const fragen = lies(root, 'Fragen.md');
  if (fragen !== null) {
    const da = parseFragen(fragen).map((b) => b.bereich);
    const neu = methoden.fragen.filter(([thema]) => !da.some((d) => gleich(d, thema)));
    if (neu.length) {
      vault.schreibeAtomar(path.join(root, 'Fragen.md'), anhaengen(fragen, neu.map(([thema, l]) => '## ' + thema + '\n' + l.map((f) => '- ' + f).join('\n')).join('\n\n')));
      ergebnis.themen = neu.length;
    }
  }

  const quiz = lies(root, 'Quiz.md');
  if (quiz !== null) {
    const da = parseQuiz(quiz).map((q) => q.frage);
    const neu = methoden.quiz.filter(([frage]) => !da.some((d) => gleich(d, frage)));
    if (neu.length) {
      const teil = neu.map(([frage, antworten, erklaerung]) => ['## ' + frage, ...antworten.map((a, i) => `- [${i === 0 ? 'x' : ' '}] ${a}`), '> ' + erklaerung].join('\n')).join('\n\n');
      vault.schreibeAtomar(path.join(root, 'Quiz.md'), anhaengen(quiz, teil));
      ergebnis.quizfragen = neu.length;
    }
  }

  if (lies(root, begriffe.DATEI) !== null) {
    const da = begriffe.lade(root).map((b) => b.begriff);
    for (const [begriff, erklaerung] of methoden.begriffe) {
      if (da.some((d) => gleich(d, begriff))) continue;
      begriffe.speichere(root, { begriff, erklaerung });
      ergebnis.begriffe++;
    }
  }
  return ergebnis;
}

module.exports = { ergaenzeMethoden };
