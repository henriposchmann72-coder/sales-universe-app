#!/bin/bash
# Baut Sales Universe auf dem Mac und legt die App in den Programme-Ordner.
# Aufruf im Terminal:  bash mac-einrichten.command
# Auch für Updates: einfach erneut ausführen.

cd "$(dirname "$0")" || exit 1

fehler() {
  echo ""
  echo "FEHLER: $1"
  echo "Nichts wurde installiert. Kopiere die Meldungen oben und zeig sie Claude."
  exit 1
}

echo "== Sales Universe für den Mac einrichten =="

case "$PWD" in
  *CloudStorage*|*OneDrive*)
    fehler "Dieser Ordner liegt in OneDrive. Kopiere ihn zuerst an einen normalen Ort, zum Beispiel in deinen Benutzerordner, und starte dort neu." ;;
esac

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js fehlt. Ich öffne die Download-Seite."
  echo "Installiere die LTS-Version und führe dieses Skript danach noch einmal aus."
  open "https://nodejs.org/de/download"
  exit 1
fi

echo ""
echo "1/4 Bausteine laden (dauert beim ersten Mal ein paar Minuten) ..."
npm install --no-audit --no-fund || fehler "npm install ist fehlgeschlagen."

echo ""
echo "2/4 Tests ..."
npm test || fehler "Die Tests sind fehlgeschlagen."

echo ""
echo "3/4 App bauen ..."
node scripts/stempel.js || fehler "Build-Stempel konnte nicht gesetzt werden."
npx electron-builder --mac dir -c.mac.identity=null || fehler "Der Build ist fehlgeschlagen."

APP="$(find dist -maxdepth 2 -name 'Sales Universe.app' -type d | head -1)"
[ -n "$APP" ] || fehler "Die fertige App wurde nicht gefunden."

# Ohne Apple-Entwicklerkonto: lokal signieren, damit macOS die App startet.
codesign --force --deep --sign - "$APP" || fehler "Lokales Signieren ist fehlgeschlagen."

echo ""
echo "4/4 In den Programme-Ordner legen ..."
ZIEL="/Applications/Sales Universe.app"
if [ -d "$ZIEL" ]; then
  osascript -e 'tell application "Sales Universe" to quit' >/dev/null 2>&1
  sleep 2
  mv "$ZIEL" "$HOME/.Trash/SalesUniverse-alt-$(date +%Y%m%d-%H%M%S).app" || fehler "Die alte Version konnte nicht in den Papierkorb gelegt werden."
fi
ditto "$APP" "$ZIEL" || fehler "Kopieren in den Programme-Ordner ist fehlgeschlagen."

echo ""
echo "Fertig. Sales Universe liegt jetzt unter Programme und wird gestartet."
open "$ZIEL"
