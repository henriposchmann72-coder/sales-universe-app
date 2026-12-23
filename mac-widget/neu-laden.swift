// Kleines Hilfsprogramm im App-Paket (Contents/MacOS/widget-neu): sagt macOS,
// dass die Widgets von Sales Universe ihre Daten sofort neu lesen sollen. Die
// App ruft es beim Start und Ende eines Fokus-Blocks auf, sonst höchstens alle
// fünf Minuten (main.js, ladeWidgetNeu). Ohne das fragt macOS nur ab und zu.
import Foundation
import WidgetKit

WidgetCenter.shared.reloadAllTimelines()
// Kurz warten, damit die Nachricht an macOS raus ist, bevor das Programm endet.
Thread.sleep(forTimeInterval: 0.5)
