const { contextBridge, ipcRenderer } = require('electron');

const AUFRUFE = [
  'zustand', 'suche', 'haeufig', 'erzeugeEinwand', 'einwandGezeigt', 'antwortGenutzt', 'neu', 'kiVorschlag', 'callStart', 'callEnde',
  'speichern', 'zuordnen', 'loeschen', 'statistik', 'zuruecksetzen', 'gespraechSetze', 'gespraechAbschliessen', 'gespraechVerwerfen', 'uebung', 'testErgebnis', 'lektion', 'wiederholung', 'uebungStand', 'aufstieg', 'promptSpeichern', 'promptLoeschen', 'erinnerungTesten', 'begriffSpeichern', 'begriffLoeschen', 'fragenSpeichern', 'kopieren', 'gelesen', 'hinweisGesehen', 'antwortPruefen', 'antwortFeedback', 'exportieren', 'importieren', 'einstellungenSpeichern', 'vaultWaehlen',
  'ordnerOeffnen', 'miniSchliessen', 'hauptOeffnen', 'frameworkSpeichern', 'frameworkLoeschen', 'frameworkAusText', 'frameworkAusDatei', 'obsidianListe', 'obsidianVerbinden', 'obsidianOeffnen', 'obsidianHolen', 'fokusStand', 'fokusPlanSpeichern', 'fokusStart', 'fokusStopp',
];
const EREIGNISSE = ['aktualisiert', 'mini-gezeigt', 'zeige-ansicht'];

contextBridge.exposeInMainWorld('sg', {
  ruf(name, ...args) {
    if (!AUFRUFE.includes(name)) return Promise.reject(new Error('Unbekannter Aufruf: ' + name));
    return ipcRenderer.invoke('sg:' + name, ...args);
  },
  bei(name, fn) {
    if (EREIGNISSE.includes(name)) ipcRenderer.on('sg:' + name, (_e, ...args) => fn(...args));
  },
});
