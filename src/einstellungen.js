// Einstellungen liegen im Benutzerordner der App, nicht im Vault. Der
// API-Schlüssel wird über das Betriebssystem verschlüsselt (safeStorage) und
// verlässt den Hauptprozess nie.
const fs = require('fs');
const os = require('os');
const path = require('path');

const STANDARD = {
  vaultPfad: '',
  // Englisch hat einen eigenen Vault mit englischen Vorlagen.
  vaultPfadEn: '',
  sprache: '',
  kuerzel: 'CommandOrControl+Shift+Space',
  kuerzelAusblenden: 'CommandOrControl+Shift+H',
  geraet: os.hostname(),
  kiAn: true,
  modell: '',
  kiTimeoutMs: 4000,
  freigabeSchutz: true,
  eingefuehrt: false,
  akzent: 'gold',
  schrift: 'normal',
  miniPosition: 'oben-rechts',
  vorschlaege: 7,
  // Tägliche Erinnerung ans Üben, nur wenn an dem Tag noch nichts geübt wurde
  erinnerungAn: true,
  erinnerungZeit: '18:00',
  erinnertAm: '',
  // Mac: Serie und Stufe neben dem Symbol in der Menüleiste
  menueleiste: true,
  // Bereiche, die der Nutzer ausgeblendet hat: Namen der Ansichten im großen
  // Fenster und 'mini:<reiter>' für das kleine.
  ausgeblendet: [],
  // Gewähltes Level (1 bis 3) je Übungsbereich, z. B. { wissen: 2 }
  level: {},
  // Tagesziel in XP (50, 100, 200, 300) und Töne beim Üben
  tagesziel: 100,
  // Höchstens so viele Minuten Neues am Tag (0 = kein Limit)
  tageslimit: 30,
  // SPICED, MEDDIC und BANT zeigen (eigene Frameworks sind immer da)
  standardFrameworks: true,
  // Fokus-Planer: Blöcke für heute { tag, bloecke: [{ id, titel, minuten, zeit, erledigt }] }
  fokusPlan: null,
  toene: true,
  // Version beim letzten Start, für den Hinweis auf Neues
  zuletztVersion: '',
  preisProPlatz: 50,
  mindestpreis: 200,
  autostart: false,
  startHaupt: true,
  startinhaltVersion: 0,
  startinhaltVersionEn: 0,
  schluesselVerschluesselt: '',
};

class Einstellungen {
  constructor(datei, safeStorage) {
    this.datei = datei;
    this.safeStorage = safeStorage;
    this.werte = { ...STANDARD };
    try {
      this.werte = { ...STANDARD, ...JSON.parse(fs.readFileSync(datei, 'utf8')) };
    } catch {
      // erste Nutzung oder defekte Datei: Standardwerte
    }
  }

  speichere(aenderung) {
    const erlaubt = ['vaultPfad', 'kuerzel', 'kuerzelAusblenden', 'geraet', 'kiAn', 'modell', 'kiTimeoutMs', 'freigabeSchutz', 'eingefuehrt', 'akzent', 'schrift', 'miniPosition', 'vorschlaege', 'autostart', 'startHaupt', 'preisProPlatz', 'mindestpreis', 'sprache', 'vaultPfadEn', 'ausgeblendet', 'erinnerungAn', 'erinnerungZeit', 'menueleiste', 'level', 'tagesziel', 'toene', 'zuletztVersion', 'tageslimit', 'standardFrameworks', 'fokusPlan'];
    for (const k of erlaubt) if (k in aenderung) this.werte[k] = aenderung[k];
    if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(String(this.werte.erinnerungZeit || ''))) this.werte.erinnerungZeit = '18:00';
    const lv = this.werte.level && typeof this.werte.level === 'object' ? this.werte.level : {};
    this.werte.level = Object.fromEntries(Object.entries(lv).filter(([k, v]) => /^[a-z]{2,20}$/.test(k) && [1, 2, 3].includes(v)));
    if (![50, 100, 200, 300].includes(Number(this.werte.tagesziel))) this.werte.tagesziel = 100;
    this.werte.tagesziel = Number(this.werte.tagesziel);
    if (![0, 15, 30, 45, 60].includes(Number(this.werte.tageslimit))) this.werte.tageslimit = 30;
    this.werte.tageslimit = Number(this.werte.tageslimit);
    // Nie ausblendbar: der Sales Baum, die Optionen und der Reiter Einwand.
    const fest = ['baum', 'einstellungen', 'neu', 'mini:einwand'];
    this.werte.ausgeblendet = [...new Set((Array.isArray(this.werte.ausgeblendet) ? this.werte.ausgeblendet : []).map(String))].filter((k) => /^[a-z:]{2,30}$/.test(k) && !fest.includes(k));
    this.schreibe();
  }

  // Alles auf Standard, außer dem, was an diesem Gerät und Vault hängt.
  setzeStandard() {
    const behalten = ['vaultPfad', 'vaultPfadEn', 'sprache', 'geraet', 'schluesselVerschluesselt', 'eingefuehrt', 'startinhaltVersion', 'startinhaltVersionEn'];
    const alt = this.werte;
    this.werte = { ...STANDARD };
    for (const k of behalten) this.werte[k] = alt[k];
    this.schreibe();
  }

  schreibe() {
    fs.mkdirSync(path.dirname(this.datei), { recursive: true });
    fs.writeFileSync(this.datei, JSON.stringify(this.werte, null, 2), 'utf8');
  }

  setzeSchluessel(klartext) {
    const wert = String(klartext || '').trim();
    if (!wert) {
      this.werte.schluesselVerschluesselt = '';
    } else {
      if (!this.safeStorage.isEncryptionAvailable()) throw new Error('Verschlüsselung auf diesem System nicht verfügbar');
      this.werte.schluesselVerschluesselt = this.safeStorage.encryptString(wert).toString('base64');
    }
    this.schreibe();
  }

  schluessel() {
    if (!this.werte.schluesselVerschluesselt) return '';
    try {
      return this.safeStorage.decryptString(Buffer.from(this.werte.schluesselVerschluesselt, 'base64'));
    } catch {
      return '';
    }
  }

  // Was der Renderer sehen darf: alles außer dem Schlüssel selbst.
  oeffentlich() {
    const { schluesselVerschluesselt, ...rest } = this.werte;
    return { ...rest, schluesselGesetzt: Boolean(schluesselVerschluesselt) };
  }
}

module.exports = { Einstellungen, STANDARD };
