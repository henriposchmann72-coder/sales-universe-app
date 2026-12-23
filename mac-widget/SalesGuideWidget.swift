// Mac-Widgets für Sales Universe. Fünf Widgets in einem Paket:
//   Dein Tag      Serie, Tagesziel-Ring, Woche, Stufe, Vokabel (klein, mittel, groß)
//   Universum     deine Sterne als Karte (mittel, groß)
//   Vokabel       die Vokabel des Tages (klein, mittel)
//   Woche         die letzten sieben Tage wie bei Duolingo (klein, mittel)
//   Comeback      die Flamme erinnert: Serie retten oder zurückkommen (klein)
// Ein Tipp öffnet die passende Stelle in der App (salesguide://…).
//
// Die Daten schreibt die App nach
//   ~/Library/Application Support/salesguide/widget.json
// (siehe src/erinnerung.js, widgetDaten). Die Widgets lesen nur. Gebaut wird
// im Mac-Build (.github/workflows/mac.yml) mit swiftc.
//
// Aussehen wie die App: fast schwarzer Grund, dunkle Flächen mit feiner
// Kante, ein einziger Akzent in Gold.

import SwiftUI
import WidgetKit

// MARK: - Daten

struct Stufe: Decodable {
    let nr: Int
    let von: Int
    let titel: String
}

struct Naechste: Decodable {
    let titel: String
    let fehlt: Int
}

struct Bereich: Decodable {
    let name: String
    let hat: Int
    let von: Int
}

struct Vokabel: Decodable {
    let tag: String
    let begriff: String
    let gebiet: String?
    let erklaerung: String
}

struct WochenTag: Decodable {
    let tag: String
    let xp: Int
    let ziel: Bool
}

struct Galaxie: Decodable {
    let name: String
    let x: Double
    let anzahl: Int
}

struct Punkt: Decodable {
    let b: String
    let x: Double
    let y: Double
    let r: Double
    let an: Bool
    let neu: Bool
}

struct Sterne: Decodable {
    let anzahl: Int
    let neu: Int
    let galaxien: [Galaxie]
    let punkte: [Punkt]
}

// Die neueren Felder sind optional, damit auch eine widget.json einer älteren
// App-Version noch gelesen wird.
struct FokusBlock: Decodable {
    let titel: String
    let start: String
    let ende: String
}

struct FokusPlan: Decodable {
    let titel: String
    let zeit: String?
    let minuten: Int
}

struct Texte: Decodable {
    let serieEins: String
    let serieViele: String
    let keineSerie: String
    let heuteJa: String
    let heuteNein: String
    let nochBis: String
    let vorsatz: String
    let ueben: String
    let vokabel: String?
    let stand: String?
    let punkte: String?
    let stufe: String?
    let xp: String?
    let schutz: String?
    let universum: String?
    let sternAnzahl: String?
    let sternNeu: String?
    let woche: String?
    let wdh: String?
    let wdhFertig: String?
    let rettenStunden: String?
    let rettenMinuten: String?
    let zurueckTage: String?
    let zurueckGestern: String?
    let geschafft: String?
    let start: String?
    let tage: String?
    let fokus: String?
    let fokusNoch: String?
    let fokusFertig: String?
    let fokusNaechster: String?
    let fokusKeiner: String?
    let fokusHeute: String?
}

struct Lernstand: Decodable {
    let letzterTag: String?
    let serie: Int
    let punkte: Int
    let anteil: Int
    let stufe: Stufe?
    let naechste: Naechste?
    let vorsatz: String
    // Wann die App die Datei geschrieben hat (ISO 8601)
    let stand: String?
    let heuteXP: Int?
    let zielXP: Int?
    let schutz: Int?
    let aktivTag: String?
    let woche: [WochenTag]?
    let wiederholung: Int?
    let sterne: Sterne?
    let gesamt: Int?
    let bereiche: [Bereich]?
    let vokabeln: [Vokabel]?
    let fokus: FokusBlock?
    let fokusNaechster: FokusPlan?
    let fokusHeute: Int?
    let texte: Texte
}

// Die Datei liegt im echten Benutzerordner, nicht im Sandbox-Ordner des Widgets.
func ladeLernstand() -> Lernstand? {
    guard let eintrag = getpwuid(getuid()), let heim = eintrag.pointee.pw_dir else { return nil }
    let pfad = String(cString: heim) + "/Library/Application Support/salesguide/widget.json"
    guard let daten = FileManager.default.contents(atPath: pfad) else { return nil }
    return try? JSONDecoder().decode(Lernstand.self, from: daten)
}

func tagFormat() -> DateFormatter {
    let format = DateFormatter()
    format.calendar = Calendar(identifier: .gregorian)
    format.locale = Locale(identifier: "en_US_POSIX")
    format.dateFormat = "yyyy-MM-dd"
    return format
}

func tagText(_ datum: Date) -> String {
    tagFormat().string(from: datum)
}

// Ganze Tage zwischen einem Tag ("JJJJ-MM-TT") und heute.
func tageSeit(_ tag: String?, jetzt: Date) -> Int? {
    guard let tag = tag, let datum = tagFormat().date(from: tag) else { return nil }
    let kal = Calendar.current
    return kal.dateComponents([.day], from: kal.startOfDay(for: datum), to: kal.startOfDay(for: jetzt)).day
}

let deutsch = (Locale.preferredLanguages.first ?? "de").hasPrefix("de")

// Ob heute geübt wurde, ob die Serie noch steht und welche Vokabel dran ist,
// rechnet das Widget selbst aus, damit es auch stimmt, wenn die App seit
// gestern nicht offen war.
struct Anzeige {
    let heuteGeuebt: Bool
    let serie: Int
    let vokabel: Vokabel?
    let heuteXP: Int
    let zielXP: Int
    let inaktiv: Int

    init(_ stand: Lernstand, jetzt: Date) {
        let heute = tagText(jetzt)
        // "letzterTag" ist der letzte Tag mit erreichtem Tagesziel. Die Serie
        // steht noch, solange höchstens so viele Tage fehlen, wie Serien-Schutz
        // bereitliegt (der rettet je einen verpassten Tag).
        heuteGeuebt = stand.letzterTag == heute
        let schutz = max(0, stand.schutz ?? 0)
        var steht = false
        for zurueck in 0...(1 + schutz) {
            if stand.letzterTag == tagText(Calendar.current.date(byAdding: .day, value: -zurueck, to: jetzt) ?? jetzt) { steht = true }
        }
        serie = steht ? stand.serie : 0
        // XP von heute gelten nur, wenn die App die Datei heute geschrieben hat.
        var vonHeute = false
        if let zeit = stand.stand, let datum = ISO8601DateFormatter().date(from: zeit.replacingOccurrences(of: "\\.\\d+", with: "", options: .regularExpression)) {
            vonHeute = tagText(datum) == heute
        }
        heuteXP = vonHeute ? (stand.heuteXP ?? 0) : 0
        zielXP = stand.zielXP ?? 0
        let liste = stand.vokabeln ?? []
        vokabel = liste.first(where: { $0.tag == heute }) ?? liste.last
        inaktiv = tageSeit(stand.aktivTag ?? stand.letzterTag, jetzt: jetzt) ?? 0
    }
}

func ersetze(_ text: String, _ werte: [String: String]) -> String {
    var aus = text
    for (schluessel, wert) in werte { aus = aus.replacingOccurrences(of: "{\(schluessel)}", with: wert) }
    return aus
}

// Der Anstoß wie bei Duolingo: geschafft, Serie retten, zurückkommen, anfangen.
enum Laune { case brennt, flackert, aus, bereit }

func anstoss(_ stand: Lernstand, _ anzeige: Anzeige, jetzt: Date) -> (text: String, laune: Laune) {
    let t = stand.texte
    if anzeige.heuteGeuebt { return (t.geschafft ?? t.heuteJa, .brennt) }
    if anzeige.inaktiv >= 2 { return (ersetze(t.zurueckTage ?? "{n}", ["n": "\(anzeige.inaktiv)"]), .aus) }
    if anzeige.serie > 0 {
        let mitternacht = Calendar.current.startOfDay(for: Calendar.current.date(byAdding: .day, value: 1, to: jetzt) ?? jetzt)
        let minuten = max(1, Int(mitternacht.timeIntervalSince(jetzt) / 60))
        if minuten < 60 { return (ersetze(t.rettenMinuten ?? "{n}", ["n": "\(minuten)"]), .flackert) }
        return (ersetze(t.rettenStunden ?? "{n}", ["n": "\(minuten / 60)"]), .flackert)
    }
    if anzeige.inaktiv == 1 { return (t.zurueckGestern ?? t.heuteNein, .bereit) }
    return (t.start ?? t.heuteNein, .bereit)
}

// MARK: - Zeitplan

struct Eintrag: TimelineEntry {
    let date: Date
    let stand: Lernstand?
}

struct Anbieter: TimelineProvider {
    func placeholder(in context: Context) -> Eintrag {
        Eintrag(date: Date(), stand: nil)
    }

    func getSnapshot(in context: Context, completion: @escaping (Eintrag) -> Void) {
        completion(Eintrag(date: Date(), stand: ladeLernstand()))
    }

    // Jede halbe Stunde ein Eintrag (für den Countdown "Serie retten"), dazu
    // kurz nach Mitternacht, damit Tag, Serie und Vokabel sofort stimmen.
    // Spätestens nach drei Stunden liest das Widget die Datei neu.
    func getTimeline(in context: Context, completion: @escaping (Timeline<Eintrag>) -> Void) {
        let jetzt = Date()
        let kal = Calendar.current
        let stand = ladeLernstand()
        let mitternacht = kal.date(byAdding: .minute, value: 1, to: kal.startOfDay(for: kal.date(byAdding: .day, value: 1, to: jetzt) ?? jetzt)) ?? jetzt
        var eintraege = [Eintrag(date: jetzt, stand: stand)]
        for schritt in 1...6 {
            if let zeit = kal.date(byAdding: .minute, value: 30 * schritt, to: jetzt), zeit < mitternacht { eintraege.append(Eintrag(date: zeit, stand: stand)) }
        }
        eintraege.append(Eintrag(date: mitternacht, stand: stand))
        // Läuft ein Fokus-Block: alle fünf Minuten (Balken), am Ende auf "geschafft"
        // umschalten, 15 Minuten später zum nächsten Block.
        if let stand = stand, let z = fokusZeitraum(stand), z.upperBound > jetzt {
            var zeit = jetzt.addingTimeInterval(5 * 60)
            while zeit < z.upperBound {
                eintraege.append(Eintrag(date: zeit, stand: stand))
                zeit = zeit.addingTimeInterval(5 * 60)
            }
            eintraege.append(Eintrag(date: z.upperBound, stand: stand))
            eintraege.append(Eintrag(date: z.upperBound.addingTimeInterval(15 * 60 + 1), stand: stand))
            eintraege.sort { $0.date < $1.date }
        }
        let neuLesen = min(kal.date(byAdding: .hour, value: 3, to: jetzt) ?? mitternacht, mitternacht)
        completion(Timeline(entries: eintraege, policy: .after(neuLesen)))
    }
}

// MARK: - Farben (wie renderer/styles.css)

let gold = Color(red: 0.831, green: 0.686, blue: 0.486)
let goldZart = Color(red: 0.831, green: 0.686, blue: 0.486).opacity(0.14)
let grund = Color(red: 0.043, green: 0.043, blue: 0.051)
let flaeche = Color(red: 0.090, green: 0.094, blue: 0.106)
let kante = Color.white.opacity(0.07)
let schrift = Color(red: 0.973, green: 0.976, blue: 0.980)
let leise = Color(red: 0.627, green: 0.651, blue: 0.678)
let gruen = Color(red: 0.18, green: 0.80, blue: 0.44)
let orange = Color(red: 0.96, green: 0.62, blue: 0.0)
let blau = Color(red: 0.30, green: 0.61, blue: 0.91)

func sternFarbe(_ bereich: String) -> Color {
    switch bereich {
    case "einwand": return Color(red: 0.95, green: 0.85, blue: 0.69)
    case "typ": return Color(red: 0.61, green: 0.78, blue: 0.94)
    case "methode": return Color(red: 0.91, green: 0.72, blue: 0.42)
    case "vokabel": return Color.white.opacity(0.85)
    case "netzwerk": return Color(red: 0.72, green: 0.89, blue: 0.79)
    default: return gold
    }
}

// MARK: - Bausteine

struct Marke: View {
    var body: some View {
        Text("Sales Universe").font(.system(size: 11, weight: .semibold)).foregroundColor(gold).lineLimit(1)
    }
}

// Dunkle Fläche mit feiner Kante, wie die Karten in der App.
struct Karte<Inhalt: View>: View {
    let inhalt: Inhalt
    init(@ViewBuilder _ inhalt: () -> Inhalt) { self.inhalt = inhalt() }

    var body: some View {
        inhalt
            .padding(10)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(flaeche))
            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(kante, lineWidth: 1))
    }
}

struct Balken: View {
    let anteil: Double
    var hoehe: CGFloat = 5

    var body: some View {
        GeometryReader { platz in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.white.opacity(0.10))
                Capsule().fill(gold).frame(width: max(hoehe, platz.size.width * CGFloat(max(0, min(1, anteil)))))
                    .opacity(anteil > 0 ? 1 : 0)
            }
        }
        .frame(height: hoehe)
    }
}

// Ring fürs Tagesziel: füllt sich mit den XP von heute, grün wenn erreicht.
struct Ring: View {
    let anteil: Double
    let text: String
    var groesse: CGFloat = 38

    var body: some View {
        let voll = anteil >= 1
        ZStack {
            Circle().stroke(Color.white.opacity(0.10), lineWidth: 4.5)
            Circle()
                .trim(from: 0, to: CGFloat(max(0, min(1, anteil))))
                .stroke(voll ? gruen : gold, style: StrokeStyle(lineWidth: 4.5, lineCap: .round))
                .rotationEffect(.degrees(-90))
            Text(text).font(.system(size: groesse * 0.26, weight: .semibold)).monospacedDigit().foregroundColor(schrift).minimumScaleFactor(0.6).lineLimit(1).padding(.horizontal, 4)
        }
        .frame(width: groesse, height: groesse)
    }
}

func zielRing(_ anzeige: Anzeige, _ groesse: CGFloat) -> Ring {
    let anteil = anzeige.zielXP > 0 ? Double(anzeige.heuteXP) / Double(anzeige.zielXP) : 0
    return Ring(anteil: anteil, text: "\(anzeige.heuteXP)", groesse: groesse)
}

struct SchutzZeile: View {
    let stand: Lernstand

    var body: some View {
        let anzahl = max(0, min(2, stand.schutz ?? 0))
        HStack(spacing: 3) {
            ForEach(0..<2, id: \.self) { i in
                Image(systemName: i < anzahl ? "shield.fill" : "shield").font(.system(size: 10)).foregroundColor(i < anzahl ? blau : leise.opacity(0.5))
            }
            Text(stand.texte.schutz ?? (deutsch ? "Serien-Schutz" : "Streak freeze")).font(.system(size: 10)).foregroundColor(leise).lineLimit(1)
        }
    }
}

struct HeuteHinweis: View {
    let stand: Lernstand
    let anzeige: Anzeige

    var body: some View {
        let farbe = anzeige.heuteGeuebt ? gruen : orange
        HStack(spacing: 5) {
            Image(systemName: anzeige.heuteGeuebt ? "checkmark.circle.fill" : "clock.fill").font(.system(size: 10, weight: .semibold))
            Text(anzeige.heuteGeuebt ? stand.texte.heuteJa : stand.texte.heuteNein).lineLimit(1).minimumScaleFactor(0.8)
        }
        .font(.system(size: 10.5, weight: .medium))
        .foregroundColor(farbe)
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(Capsule().fill(farbe.opacity(0.12)))
        .overlay(Capsule().stroke(farbe.opacity(0.35), lineWidth: 1))
    }
}

struct Serie: View {
    let stand: Lernstand
    let anzeige: Anzeige
    var gross: CGFloat = 38

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline, spacing: 5) {
                Text("\(anzeige.serie)").font(.system(size: gross, weight: .bold)).monospacedDigit().foregroundColor(schrift)
                Image(systemName: "flame.fill").font(.system(size: gross * 0.45)).foregroundColor(anzeige.serie > 0 ? orange : leise.opacity(0.6))
            }
            Text(anzeige.serie == 0 ? stand.texte.keineSerie : anzeige.serie == 1 ? stand.texte.serieEins : ersetze(stand.texte.serieViele, ["n": "\(anzeige.serie)"]))
                .font(.system(size: 11)).foregroundColor(leise).lineLimit(1)
        }
    }
}

struct StufeZeile: View {
    let stand: Lernstand

    var body: some View {
        if let stufe = stand.stufe {
            VStack(alignment: .leading, spacing: 5) {
                HStack(alignment: .firstTextBaseline) {
                    Text(stufe.titel).font(.system(size: 13, weight: .semibold)).foregroundColor(schrift).lineLimit(1).minimumScaleFactor(0.65).layoutPriority(1)
                    Spacer(minLength: 4)
                    Text(ersetze(stand.texte.stufe ?? "{n} / {m}", ["n": "\(stufe.nr)", "m": "\(stufe.von)"])).font(.system(size: 10)).foregroundColor(leise).lineLimit(1)
                }
                Balken(anteil: Double(stand.anteil) / 100)
                if let naechste = stand.naechste {
                    Text(ersetze(stand.texte.nochBis, ["n": "\(naechste.fehlt)", "t": naechste.titel])).font(.system(size: 10)).foregroundColor(leise).lineLimit(1).minimumScaleFactor(0.85)
                }
            }
        }
    }
}

struct VokabelKarte: View {
    let stand: Lernstand
    let vokabel: Vokabel
    var zeilen: Int = 3
    var gross: CGFloat = 14

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack {
                Text(stand.texte.vokabel ?? (deutsch ? "Vokabel des Tages" : "Word of the day")).font(.system(size: 10, weight: .semibold)).foregroundColor(gold)
                Spacer(minLength: 4)
                if let gebiet = vokabel.gebiet, !gebiet.isEmpty {
                    Text(gebiet).font(.system(size: 9.5)).foregroundColor(leise).lineLimit(1)
                }
            }
            Text(vokabel.begriff).font(.system(size: gross, weight: .bold)).foregroundColor(schrift).lineLimit(2).minimumScaleFactor(0.7)
            Text(vokabel.erklaerung).font(.system(size: 11)).foregroundColor(leise).lineLimit(zeilen).fixedSize(horizontal: false, vertical: true)
        }
    }
}

struct BereichZeile: View {
    let bereich: Bereich

    var body: some View {
        HStack(spacing: 8) {
            Text(bereich.name).font(.system(size: 10.5)).foregroundColor(schrift).frame(width: 82, alignment: .leading).lineLimit(1)
            Balken(anteil: bereich.von > 0 ? Double(bereich.hat) / Double(bereich.von) : 0, hoehe: 4)
            Text("\(bereich.hat)/\(bereich.von)").font(.system(size: 10)).monospacedDigit().foregroundColor(leise).frame(width: 46, alignment: .trailing)
        }
    }
}

struct Vorsatz: View {
    let stand: Lernstand

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(stand.texte.vorsatz).font(.system(size: 10, weight: .semibold)).foregroundColor(gold)
            Text(stand.vorsatz).font(.system(size: 11.5)).foregroundColor(schrift).lineLimit(2)
        }
    }
}

// Die Woche als Leiste: Flamme an Tagen mit erreichtem Ziel, darunter der Tag.
struct WochenLeiste: View {
    let stand: Lernstand
    var mitXP = false

    var body: some View {
        let tage = stand.woche ?? []
        let namen = (stand.texte.tage ?? "Mo,Di,Mi,Do,Fr,Sa,So").split(separator: ",").map(String.init)
        let maxXP = max(1, tage.map { $0.xp }.max() ?? 1)
        HStack(alignment: .bottom, spacing: 0) {
            ForEach(Array(tage.enumerated()), id: \.offset) { i, tag in
                let heute = i == tage.count - 1
                VStack(spacing: 3) {
                    if mitXP {
                        Text(tag.xp > 0 ? "\(tag.xp)" : "").font(.system(size: 8.5)).monospacedDigit().foregroundColor(leise).lineLimit(1)
                        RoundedRectangle(cornerRadius: 2).fill(tag.ziel ? orange : gold.opacity(0.5)).frame(width: 8, height: max(2, CGFloat(tag.xp) / CGFloat(maxXP) * 34))
                    }
                    ZStack {
                        Circle().fill(tag.ziel ? orange.opacity(0.16) : grund).frame(width: 22, height: 22)
                        Circle().stroke(heute ? gold : (tag.ziel ? orange.opacity(0.5) : kante), lineWidth: 1.3).frame(width: 22, height: 22)
                        if tag.ziel { Image(systemName: "flame.fill").font(.system(size: 10)).foregroundColor(orange) }
                    }
                    Text(wochentag(tag.tag, namen)).font(.system(size: 9, weight: heute ? .semibold : .regular)).foregroundColor(heute ? gold : leise)
                }
                .frame(maxWidth: .infinity)
            }
        }
    }

    func wochentag(_ tag: String, _ namen: [String]) -> String {
        guard let datum = tagFormat().date(from: tag), namen.count == 7 else { return "" }
        // Calendar: Sonntag = 1. Die Namen beginnen mit Montag.
        let nr = (Calendar(identifier: .gregorian).component(.weekday, from: datum) + 5) % 7
        return namen[nr]
    }
}

// Die Sternkarte: Koordinaten kommen aus der App (Raster 1060 x 340).
struct SternKarte: View {
    let sterne: Sterne
    var namen = true

    var body: some View {
        GeometryReader { platz in
            let sx = platz.size.width / 1060
            let sy = platz.size.height / (namen ? 340 : 300)
            ZStack(alignment: .topLeading) {
                Canvas { ctx, _ in
                    for p in sterne.punkte {
                        let r = CGFloat(p.r) * (p.an ? 1.25 : 1.0) * max(0.8, min(sx, sy) * 1.6)
                        let rect = CGRect(x: CGFloat(p.x) * sx - r, y: CGFloat(p.y) * sy - r, width: r * 2, height: r * 2)
                        if p.neu {
                            let glanz = rect.insetBy(dx: -r * 1.4, dy: -r * 1.4)
                            ctx.fill(Path(ellipseIn: glanz), with: .color(sternFarbe(p.b).opacity(0.18)))
                        }
                        ctx.fill(Path(ellipseIn: rect), with: .color(p.an ? sternFarbe(p.b) : Color.white.opacity(0.16)))
                    }
                }
                if namen {
                    ForEach(Array(sterne.galaxien.enumerated()), id: \.offset) { _, g in
                        Text("\(g.name) · \(g.anzahl)").font(.system(size: 8.5)).foregroundColor(leise).lineLimit(1).fixedSize()
                            .position(x: CGFloat(g.x) * sx, y: platz.size.height - 6)
                    }
                }
            }
        }
    }
}

struct Leer: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Marke()
            Text(deutsch ? "Öffne Sales Universe einmal, dann erscheint hier dein Lernstand." : "Open Sales Universe once and your progress appears here.")
                .font(.system(size: 12)).foregroundColor(schrift)
            Spacer(minLength: 0)
        }
    }
}

// MARK: - Widget "Dein Tag"

struct TagKlein: View {
    let stand: Lernstand
    let anzeige: Anzeige

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top) {
                Marke()
                Spacer(minLength: 4)
                if anzeige.zielXP > 0 { zielRing(anzeige, 36) }
            }
            Spacer(minLength: 4)
            Serie(stand: stand, anzeige: anzeige)
            Spacer(minLength: 6)
            HeuteHinweis(stand: stand, anzeige: anzeige)
        }
    }
}

struct TagMittel: View {
    let stand: Lernstand
    let anzeige: Anzeige
    let jetzt: Date

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            VStack(alignment: .leading, spacing: 0) {
                Marke()
                Spacer(minLength: 4)
                Serie(stand: stand, anzeige: anzeige, gross: 34)
                SchutzZeile(stand: stand).padding(.top, 3)
                Spacer(minLength: 6)
                HeuteHinweis(stand: stand, anzeige: anzeige)
            }
            .frame(width: 122, alignment: .leading)
            VStack(alignment: .leading, spacing: 8) {
                if let vokabel = anzeige.vokabel {
                    Karte { VokabelKarte(stand: stand, vokabel: vokabel, zeilen: 2) }
                } else if !stand.vorsatz.isEmpty {
                    Karte { Vorsatz(stand: stand) }
                }
                Spacer(minLength: 0)
                StufeZeile(stand: stand)
            }
        }
    }
}

struct TagGross: View {
    let stand: Lernstand
    let anzeige: Anzeige
    let jetzt: Date

    var body: some View {
        let hinweis = anstoss(stand, anzeige, jetzt: jetzt)
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .center) {
                Marke()
                Spacer(minLength: 4)
                HeuteHinweis(stand: stand, anzeige: anzeige)
            }
            HStack(alignment: .center, spacing: 14) {
                VStack(alignment: .leading, spacing: 4) {
                    Serie(stand: stand, anzeige: anzeige, gross: 36)
                    SchutzZeile(stand: stand)
                }
                if anzeige.zielXP > 0 {
                    VStack(spacing: 3) {
                        zielRing(anzeige, 44)
                        Text(ersetze(stand.texte.xp ?? "{n} / {m} XP", ["n": "\(anzeige.heuteXP)", "m": "\(anzeige.zielXP)"])).font(.system(size: 9.5)).foregroundColor(leise).lineLimit(1)
                    }
                }
                StufeZeile(stand: stand)
            }
            Text(hinweis.text).font(.system(size: 11, weight: .medium)).foregroundColor(hinweis.laune == .brennt ? gruen : orange).lineLimit(1).minimumScaleFactor(0.8)
            if stand.woche != nil {
                Karte { WochenLeiste(stand: stand) }
            }
            if let bereiche = stand.bereiche, !bereiche.isEmpty {
                Karte {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(stand.texte.stand ?? (deutsch ? "Dein Lernstand" : "Your progress")).font(.system(size: 10, weight: .semibold)).foregroundColor(gold)
                            Spacer(minLength: 4)
                            if let gesamt = stand.gesamt { Text("\(gesamt)%").font(.system(size: 10, weight: .semibold)).monospacedDigit().foregroundColor(schrift) }
                        }
                        ForEach(Array(bereiche.prefix(5).enumerated()), id: \.offset) { _, bereich in
                            BereichZeile(bereich: bereich)
                        }
                    }
                }
            }
            Spacer(minLength: 0)
        }
    }
}

struct TagAnsicht: View {
    @Environment(\.widgetFamily) var familie
    let eintrag: Eintrag

    var body: some View {
        Rahmen(eintrag: eintrag, link: "ueben") { stand, anzeige in
            switch familie {
            case .systemSmall: TagKlein(stand: stand, anzeige: anzeige)
            case .systemLarge: TagGross(stand: stand, anzeige: anzeige, jetzt: eintrag.date)
            default: TagMittel(stand: stand, anzeige: anzeige, jetzt: eintrag.date)
            }
        }
    }
}

// Gemeinsamer Rahmen: Hintergrund, Link, leerer Zustand.
struct Rahmen<Inhalt: View>: View {
    let eintrag: Eintrag
    let link: String
    @ViewBuilder let inhalt: (Lernstand, Anzeige) -> Inhalt

    var body: some View {
        Group {
            if let stand = eintrag.stand {
                inhalt(stand, Anzeige(stand, jetzt: eintrag.date))
            } else {
                Leer()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .containerBackground(for: .widget) { Hintergrund() }
        .widgetURL(URL(string: "salesguide://\(link)"))
    }
}

struct Hintergrund: View {
    var body: some View {
        ZStack(alignment: .top) {
            grund
            LinearGradient(colors: [goldZart, .clear], startPoint: .top, endPoint: .center)
        }
    }
}

// MARK: - Widget "Universum"

struct UniversumAnsicht: View {
    @Environment(\.widgetFamily) var familie
    let eintrag: Eintrag

    var body: some View {
        Rahmen(eintrag: eintrag, link: "universum") { stand, _ in
            UniversumInhalt(stand: stand, gross: familie == .systemLarge)
        }
    }
}

struct UniversumInhalt: View {
    let stand: Lernstand
    let gross: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .firstTextBaseline) {
                Text(stand.texte.universum ?? (deutsch ? "Dein Sales-Universum" : "Your sales universe")).font(.system(size: 11, weight: .semibold)).foregroundColor(gold).lineLimit(1)
                Spacer(minLength: 4)
                if let s = stand.sterne {
                    Text(ersetze(stand.texte.sternAnzahl ?? "{n}", ["n": "\(s.anzahl)"])).font(.system(size: 10, weight: .semibold)).monospacedDigit().foregroundColor(schrift)
                    if s.neu > 0 { Text(ersetze(stand.texte.sternNeu ?? "+{n}", ["n": "\(s.neu)"])).font(.system(size: 10)).foregroundColor(gruen).lineLimit(1) }
                }
            }
            if let s = stand.sterne {
                SternKarte(sterne: s, namen: false)
                    .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(RadialGradient(colors: [goldZart, .clear], center: .center, startRadius: 4, endRadius: 220)))
                HStack(spacing: 0) {
                    ForEach(Array(s.galaxien.enumerated()), id: \.offset) { _, g in
                        VStack(spacing: 1) {
                            Text("\(g.anzahl)").font(.system(size: 11, weight: .semibold)).monospacedDigit().foregroundColor(schrift)
                            Text(g.name).font(.system(size: 8.5)).foregroundColor(leise).lineLimit(1).minimumScaleFactor(0.7)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            } else {
                Spacer()
            }
            if gross, let bereiche = stand.bereiche, !bereiche.isEmpty {
                VStack(alignment: .leading, spacing: 4) {
                    ForEach(Array(bereiche.prefix(5).enumerated()), id: \.offset) { _, bereich in
                        BereichZeile(bereich: bereich)
                    }
                }
            }
        }
    }
}

// MARK: - Widget "Vokabel"

struct VokabelAnsicht: View {
    @Environment(\.widgetFamily) var familie
    let eintrag: Eintrag

    var body: some View {
        Rahmen(eintrag: eintrag, link: "vokabelheft") { stand, anzeige in
            VokabelInhalt(stand: stand, anzeige: anzeige, klein: familie == .systemSmall)
        }
    }
}

struct VokabelInhalt: View {
    let stand: Lernstand
    let anzeige: Anzeige
    let klein: Bool

    var body: some View {
        if let vokabel = anzeige.vokabel {
            VStack(alignment: .leading, spacing: 0) {
                VokabelKarte(stand: stand, vokabel: vokabel, zeilen: klein ? 4 : 3, gross: klein ? 15 : 18)
                Spacer(minLength: 0)
                if !klein, let bereich = (stand.bereiche ?? []).first(where: { $0.name.hasPrefix("Vokab") || $0.name.hasPrefix("Vocab") }) {
                    BereichZeile(bereich: bereich)
                }
            }
        } else {
            Leer()
        }
    }
}

// MARK: - Widget "Woche"

struct WocheAnsicht: View {
    @Environment(\.widgetFamily) var familie
    let eintrag: Eintrag

    var body: some View {
        Rahmen(eintrag: eintrag, link: "profil") { stand, anzeige in
            WocheInhalt(stand: stand, anzeige: anzeige, klein: familie == .systemSmall)
        }
    }
}

struct WocheInhalt: View {
    let stand: Lernstand
    let anzeige: Anzeige
    let klein: Bool

    var body: some View {
            VStack(alignment: .leading, spacing: 8) {
                HStack(alignment: .center) {
                    Image(systemName: "flame.fill").font(.system(size: 16)).foregroundColor(anzeige.serie > 0 ? orange : leise.opacity(0.6))
                    Text("\(anzeige.serie)").font(.system(size: 22, weight: .bold)).monospacedDigit().foregroundColor(schrift)
                    Spacer(minLength: 4)
                    if !klein {
                        Text(stand.texte.woche ?? (deutsch ? "Deine Woche" : "Your week")).font(.system(size: 11, weight: .semibold)).foregroundColor(gold)
                        Spacer(minLength: 4)
                        HeuteHinweis(stand: stand, anzeige: anzeige)
                    } else if anzeige.zielXP > 0 {
                        zielRing(anzeige, 30)
                    }
                }
                Spacer(minLength: 0)
                WochenLeiste(stand: stand, mitXP: !klein)
            }
    }
}

// MARK: - Widget "Comeback"

// Die Flamme als kleine Figur: sie brennt, flackert, wartet oder ist aus.
struct FlammenFigur: View {
    let laune: Laune

    var body: some View {
        ZStack {
            Circle().fill(farbe.opacity(0.14)).frame(width: 54, height: 54)
            Image(systemName: laune == .aus ? "flame" : "flame.fill")
                .font(.system(size: 30, weight: .semibold))
                .foregroundStyle(LinearGradient(colors: [Color(red: 1, green: 0.82, blue: 0.48), farbe], startPoint: .top, endPoint: .bottom))
                .opacity(laune == .aus ? 0.55 : 1)
                .rotationEffect(.degrees(laune == .flackert ? -8 : 0))
        }
    }

    var farbe: Color {
        switch laune {
        case .brennt: return orange
        case .flackert: return orange
        case .bereit: return gold
        case .aus: return leise
        }
    }
}

struct ComebackAnsicht: View {
    let eintrag: Eintrag

    var body: some View {
        let link = (eintrag.stand?.wiederholung ?? 0) > 0 ? "wiederholung" : "ueben"
        Rahmen(eintrag: eintrag, link: link) { stand, anzeige in
            ComebackInhalt(stand: stand, anzeige: anzeige, jetzt: eintrag.date)
        }
    }
}

struct ComebackInhalt: View {
    let stand: Lernstand
    let anzeige: Anzeige
    let jetzt: Date

    var body: some View {
            let hinweis = anstoss(stand, anzeige, jetzt: jetzt)
            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .top) {
                    FlammenFigur(laune: hinweis.laune)
                    Spacer(minLength: 4)
                    VStack(alignment: .trailing, spacing: 0) {
                        Text("\(anzeige.serie)").font(.system(size: 22, weight: .bold)).monospacedDigit().foregroundColor(schrift)
                        Image(systemName: "flame.fill").font(.system(size: 10)).foregroundColor(anzeige.serie > 0 ? orange : leise.opacity(0.6))
                    }
                }
                Spacer(minLength: 0)
                Text(hinweis.text).font(.system(size: 12, weight: .semibold)).foregroundColor(schrift).lineLimit(3).minimumScaleFactor(0.8)
                if let n = stand.wiederholung, n > 0 {
                    Text(ersetze(stand.texte.wdh ?? "{n}", ["n": "\(n)"])).font(.system(size: 10)).foregroundColor(gold).lineLimit(1)
                }
            }
    }
}

// MARK: - Widget "Fokus"

// Ein ISO-Zeitpunkt aus der App ("2026-10-22T09:00:00.000Z").
func isoDatum(_ text: String?) -> Date? {
    guard let text = text else { return nil }
    return ISO8601DateFormatter().date(from: text.replacingOccurrences(of: "\\.\\d+", with: "", options: .regularExpression))
}

// Der laufende Block als Zeitraum, wenn die Angaben stimmen.
func fokusZeitraum(_ stand: Lernstand) -> ClosedRange<Date>? {
    guard let f = stand.fokus, let start = isoDatum(f.start), let ende = isoDatum(f.ende), start < ende else { return nil }
    return start...ende
}

// Fokus-Minuten zählen nur, wenn die App die Datei heute geschrieben hat.
func fokusMinutenHeute(_ stand: Lernstand, jetzt: Date) -> Int {
    guard let datum = isoDatum(stand.stand), tagText(datum) == tagText(jetzt) else { return 0 }
    return stand.fokusHeute ?? 0
}

struct FokusAnsicht: View {
    @Environment(\.widgetFamily) var familie
    let eintrag: Eintrag

    var body: some View {
        Rahmen(eintrag: eintrag, link: "fokus") { stand, _ in
            FokusInhalt(stand: stand, jetzt: eintrag.date, breit: familie != .systemSmall)
        }
    }
}

struct FokusInhalt: View {
    let stand: Lernstand
    let jetzt: Date
    let breit: Bool

    var body: some View {
        let t = stand.texte
        let zeitraum = fokusZeitraum(stand)
        let minuten = fokusMinutenHeute(stand, jetzt: jetzt)
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 5) {
                Image(systemName: "timer").font(.system(size: 11, weight: .semibold)).foregroundColor(gold)
                Text(t.fokus ?? (deutsch ? "Fokus" : "Focus")).font(.system(size: 11, weight: .semibold)).foregroundColor(gold).lineLimit(1)
                Spacer(minLength: 4)
                if breit && minuten > 0 {
                    Text(ersetze(t.fokusHeute ?? "{n} min", ["n": "\(minuten)"])).font(.system(size: 10)).foregroundColor(leise).lineLimit(1)
                }
            }
            Spacer(minLength: 0)
            if let z = zeitraum, jetzt < z.upperBound, let f = stand.fokus {
                // Läuft: macOS zählt selbst herunter, auch ohne neue Daten.
                Text(timerInterval: z, countsDown: true)
                    .font(.system(size: breit ? 34 : 30, weight: .semibold)).monospacedDigit().foregroundColor(schrift)
                    .lineLimit(1).minimumScaleFactor(0.7)
                Text(f.titel).font(.system(size: 12, weight: .semibold)).foregroundColor(schrift).lineLimit(breit ? 1 : 2)
                // Fester Balken statt ProgressView(timerInterval:): sicher darstellbar,
                // rückt mit den Zeitplan-Einträgen alle fünf Minuten weiter.
                Balken(anteil: jetzt.timeIntervalSince(z.lowerBound) / z.upperBound.timeIntervalSince(z.lowerBound))
            } else if let z = zeitraum, jetzt < z.upperBound.addingTimeInterval(15 * 60) {
                Image(systemName: "checkmark.circle.fill").font(.system(size: 22)).foregroundColor(gruen)
                Text(t.fokusFertig ?? (deutsch ? "Block geschafft. Kurz Pause!" : "Block done. Take a short break!"))
                    .font(.system(size: 13, weight: .semibold)).foregroundColor(schrift).lineLimit(2).minimumScaleFactor(0.85)
            } else if let n = stand.fokusNaechster {
                Text(t.fokusNaechster ?? (deutsch ? "Nächster Block" : "Next block")).font(.system(size: 10)).foregroundColor(leise).lineLimit(1)
                Text(n.titel).font(.system(size: 14, weight: .semibold)).foregroundColor(schrift).lineLimit(2).minimumScaleFactor(0.85)
                HStack(spacing: 6) {
                    if let zeit = n.zeit, !zeit.isEmpty { Text(zeit).font(.system(size: 11, weight: .semibold)).monospacedDigit().foregroundColor(gold) }
                    Text("\(n.minuten) min").font(.system(size: 11)).foregroundColor(leise)
                }
            } else {
                Text(t.fokusKeiner ?? (deutsch ? "Kein Block geplant. Plane deinen Tag in Sales Universe." : "No block planned. Plan your day in Sales Universe."))
                    .font(.system(size: 12, weight: .semibold)).foregroundColor(schrift).lineLimit(3).minimumScaleFactor(0.85)
            }
            if !breit && minuten > 0 && zeitraum == nil {
                Text(ersetze(t.fokusHeute ?? "{n} min", ["n": "\(minuten)"])).font(.system(size: 10)).foregroundColor(leise).lineLimit(1)
            }
        }
    }
}

// MARK: - Widgets

struct SalesGuideWidget: Widget {
    // Die Kennung bleibt, damit bereits platzierte Widgets erhalten bleiben.
    let kind = "SalesGuideWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Anbieter()) { TagAnsicht(eintrag: $0) }
            .configurationDisplayName(deutsch ? "Dein Tag" : "Your day")
            .description(deutsch ? "Serie, Tagesziel, Serien-Schutz, Woche und die Vokabel des Tages." : "Streak, daily goal, streak freeze, week and the word of the day.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

struct UniversumWidget: Widget {
    let kind = "SalesUniverseUniversum"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Anbieter()) { UniversumAnsicht(eintrag: $0) }
            .configurationDisplayName(deutsch ? "Sales-Universum" : "Sales universe")
            .description(deutsch ? "Jede Karte, die sitzt, ist ein Stern. Neue funkeln." : "Every card you master is a star. New ones glow.")
            .supportedFamilies([.systemMedium, .systemLarge])
    }
}

struct VokabelWidget: Widget {
    let kind = "SalesUniverseVokabel"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Anbieter()) { VokabelAnsicht(eintrag: $0) }
            .configurationDisplayName(deutsch ? "Vokabel des Tages" : "Word of the day")
            .description(deutsch ? "Jeden Tag ein Begriff aus der Startup-Welt." : "A startup term every day.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct WocheWidget: Widget {
    let kind = "SalesUniverseWoche"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Anbieter()) { WocheAnsicht(eintrag: $0) }
            .configurationDisplayName(deutsch ? "Deine Woche" : "Your week")
            .description(deutsch ? "Die letzten sieben Tage: Flamme, wo das Tagesziel erreicht ist." : "The last seven days: a flame where you reached the daily goal.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct ComebackWidget: Widget {
    let kind = "SalesUniverseComeback"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Anbieter()) { ComebackAnsicht(eintrag: $0) }
            .configurationDisplayName(deutsch ? "Comeback" : "Comeback")
            .description(deutsch ? "Die Flamme erinnert dich: Serie retten oder zurückkommen." : "The flame reminds you: save your streak or come back.")
            .supportedFamilies([.systemSmall])
    }
}

struct FokusWidget: Widget {
    let kind = "SalesUniverseFokus"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Anbieter()) { FokusAnsicht(eintrag: $0) }
            .configurationDisplayName(deutsch ? "Fokus" : "Focus")
            .description(deutsch ? "Dein laufender Fokus-Block mit Restzeit, sonst der nächste geplante Block." : "Your running focus block with time left, otherwise the next planned block.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// Für die Vorschaubilder (mac-widget/vorschau.swift) gibt es ein eigenes @main.
#if !VORSCHAU
@main
struct SalesGuideWidgets: WidgetBundle {
    var body: some Widget {
        SalesGuideWidget()
        UniversumWidget()
        VokabelWidget()
        WocheWidget()
        ComebackWidget()
        FokusWidget()
    }
}
#endif
