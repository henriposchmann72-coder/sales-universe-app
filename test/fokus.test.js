const test = require('node:test');
const assert = require('node:assert/strict');
const f = require('../src/fokus');

const um = (h, m, tag = 22) => new Date(2026, 9, tag, h, m);

test('Fokus: Blöcke werden in Form gebracht, leere fallen weg', () => {
  assert.equal(f.block({ titel: '' }), null);
  const b = f.block({ id: 'a1', titel: '  Akquise   am Telefon ', minuten: 999, zeit: '9:00' });
  assert.deepEqual(b, { id: 'a1', titel: 'Akquise am Telefon', minuten: 180, zeit: '09:00', erledigt: false });
  assert.equal(f.block({ titel: 'X', zeit: '25:00' }).zeit, '');
  assert.equal(f.block({ titel: 'X', minuten: 'kaputt' }).minuten, 25);
});

test('Fokus: der Plan gilt nur für heute, der nächste Block kommt nach der Uhrzeit', () => {
  const plan = { tag: '2026-10-22', bloecke: [{ id: 'a', titel: 'Follow-ups', minuten: 30, zeit: '14:00' }, { id: 'b', titel: 'Akquise', minuten: 60, zeit: '09:00' }, { id: 'c', titel: 'Lernen', minuten: 25 }] };
  assert.equal(f.heute(plan, um(10, 0, 23)).bloecke.length, 0, 'gestern geplant zählt heute nicht');
  const p = f.heute(plan, um(10, 0));
  assert.deepEqual(f.sortiert(p.bloecke).map((b) => b.id), ['b', 'a', 'c']);
  assert.equal(f.naechster(p, um(10, 0)).id, 'a');
  assert.equal(f.naechster(p, um(8, 0)).id, 'b');
  p.bloecke.find((b) => b.id === 'a').erledigt = true;
  assert.equal(f.naechster(p, um(10, 0)).id, 'c');
});

test('Fokus: Minuten je Tag aus dem Protokoll', () => {
  const m = f.minutenJeTag([{ t: um(9, 0).toISOString(), art: 'fokus', minuten: 60 }, { t: um(15, 0).toISOString(), art: 'fokus', minuten: 25 }, { t: um(9, 0, 21).toISOString(), art: 'fokus', minuten: 999 }, { t: um(9, 0).toISOString(), art: 'uebung' }]);
  assert.deepEqual(m, { '2026-10-22': 85, '2026-10-21': 240 });
});
