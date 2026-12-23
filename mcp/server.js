#!/usr/bin/env node
// Sales Universe als MCP-Server: gibt einem KI-Chat (z. B. Claude) die eigenen
// Zahlen für Auswertungen. Nur lesen. Geliefert werden Statistik, Training und
// Rückblicke aus dem Protokoll sowie die selbst angelegten Prompts.
// Einwand-Texte und Playbook bleiben außen vor, geschrieben wird nichts.
//
// Start: node mcp/server.js   (spricht MCP über stdin/stdout)
// Der Vault kommt aus SALESGUIDE_VAULT, sonst aus den Einstellungen der App.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { z } = require('zod');
const analyse = require('../src/analyse');
const prompts = require('../src/prompts');

function findeVault() {
  if (process.env.SALESGUIDE_VAULT) return process.env.SALESGUIDE_VAULT;
  const daten =
    process.platform === 'win32'
      ? path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'salesguide')
      : process.platform === 'darwin'
        ? path.join(os.homedir(), 'Library', 'Application Support', 'salesguide')
        : path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'salesguide');
  try {
    const pfad = JSON.parse(fs.readFileSync(path.join(daten, 'einstellungen.json'), 'utf8')).vaultPfad;
    if (pfad) return pfad;
  } catch {
    // App noch nie gestartet: Standardordner versuchen
  }
  return path.join(process.env.OneDrive || process.env.OneDriveConsumer || path.join(os.homedir(), 'Documents'), 'SalesGuide-Vault');
}

const root = findeVault();
const NUR_LESEN = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const antwort = (daten) => ({ content: [{ type: 'text', text: JSON.stringify(daten, null, 2) }] });
// Jede Abfrage prüft den Vault neu, damit ein später verbundenes Laufwerk reicht.
const mitVault = (f) => async (args) => {
  if (!fs.existsSync(path.join(root, 'Protokoll')) && !fs.existsSync(root)) {
    return { isError: true, content: [{ type: 'text', text: `SalesGuide-Vault nicht gefunden: ${root}. Starte Sales Universe einmal oder setze SALESGUIDE_VAULT.` }] };
  }
  try {
    return antwort(f(args || {}));
  } catch (e) {
    return { isError: true, content: [{ type: 'text', text: 'Auswertung fehlgeschlagen: ' + e.message }] };
  }
};

const server = new McpServer(
  { name: 'salesguide', version: '0.5.0' },
  {
    instructions:
      'Zahlen aus der Sales-Trainings-App Sales Universe, nur zum Lesen. Über Kunden ist nichts gespeichert: keine Namen, keine Notizen. "Einwände nachgeschlagen" heißt, wie oft der Nutzer einen Einwand im Gespräch aufgerufen hat. Rückblicke sind Selbsteinschätzungen nach einem Gespräch (sieben Gewohnheiten, Ergebnis, Vorsatz). Bei wenigen Daten das klar sagen und keine Trends behaupten.',
  }
);

server.registerTool(
  'monat',
  {
    title: 'Monatsauswertung',
    description: 'Ein Monat im Überblick: welche Einwände wie oft nachgeschlagen wurden, Rückblicke (Gewohnheiten, Abschlüsse, Termine, Vorsätze) und Übungen, dazu der Vergleich zum Vormonat. Ohne Angabe der laufende Monat.',
    inputSchema: { monat: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional().describe('Monat als JJJJ-MM, z. B. 2026-10') },
    annotations: NUR_LESEN,
  },
  mitVault(({ monat }) => analyse.monat(root, monat))
);

server.registerTool(
  'einwaende',
  {
    title: 'Einwände nach Häufigkeit',
    description: 'Rangliste der nachgeschlagenen Einwände über einen frei wählbaren Zeitraum, dazu die Eingaben, die das Tool noch nicht kannte. Ohne Angaben über die gesamte Zeit.',
    inputSchema: {
      von: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('Startdatum JJJJ-MM-TT'),
      bis: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('Enddatum JJJJ-MM-TT (ausschließlich)'),
    },
    annotations: NUR_LESEN,
  },
  mitVault((a) => analyse.einwaende(root, a))
);

server.registerTool(
  'training',
  {
    title: 'Trainingsstand',
    description: 'Stand des Trainings: Stufe und Punkte, Tage in Folge, was bei Einwänden, Wissen und Kundentypen noch unsicher ist, gelesene Kapitel und der Fokus aus den letzten Rückblicken.',
    inputSchema: {},
    annotations: NUR_LESEN,
  },
  mitVault(() => analyse.training(root))
);

server.registerTool(
  'rueckblicke',
  {
    title: 'Rückblicke',
    description: 'Die einzelnen Rückblicke nach Gesprächen, neueste zuerst: was gelungen ist und was nicht, Ergebnis, Vorsatz, Entscheidungskette, Kundentyp.',
    inputSchema: {
      monat: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional().describe('Nur dieser Monat, JJJJ-MM'),
      anzahl: z.number().int().min(1).max(200).optional().describe('Wie viele höchstens, Standard 30'),
    },
    annotations: NUR_LESEN,
  },
  mitVault((a) => analyse.rueckblicke(root, a))
);

server.registerTool(
  'verlauf',
  {
    title: 'Verlauf über die Monate',
    description: 'Eine Zeile pro Monat: nachgeschlagene Einwände, Rückblicke, gelungene Gewohnheiten im Schnitt, Abschlüsse, Termine und Übungen. Für Entwicklungen über die Zeit.',
    inputSchema: {},
    annotations: NUR_LESEN,
  },
  mitVault(() => analyse.verlauf(root))
);

// Die in Sales Universe angelegten Prompts erscheinen im Chat als auswählbare Vorlagen.
// MCP-Namen dürfen nur einfache Zeichen enthalten, der Titel bleibt lesbar.
const gesehen = new Set();
let eigene = [];
try {
  eigene = prompts.lade(root);
} catch {
  eigene = [];
}
for (const p of eigene) {
  let name = p.titel.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'prompt';
  for (let i = 2; gesehen.has(name); i++) name = `${name.replace(/_\d+$/, '')}_${i}`;
  gesehen.add(name);
  server.registerPrompt(name, { title: p.titel, description: p.text.split('\n')[0].slice(0, 140) }, () => ({ messages: [{ role: 'user', content: { type: 'text', text: p.text } }] }));
}

server.connect(new StdioServerTransport()).catch((e) => {
  console.error('Sales Universe-MCP konnte nicht starten:', e.message);
  process.exit(1);
});
