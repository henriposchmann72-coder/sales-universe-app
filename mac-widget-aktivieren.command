#!/bin/bash
# Aktiviert das Sales Universe-Widget auf diesem Mac.
#
# macOS zeigt Widgets nur von Apps, die mit einem Apple-Zertifikat signiert
# sind. Die Sales Universe-App aus der .dmg ist nur "ad hoc" signiert. Dieses
# Skript signiert die installierte App neu, mit deinem eigenen, kostenlosen
# Entwicklerzertifikat aus Xcode. Danach erscheint das Widget in der
# Widget-Galerie.
#
# Einmalig vorher (kostenlos):
#   1. Xcode aus dem App Store installieren und einmal öffnen.
#   2. Xcode > Einstellungen > Accounts > "+" > Apple-ID anmelden.
#   3. Bei deinem Account "Manage Certificates…" > "+" > "Apple Development".
# Dann dieses Skript per Doppelklick starten.
set -euo pipefail

APP="/Applications/Sales Universe.app"
WIDGET="$APP/Contents/PlugIns/SalesGuideWidget.appex"
RECHTE="$(mktemp)"

echo "Sales Universe-Widget aktivieren"
echo

if [ ! -d "$APP" ]; then
  echo "Sales Universe ist nicht im Programme-Ordner. Bitte zuerst die .dmg öffnen und Sales Universe nach Programme ziehen."
  exit 1
fi
if [ ! -d "$WIDGET" ]; then
  echo "In dieser Sales Universe-Version fehlt das Widget. Bitte die neueste .dmg installieren."
  exit 1
fi

# Das erste Apple-Development-Zertifikat aus dem Schlüsselbund
ID="$(security find-identity -v -p codesigning | grep -m1 'Apple Development' | awk '{print $2}' || true)"
if [ -z "$ID" ]; then
  echo "Kein Apple-Development-Zertifikat gefunden."
  echo "So legst du es an (kostenlos):"
  echo "  1. Xcode aus dem App Store installieren und öffnen."
  echo "  2. Xcode > Einstellungen > Accounts > + > Apple-ID anmelden."
  echo "  3. Account auswählen > Manage Certificates… > + > Apple Development."
  echo "Danach dieses Skript noch einmal starten."
  exit 1
fi
echo "Zertifikat gefunden: $(security find-identity -v -p codesigning | grep -m1 'Apple Development' | sed 's/.*"\(.*\)"/\1/')"

# Rechte des Widgets: Sandbox, und nur die eine Datei von Sales Universe lesen
cat > "$RECHTE" <<'XML'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>com.apple.security.app-sandbox</key>
	<true/>
	<key>com.apple.security.temporary-exception.files.home-relative-path.read-only</key>
	<array>
		<string>/Library/Application Support/salesguide/</string>
	</array>
</dict>
</plist>
XML

echo "Sales Universe wird beendet und neu signiert …"
pkill -x "Sales Universe" 2>/dev/null || true
sleep 1
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true
codesign --force --deep --sign "$ID" "$APP"
codesign --force --sign "$ID" --entitlements "$RECHTE" "$WIDGET"
codesign --force --sign "$ID" "$APP"
codesign --verify --deep --strict "$APP"
rm -f "$RECHTE"

echo "Widget bei macOS anmelden …"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f -R -trusted "$APP" || true
open "$APP"
sleep 5
pluginkit -a "$WIDGET" || true

echo
echo "Fertig. So fügst du das Widget hinzu:"
echo "  Rechtsklick auf den Schreibtisch > Widgets bearbeiten > nach Sales Universe suchen."
echo "Erscheint es nicht sofort: den Mac einmal neu starten."
