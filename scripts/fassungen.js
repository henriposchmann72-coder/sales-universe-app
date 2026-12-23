// Merkt sich Fingerabdrücke der aktuellen Start-Vorlagen in
// src/alte-fassungen.json. VOR jeder Änderung an src/startinhalt.js ausführen:
//
//   node scripts/fassungen.js
//
// Beim nächsten Start erkennt die App daran Notizen, die der Nutzer nie
// angefasst hat, und ersetzt nur diese durch die neue Vorlage.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vault = require('../src/vault');
const startinhalt = require('../src/startinhalt');

const ziel = path.join(__dirname, '..', 'src', 'alte-fassungen.json');
const bekannt = fs.existsSync(ziel) ? JSON.parse(fs.readFileSync(ziel, 'utf8')) : {};

let neu = 0;
// Beide Sprachen: jede hat ihre eigenen Dateinamen, gemeinsame Namen wie
// Fragen.md sammeln die Fingerabdrücke beider Fassungen.
for (const sprache of ['de', 'en']) {
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-fassung-'));
vault.erzeugeStartVault(dir, startinhalt.fuer(sprache));
const geh = (ordner) => {
  for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
    const p = path.join(ordner, e.name);
    if (e.isDirectory()) geh(p);
    else if (e.name.endsWith('.md')) {
      const rel = path.relative(dir, p).split(path.sep).join('/');
      const abdruck = vault.fingerabdruck(fs.readFileSync(p, 'utf8'));
      bekannt[rel] = bekannt[rel] || [];
      if (!bekannt[rel].includes(abdruck)) {
        bekannt[rel].push(abdruck);
        neu++;
      }
    }
  }
};
geh(dir);
}

fs.writeFileSync(ziel, JSON.stringify(bekannt, null, 1) + '\n');
console.log(`${Object.keys(bekannt).length} Vorlagen bekannt, ${neu} neue Fingerabdrücke gemerkt.`);
