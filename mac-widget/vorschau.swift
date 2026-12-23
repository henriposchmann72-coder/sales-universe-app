// Vorschaubilder des Widgets, nur für den Mac-Build: rendert die drei Größen
// mit Beispieldaten als PNG nach widget-vorschau/. So lässt sich das Aussehen
// prüfen, ohne das Widget auf einem Mac einzurichten. Wird mit -D VORSCHAU
// zusammen mit SalesGuideWidget.swift übersetzt; dort fällt dann dessen
// @main weg. Die Beispieldaten sind nur zum Anschauen.
#if VORSCHAU
import AppKit
import SwiftUI

@main
struct Vorschau {
    @MainActor static func main() {
        let heute = tagText(Date())
        // Ziel gestern erreicht, heute erst teilweise: so zeigt der Ring Fortschritt.
        let gestern = tagText(Date().addingTimeInterval(-86400))
        // Beispielwoche und ein Sternenhimmel mit Zufall aus fester Saat
        var tage: [String] = []
        for i in stride(from: 6, through: 0, by: -1) {
            let tag = tagText(Calendar.current.date(byAdding: .day, value: -i, to: Date()) ?? Date())
            let xp = [120, 0, 135, 110, 160, 125, 65][6 - i]
            tage.append("{\"tag\":\"\(tag)\",\"xp\":\(xp),\"ziel\":\(xp >= 100)}")
        }
        let woche = "[" + tage.joined(separator: ",") + "]"
        var zufall: UInt64 = 42
        func naechste() -> Double { zufall = zufall &* 6364136223846793005 &+ 1442695040888963407; return Double(zufall >> 33) / Double(1 << 31) }
        var punkte: [String] = []
        let mitten: [(String, Double, Double, Int)] = [("wissen", 120, 150, 40), ("einwand", 325, 175, 20), ("typ", 530, 145, 12), ("methode", 735, 172, 30), ("vokabel", 940, 150, 55)]
        for (b, cx, cy, n) in mitten {
            for _ in 0..<n {
                let w = naechste() * Double.pi * 2
                let r = 8 + naechste().squareRoot() * 78
                let an = naechste() > 0.3
                let neu = an && naechste() > 0.8
                punkte.append("{\"b\":\"\(b)\",\"x\":\(cx + cos(w) * r * 1.1),\"y\":\(cy + sin(w) * r * 0.95),\"r\":\(an ? [1.6, 2.3, 3.1][Int(naechste() * 3)] : 1.1),\"an\":\(an),\"neu\":\(neu)}")
            }
        }
        let galaxien = "[{\"name\":\"Wissen\",\"x\":120,\"anzahl\":28},{\"name\":\"Einwände\",\"x\":325,\"anzahl\":14},{\"name\":\"Kundentypen\",\"x\":530,\"anzahl\":8},{\"name\":\"Frameworks\",\"x\":735,\"anzahl\":21},{\"name\":\"Vokabeln\",\"x\":940,\"anzahl\":38}]"
        let sterne = "{\"anzahl\":109,\"neu\":17,\"galaxien\":\(galaxien),\"punkte\":[" + punkte.joined(separator: ",") + "]}"
        let json = """
        {"v":2,"stand":"\(ISO8601DateFormatter().string(from: Date()))","heuteXP":65,"zielXP":100,"schutz":1,"letzterTag":"\(gestern)","aktivTag":"\(heute)","wiederholung":12,"woche":\(woche),"sterne":\(sterne),"serie":4,"punkte":870,"anteil":64,
         "stufe":{"nr":4,"von":8,"titel":"Senior Broker"},
         "naechste":{"titel":"Closer","fehlt":130},
         "vorsatz":"Früher nach den Kosten fragen","gesamt":23,
         "bereiche":[{"name":"Einwände","hat":6,"von":34},{"name":"Wissen","hat":18,"von":60},{"name":"Kundentypen","hat":7,"von":15},{"name":"Vokabeln","hat":41,"von":123},{"name":"Frameworks","hat":12,"von":57}],
         "vokabeln":[{"tag":"\(heute)","begriff":"Runway","gebiet":"Kennzahlen","erklaerung":"Wie viele Monate das vorhandene Geld noch reicht, wenn die Ausgaben so weiterlaufen."}],
         "texte":{"serieEins":"1 Tag in Folge","serieViele":"{n} Tage in Folge","keineSerie":"Noch keine Serie","heuteJa":"Tagesziel erreicht","heuteNein":"Tagesziel offen","nochBis":"Noch {n} XP bis „{t}“","xp":"{n} von {m} XP","schutz":"Serien-Schutz","vorsatz":"Dein Vorsatz","ueben":"Jetzt üben","vokabel":"Vokabel des Tages","stand":"Dein Lernstand","punkte":"{n} Punkte","stufe":"Stufe {n} von {m}","universum":"Dein Sales-Universum","sternAnzahl":"{n} Sterne","sternNeu":"+{n} diese Woche","woche":"Deine Woche","wdh":"{n} Karten zum Wiederholen","wdhFertig":"Wiederholung erledigt","rettenStunden":"Noch {n} Stunden, um deine Serie zu retten","rettenMinuten":"Noch {n} Minuten, um deine Serie zu retten","zurueckTage":"{n} Tage ohne Lernen. Komm zurück, dein Universum wartet.","zurueckGestern":"Gestern Pause gemacht? Heute geht es weiter.","geschafft":"Ziel erreicht. Morgen wieder!","start":"Heute die erste Lektion?","tage":"Mo,Di,Mi,Do,Fr,Sa,So"}}
        """
        guard let stand = try? JSONDecoder().decode(Lernstand.self, from: Data(json.utf8)) else {
            print("Beispieldaten nicht lesbar")
            exit(1)
        }
        let jetzt = Calendar.current.date(bySettingHour: 19, minute: 20, second: 0, of: Date()) ?? Date()
        let anzeige = Anzeige(stand, jetzt: jetzt)
        try? FileManager.default.createDirectory(atPath: "widget-vorschau", withIntermediateDirectories: true)
        speichere(TagKlein(stand: stand, anzeige: anzeige), 170, 170, "tag-klein")
        speichere(TagMittel(stand: stand, anzeige: anzeige, jetzt: jetzt), 364, 170, "tag-mittel")
        speichere(TagGross(stand: stand, anzeige: anzeige, jetzt: jetzt), 364, 382, "tag-gross")
        speichere(UniversumInhalt(stand: stand, gross: false), 364, 170, "universum-mittel")
        speichere(UniversumInhalt(stand: stand, gross: true), 364, 382, "universum-gross")
        speichere(VokabelInhalt(stand: stand, anzeige: anzeige, klein: true), 170, 170, "vokabel-klein")
        speichere(VokabelInhalt(stand: stand, anzeige: anzeige, klein: false), 364, 170, "vokabel-mittel")
        speichere(WocheInhalt(stand: stand, anzeige: anzeige, klein: true), 170, 170, "woche-klein")
        speichere(WocheInhalt(stand: stand, anzeige: anzeige, klein: false), 364, 170, "woche-mittel")
        speichere(ComebackInhalt(stand: stand, anzeige: anzeige, jetzt: jetzt), 170, 170, "comeback-retten")
        // Drei Tage nichts gemacht: die Flamme ist aus
        let alt = Anzeige(stand, jetzt: Calendar.current.date(byAdding: .day, value: 3, to: jetzt) ?? jetzt)
        speichere(ComebackInhalt(stand: stand, anzeige: alt, jetzt: Calendar.current.date(byAdding: .day, value: 3, to: jetzt) ?? jetzt), 170, 170, "comeback-zurueck")
        // Fokus: ein Block läuft seit 22 Minuten, danach der nächste geplante
        let fokusStart = ISO8601DateFormatter().string(from: Date().addingTimeInterval(-22 * 60))
        let fokusEnde = ISO8601DateFormatter().string(from: Date().addingTimeInterval(38 * 60))
        let fokusTexte = "\"fokus\":\"Fokus\",\"fokusNoch\":\"noch\",\"fokusFertig\":\"Block geschafft. Kurz Pause!\",\"fokusNaechster\":\"Nächster Block\",\"fokusKeiner\":\"Kein Block geplant. Plane deinen Tag in Sales Universe.\",\"fokusHeute\":\"Heute {n} min fokussiert\",\"tage\""
        let mitPlan = json.replacingOccurrences(of: "\"tage\"", with: fokusTexte).replacingOccurrences(of: "{\"v\":2,", with: "{\"v\":2,\"fokusHeute\":85,\"fokusNaechster\":{\"titel\":\"Follow-ups nach der Messe\",\"zeit\":\"14:00\",\"minuten\":30},")
        let laeuft = mitPlan.replacingOccurrences(of: "{\"v\":2,", with: "{\"v\":2,\"fokus\":{\"titel\":\"Akquise: neue Kontakte\",\"start\":\"\(fokusStart)\",\"ende\":\"\(fokusEnde)\"},")
        if let p = try? JSONDecoder().decode(Lernstand.self, from: Data(mitPlan.utf8)), let l = try? JSONDecoder().decode(Lernstand.self, from: Data(laeuft.utf8)) {
            // Die Vorschau hat keine laufende Uhr; "jetzt" ist die echte Zeit, damit "heute" stimmt.
            speichere(FokusInhalt(stand: l, jetzt: Date(), breit: false), 170, 170, "fokus-klein")
            speichere(FokusInhalt(stand: l, jetzt: Date(), breit: true), 364, 170, "fokus-mittel")
            speichere(FokusInhalt(stand: p, jetzt: Date(), breit: true), 364, 170, "fokus-naechster")
        } else {
            print("Fokus-Beispieldaten nicht lesbar")
        }
        speichere(Leer(), 170, 170, "leer")
    }

    // Wie auf dem Schreibtisch: 16 Punkte Rand, abgerundete Ecken, Grund mit Goldschimmer.
    @MainActor static func speichere<V: View>(_ inhalt: V, _ breite: CGFloat, _ hoehe: CGFloat, _ name: String) {
        let ansicht = inhalt
            .padding(16)
            .frame(width: breite, height: hoehe, alignment: .topLeading)
            .background(ZStack(alignment: .top) {
                grund
                LinearGradient(colors: [goldZart, .clear], startPoint: .top, endPoint: .center)
            })
            .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
            .environment(\.colorScheme, .dark)
        let maler = ImageRenderer(content: ansicht)
        maler.scale = 2
        guard let bild = maler.nsImage, let tiff = bild.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff), let png = bitmap.representation(using: .png, properties: [:]) else {
            print("Kein Bild für \(name)")
            return
        }
        try? png.write(to: URL(fileURLWithPath: "widget-vorschau/\(name).png"))
        print("widget-vorschau/\(name).png")
    }
}
#endif
