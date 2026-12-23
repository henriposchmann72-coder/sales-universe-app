const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ergaenzeMethoden } = require('../src/nachtrag');
const begriffe = require('../src/begriffe');
const { parseFragen, parseQuiz } = require('../src/wissen');
const methoden = require('../src/methoden');

test('Nachtrag: bearbeitete Fragen, Quiz und Fachbegriffe bekommen die Methoden dazu, ohne dass Eigenes verloren geht', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-n-'));
  fs.writeFileSync(path.join(dir, 'Fragen.md'), '# Meine Fragen\n\n## Budget\n- Wer gibt frei?\n\n## BANT\n- Meine eigene BANT-Frage\n');
  fs.writeFileSync(path.join(dir, 'Quiz.md'), '# Quiz\n\n## Meine Frage?\n- [x] Ja\n- [ ] Nein\n> Weil.\n');
  fs.writeFileSync(path.join(dir, 'Fachbegriffe.md'), '# Fachbegriffe\n\n## Champion\nMeine eigene Erklärung.\n');

  const r = ergaenzeMethoden(dir, methoden);
  assert.deepEqual(r, { themen: 2, quizfragen: methoden.quiz.length, begriffe: methoden.begriffe.length - 1 });

  const fragen = parseFragen(fs.readFileSync(path.join(dir, 'Fragen.md'), 'utf8'));
  assert.deepEqual(fragen.map((b) => b.bereich), ['Budget', 'BANT', 'SPICED', 'MEDDIC']);
  assert.deepEqual(fragen[1].fragen, ['Meine eigene BANT-Frage'], 'vorhandenes Thema bleibt, wie es ist');
  assert.equal(parseQuiz(fs.readFileSync(path.join(dir, 'Quiz.md'), 'utf8')).length, 1 + methoden.quiz.length);
  const glossar = begriffe.lade(dir);
  assert.equal(glossar.find((b) => b.begriff === 'Champion').erklaerung, 'Meine eigene Erklärung.');
  assert.equal(glossar.length, methoden.begriffe.length);

  // ein zweiter Lauf ändert nichts mehr
  assert.deepEqual(ergaenzeMethoden(dir, methoden), { themen: 0, quizfragen: 0, begriffe: 0 });
  // fehlen die Dateien, passiert nichts
  assert.deepEqual(ergaenzeMethoden(fs.mkdtempSync(path.join(os.tmpdir(), 'sg-n2-')), methoden), { themen: 0, quizfragen: 0, begriffe: 0 });
});
