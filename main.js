const fs = require('fs');
const os = require('os');
const path = require('path');
const { app, BrowserWindow, globalShortcut, ipcMain, Tray, Menu, nativeImage, dialog, shell, safeStorage, screen, clipboard, Notification, session } = require('electron');

const vault = require('./src/vault');
const { suche, aehnliche } = require('./src/suche');
const begriffe = require('./src/begriffe');
const vokabeln = require('./src/vokabeln');
const frameworks = require('./src/frameworks');
const fokusPlaner = require('./src/fokus');
const { execFile } = require('child_process');
const fortschritt = require('./src/fortschritt');
const abfrage = require('./renderer/abfrage');
const nachtrag = require('./src/nachtrag');
const erinnerung = require('./src/erinnerung');
const { Protokoll, leseAlle, AUSGAENGE } = require('./src/protokoll');
const { berechne, monatsStatistik, rueckblickStatistik, fokus, uebungsStand } = require('./src/statistik');
const gesp = require('./src/gespraech');
const wert = require('./src/wert');
const aufstieg = require('./src/aufstieg');
const prompts = require('./src/prompts');
const wissen = require('./src/wissen');
const paket = require('./src/paket');
const alteFassungen = require('./src/alte-fassungen.json');
const ki = require('./src/ki');
const { Einstellungen } = require('./src/einstellungen');
const startinhalt = require('./src/startinhalt');
const i18n = require('./src/i18n');

// Für Tests und Entwicklung: eigener Datenordner und eigener Vault, damit der
// echte Vault nie angefasst wird.
// Der Datenordner heißt weiter "salesguide", auch seit die App Sales Universe heißt:
// dort liegen Einstellungen, API-Schlüssel und die Daten fürs Mac-Widget.
if (process.env.SALESGUIDE_DATEN) app.setPath('userData', process.env.SALESGUIDE_DATEN);
else app.setPath('userData', path.join(app.getPath('appData'), 'salesguide'));

const MAC = process.platform === 'darwin';
let einst;
let root = '';
let daten = { einwaende: [], phasen: [], phasenInfo: [], kundentypen: [], produkt: '', archetypen: [], playbook: [], fragenText: '', quizText: '' };
// Schalter für automatische Tests. In der fertigen App (gepackt) wirkungslos.
const testSchalter = app.isPackaged ? {} : { JA: process.env.SALESGUIDE_TEST_JA, DATEI: process.env.SALESGUIDE_TEST_DATEI, ERSETZEN: process.env.SALESGUIDE_TEST_ERSETZEN, MINI: process.env.SALESGUIDE_TEST_MINI };
let updateHinweis = null; // einmalige Meldung nach dem Aktualisieren der Vorlagen
let gespraech = null; // laufendes Gespräch, siehe src/gespraech.js
let prot = null;
let watcher = null;
let mini = null;
let haupt = null;
let tray = null;
let beendet = false;
let vaultFehler = null;
let kuerzelFehler = null;
let letzteNeu = { eingabe: '', id: '', zeit: 0 };

function sende(kanal, ...args) {
  for (const f of [mini, haupt]) {
    if (f && !f.isDestroyed()) f.webContents.send('sg:' + kanal, ...args);
  }
}

function lade() {
  fokusStand = null;
  try {
    daten = vault.ladeVault(root);
    vaultFehler = null;
  } catch (e) {
    // Vault gerade nicht erreichbar (z. B. OneDrive noch nicht bereit):
    // der letzte Stand bleibt nutzbar.
    vaultFehler = e.message;
  }
  sende('aktualisiert');
}

// Auf dem Mac legt OneDrive seinen Ordner unter ~/Library/CloudStorage ab.
// Liegt dort schon ein Vault (vom Windows-Rechner abgeglichen), wird er benutzt.
function macOneDrive() {
  try {
    const wolke = path.join(app.getPath('home'), 'Library', 'CloudStorage');
    const ordner = fs.readdirSync(wolke).filter((n) => n.startsWith('OneDrive')).map((n) => path.join(wolke, n));
    return ordner.find((o) => fs.existsSync(path.join(o, 'SalesGuide-Vault'))) || ordner[0] || '';
  } catch {
    return '';
  }
}

// Sprache der App: 'de' oder 'en'. Jede Sprache hat ihren eigenen Vault,
// damit deutsche und englische Vorlagen sich nicht mischen.
const sprache = () => (einst && einst.werte.sprache === 'en' ? 'en' : 'de');
const T = (text) => i18n.t(sprache(), text);
const inhalt = () => startinhalt.fuer(sprache());
const versionsFeld = () => (sprache() === 'en' ? 'startinhaltVersionEn' : 'startinhaltVersion');

function vaultFuerSprache() {
  if (process.env.SALESGUIDE_VAULT) return process.env.SALESGUIDE_VAULT;
  if (sprache() === 'en') return einst.werte.vaultPfadEn || standardVault() + '-EN';
  return einst.werte.vaultPfad || standardVault();
}

function standardVault() {
  const basis = process.env.OneDrive || process.env.OneDriveConsumer || (MAC && macOneDrive()) || app.getPath('documents');
  return path.join(basis, 'SalesGuide-Vault');
}

const HINWEIS_NEU = 'Willkommen im Sales Universe, so heißt SalesGuide jetzt. Neu: der Lernpfad mit Lektionen, die tägliche Wiederholung, dein Tagesziel, das Profil mit deinem Sales-Universum und Kapitel zu Netzwerk, Auftreten und Psychologie. Deine Inhalte und dein Stand sind unverändert.';

// Wer schon Sales Universe 2.x hatte, sieht nur, was seitdem neu ist.
const HINWEIS_21 = 'Sales Universe wurde aktualisiert. Neu: der Fokus-Planer (Lernen → Fokus): plane deinen Tag in Blöcken, starte einen Block und arbeite ungestört, bis die Zeit um ist. Dazu das Universum zum Erkunden, die Kategorie Netzwerk, eigene Frameworks aus deiner PDF und die Verbindung zu Obsidian (Optionen). Deine Inhalte sind unverändert.';
const hinweisFuerUpdate = () => (String(einst.werte.zuletztVersion || '').startsWith('2.') ? HINWEIS_21 : HINWEIS_NEU);

function oeffneVault(pfad) {
  root = pfad;
  try {
    // Neuer Vault, oder der Startinhalt ist seit dem letzten Start gewachsen:
    // fehlende Notizen ergänzen. Vorhandene Dateien werden nie überschrieben.
    const neu = !fs.existsSync(path.join(root, 'Einwaende'));
    if (neu || (Number(einst.werte[versionsFeld()]) || 1) < startinhalt.VERSION) {
      if (!neu) {
        // Nur Vorlagen, die nie bearbeitet wurden, kommen auf den neuen Stand.
        const r = vault.aktualisiereVorlagen(root, inhalt(), alteFassungen, inhalt().ENTFERNT);
        for (const rel of r.ueberholt) shell.trashItem(vault.absolut(root, rel)).catch(() => {});
        // Vor Version 8 gab es SPICED, MEDDIC und BANT noch nicht. In selbst
        // bearbeitete Fragen, Quiz und Fachbegriffe wird nur ergänzt, was fehlt.
        if ((Number(einst.werte[versionsFeld()]) || 1) < 8) nachtrag.ergaenzeMethoden(root, inhalt().methoden);
        // Vor Version 10 fehlten Netzwerk, Auftreten und Psychologie im Quiz und bei den Fachbegriffen.
        // Vor 10 fehlten Netzwerk, Auftreten und Psychologie, vor 11 „Netzwerk pflegen“. Ergänzt wird nur, was fehlt.
        if ((Number(einst.werte[versionsFeld()]) || 1) < 12) nachtrag.ergaenzeMethoden(root, { fragen: [], quiz: inhalt().netzwerk.quiz, begriffe: inhalt().netzwerk.begriffe });
        updateHinweis = hinweisFuerUpdate();
      }
      vault.erzeugeStartVault(root, inhalt());
    }
    if (!neu && einst.werte.zuletztVersion !== app.getVersion() && !updateHinweis) updateHinweis = hinweisFuerUpdate();
    if (einst.werte.zuletztVersion !== app.getVersion()) {
      einst.werte.zuletztVersion = app.getVersion();
      einst.schreibe();
    }
    if (einst.werte[versionsFeld()] !== startinhalt.VERSION) {
      einst.werte[versionsFeld()] = startinhalt.VERSION;
      einst.schreibe();
    }
  } catch (e) {
    vaultFehler = e.message;
  }
  prot = new Protokoll(root, einst.werte.geraet);
  merkeTagesziel(false);
  try {
    prot.wiederaufnehmen();
  } catch {
    // Protokoll noch nicht lesbar: ohne laufenden Call starten
  }
  if (watcher) watcher.close();
  watcher = null;
  try {
    watcher = vault.beobachte(root, lade);
  } catch (e) {
    vaultFehler = e.message;
  }
  lade();
}

// ---- Fenster ----

// Die Fenster zeigen nur die eigenen Seiten: kein Wegnavigieren, keine neuen
// Fenster, keine Kamera, kein Mikrofon, keine Standortabfrage.
function sichereFenster(fenster) {
  const wc = fenster.webContents;
  wc.on('will-navigate', (e) => e.preventDefault());
  wc.on('will-redirect', (e) => e.preventDefault());
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-attach-webview', (e) => e.preventDefault());
  return fenster;
}

// Aufrufe kommen nur aus den eigenen Seiten im Ordner renderer.
const RENDERER = 'file://' + path.join(__dirname, 'renderer').replace(/\\/g, '/').replace(/^\/?/, '/');
function vonUns(ereignis) {
  const url = decodeURIComponent(String((ereignis.senderFrame && ereignis.senderFrame.url) || ''));
  return url.replace(/\\/g, '/').toLowerCase().startsWith(RENDERER.toLowerCase().replace('file:////', 'file:///'));
}

function fensterOptionen(extra) {
  return {
    backgroundColor: '#0B0B0D',
    show: false,
    icon: LOGO,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    ...extra,
  };
}

// Schließt die Fenster aus Bildschirmaufnahmen aus. Unter Windows verlässlich;
// unter macOS erfassen Meet und andere WebRTC-Aufnahmen das Fenster teils
// trotzdem, darum gibt es zusätzlich das Kürzel "Alles ausblenden".
function setzeFreigabeSchutz() {
  const an = einst.werte.freigabeSchutz !== false;
  for (const f of [mini, haupt]) if (f && !f.isDestroyed()) f.setContentProtection(an);
}

const SCHRIFT = { klein: 0.9, normal: 1, gross: 1.15, riesig: 1.3 };
const MINI_GROESSE = [560, 540];

// Schriftgröße gilt für beide Fenster; das Mini-Fenster wächst mit, damit
// gleich viel Text hineinpasst.
function wendeSchriftAn() {
  const faktor = SCHRIFT[einst.werte.schrift] || 1;
  for (const f of [mini, haupt]) if (f && !f.isDestroyed()) f.webContents.setZoomFactor(faktor);
  if (mini && !mini.isDestroyed()) {
    mini.setResizable(true);
    mini.setSize(Math.round(MINI_GROESSE[0] * faktor), Math.round(MINI_GROESSE[1] * faktor));
    mini.setResizable(false);
  }
}

// Nur in der gebauten App: die Entwicklungsversion trägt sich nicht in den
// Autostart ein. Die portable .exe entpackt sich in einen Temp-Ordner, darum
// wird der Pfad der eigentlichen Datei eingetragen.
function wendeAutostartAn() {
  if (!app.isPackaged || process.env.SALESGUIDE_DATEN) return;
  app.setLoginItemSettings({ openAtLogin: Boolean(einst.werte.autostart), path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath });
}

function erzeugeMini() {
  mini = sichereFenster(new BrowserWindow(
    fensterOptionen({
      width: 560,
      height: 540,
      frame: false,
      resizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      title: 'Sales Universe',
    })
  ));
  mini.setAlwaysOnTop(true, 'screen-saver');
  if (MAC) mini.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
  mini.loadFile(path.join(__dirname, 'renderer', 'mini.html'));
  mini.webContents.on('did-finish-load', wendeSchriftAn);
  mini.on('close', (e) => {
    if (!beendet) {
      e.preventDefault();
      versteckeMini();
    }
  });
}

function erzeugeHaupt() {
  haupt = sichereFenster(new BrowserWindow(
    fensterOptionen({ width: 1360, height: 860, minWidth: 1040, minHeight: 640, title: 'Sales Universe', autoHideMenuBar: true })
  ));
  haupt.loadFile(path.join(__dirname, 'renderer', 'haupt.html'));
  haupt.webContents.on('did-finish-load', wendeSchriftAn);
  haupt.on('close', (e) => {
    if (!beendet) {
      e.preventDefault();
      haupt.hide();
    }
  });
}

function zeigeMini() {
  const flaeche = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const [breite, hoehe] = mini.getSize();
  const rand = 24;
  const wo = einst.werte.miniPosition || 'oben-rechts';
  let x = flaeche.x + flaeche.width - breite - rand;
  let y = flaeche.y + 48;
  if (wo.endsWith('links')) x = flaeche.x + rand;
  if (wo.startsWith('unten')) y = flaeche.y + flaeche.height - hoehe - rand;
  if (wo === 'mitte') {
    x = flaeche.x + Math.round((flaeche.width - breite) / 2);
    y = flaeche.y + Math.round((flaeche.height - hoehe) / 2);
  }
  mini.setPosition(x, y);
  if (mini.isMinimized()) mini.restore();
  mini.show();
  mini.focus();
  sende('mini-gezeigt');
}

// Fokus soll zurück an Meet gehen. Windows gibt ihn beim Minimieren an das
// vorherige Fenster zurück, macOS beim Ausblenden der ganzen App.
function versteckeMini() {
  if (!mini || mini.isDestroyed() || !mini.isVisible()) return;
  if (MAC) {
    mini.hide();
    if (!haupt.isVisible()) app.hide();
  } else {
    mini.minimize();
    mini.hide();
  }
}

function schalteMini() {
  if (mini.isVisible() && mini.isFocused()) versteckeMini();
  else zeigeMini();
}

function zeigeHaupt(ansicht) {
  // Ein Link wie salesguide://ueben kann kommen, bevor das Fenster da ist.
  if (!haupt) {
    wartendeAnsicht = ansicht || wartendeAnsicht;
    return;
  }
  haupt.show();
  haupt.focus();
  if (ansicht) sende('zeige-ansicht', ansicht);
}

// ---- Lernstand: Erinnerung, Menüleiste, Mac-Widget ----

let lernStand = null; // Stufe, Punkte, Serie aus dem Protokoll
let wartendeAnsicht = null;

// Ab dem ersten Start mit Tagesziel zählt die Serie nur Tage mit erreichtem
// Ziel. Steht noch keins im Protokoll, wird das aktuelle eingetragen.
function merkeTagesziel(geaendert) {
  try {
    const ziel = Number(einst.werte.tagesziel) || aufstieg.STANDARD_ZIEL;
    if (geaendert || !leseAlle(root).ereignisse.some((e) => e.art === 'tagesziel')) prot.ereignis('tagesziel', { xp: ziel });
  } catch {
    // Protokoll nicht schreibbar: beim nächsten Start noch einmal
  }
}

function berechneLernStand() {
  try {
    lernStand = aufstieg.berechne(leseAlle(root).ereignisse);
  } catch {
    lernStand = null;
  }
  zeigeLernStand();
}

function zeigeLernStand() {
  if (!lernStand) return;
  const serie = T(lernStand.serie === 1 ? '1 Tag in Folge' : `${lernStand.serie} Tage in Folge`);
  if (tray) {
    tray.setToolTip(`Sales Universe · ${T(lernStand.stufe.titel)} · ${serie}`);
    const rest = fokusBlock ? Math.max(0, Math.ceil((fokusBlock.ende - Date.now()) / 60000)) : 0;
    if (fokusBlock) tray.setToolTip(`Sales Universe · ${T('Fokus')}: ${fokusBlock.titel} · ${T(`noch ${rest} min`)}`);
    if (MAC) tray.setTitle(einst.werte.menueleiste !== false ? (fokusBlock ? ` ⏱ ${rest} min` : ` ${lernStand.serie} · ${T(lernStand.stufe.titel)}`) : '');
  }
  if (MAC) schreibeWidgetDaten();
}

// Datei, die das Mac-Widget liest. Liegt neben den Einstellungen.
function schreibeWidgetDaten() {
  try {
    const vorsatz = (aktuellerFokus().vorsatz || {}).text || '';
    const stand = uebungsStand(leseAlle(root).ereignisse);
    const vokabelListe = ladeVokabeln();
    const lernen = {
      ...fortschritt.berechne(stand, { playbook: daten.playbook, einwaende: daten.einwaende, quiz: wissen.parseQuiz(daten.quizText), archetypen: daten.archetypen, vokabeln: vokabelListe, rahmen: alleRahmen() }),
      vokabeln: fortschritt.vokabelnDerTage(vokabelListe),
    };
    // Sterne fürs Universum-Widget (höchstens 600) und offene Wiederholung
    const heute = aufstieg.tagVon(new Date());
    const karte = abfrage.sterne(stand, heute, null, netzwerkInhalt().fragen);
    lernen.sterne = { anzahl: karte.anzahl, neu: karte.neu, galaxien: karte.galaxien.map((g) => ({ name: T(g.name), x: g.x, anzahl: g.anzahl })), punkte: karte.punkte.slice(0, 600).map(({ b, x, y, r, an, neu }) => ({ b, x, y, r, an, neu })) };
    lernen.wiederholung = (stand.tage[heute] || {}).wiederholung ? 0 : abfrage.faellig(stand.verlauf, stand, heute).length;
    const plan = fokusPlaner.heute(einst.werte.fokusPlan);
    const naechster = fokusPlaner.naechster({ bloecke: plan.bloecke.filter((b) => !fokusBlock || b.id !== fokusBlock.blockId) });
    lernen.fokus = fokusBlock ? { titel: fokusBlock.titel, start: new Date(fokusBlock.start).toISOString(), ende: new Date(fokusBlock.ende).toISOString() } : null;
    lernen.fokusNaechster = naechster ? { titel: naechster.titel, zeit: naechster.zeit, minuten: naechster.minuten } : null;
    lernen.fokusHeute = fokusPlaner.minutenJeTag(leseAlle(root).ereignisse)[fokusPlaner.tagVon(new Date())] || 0;
    const widget = erinnerung.widgetDaten(lernStand, vorsatz, T, new Date(), lernen);
    const widgetDatei = path.join(app.getPath('userData'), 'widget.json');
    vault.schreibeAtomar(widgetDatei, JSON.stringify(widget, null, 1));
    fs.chmodSync(widgetDatei, 0o600);
    ladeWidgetNeu();
  } catch {
    // Das Widget zeigt dann den letzten Stand
  }
}

// macOS fragt Widgets nur ab und zu nach neuen Daten. Ein kleines Hilfsprogramm
// im App-Paket (mac-widget/neu-laden.swift) sagt ihm, dass es sofort neu lesen
// soll. Höchstens alle fünf Minuten, außer bei Fokus-Start und -Ende.
let widgetZuletzt = 0;
function ladeWidgetNeu(sofort) {
  if (!MAC || !app.isPackaged) return;
  if (!sofort && Date.now() - widgetZuletzt < 300000) return;
  widgetZuletzt = Date.now();
  const helfer = path.join(path.dirname(process.execPath), 'widget-neu');
  if (fs.existsSync(helfer)) execFile(helfer, { timeout: 5000 }, () => {});
}

// ---- Fokus-Planer ----
// Ein laufender Block lebt im Hauptprozess, damit Fenster, Menüleiste und
// Widget dasselbe zeigen. Ins Protokoll kommt nur die Dauer, kein Titel.
let fokusBlock = null; // { blockId, titel, minuten, start, ende }
let fokusUhr = null;

function fokusUebersicht() {
  const plan = fokusPlaner.heute(einst.werte.fokusPlan);
  const minuten = fokusPlaner.minutenJeTag(leseAlle(root).ereignisse);
  return { plan, aktiv: fokusBlock, naechster: fokusPlaner.naechster(plan), heuteMinuten: minuten[fokusPlaner.tagVon(new Date())] || 0, dauern: fokusPlaner.DAUERN };
}

function beendeFokus(fertig) {
  if (!fokusBlock) return;
  const f = fokusBlock;
  fokusBlock = null;
  clearTimeout(fokusUhr);
  fokusUhr = null;
  const minuten = Math.max(0, Math.round((Math.min(Date.now(), f.ende) - f.start) / 60000));
  if (minuten >= 1) prot.ereignis('fokus', { minuten, abgeschlossen: Boolean(fertig) });
  if (fertig && f.blockId) {
    const plan = fokusPlaner.heute(einst.werte.fokusPlan);
    const b = plan.bloecke.find((x) => x.id === f.blockId);
    if (b) {
      b.erledigt = true;
      einst.speichere({ fokusPlan: plan });
    }
  }
  zeigeLernStand();
  ladeWidgetNeu(true);
  sende('aktualisiert');
}

function zeigeErinnerung() {
  if (!Notification.isSupported()) return false;
  const n = new Notification({ title: 'Sales Universe', body: T(erinnerung.nachricht(lernStand)) });
  n.on('click', () => zeigeHaupt('ueben'));
  n.show();
  return true;
}

function pruefeErinnerung() {
  const jetzt = new Date();
  if (fokusBlock) zeigeLernStand();
  // Einmal pro Stunde neu rechnen, damit Serie und Datum nach Mitternacht stimmen.
  if (jetzt.getMinutes() === 0) berechneLernStand();
  const vorher = erinnerung.entscheide({ an: einst.werte.erinnerungAn, zeit: einst.werte.erinnerungZeit, erinnertAm: einst.werte.erinnertAm, heuteGeuebt: false }, jetzt);
  if (vorher !== 'erinnern') return;
  // Erst jetzt das Protokoll lesen: vielleicht wurde heute schon geübt.
  berechneLernStand();
  const r = erinnerung.entscheide({ an: true, zeit: einst.werte.erinnerungZeit, erinnertAm: '', heuteGeuebt: Boolean(lernStand && lernStand.zielHeute) }, jetzt);
  einst.werte.erinnertAm = erinnerung.tagVon(jetzt);
  einst.schreibe();
  if (r === 'erinnern') zeigeErinnerung();
}

function allesAusblenden() {
  if (haupt && haupt.isVisible()) haupt.hide();
  if (mini && mini.isVisible()) mini.hide();
}

function registriereKuerzel() {
  globalShortcut.unregisterAll();
  const fehler = [];
  const paare = [
    [einst.werte.kuerzel, schalteMini, 'Mini-Fenster'],
    [einst.werte.kuerzelAusblenden, allesAusblenden, 'Alles ausblenden'],
  ];
  for (const [kuerzel, fn, name] of paare) {
    let ok = false;
    try {
      ok = Boolean(kuerzel) && globalShortcut.register(kuerzel, fn);
    } catch {
      ok = false;
    }
    if (!ok) fehler.push(`${name} (${kuerzel || 'leer'})`);
  }
  kuerzelFehler = fehler.length ? 'Tastenkürzel nicht verfügbar: ' + fehler.join(', ') + '. Bitte in den Optionen ändern.' : null;
}

const LOGO = path.join(__dirname, 'renderer', 'icon.png');

function trayBild() {
  const groesse = MAC ? 18 : 32;
  return nativeImage.createFromPath(LOGO).resize({ width: groesse, height: groesse, quality: 'best' });
}

function erzeugeTray() {
  if (!tray) tray = new Tray(trayBild());
  tray.setToolTip('Sales Universe');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: T('Mini-Fenster zeigen'), click: zeigeMini },
      { label: T('Sales Universe öffnen'), click: () => zeigeHaupt() },
      { type: 'separator' },
      { label: T('Alles ausblenden'), click: allesAusblenden },
      { type: 'separator' },
      {
        label: T('Beenden'),
        click: () => {
          beendet = true;
          app.quit();
        },
      },
    ])
  );
  tray.on('click', () => zeigeHaupt());
}

// ---- Laufendes Gespräch ----
// Liegt als Entwurf im Benutzerordner, damit abgehakte Fragen einen Absturz
// überleben. Gespeichert wird am Ende nur der eigene Rückblick im Protokoll.

const ENTWURF_ALT_MS = 2 * 60 * 60 * 1000;
const gespraechDatei = () => path.join(app.getPath('userData'), 'gespraech.json');

function merkeGespraech() {
  try {
    if (gespraech) fs.writeFileSync(gespraechDatei(), JSON.stringify(gespraech), 'utf8');
    else if (fs.existsSync(gespraechDatei())) fs.unlinkSync(gespraechDatei());
  } catch {
    // Entwurf ist nur eine Absicherung
  }
}

function ladeGespraech() {
  try {
    const g = JSON.parse(fs.readFileSync(gespraechDatei(), 'utf8'));
    if (g && g.start) gespraech = gesp.wendeAn(g, {}, new Date(g.geaendert || g.start));
  } catch {
    gespraech = null;
  }
}

// Wurden nur Einwände nachgeschlagen und seit Stunden nichts notiert, war das
// ein anderes Gespräch: die Liste beginnt neu.
function aktuellesGespraech() {
  if (gespraech && !gesp.hatInhalt(gespraech) && Date.now() - Date.parse(gespraech.geaendert) > ENTWURF_ALT_MS) gespraech = null;
  return gespraech;
}

function gespraechStand() {
  const g = aktuellesGespraech() || gesp.leer();
  const aktiv = gesp.hatInhalt(g);
  return { ...g, aktiv, alt: aktiv && Date.now() - Date.parse(g.geaendert) > ENTWURF_ALT_MS, rechnung: wert.rechne(g.wert, einst.werte) };
}

// ---- Abläufe ----

function finde(id) {
  const e = daten.einwaende.find((x) => x.id === id);
  if (!e) throw new Error('Notiz nicht gefunden');
  return e;
}

// Vorsatz und schwache Punkte aus den Rückblicken. Wird gemerkt, weil dafür
// das ganze Protokoll gelesen wird, und nach jedem Rückblick neu berechnet.
let fokusStand = null;
function aktuellerFokus() {
  if (!fokusStand) {
    try {
      fokusStand = fokus(leseAlle(root).ereignisse, gesp.GEWOHNHEITEN);
    } catch {
      return { vorsatz: null, schwach: [], rueckblicke: 0 };
    }
  }
  return fokusStand;
}

function ladeBegriffe() {
  try {
    return begriffe.lade(root);
  } catch {
    return [];
  }
}

function ladeVokabeln() {
  try {
    return vokabeln.lade(root);
  } catch {
    return [];
  }
}

function ladePrompts() {
  try {
    return prompts.lade(root);
  } catch {
    return [];
  }
}

// Die Netzwerk-Kategorie: Quizfragen der Blöcke 1 und 4, die Netzwerk-Kapitel
// und die Nachrichten-Vorlagen der aktiven Sprache.
// Alle Frameworks fürs Training: Standard (abschaltbar) und eigene aus dem Vault.
function alleRahmen() {
  const standard = einst.werte.standardFrameworks === false ? [] : inhalt().methoden.rahmen;
  let eigene = [];
  try {
    eigene = frameworks.lade(root);
  } catch {
    eigene = [];
  }
  const namen = new Set(standard.map((r) => r.name.toLowerCase()));
  return [...standard, ...eigene.filter((r) => !namen.has(r.name.toLowerCase()))];
}

// ---- Obsidian ----
// Obsidian merkt sich seine Vaults in obsidian.json. Wir lesen nur, welche es
// gibt; verbunden heißt: unser Ordner liegt in einem davon.
function obsidianVaults() {
  const basis = MAC ? path.join(os.homedir(), 'Library', 'Application Support', 'obsidian') : process.platform === 'win32' ? path.join(process.env.APPDATA || '', 'obsidian') : path.join(os.homedir(), '.config', 'obsidian');
  try {
    const j = JSON.parse(fs.readFileSync(path.join(basis, 'obsidian.json'), 'utf8'));
    return Object.values(j.vaults || {})
      .map((v) => v && v.path)
      .filter((p) => typeof p === 'string' && fs.existsSync(p))
      .map((p) => ({ name: path.basename(p), pfad: p }));
  } catch {
    return [];
  }
}

const liegtIn = (kind, eltern) => {
  const r = path.relative(path.resolve(eltern), path.resolve(kind));
  return r === '' || (!r.startsWith('..') && !path.isAbsolute(r));
};

function netzwerkInhalt() {
  const n = inhalt().netzwerk;
  return { fragen: [...n.quiz.slice(0, 10), ...n.quiz.slice(30, 50)].map(([frage]) => frage), kapitel: [0, 1, 2, 6, 7].map((i) => n.kapitel[i].titel), vorlagen: n.vorlagen };
}

function zustand() {
  return {
    prompts: ladePrompts(),
    begriffe: ladeBegriffe(),
    vokabeln: ladeVokabeln(),
    fokus: aktuellerFokus(),
    sprache: sprache(),
    methoden: { rahmen: alleRahmen(), vorlagen: inhalt().methoden.vorlagen },
    netzwerk: netzwerkInhalt(),
    einwaende: daten.einwaende,
    phasen: daten.phasen,
    phasenInfo: daten.phasenInfo,
    archetypen: daten.archetypen,
    gespraech: gespraechStand(),
    gewohnheiten: gesp.GEWOHNHEITEN,
    kette: wert.KETTE,
    ergebnisse: aufstieg.ERGEBNISSE,
    stufen: aufstieg.STUFEN,
    ziele: aufstieg.ZIELE,
    playbook: daten.playbook,
    fragen: wissen.parseFragen(daten.fragenText),
    quiz: wissen.parseQuiz(daten.quizText),
    updateHinweis,
    kundentypen: daten.kundentypen,
    produktVorhanden: Boolean(daten.produkt.trim()),
    abschnitte: vault.ABSCHNITTE,
    ausgaenge: AUSGAENGE,
    call: prot ? prot.status() : { aktiv: false },
    einstellungen: einst.oeffentlich(),
    root,
    vaultFehler,
    protokollFehler: prot ? prot.fehler : null,
    kuerzelFehler,
    mac: MAC,
  };
}

// Rückfrage vor allem, was etwas entfernt. Im Testbetrieb (eigener Datenordner
// plus SALESGUIDE_TEST_JA) wird ohne Dialog bestätigt, damit sich die Abläufe
// automatisch prüfen lassen.
async function bestaetige(optionen) {
  if (process.env.SALESGUIDE_DATEN && testSchalter.JA) return true;
  const o = { ...optionen, message: T(optionen.message), detail: T(optionen.detail), buttons: (optionen.buttons || []).map(T) };
  const { response } = await dialog.showMessageBox(haupt, { defaultId: 1, cancelId: 1, ...o });
  return response === 0;
}

const handler = {
  zustand,

  suche(eingabe) {
    const treffer = suche(daten.einwaende, eingabe);
    // Hinter den Treffern stehen ähnliche Einwände, damit man schneller findet, was gemeint war.
    return [...treffer.map((t) => ({ id: t.einwand.id, punkte: t.punkte, ueber: t.ueber })), ...aehnliche(daten.einwaende, eingabe, treffer).map((e) => ({ id: e.id, punkte: 0, aehnlich: true }))];
  },

  // Ein Treffer wurde geöffnet: zählen, und die getippte Formulierung als
  // Alias merken, wenn sie nicht ohnehin fast wörtlich gepasst hat.
  einwandGezeigt({ id, eingabe, punkte }) {
    const e = finde(id);
    prot.ereignis('einwand', { einwand: e.titel, eingabe: eingabe || '' });
    gespraech = gesp.wendeAn(aktuellesGespraech() || gesp.leer(), { einwand: e.titel });
    merkeGespraech();
    let gelernt = false;
    const text = String(eingabe || '').trim();
    if (text.length >= 6 && punkte < 85 && !e.fehler) {
      try {
        gelernt = vault.ergaenzeAlias(vault.absolut(root, id), text);
      } catch {
        gelernt = false;
      }
    }
    return { gelernt, protokollFehler: prot.fehler };
  },

  // Für den Klick-Modus im Mini-Fenster: die Einwände, die bisher am
  // häufigsten kamen, zuerst. Ohne Protokoll in Baum-Reihenfolge.
  haeufig() {
    let zaehler = {};
    try {
      for (const e of berechne(leseAlle(root).ereignisse).einwaende) zaehler[e.titel] = e.anzahl;
    } catch {
      zaehler = {};
    }
    const rang = (e) => daten.phasen.indexOf(e.phase) + (daten.phasen.includes(e.phase) ? 0 : 99);
    return daten.einwaende
      .filter((e) => e.ordner === 'Einwaende')
      .sort((a, b) => (zaehler[b.titel] || 0) - (zaehler[a.titel] || 0) || rang(a) - rang(b) || a.titel.localeCompare(b.titel, 'de'))
      .map((e) => ({ id: e.id, anzahl: zaehler[e.titel] || 0 }));
  },

  antwortGenutzt({ id, antwort }) {
    prot.ereignis('antwort_genutzt', { einwand: finde(id).titel, antwort });
    return { ok: true };
  },

  neu({ eingabe }) {
    const text = String(eingabe || '').trim();
    if (!text) throw new Error('Leere Eingabe');
    // doppeltes Enter legt nur eine Notiz an
    if (letzteNeu.eingabe === text && Date.now() - letzteNeu.zeit < 5000) return { id: letzteNeu.id };
    const titel = text.charAt(0).toUpperCase() + text.slice(1);
    const id = vault.speichereNotiz(root, { ordner: 'Eingang', daten: { titel, aliases: [], status: 'entwurf', abschnitte: {} } });
    prot.ereignis('neu', { eingabe: text });
    letzteNeu = { eingabe: text, id, zeit: Date.now() };
    lade();
    return { id };
  },

  // "Neuer Einwand" für Einsteiger: nur der Satz des Kunden kommt rein, die KI
  // schreibt den ganzen Einwand. Gibt es ihn schon, wird der Satz als weitere
  // Formulierung gemerkt. Ohne KI landet er zum späteren Ausarbeiten im Eingang.
  async erzeugeEinwand({ satz, eingangId }) {
    const text = String(satz || '').trim();
    if (!text) throw new Error('Leere Eingabe');
    const bekannte = daten.einwaende.filter((e) => e.ordner === 'Einwaende');
    const raeumeEingang = async () => {
      if (eingangId) await shell.trashItem(vault.absolut(root, eingangId)).catch(() => {});
    };
    const vorhanden = async (e) => {
      if (!e.fehler) vault.ergaenzeAlias(vault.absolut(root, e.id), text);
      await raeumeEingang();
      lade();
      return { vorhanden: e.id, titel: e.titel };
    };
    const merken = (grund) => {
      const id = eingangId || vault.speichereNotiz(root, { ordner: 'Eingang', daten: { titel: text.charAt(0).toUpperCase() + text.slice(1), aliases: [], status: 'entwurf', abschnitte: {} } });
      lade();
      return { gemerkt: id, grund };
    };

    const lokal = suche(bekannte, text)[0];
    if (lokal && lokal.punkte >= 85) return vorhanden(lokal.einwand);
    if (!einst.werte.kiAn) return merken('KI ist ausgeschaltet.');
    const schluessel = einst.schluessel();
    if (!schluessel) return merken('Es ist noch kein API-Schlüssel hinterlegt.');

    const r = await ki.erzeuge({
      sprache: sprache(),
      schluessel,
      satz: text,
      titel: bekannte.map((e) => e.titel),
      produkt: daten.produkt,
      phasen: daten.phasen,
      kategorien: [...new Set(bekannte.map((e) => e.kategorie).filter(Boolean))],
      modell: einst.werte.modell || undefined,
    });
    if (r.fehler) return merken(r.fehler);
    if (r.treffer) return vorhanden(bekannte.find((e) => e.titel === r.treffer));

    const e = r.einwand;
    const notiz = {
      titel: e.titel,
      zitat: text,
      aliases: e.formulierungen,
      phase: e.phase,
      kategorie: e.kategorie,
      kundentypen: [],
      status: 'ki-entwurf',
      storytelling: e.storytelling,
      abschnitte: {
        'Ziel der Antwort': e.ziel,
        'Was dahinter steckt': e.dahinter || '',
        Kernargumente: e.argumente.map(([stichwort, erklaerung], i) => `${i + 1}. ${stichwort ? `**${stichwort}** – ` : ''}${erklaerung}`).join('\n'),
        Beispielantwort: e.antwort,
        Variationen: e.variationen.map(([name, variante]) => `- **${name || 'Variante'}:** ${variante}`).join('\n'),
        Geschichte: e.storytelling ? inhalt().geschichteText(e.storytelling, e.storyGrund) : '',
        Hinweis: e.hinweis,
        'Ähnliche Einwände': e.danach.map((t) => `- [[${t}]]`).join('\n'),
      },
    };
    const id = vault.speichereNotiz(root, { id: eingangId || null, ordner: 'Einwaende', daten: notiz });
    lade();
    return { id, titel: e.titel };
  },

  async kiVorschlag({ eingabe, id }) {
    if (!einst.werte.kiAn) return { aus: 'KI ist ausgeschaltet.' };
    const schluessel = einst.schluessel();
    if (!schluessel) return { aus: 'Kein API-Schlüssel hinterlegt.' };
    const bekannte = daten.einwaende.filter((e) => e.ordner === 'Einwaende');
    const r = await ki.frage({
      sprache: sprache(),
      schluessel,
      eingabe,
      titel: bekannte.map((e) => e.titel),
      produkt: daten.produkt,
      modell: einst.werte.modell || undefined,
      timeoutMs: Number(einst.werte.kiTimeoutMs) || undefined,
    });
    if (r.fehler) return { aus: r.fehler };
    if (r.treffer) return { trefferId: bekannte.find((e) => e.titel === r.treffer).id };
    if (!r.antwort) return { aus: 'Die KI hat keinen Vorschlag.' };
    let neueId = id;
    try {
      const notiz = finde(id);
      neueId = vault.speichereNotiz(root, {
        id,
        daten: { ...notiz, status: 'ki-entwurf', storytelling: r.storytelling || notiz.storytelling, abschnitte: { ...notiz.abschnitte, Beispielantwort: r.antwort } },
      });
    } catch {
      // Notiz inzwischen verschoben: der Entwurf wird trotzdem angezeigt
    }
    prot.ereignis('ki_entwurf', { eingabe });
    lade();
    return { antwort: r.antwort, id: neueId };
  },

  callStart(kundentyp) {
    const s = prot.starteCall(kundentyp);
    sende('aktualisiert');
    return s;
  },

  callEnde(ausgang) {
    prot.beendeCall(ausgang);
    sende('aktualisiert');
    return prot.status();
  },

  speichern({ id, ordner, daten: notiz }) {
    const neueId = vault.speichereNotiz(root, { id, ordner, daten: notiz });
    lade();
    return { id: neueId };
  },

  // Eintrag aus dem Eingang ist nur eine andere Formulierung eines bekannten
  // Einwands: als Alias übernehmen, Eingangs-Notiz in den Papierkorb.
  async zuordnen({ eingangId, zielId }) {
    const eingang = finde(eingangId);
    finde(zielId);
    vault.ergaenzeAlias(vault.absolut(root, vault.pruefeNotizId(zielId)), eingang.titel);
    await shell.trashItem(vault.absolut(root, eingangId));
    lade();
    return { ok: true };
  },

  async loeschen(id) {
    const notiz = daten.einwaende.find((x) => x.id === id);
    if (!notiz) throw new Error('Notiz nicht gefunden');
    const ja = await bestaetige({ type: 'question', buttons: ['In den Papierkorb', 'Abbrechen'], message: `„${notiz.titel}“ in den Papierkorb verschieben?` });
    if (!ja) return { ok: false };
    await shell.trashItem(vault.absolut(root, id));
    lade();
    return { ok: true };
  },

  // ---- Gespräch: Fragen, Entscheidungskette, Kundentyp, Rückblick ----

  gespraechSetze(patch) {
    gespraech = gesp.wendeAn(aktuellesGespraech() || gesp.leer(), patch || {});
    merkeGespraech();
    return gespraechStand();
  },

  // Speichert nur den eigenen Rückblick (Gewohnheiten, Lernpunkt, ein paar
  // Zahlen) im Protokoll. Über den Kunden wird nichts festgehalten.
  gespraechAbschliessen() {
    const g = aktuellesGespraech() || gesp.leer();
    const r = gesp.rueckblick(g);
    if (!r.check.length && !r.lernpunkt && !r.ergebnis) throw new Error('Hake mindestens einen Punkt an oder schreib einen Satz.');
    const ereignisseVorher = leseAlle(root).ereignisse;
    const vorher = aufstieg.berechne(ereignisseVorher);
    prot.ereignis('rueckblick', r);
    const nachher = aufstieg.berechne([...ereignisseVorher, { t: new Date().toISOString(), art: 'rueckblick', ...r }]);
    fokusStand = null;
    setTimeout(berechneLernStand, 50);
    gespraech = null;
    merkeGespraech();
    sende('aktualisiert');
    return { ok: true, gelungen: r.check.length, lernpunkt: r.lernpunkt, punkte: nachher.punkte - vorher.punkte, aufstieg: nachher, aufgestiegen: nachher.stufe.nr > vorher.stufe.nr };
  },

  async gespraechVerwerfen() {
    const ja = await bestaetige({ type: 'warning', buttons: ['Neu anfangen', 'Abbrechen'], message: 'Neu anfangen?', detail: 'Abgehakte Fragen, Entscheidungskette, Rechnung und Kundentyp werden geleert.' });
    if (!ja) return { ok: false };
    gespraech = null;
    merkeGespraech();
    sende('aktualisiert');
    return { ok: true };
  },

  // ---- Üben ----

  // bereich: einwand (Karte = Einwand), wissen (Quizfrage), typ (Kundentyp
  // erkennen), methode (Frameworks), vokabel (Startup-Vokabeln).
  // stufe: Level 1 bis 3, auf dem geübt wurde.
  uebung({ id, bereich, thema, gewusst, stufe, sekunden }) {
    setTimeout(berechneLernStand, 50);
    const b = ['wissen', 'typ', 'methode', 'vokabel'].includes(bereich) ? bereich : 'einwand';
    const karte = b === 'einwand' ? { einwand: finde(id).titel } : { thema: String(thema || '').slice(0, 200) };
    const lv = [1, 2, 3].includes(stufe) ? { stufe } : {};
    // Lernzeit für das Tageslimit, je Karte höchstens fünf Minuten
    const zeit = Math.max(0, Math.min(300, Math.round(Number(sekunden) || 0)));
    prot.ereignis('uebung', { bereich: b, ...karte, gewusst: Boolean(gewusst), ...lv, ...(zeit ? { sekunden: zeit } : {}) });
    return { ok: true };
  },

  // Eine Lektion aus dem Lernpfad ist vorbei. Gibt den Stand vorher und
  // nachher zurück, damit das Fenster zeigen kann, was sich getan hat.
  lektion({ id, richtig, von, fehler, bestanden }) {
    const n = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    const ereignisse = leseAlle(root).ereignisse;
    const vorher = aufstieg.berechne(ereignisse);
    const e = { id: String(id || '').slice(0, 60), richtig: n(richtig), von: n(von), fehler: n(fehler), bestanden: Boolean(bestanden) };
    prot.ereignis('lektion', e);
    const nachher = aufstieg.berechne([...ereignisse, { t: new Date().toISOString(), art: 'lektion', ...e }]);
    setTimeout(berechneLernStand, 50);
    return { vorher, nachher };
  },

  // Die tägliche Wiederholung ist durch (alle Karten am Ende richtig).
  wiederholung({ anzahl, fehler }) {
    const n = (v) => Math.max(0, Math.min(500, Math.round(Number(v) || 0)));
    const ereignisse = leseAlle(root).ereignisse;
    const vorher = aufstieg.berechne(ereignisse);
    const e = { anzahl: n(anzahl), fehler: n(fehler) };
    prot.ereignis('wiederholung', e);
    const nachher = aufstieg.berechne([...ereignisse, { t: new Date().toISOString(), art: 'wiederholung', ...e }]);
    setTimeout(berechneLernStand, 50);
    return { vorher, nachher };
  },

  // ---- Fokus-Planer ----

  fokusStand() {
    return fokusUebersicht();
  },

  fokusPlanSpeichern(bloecke) {
    const liste = (Array.isArray(bloecke) ? bloecke : []).map(fokusPlaner.block).filter(Boolean).slice(0, fokusPlaner.MAX_BLOECKE);
    einst.speichere({ fokusPlan: { tag: fokusPlaner.tagVon(new Date()), bloecke: liste } });
    if (MAC) schreibeWidgetDaten();
    return fokusUebersicht();
  },

  // Startet einen geplanten Block (id) oder einen freien (titel, minuten).
  fokusStart({ id, titel, minuten } = {}) {
    if (fokusBlock) beendeFokus(false);
    const plan = fokusPlaner.heute(einst.werte.fokusPlan);
    const b = id ? plan.bloecke.find((x) => x.id === id) : fokusPlaner.block({ titel: titel || T('Fokus'), minuten });
    if (!b) throw new Error('Block nicht gefunden');
    const start = Date.now();
    fokusBlock = { blockId: id ? b.id : null, titel: b.titel, minuten: b.minuten, start, ende: start + b.minuten * 60000 };
    fokusUhr = setTimeout(() => {
      const titelFertig = fokusBlock ? fokusBlock.titel : '';
      beendeFokus(true);
      if (Notification.isSupported()) {
        const n = new Notification({ title: T('Block geschafft'), body: T(`„${titelFertig}“ ist erledigt. Steh kurz auf, trink etwas, fünf bis zehn Minuten Pause.`) });
        n.on('click', () => zeigeHaupt('fokus'));
        n.show();
      }
    }, b.minuten * 60000);
    zeigeLernStand();
    ladeWidgetNeu(true);
    sende('aktualisiert');
    return fokusUebersicht();
  },

  fokusStopp({ fertig } = {}) {
    beendeFokus(Boolean(fertig));
    return fokusUebersicht();
  },

  // ---- Obsidian ----

  obsidianListe() {
    const vaults = obsidianVaults();
    const verbunden = vaults.find((v) => liegtIn(root, v.pfad)) || null;
    return { vaults, verbunden, ordner: root, test: Boolean(process.env.SALESGUIDE_VAULT) };
  },

  // Verbinden: Ordner "Sales Universe" im Obsidian-Vault anlegen, das bisherige
  // Wissen samt Lernstand hineinkopieren (der alte Ordner bleibt als Sicherung)
  // und ab dann dort speichern. "frei": Vault selbst wählen.
  async obsidianVerbinden({ pfad, frei } = {}) {
    if (process.env.SALESGUIDE_VAULT) throw new Error('Im Testbetrieb ist der Speicherort fest.');
    let basis = pfad;
    if (frei) {
      const r = await dialog.showOpenDialog(haupt, { properties: ['openDirectory'], title: T('Obsidian-Vault wählen') });
      if (r.canceled || !r.filePaths[0]) return { ok: false };
      basis = r.filePaths[0];
    } else if (!obsidianVaults().some((v) => path.resolve(v.pfad) === path.resolve(String(pfad || '')))) throw new Error('Diesen Obsidian-Vault kenne ich nicht.');
    const ziel = path.join(basis, sprache() === 'en' ? 'Sales Universe EN' : 'Sales Universe');
    if (path.resolve(ziel) === path.resolve(root)) return { ok: true, ziel };
    if (liegtIn(ziel, root)) throw new Error('Der Obsidian-Ordner darf nicht im bisherigen Ordner liegen.');
    const leer = !fs.existsSync(ziel) || fs.readdirSync(ziel).length === 0;
    const ja = await bestaetige({
      type: 'question',
      buttons: ['Verbinden', 'Abbrechen'],
      message: 'Mit Obsidian verbinden?',
      detail: leer ? `Dein Wissen und dein Lernstand werden nach „${ziel}“ kopiert. Ab dann speichert Sales Universe dort. Der bisherige Ordner bleibt als Sicherung.` : `Im Ordner „${ziel}“ liegt schon etwas. Sales Universe nutzt ab jetzt diesen Ordner und kopiert nichts darüber.`,
    });
    if (!ja) return { ok: false };
    if (leer) fs.cpSync(root, ziel, { recursive: true, force: false, errorOnExist: false });
    einst.speichere({ [sprache() === 'en' ? 'vaultPfadEn' : 'vaultPfad']: ziel });
    oeffneVault(ziel);
    lade();
    berechneLernStand();
    sende('aktualisiert');
    return { ok: true, ziel };
  },

  obsidianOeffnen() {
    shell.openExternal('obsidian://open?path=' + encodeURIComponent(root));
    return { ok: true };
  },

  obsidianHolen() {
    shell.openExternal('https://obsidian.md/download');
    return { ok: true };
  },

  // ---- Eigene Frameworks ----

  frameworkSpeichern(fw) {
    const datei = frameworks.speichere(root, fw || {}, inhalt().methoden.rahmen.map((r) => r.name));
    sende('aktualisiert');
    return { ok: true, datei };
  },

  async frameworkLoeschen(datei) {
    const pfad = frameworks.pfadVon(root, datei);
    const fw = frameworks.lade(root).find((x) => x.datei === datei);
    if (!fw) throw new Error('Framework nicht gefunden');
    const ja = await bestaetige({ type: 'question', buttons: ['In den Papierkorb', 'Abbrechen'], message: `„${fw.name}“ in den Papierkorb verschieben?`, detail: 'Dein Übungsstand zu diesem Framework bleibt im Protokoll.' });
    if (!ja) return { ok: false };
    await shell.trashItem(pfad);
    sende('aktualisiert');
    return { ok: true };
  },

  // PDF, Text oder Markdown wählen; ein PDF liest die KI selbst.
  async frameworkAusDatei() {
    if (!einst.werte.kiAn) return { aus: 'KI ist ausgeschaltet.' };
    const schluessel = einst.schluessel();
    if (!schluessel) return { aus: 'Es ist noch kein API-Schlüssel hinterlegt.' };
    const r = await dialog.showOpenDialog(haupt, { title: T('Framework-Dokument wählen'), properties: ['openFile'], filters: [{ name: T('PDF oder Text'), extensions: ['pdf', 'txt', 'md'] }] });
    if (r.canceled || !r.filePaths[0]) return { abgebrochen: true };
    const datei = r.filePaths[0];
    const groesse = fs.statSync(datei).size;
    if (groesse > 25 * 1024 * 1024) return { aus: 'Die Datei ist zu groß (höchstens 25 MB).' };
    const pdf = /\.pdf$/i.test(datei);
    const x = await ki.framework(pdf ? { sprache: sprache(), schluessel, pdf: fs.readFileSync(datei).toString('base64'), modell: einst.werte.modell || undefined } : { sprache: sprache(), schluessel, text: fs.readFileSync(datei, 'utf8'), modell: einst.werte.modell || undefined });
    return x.fehler ? { aus: x.fehler } : { ...x, datei: path.basename(datei) };
  },

  async frameworkAusText({ text }) {
    if (!einst.werte.kiAn) return { aus: 'KI ist ausgeschaltet.' };
    const schluessel = einst.schluessel();
    if (!schluessel) return { aus: 'Es ist noch kein API-Schlüssel hinterlegt.' };
    const r = await ki.framework({ sprache: sprache(), schluessel, text: String(text || '').slice(0, 12000), modell: einst.werte.modell || undefined });
    return r.fehler ? { aus: r.fehler } : r;
  },

  // Ergebnis eines gemischten Tests, für den Bestwert je Level.
  testErgebnis({ stufe, richtig, von }) {
    const n = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
    const gesamt = n(von, 100);
    if (!gesamt) return { ok: false };
    prot.ereignis('test', { stufe: [1, 2, 3].includes(stufe) ? stufe : 2, richtig: n(richtig, gesamt), von: gesamt });
    return { ok: true };
  },

  gelesen(kapitel) {
    setTimeout(berechneLernStand, 50);
    prot.ereignis('gelesen', { kapitel: String(kapitel || '').slice(0, 120) });
    return { ok: true };
  },

  hinweisGesehen() {
    updateHinweis = null;
    return { ok: true };
  },

  // Antwort beim Üben: sofortige Prüfung gegen die Einwand-Formel, ohne KI.
  antwortPruefen({ antwort }) {
    return wissen.pruefeAntwort(antwort, sprache());
  },

  // Ausführliche Rückmeldung von der KI, wenn ein Schlüssel hinterlegt ist.
  async antwortFeedback({ id, antwort }) {
    if (!einst.werte.kiAn) return { aus: 'KI ist ausgeschaltet.' };
    const schluessel = einst.schluessel();
    if (!schluessel) return { aus: 'Es ist noch kein API-Schlüssel hinterlegt.' };
    const e = finde(id);
    const r = await ki.feedback({ sprache: sprache(), schluessel, einwand: e.titel, zitat: e.zitat, antwort: String(antwort || '').slice(0, 2000), muster: e.abschnitte.Beispielantwort, modell: einst.werte.modell || undefined });
    return r.fehler ? { aus: r.fehler } : r;
  },

  // ---- Weitergeben: alles Wissen als eine Datei ----

  async exportieren() {
    const p = paket.packe(root, { von: einst.werte.geraet });
    let ziel = process.env.SALESGUIDE_DATEN && testSchalter.DATEI;
    if (!ziel) {
      const tag = new Date().toISOString().slice(0, 10);
      const r = await dialog.showSaveDialog(haupt, { title: T('Sales Universe-Wissen speichern'), defaultPath: path.join(app.getPath('desktop'), `Sales-Universe-Wissen-${tag}.salesguide`), filters: [{ name: 'Sales Universe-Wissen', extensions: ['salesguide'] }] });
      if (r.canceled || !r.filePath) return { ok: false };
      ziel = r.filePath;
    }
    fs.writeFileSync(ziel, JSON.stringify(p), 'utf8');
    const n = Object.keys(p.dateien);
    return { ok: true, datei: ziel, einwaende: n.filter((k) => k.startsWith('Einwaende/')).length, dateien: n.length };
  },

  async importieren() {
    let quelle = process.env.SALESGUIDE_DATEN && testSchalter.DATEI;
    if (!quelle) {
      const r = await dialog.showOpenDialog(haupt, { title: T('Sales Universe-Wissen öffnen'), properties: ['openFile'], filters: [{ name: 'Sales Universe-Wissen', extensions: ['salesguide', 'json'] }] });
      if (r.canceled || !r.filePaths[0]) return { ok: false };
      quelle = r.filePaths[0];
    }
    let p;
    try {
      p = JSON.parse(fs.readFileSync(quelle, 'utf8'));
    } catch {
      throw new Error('Die Datei lässt sich nicht lesen. Ist es eine Sales Universe-Datei?');
    }
    const plan = paket.plane(root, p);
    let ersetzen = false;
    if (plan.anders.length) {
      if (process.env.SALESGUIDE_DATEN && testSchalter.JA) ersetzen = testSchalter.ERSETZEN === '1';
      else {
        const { response } = await dialog.showMessageBox(haupt, {
          type: 'question',
          buttons: ['Nur Neues ergänzen', 'Auch meine ersetzen', 'Abbrechen'],
          defaultId: 0,
          cancelId: 2,
          message: `${plan.neu.length} neue Notizen, ${plan.anders.length} gibt es bei dir schon in anderer Fassung.`,
          detail: '„Nur Neues ergänzen“ lässt deine Fassungen, wie sie sind. „Auch meine ersetzen“ übernimmt die Fassungen aus der Datei; deine wandern vorher in den Papierkorb.',
        });
        if (response === 2) return { ok: false };
        ersetzen = response === 1;
      }
    }
    if (ersetzen) for (const rel of plan.anders) await shell.trashItem(vault.absolut(root, rel)).catch(() => {});
    // Nach dem Papierkorb sind die abweichenden Notizen "neu" und werden geschrieben.
    const r = paket.entpacke(root, p, { ersetzen });
    lade();
    return { ok: true, neu: plan.neu.length, ersetzt: ersetzen ? plan.anders.length : 0, behalten: ersetzen ? 0 : plan.anders.length, unveraendert: r.unveraendert, von: paket.pruefe(p).von };
  },

  // Stand der Figur unter „Üben“: Punkte und Stufe aus dem Protokoll.
  aufstieg() {
    return aufstieg.berechne(leseAlle(root).ereignisse);
  },

  uebungStand() {
    return uebungsStand(leseAlle(root).ereignisse);
  },

  statistik({ monat } = {}) {
    const { ereignisse, unlesbar } = leseAlle(root);
    const s = monatsStatistik(ereignisse, monat);
    return { ...s, unlesbar, rueckblicke: rueckblickStatistik(ereignisse, s.monat, gesp.GEWOHNHEITEN) };
  },

  // Daten zurücksetzen. Jeder Schritt fragt nach, und entfernt wird nur in den
  // Papierkorb, nie endgültig.
  async zuruecksetzen(was) {
    const schritte = {
      statistik: ['Statistik zurücksetzen?', 'Alle Zählungen aller Monate werden entfernt. Deine Einwände bleiben.', 'Statistik zurückgesetzt.'],
      eingang: ['Eingang leeren?', 'Alle noch nicht ausgearbeiteten Einträge werden entfernt.', 'Eingang geleert.'],
      vorlagen: ['Fehlende Vorlagen wiederherstellen?', 'Gelöschte Start-Einwände werden neu angelegt. Bestehende Notizen bleiben unverändert.', 'Vorlagen wiederhergestellt.'],
      einstellungen: ['Optionen auf Standard setzen?', 'Aussehen, Tastenkürzel und Fensterposition werden zurückgesetzt. Vault und API-Schlüssel bleiben.', 'Optionen zurückgesetzt.'],
      einwaende: ['Alle Einwände auf Anfang setzen?', 'Alle deine Einwände und der Eingang wandern in den Papierkorb, auch selbst geschriebene und bearbeitete. Danach werden die Start-Einwände neu angelegt.', 'Einwände auf Anfang gesetzt.'],
    };
    const schritt = schritte[was];
    if (!schritt) throw new Error('Unbekannter Schritt');
    const ja = await bestaetige({
      type: 'warning',
      buttons: ['Ja, zurücksetzen', 'Abbrechen'],
      message: schritt[0],
      detail: schritt[1] + (was === 'vorlagen' || was === 'einstellungen' ? '' : ' Entferntes findest du im Papierkorb.'),
    });
    if (!ja) return { ok: false };

    const inDenPapierkorb = async (ordner, nurNotizen) => {
      const pfad = path.join(root, ordner);
      if (!fs.existsSync(pfad)) return;
      if (!nurNotizen) return shell.trashItem(pfad);
      for (const name of fs.readdirSync(pfad)) if (name.endsWith('.md')) await shell.trashItem(path.join(pfad, name));
    };
    fokusStand = null;
    if (was === 'statistik') {
      await inDenPapierkorb('Protokoll', true);
      prot.warteschlange = [];
      prot.call = null;
    } else if (was === 'eingang') {
      await inDenPapierkorb('Eingang', true);
    } else if (was === 'vorlagen') {
      vault.erzeugeStartVault(root, inhalt());
    } else if (was === 'einstellungen') {
      einst.setzeStandard();
      registriereKuerzel();
      setzeFreigabeSchutz();
      wendeSchriftAn();
      wendeAutostartAn();
    } else {
      await inDenPapierkorb('Einwaende');
      await inDenPapierkorb('Eingang');
      vault.erzeugeStartVault(root, inhalt());
    }
    lade();
    return { ok: true, text: schritt[2] };
  },

  einstellungenSpeichern(aenderung) {
    const alteSprache = sprache();
    // Der Ordner im Formular gehört zur gerade aktiven Sprache.
    const { vaultPfad: neuerPfad, ...rest } = aenderung || {};
    if (rest.sprache !== undefined && rest.sprache !== 'en') rest.sprache = 'de';
    const altesZiel = einst.werte.tagesziel;
    einst.speichere(rest);
    if (einst.werte.tagesziel !== altesZiel) {
      merkeTagesziel(true);
      setTimeout(berechneLernStand, 50);
    }
    const gewechselt = sprache() !== alteSprache;
    if (neuerPfad && neuerPfad !== root && !gewechselt && !process.env.SALESGUIDE_VAULT) einst.speichere({ [alteSprache === 'en' ? 'vaultPfadEn' : 'vaultPfad']: neuerPfad });
    if (typeof aenderung.schluessel === 'string') einst.setzeSchluessel(aenderung.schluessel);
    registriereKuerzel();
    setzeFreigabeSchutz();
    wendeSchriftAn();
    if ('autostart' in aenderung) wendeAutostartAn();
    // Neue Uhrzeit: heute darf noch einmal erinnert werden.
    if ('erinnerungZeit' in aenderung || 'erinnerungAn' in aenderung) einst.werte.erinnertAm = '';
    if (gewechselt) {
      // Ein laufendes Gespräch gehört zur alten Sprache.
      gespraech = null;
      merkeGespraech();
      erzeugeTray();
    }
    zeigeLernStand();
    if (vaultFuerSprache() !== root) {
      oeffneVault(vaultFuerSprache());
      lade();
    } else if (prot) prot.geraet = new Protokoll(root, einst.werte.geraet).geraet;
    sende('aktualisiert');
    return zustand();
  },

  async vaultWaehlen() {
    const r = await dialog.showOpenDialog(haupt, { properties: ['openDirectory', 'createDirectory'], title: T('Ordner wählen') });
    return r.canceled ? null : r.filePaths[0];
  },

  // ---- Fachbegriffe und Fragen ----

  begriffSpeichern(b) {
    const name = begriffe.speichere(root, b || {});
    sende('aktualisiert');
    return { ok: true, begriff: name };
  },

  async begriffLoeschen(name) {
    const ja = await bestaetige({ type: 'question', buttons: ['Löschen', 'Abbrechen'], message: 'Begriff löschen?', detail: String(name || '') });
    if (!ja) return { ok: false };
    begriffe.loesche(root, name);
    sende('aktualisiert');
    return { ok: true };
  },

  fragenSpeichern(bereiche) {
    const text = wissen.serialisiereFragen(daten.fragenText, bereiche);
    if (!wissen.parseFragen(text).length) throw new Error('Es braucht mindestens ein Thema mit einer Frage.');
    vault.schreibeAtomar(path.join(root, 'Fragen.md'), text);
    lade();
    return { ok: true, bereiche: wissen.parseFragen(text).length };
  },

  // ---- Eigene Prompts für ChatGPT und Co. ----

  promptSpeichern(p) {
    const id = prompts.speichere(root, p || {});
    sende('aktualisiert');
    return { ok: true, id };
  },

  async promptLoeschen(id) {
    const datei = prompts.pfadVon(root, id);
    const p = ladePrompts().find((x) => x.id === id);
    if (!p) throw new Error('Prompt nicht gefunden');
    const ja = await bestaetige({ type: 'question', buttons: ['In den Papierkorb', 'Abbrechen'], message: `Prompt „${p.titel}“ in den Papierkorb verschieben?` });
    if (!ja) return { ok: false };
    await shell.trashItem(datei);
    sende('aktualisiert');
    return { ok: true };
  },

  kopieren(text) {
    clipboard.writeText(String(text == null ? '' : text));
    return { ok: true };
  },

  erinnerungTesten() {
    berechneLernStand();
    if (!zeigeErinnerung()) throw new Error('Mitteilungen werden auf diesem System nicht unterstützt.');
    return { ok: true };
  },

  ordnerOeffnen() {
    shell.openPath(root);
    return { ok: true };
  },

  miniSchliessen() {
    versteckeMini();
    return { ok: true };
  },

  hauptOeffnen(ansicht) {
    zeigeHaupt(ansicht);
    return { ok: true };
  },
};

for (const [name, fn] of Object.entries(handler)) {
  ipcMain.handle('sg:' + name, async (ereignis, ...args) => {
    if (!vonUns(ereignis)) return { fehler: 'Nicht erlaubt' };
    try {
      return await fn(...args);
    } catch (e) {
      return { fehler: e.message };
    }
  });
}

// ---- Start ----

function start() {
  // Keine Berechtigungen für Webinhalte (Kamera, Mikrofon, Standort, Benachrichtigungen aus der Seite).
  session.defaultSession.setPermissionRequestHandler((_wc, _recht, antwort) => antwort(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  if (process.platform === 'win32') app.setAppUserModelId('local.salesguide.app');
  einst = new Einstellungen(path.join(app.getPath('userData'), 'einstellungen.json'), safeStorage);
  ladeGespraech();
  // Sprache beim ersten Start: wer schon einen Vault hat, bleibt bei Deutsch,
  // sonst entscheidet die Sprache des Systems.
  if (process.env.SALESGUIDE_SPRACHE) einst.werte.sprache = process.env.SALESGUIDE_SPRACHE === 'en' ? 'en' : 'de';
  else if (!einst.werte.sprache) einst.speichere({ sprache: einst.werte.vaultPfad || /^de/i.test(app.getLocale()) ? 'de' : 'en' });
  const pfad = vaultFuerSprache();
  if (!process.env.SALESGUIDE_VAULT) {
    const feld = sprache() === 'en' ? 'vaultPfadEn' : 'vaultPfad';
    if (!einst.werte[feld]) einst.speichere({ [feld]: pfad });
  }
  erzeugeMini();
  erzeugeHaupt();
  setzeFreigabeSchutz();
  oeffneVault(pfad);
  erzeugeTray();
  registriereKuerzel();
  berechneLernStand();
  setInterval(pruefeErinnerung, 60 * 1000);
  setTimeout(pruefeErinnerung, 5000);
  if (wartendeAnsicht) haupt.once('ready-to-show', () => zeigeHaupt(wartendeAnsicht));
  // Die Einführung beim allerersten Start wird immer gezeigt.
  haupt.once('ready-to-show', () => {
    if (einst.werte.startHaupt !== false || !einst.werte.eingefuehrt) haupt.show();
  });

  // Nur für automatische Prüfungen: Mini-Fenster ohne Tastenkürzel zeigen.
  if (process.env.SALESGUIDE_DATEN && testSchalter.MINI) mini.webContents.once('did-finish-load', () => setTimeout(zeigeMini, 300));

  // Auto-Ende eines vergessenen Calls auch ohne neue Eingabe bemerken
  setInterval(() => {
    const vorher = prot && prot.call;
    if (vorher && !prot.status().aktiv) sende('aktualisiert');
  }, 60000);
}

// Build-Stempel aus scripts/stempel.js. Damit erkennt eine neue Version, dass
// noch eine ältere läuft, und übernimmt, statt nur deren Fenster zu zeigen.
const STAND = (() => {
  try {
    return Number(require('./src/stand.json').stand) || 0;
  } catch {
    return 0;
  }
})();

if (!app.requestSingleInstanceLock({ stand: STAND })) {
  // Die laufende Version beendet sich, wenn diese hier neuer ist. Dann startet
  // diese Version einmal neu und bekommt die Sperre. Die Umgebungsvariable
  // verhindert, dass das in einer Schleife passiert.
  if (!process.env.SALESGUIDE_UEBERNAHME && STAND) {
    setTimeout(() => {
      const { spawn } = require('child_process');
      spawn(process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, app.isPackaged ? [] : process.argv.slice(1), {
        detached: true,
        stdio: 'ignore',
        env: { ...process.env, SALESGUIDE_UEBERNAHME: '1' },
      }).unref();
      app.quit();
    }, 2000);
  } else {
    app.quit();
  }
} else {
  app.on('second-instance', (_ereignis, _argv, _ordner, daten) => {
    if (daten && Number(daten.stand) > STAND) {
      beendet = true;
      app.quit();
      return;
    }
    if (haupt) zeigeHaupt();
  });
  app.on('window-all-closed', () => {});
  app.on('before-quit', () => {
    beendet = true;
    if (fokusBlock) beendeFokus(false);
  });
  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('activate', () => haupt && zeigeHaupt());
  app.on('open-url', (ereignis, url) => {
    ereignis.preventDefault();
    // salesguide://ueben, ://profil, ://vokabelheft, ://wiederholung (aus dem Mac-Widget)
    const ziel = (/^salesguide:\/\/([a-z]+)/.exec(String(url)) || [])[1];
    zeigeHaupt(['ueben', 'universum', 'profil', 'vokabelheft', 'wiederholung', 'fokus'].includes(ziel) ? ziel : 'ueben');
  });
  app.whenReady().then(start);
}
