// Schreibt vor jedem Build einen Zeitstempel nach src/stand.json. Startet eine
// neuere Version, während eine ältere läuft, übernimmt die neuere (main.js).
const fs = require('fs');
const path = require('path');

fs.writeFileSync(path.join(__dirname, '..', 'src', 'stand.json'), JSON.stringify({ stand: Date.now() }) + '\n');
console.log('Build-Stempel gesetzt');
