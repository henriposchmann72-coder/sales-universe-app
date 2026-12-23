// Weitergeben: das gesamte Wissen eines Vaults als eine Datei. Wer sie
// importiert, hat sofort alle Einwände, das Playbook, Kundentypen, Fragen,
// Quiz und die eigenen Prompts. Persönliches bleibt draußen: keine Rückblicke,
// keine Statistik, kein Eingang.
const fs = require('fs');
const path = require('path');

const FORMAT = 'salesguide-paket';
const ORDNER = ['Einwaende', 'Phasen', 'Archetypen', 'Playbook', 'Prompts'];
const DATEIEN = ['Fachbegriffe.md', 'Leitprinzipien.md', 'Fragen.md', 'Quiz.md', 'Produkt.md'];
const MAX_ZEICHEN = 300000;

// Erlaubt sind nur Notizen direkt in den bekannten Ordnern und die bekannten
// Einzeldateien. Alles andere in einem Paket wird ignoriert.
function erlaubt(rel) {
  if (typeof rel !== 'string' || rel.includes('\\') || rel.includes('..')) return false;
  if (DATEIEN.includes(rel)) return true;
  const teile = rel.split('/');
  return teile.length === 2 && ORDNER.includes(teile[0]) && /^[^<>:"|?*\u0000-\u001f]+\.md$/.test(teile[1]) && !teile[1].startsWith('.');
}

function packe(root, { von, jetzt = new Date() } = {}) {
  const dateien = {};
  for (const ordner of ORDNER) {
    const dir = path.join(root, ordner);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).sort()) {
      const rel = `${ordner}/${name}`;
      if (erlaubt(rel) && fs.statSync(path.join(dir, name)).isFile()) dateien[rel] = fs.readFileSync(path.join(dir, name), 'utf8');
    }
  }
  for (const name of DATEIEN) {
    const datei = path.join(root, name);
    if (fs.existsSync(datei)) dateien[name] = fs.readFileSync(datei, 'utf8');
  }
  return { format: FORMAT, version: 1, erstellt: jetzt.toISOString(), von: String(von || ''), dateien };
}

function pruefe(paket) {
  if (!paket || paket.format !== FORMAT || typeof paket.dateien !== 'object' || !paket.dateien) throw new Error('Das ist keine Sales Universe-Datei.');
  const dateien = {};
  for (const [rel, text] of Object.entries(paket.dateien)) {
    if (erlaubt(rel) && typeof text === 'string' && text.length <= MAX_ZEICHEN) dateien[rel] = text;
  }
  if (!Object.keys(dateien).length) throw new Error('Die Datei enthält keine Inhalte.');
  return { von: String(paket.von || ''), erstellt: String(paket.erstellt || ''), dateien };
}

const gleich = (a, b) => a.replace(/\r\n/g, '\n') === b.replace(/\r\n/g, '\n');

// Was ein Import tun würde, ohne etwas zu schreiben.
function plane(root, paket) {
  const { dateien } = pruefe(paket);
  const plan = { neu: [], gleich: [], anders: [] };
  for (const [rel, text] of Object.entries(dateien)) {
    const ziel = path.join(root, rel);
    if (!fs.existsSync(ziel)) plan.neu.push(rel);
    else if (gleich(fs.readFileSync(ziel, 'utf8'), text)) plan.gleich.push(rel);
    else plan.anders.push(rel);
  }
  return plan;
}

// Schreibt die Dateien aus dem Paket. Vorhandene, abweichende Notizen werden
// nur ersetzt, wenn `ersetzen` gesetzt ist; der Aufrufer legt sie vorher in
// den Papierkorb.
function entpacke(root, paket, { ersetzen = false } = {}) {
  const { dateien } = pruefe(paket);
  const plan = plane(root, paket);
  const schreiben = [...plan.neu, ...(ersetzen ? plan.anders : [])];
  for (const rel of schreiben) {
    const ziel = path.join(root, rel);
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    fs.writeFileSync(ziel, dateien[rel], 'utf8');
  }
  return { neu: plan.neu.length, ersetzt: ersetzen ? plan.anders.length : 0, behalten: ersetzen ? 0 : plan.anders.length, unveraendert: plan.gleich.length };
}

module.exports = { FORMAT, packe, pruefe, plane, entpacke, erlaubt };
