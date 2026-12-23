// Protokoll: eine Zeile pro Ereignis, nur anhängen. Jedes Gerät schreibt in
// seine eigene Monatsdatei, damit der Sync (OneDrive) nie zwei Schreiber auf
// derselben Datei hat.
const fs = require('fs');
const path = require('path');

const AUTO_ENDE_MS = 45 * 60 * 1000;
const AUSGAENGE = ['termin', 'abschluss', 'followup', 'kein_interesse', 'offen'];

function zwei(n) {
  return String(n).padStart(2, '0');
}

class Protokoll {
  constructor(root, geraet, jetzt = () => new Date()) {
    this.ordner = path.join(root, 'Protokoll');
    this.geraet = String(geraet || 'geraet').replace(/[^A-Za-z0-9_-]+/g, '-').slice(0, 40) || 'geraet';
    this.jetzt = jetzt;
    this.call = null;
    this.warteschlange = [];
    this.fehler = null;
  }

  dateiFuer(datum) {
    return path.join(this.ordner, `${datum.getFullYear()}-${zwei(datum.getMonth() + 1)}-${this.geraet}.md`);
  }

  // Schlägt das Schreiben fehl (Datei gesperrt, Ordner noch nicht da), bleibt
  // die Zeile in der Warteschlange und geht mit dem nächsten Ereignis raus.
  leere() {
    while (this.warteschlange.length) {
      const { datei, zeile } = this.warteschlange[0];
      try {
        fs.mkdirSync(path.dirname(datei), { recursive: true });
        fs.appendFileSync(datei, zeile, 'utf8');
      } catch (e) {
        this.fehler = e.message;
        return false;
      }
      this.warteschlange.shift();
    }
    this.fehler = null;
    return true;
  }

  schreibe(ereignis) {
    this.warteschlange.push({ datei: this.dateiFuer(new Date(ereignis.t)), zeile: '- ' + JSON.stringify(ereignis) + '\n' });
    this.leere();
    return ereignis;
  }

  pruefeAutoEnde() {
    if (this.call && this.jetzt().getTime() - this.call.letzte > AUTO_ENDE_MS) {
      this.beendeCall('offen', new Date(this.call.letzte));
    }
  }

  starteCall(kundentyp) {
    this.pruefeAutoEnde();
    if (this.call) this.beendeCall('offen');
    const t = this.jetzt();
    this.call = { id: 'c-' + t.getTime().toString(36), kundentyp: kundentyp || null, start: t.getTime(), letzte: t.getTime() };
    this.schreibe({ v: 1, t: t.toISOString(), art: 'call_start', call: this.call.id, kundentyp: this.call.kundentyp });
    return this.status();
  }

  beendeCall(ausgang, zeit) {
    if (!this.call) return null;
    const e = {
      v: 1,
      t: (zeit || this.jetzt()).toISOString(),
      art: 'call_ende',
      call: this.call.id,
      kundentyp: this.call.kundentyp,
      ausgang: AUSGAENGE.includes(ausgang) ? ausgang : 'offen',
    };
    this.call = null;
    return this.schreibe(e);
  }

  ereignis(art, daten = {}) {
    this.pruefeAutoEnde();
    const t = this.jetzt();
    const e = { v: 1, t: t.toISOString(), art };
    if (this.call) {
      e.call = this.call.id;
      e.kundentyp = this.call.kundentyp;
      this.call.letzte = t.getTime();
    }
    return this.schreibe({ ...e, ...daten });
  }

  status() {
    this.pruefeAutoEnde();
    return this.call ? { aktiv: true, ...this.call } : { aktiv: false };
  }

  // Nach einem Neustart mitten im Gespräch: offenen Call dieses Geräts fortsetzen.
  wiederaufnehmen() {
    const { ereignisse } = leseAlle(path.dirname(this.ordner), this.geraet);
    let offen = null;
    let letzte = 0;
    for (const e of ereignisse) {
      if (e.art === 'call_start') offen = e;
      else if (e.art === 'call_ende' && offen && e.call === offen.call) offen = null;
      if (offen && e.call === offen.call) letzte = Date.parse(e.t);
    }
    if (!offen) return;
    this.call = { id: offen.call, kundentyp: offen.kundentyp || null, start: Date.parse(offen.t), letzte };
    this.pruefeAutoEnde();
  }
}

function leseAlle(root, nurGeraet) {
  const ordner = path.join(root, 'Protokoll');
  const ereignisse = [];
  let unlesbar = 0;
  if (!fs.existsSync(ordner)) return { ereignisse, unlesbar };
  for (const name of fs.readdirSync(ordner)) {
    if (!name.endsWith('.md')) continue;
    if (nurGeraet && !name.endsWith(`-${nurGeraet}.md`)) continue;
    for (const zeile of fs.readFileSync(path.join(ordner, name), 'utf8').split(/\r?\n/)) {
      const text = zeile.trim();
      if (!text) continue;
      try {
        const e = JSON.parse(text.replace(/^-\s*/, ''));
        if (e && e.art && e.t) ereignisse.push(e);
        else unlesbar++;
      } catch {
        unlesbar++;
      }
    }
  }
  ereignisse.sort((a, b) => a.t.localeCompare(b.t));
  return { ereignisse, unlesbar };
}

module.exports = { Protokoll, leseAlle, AUTO_ENDE_MS, AUSGAENGE };
