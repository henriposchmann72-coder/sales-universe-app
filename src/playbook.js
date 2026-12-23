// Sales-Wissen aus Henris "Sales Master Playbook" (Customer First).
// Daraus entstehen im Vault: Playbook-Kapitel, Leitprinzipien, Fragen fürs
// Gespräch, Kundentypen und das Quiz.
// Alles ist danach als Markdown im Vault bearbeitbar.

const psychologie = require('./psychologie');
const methoden = require('./methoden');
const netzwerk = require('./netzwerk');

const liste = (l) => l.map((x) => '- ' + x).join('\n');
const schritte = (l) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');

// ---------- Playbook-Kapitel ----------

const kapitel = [
  {
    titel: 'Das Fundament',
    kurz: 'Was Sales wirklich ist und woran du dich in jedem Gespräch hältst.',
    text: `## Worum es im Sales geht
Sales bedeutet nicht, Menschen zu überreden. Sales bedeutet, Menschen dabei zu helfen, eine gute Entscheidung zu treffen.

Die Frage ist nicht „Wie bekomme ich möglichst viele Abschlüsse?“. Die Frage ist: „Wie finde ich die richtigen Kunden, verstehe ihre Situation, prüfe ehrlich, ob unsere Lösung passt, begleite sie zu einer fundierten Entscheidung und sorge danach dafür, dass sie erfolgreich werden?“

Im Mittelpunkt steht der Kunde. Nicht das Produkt, nicht der Verkäufer, nicht der Abschluss.

## Die sieben Grundsätze
${liste(['**Diagnose vor Präsentation**', '**Fragen vor Antworten**', '**Kunde vor Produkt**', '**Wert vor Preis**', '**Fit vor Abschluss**', '**Klarheit vor Druck**', '**Kundenerfolg vor kurzfristigem Umsatz**'])}

## Drei Stufen
${liste(['Ein guter Verkäufer verkauft.', 'Ein sehr guter Verkäufer qualifiziert.', 'Ein herausragender Verkäufer sorgt dafür, dass der richtige Kunde kauft, erfolgreich wird und gerne weiterempfiehlt.'])}

## Der Kunde ist der Held
Nach einem guten Gespräch denkt der Kunde nicht „Der Verkäufer hat mich überzeugt“. Er denkt: „Jetzt verstehe ich meine Situation viel besser und weiß, was für mich sinnvoll ist.“ Das ist der Unterschied zwischen Druck und Beratung.

Der Kunde ist der Held der Geschichte, du bist der Guide. Er hat ein Ziel, ein Problem und Hindernisse. Du hilfst ihm, die Hindernisse zu verstehen und, wenn eure Lösung wirklich passt, zu überwinden.

## Dein Gedanke vor jedem Gespräch
„Ich weiß noch nicht, ob ich diesen Kunden gewinnen möchte.“ Nicht: „Ich muss diesen Kunden gewinnen.“

Du findest heraus: Ist das Problem echt? Ist es wichtig? Will der Kunde es lösen? Ist jetzt der richtige Zeitpunkt? Können wir helfen? Passt der Kunde zu uns? Passt unsere Lösung zu ihm? Wenn ja, führe ihn. Wenn nein, sag Nein.`,
  },
  {
    titel: 'Der Funnel ist ein Filter',
    kurz: 'Nicht jeden gewinnen, sondern den Richtigen: Kundenprofil und die zwei Arten von Fit.',
    text: `## Wozu der Funnel da ist
Ein Sales Funnel ist kein System, um jeden Menschen zum Kunden zu machen. Er ist ein System, um schnell herauszufinden:

${schritte(['Ist dieser Lead relevant?', 'Hat er ein echtes Problem?', 'Will er dieses Problem lösen?', 'Ist es jetzt relevant?', 'Können wir das Problem lösen?', 'Passt unsere Lösung?', 'Passt der Kunde zu uns?', 'Kann und will er investieren?', 'Ist eine Zusammenarbeit sinnvoll?', 'Hat er eine realistische Chance, mit uns erfolgreich zu werden?'])}

Lautet die Antwort auf wichtige Punkte Nein, wird nicht weiter verkauft. Das Ziel ist die höchste Quote an **passenden** Kunden, nicht die höchste Abschlussquote um jeden Preis.

## Das Kundenprofil (ICP)
Bevor du verkaufst, musst du wissen, wem. Das Kundenprofil hat drei Teile:

${liste(['**Muss erfüllt sein:** echtes Problem, will es lösen, Dringlichkeit, erfüllt die Voraussetzungen, hat die Ressourcen, realistische Erwartungen, bereit zur Zusammenarbeit.', '**Schön, wenn:** Branche, Unternehmensgröße, Wachstum, Team, Technologie, Standort, Erfahrung, bisherige Lösungen.', '**Ausschlusskriterien:** kein echter Bedarf, kein realistischer Nutzen, unrealistische Erwartungen, kein Budget, erwartet Leistungen außerhalb des Angebots, fehlende Bereitschaft zur Umsetzung.'])}

Ein Kunde kann Geld haben und trotzdem ein schlechter Kunde sein. Nicht jeder Umsatz ist guter Umsatz.

## Zwei Arten von Fit
${liste(['**Customer Fit:** Passt der Kunde zu uns?', '**Solution Fit:** Passt unsere Lösung zum Kunden?'])}

Ein Kunde kann perfekt zu euch passen und trotzdem gerade nicht eure Lösung brauchen. Dann sagst du das ehrlich: „Ganz ehrlich: Ich glaube aktuell nicht, dass wir die beste Lösung für Sie sind.“ Das kostet kurzfristig Umsatz und schafft langfristig Vertrauen.

## Ein Nein ist wertvoll
Ein schlechtes Ja ist oft schlechter als ein gutes Nein. Ein falscher Kunde kostet Zeit, Geld, Kapazität, Energie, Ruf, Support und Marge.`,
  },
  {
    titel: 'Die vier Kundentypen',
    kurz: 'Rot, Gelb, Grün, Blau: wie Menschen entscheiden und wie du mit ihnen sprichst.',
    text: `## Wozu die Typen dienen
Menschen kommunizieren und entscheiden unterschiedlich. Die vier Typen helfen dir, Tempo und Ton anzupassen. Sie sind keine Schubladen, viele Menschen sind Mischtypen. Sie dienen dazu, verständlicher zu sein, nicht dazu, jemanden zu manipulieren.

## Die Frage im Kopf des Kunden
${liste(['**Rot, der Macher:** „Was bringt mir das?“', '**Gelb, der Visionär:** „Was ist möglich?“', '**Grün, der Beziehungsmensch:** „Kann ich euch vertrauen?“', '**Blau, der Analyst:** „Ist das wirklich richtig?“'])}

Finde heraus, welche Frage der Kunde gerade im Kopf hat. Dann beantworte sie.

## Kurz zu jedem Typ
${liste(['**Rot** will Ergebnisse, Tempo und Kontrolle. Sprich kurz, direkt und ergebnisorientiert.', '**Gelb** will Möglichkeiten und Begeisterung. Sprich lebendig, mit Bildern und Beispielen.', '**Grün** will Sicherheit und Vertrauen. Sprich ruhig, geduldig und ohne Druck.', '**Blau** will Logik und Beweise. Sprich präzise, strukturiert und mit Fakten.'])}

Die Details zu jedem Typ stehen unter **Kundentypen**. Im kleinen Fenster wählst du den Typ im Gespräch und bekommst sofort die passenden Hinweise.`,
  },
  {
    titel: 'Die Sales Journey',
    kurz: 'Der Weg eines guten Gesprächs von der Vorbereitung bis zur Empfehlung.',
    text: `## Die zwanzig Stationen
${schritte(['Vorbereitung', 'Gesprächseröffnung', 'Rapport', 'Agenda', 'Discovery', 'Problem', 'Auswirkungen', 'Dringlichkeit', 'Zielbild', 'Qualifikation', 'Zusammenfassung', 'Solution Fit', 'Präsentation', 'Fragen und Einwände', 'Entscheidung', 'Next Step', 'Handover', 'Customer Success', 'Follow-up', 'Referral'])}

## Vorbereitung
Vor dem Gespräch weißt du:

${liste(['Wer ist der Kunde, was macht das Unternehmen, welche Rolle hat die Person?', 'Welche Probleme könnte es geben, und warum könnte unser Angebot relevant sein?', 'Welche Informationen fehlen noch?', 'Was wäre ein guter Ausgang des Gesprächs?', 'Was wären klare Ausschlusskriterien?'])}

Der Fehler: „Ich muss mein Produkt perfekt präsentieren.“ Besser: „Ich muss verstehen, ob dieser Kunde ein Problem hat, das wir sinnvoll lösen können.“

## Gesprächseröffnung
Du brauchst keine zehn Minuten Smalltalk, aber menschliche Verbindung. Ein guter Einstieg setzt den Rahmen, Beratung statt Druck:

„Danke, dass Sie sich die Zeit nehmen. Ich würde heute gerne erst verstehen, wo Sie aktuell stehen, was Sie erreichen möchten und wo die größten Herausforderungen liegen. Wenn ich am Ende glaube, dass wir sinnvoll helfen können, zeige ich Ihnen gerne, wie. Wenn ich glaube, dass wir nicht passen, sage ich Ihnen das genauso offen. Passt das für Sie?“

## Die Master-Formel
${schritte(['**Attract:** die richtigen Menschen erreichen', '**Qualify:** passt der Kunde grundsätzlich?', '**Discover:** wie ist die aktuelle Situation?', '**Diagnose:** was ist das echte Problem?', '**Impact:** was kostet das Problem?', '**Desire:** was möchte der Kunde stattdessen?', '**Urgency:** warum jetzt?', '**Fit:** passt unsere Lösung?', '**Value:** warum lohnt sich die Veränderung?', '**Present:** wie lösen wir genau dieses Problem?', '**Handle:** welche Fragen oder Risiken sind offen?', '**Decide:** ist der Kunde bereit?', '**Close:** was ist der nächste konkrete Schritt?', '**Onboard:** wie starten wir sauber?', '**Deliver:** was wurde versprochen?', '**Success:** hat der Kunde sein Ziel erreicht?', '**Expand:** was ist der nächste sinnvolle Schritt?', '**Refer:** würde der Kunde uns weiterempfehlen?'])}`,
  },
  {
    titel: 'Discovery: verstehen, bevor du präsentierst',
    kurz: 'Die Fragestruktur, die fünf Ebenen des Bedarfs und wie du Wert sichtbar machst.',
    text: `## Drei Stufen von Fragen
${liste(['Ein Anfänger fragt: „Was brauchen Sie?“', 'Ein guter Verkäufer fragt: „Was passiert aktuell?“', 'Ein herausragender Verkäufer fragt: „Was passiert aktuell, warum passiert es, was bedeutet es und was soll stattdessen passieren?“'])}

## Die Struktur
${schritte(['**Aktuelle Situation:** „Wie lösen Sie das aktuell?“ „Was funktioniert bereits gut?“', '**Problem:** „Wo stoßen Sie aktuell an Grenzen?“ „Was ist momentan die größte Herausforderung?“', '**Ursache:** „Warum glauben Sie, dass das passiert?“ „Was haben Sie bisher versucht?“', '**Auswirkung:** „Was bedeutet das für Ihr Team, Ihren Umsatz, Ihr Wachstum?“ „Wie viel Zeit kostet Sie das?“', '**Persönliche Auswirkung:** „Was bedeutet das für Sie persönlich?“', '**Dringlichkeit:** „Warum ist das gerade jetzt relevant?“ „Was passiert, wenn Sie das die nächsten sechs Monate nicht verändern?“'])}

Alle Fragen findest du im kleinen Fenster unter **Fragen**.

## Problem nicht erfinden, sondern entdecken
Du darfst dem Kunden kein Problem einreden. Du findest heraus, ob eines existiert.

Der Kunde sagt: „Wir bekommen zu wenig Leads.“ Nicht sofort: „Das kostet Sie wahrscheinlich 100.000 €.“ Sondern: „Was bedeutet ‚zu wenig‘ konkret?“ Er: „Wir brauchen 30 im Monat, bekommen aber nur 12.“ Du: „Was bedeutet diese Differenz für Sie?“ Er: „Wir erreichen unsere Umsatzziele nicht.“ Jetzt ist aus einem Symptom ein echtes Geschäftsproblem geworden.

## Die fünf Ebenen des Bedarfs
${schritte(['**Symptom:** „Zu wenig Leads.“', '**Ursache:** „Zu wenig qualifizierte Gespräche.“', '**Operative Auswirkung:** „Der Vertrieb hat zu wenig Pipeline.“', '**Wirtschaftliche Auswirkung:** „Das Umsatzwachstum bleibt hinter Plan.“', '**Persönliche Auswirkung:** „Der Geschäftsführer muss selbst Akquise machen und kann nicht führen.“'])}

Erst auf der fünften Ebene verstehst du den echten Bedarf.

## Die goldene Gesprächsregel
Frage, zuhören, vertiefen, spiegeln, zusammenfassen, nächste Frage. Nicht: Frage, Kunde antwortet, Verkäufer wartet nur darauf, selbst wieder zu reden.

Sagt der Kunde etwas Interessantes, gehst du nicht weiter, sondern vertiefst. Er: „Das kostet uns unglaublich viel Zeit.“ Du: „Was genau kostet dabei am meisten Zeit?“ Er: „Die manuelle Bearbeitung.“ Du: „Wie viel Zeit ungefähr?“ Er: „20 Stunden pro Woche.“ Du: „Was würde es für Sie bedeuten, wenn Sie diese 20 Stunden zurückbekommen?“ Hier entsteht Wert.

## Die 70/30-Regel
Der Kunde spricht mehr als du. Wenn du in der Discovery 80 Prozent der Zeit redest, läuft etwas falsch. Du bist dort, um zu verstehen, nicht um einen Vortrag zu halten.`,
  },
  {
    titel: 'Zielbild und Storyselling',
    kurz: 'Der Kunde beschreibt seine gewünschte Zukunft, und du erzählst Beispiele richtig.',
    text: `## Schmerz allein reicht nicht
Der Kunde braucht ein attraktives Zielbild. Fragen dafür:

${liste(['„Angenommen, wir sprechen in sechs Monaten wieder und das Problem ist gelöst. Was wäre dann anders?“', '„Was wäre das ideale Ergebnis?“', '„Woran würden Sie konkret merken, dass die Lösung funktioniert?“', '„Was könnten Sie dann tun, was heute nicht möglich ist?“'])}

Der Kunde beschreibt seine gewünschte Zukunft. Das ist Storyselling.

## Was Storyselling ist
Nicht: „Ich erzähle eine tolle Geschichte über unser Unternehmen.“ Sondern: Der Kunde erkennt sich selbst in einer Veränderungsgeschichte.

${schritte(['Heute', 'Problem', 'Konsequenz', 'Wunsch', 'Zielbild', 'Weg', 'Lösung'])}

Der Kunde ist der Held, du bist der Guide.

## Beispiele richtig einsetzen
Nicht: „Wir haben Kunde XY geholfen und 300 % Wachstum erzielt.“ Besser: „Ich erzähle Ihnen kurz von einem Unternehmen, das eine ähnliche Ausgangssituation hatte.“ Dann:

${schritte(['Ausgangssituation', 'Problem', 'Entscheidung', 'Veränderung', 'Ergebnis'])}

Danach gibst du die Geschichte zurück: „Was davon wäre für Ihre Situation relevant?“

Erzähle nur echte Beispiele. Keine erfundenen Kunden, keine erfundenen Zahlen.`,
  },
  {
    titel: 'Qualifikation',
    kurz: 'Neun Punkte, die du in jedem Gespräch prüfst, plus Budget und Entscheidungsweg.',
    text: `## Die neun Prüfpunkte
${schritte(['**Problem:** Gibt es ein echtes Problem?', '**Wunsch:** Will der Kunde es lösen?', '**Dringlichkeit:** Ist es jetzt relevant?', '**Solution Fit:** Können wir helfen?', '**Customer Fit:** Ist der Kunde für uns geeignet?', '**Budget:** Kann und will er investieren?', '**Entscheider:** Kann die Person entscheiden oder beeinflussen?', '**Zeitpunkt:** Wann soll etwas passieren?', '**Umsetzung:** Kann der Kunde die Lösung tatsächlich umsetzen?'])}

Geh diese Punkte nach jedem Gespräch im Kopf durch. Fehlt einer, ist das deine Frage fürs nächste Mal.

## Budget
Nicht aggressiv: „Was ist Ihr Budget?“ Besser:

${liste(['„Haben Sie für die Lösung dieses Problems bereits einen finanziellen Rahmen vorgesehen?“', '„Wenn wir feststellen, dass die Lösung wirtschaftlich sinnvoll ist: Wie würde eine Investitionsentscheidung bei Ihnen normalerweise aussehen?“'])}

Das Ziel ist nicht, den höchsten Preis herauszufinden. Das Ziel ist zu wissen, ob eine reale Kaufmöglichkeit besteht.

## Der Entscheidungsweg
${liste(['„Wie werden solche Entscheidungen bei Ihnen normalerweise getroffen?“', '„Wer ist an der Entscheidung beteiligt?“', '„Welche Kriterien sind für die Entscheidung wichtig?“', '„Was müsste intern geklärt werden?“'])}

Damit vermeidest du: „Ich dachte, Sie entscheiden.“ „Nein, das muss mein Geschäftsführer machen.“ Diese Information gehört früh ins Gespräch.`,
  },
  {
    titel: 'Von der Zusammenfassung zur Lösung',
    kurz: 'Zusammenfassen, sauber überleiten, nur Relevantes zeigen und Wert statt Preis verkaufen.',
    text: `## Erst zusammenfassen
Bevor du etwas zeigst: „Darf ich kurz zusammenfassen, ob ich Sie richtig verstanden habe?“

„Aktuell haben Sie X. Das führt zu Y. Besonders problematisch ist Z. Ihr Ziel wäre A. Und dabei wären Ihnen B und C wichtig. Habe ich das richtig verstanden?“

Sagt der Kunde Ja, seid ihr auf einer Linie.

## Der Übergang
Nicht: „Dann zeige ich Ihnen jetzt unser Produkt.“ Besser: „Auf Basis dessen, was Sie mir beschrieben haben, sehe ich drei Bereiche, an denen wir ansetzen müssten. Wenn Sie möchten, zeige ich Ihnen jetzt, wie wir genau diese drei Punkte lösen.“

Der Kunde hat dir die Gliederung selbst geliefert.

## Nur zeigen, was relevant ist
Zeige niemals alles. Für jede Funktion gilt die Kette:

${schritte(['**Funktion:** „Automatisierte Leadbewertung.“', '**Was sie tut:** „Das System bewertet eingehende Leads automatisch.“', '**Nutzen:** „Ihr Team muss weniger unqualifizierte Anfragen bearbeiten.“', '**Wirkung fürs Geschäft:** „Ihr Vertrieb konzentriert sich auf die Gespräche mit hoher Abschlusschance.“'])}

Nicht: „Wir haben X, Y und Z.“ Sondern: „Sie haben mir gesagt, dass X für Sie wichtig ist. Genau dafür haben wir Y entwickelt.“ Der Kunde soll immer verstehen, warum du ihm etwas erzählst.

## Wert statt Preis
Preis: „10.000 €.“ Wert: „Wenn wir Ihnen dadurch 50.000 € zusätzlichen Deckungsbeitrag ermöglichen, sieht die Rechnung anders aus.“

Keine erfundenen ROI-Zahlen. Nutze nur Zahlen, die du gemeinsam mit dem Kunden nachvollziehen kannst.

## Fragen zur Wirtschaftlichkeit
${liste(['„Was ist ein neuer Kunde für Sie wirtschaftlich wert?“', '„Wie viel Umsatz bringt ein durchschnittlicher Kunde?“', '„Wie viele zusätzliche Kunden wären nötig, damit sich die Investition lohnt?“', '„Was kostet Sie das Problem aktuell?“', '„Wie viele Stunden werden dadurch gebunden?“'])}`,
  },
  {
    titel: 'Einwände',
    kurz: 'Die Einwand-Formel in sieben Schritten und die drei häufigsten Fälle.',
    text: `## Einwandbehandlung beginnt vorher
Sie beginnt nicht beim Einwand, sondern in der Discovery. Je besser du Problem, Ziel, Auswirkungen, Priorität, Entscheidungsweg und Risiko verstehst, desto weniger Einwände entstehen später.

## Die Einwand-Formel
${schritte(['**Zuhören**', '**Nicht verteidigen**', '**Anerkennen**', '**Präzisieren:** nachfragen, was genau gemeint ist', '**Ursache finden**', '**Beantworten**', '**Prüfen:** ist der Punkt damit geklärt?'])}

## „Das ist zu teuer“
Du: „Verstehe. Wenn Sie sagen zu teuer: im Vergleich zu welcher Alternative?“ Kunde: „Zu dem, was wir bisher dafür ausgeben.“ Du: „Dann ist für Sie also entscheidend, ob der zusätzliche Invest genug Mehrwert bringt. Wenn wir gemeinsam feststellen, dass der Nutzen die Investition wirtschaftlich rechtfertigt: Wäre der Preis dann grundsätzlich noch ein Hindernis?“

Jetzt weißt du, ob der Preis wirklich das Problem ist.

## „Ich muss darüber nachdenken“
Nicht sofort abschließen wollen. Frag: „Natürlich. Was sind die Punkte, über die Sie noch nachdenken möchten?“ Oder: „Was fehlt Ihnen aktuell noch, um eine fundierte Entscheidung treffen zu können?“

## „Schicken Sie mir Informationen“
Nicht einfach: „Klar, mache ich.“ Sondern: „Gerne. Damit ich Ihnen nichts Unnötiges schicke: Welche Informationen wären für Ihre Entscheidung besonders relevant?“ Und dann: „Wenn Sie diese Informationen haben und sie Ihre Fragen beantworten: Wie würde der nächste Schritt aussehen?“

Alle Einwände mit Antworten findest du im **Sales Baum**, trainieren kannst du sie unter **Üben**.`,
  },
  {
    titel: 'Closing, nächster Schritt, Follow-up',
    kurz: 'Zur Entscheidung führen ohne Druck und nie ohne konkreten nächsten Schritt auflegen.',
    text: `## Was Closing ist
Closing bedeutet nicht „Wie zwinge ich jemanden zu einem Ja?“. Closing bedeutet: Ist der Kunde bereit und in der Lage, eine Entscheidung zu treffen?

Wenn Problem, Ziel und Wert klar sind, die Lösung passt, Vertrauen da ist, die Einwände geklärt sind und eine Entscheidung möglich ist, dann fragst du einfach:

„Ich glaube, wir haben jetzt ein gutes Bild davon, was Sie brauchen und wie wir Sie unterstützen können. Wäre der nächste Schritt für Sie, dass wir X gemeinsam starten?“

Einfach, direkt, ohne Manipulation.

## Der nächste Schritt
Jedes Gespräch endet mit einem klaren nächsten Schritt. Nicht: „Wir melden uns.“ Sondern: „Dann machen wir Folgendes: Sie schicken uns X bis Mittwoch, wir bereiten Y vor, und am Donnerstag um 14 Uhr besprechen wir gemeinsam die nächsten Schritte.“

Ein Verkaufsprozess ohne nächsten Schritt verliert seinen Schwung.

## Follow-up
Ein Follow-up liefert Mehrwert. Nicht: „Ich wollte nur mal nachfragen.“ Besser: „Wie besprochen habe ich Ihnen die drei Punkte zusammengefasst. Besonders relevant ist aus meiner Sicht X, weil …“

Follow-up ist Fortschritt, keine Belästigung.`,
  },
  {
    titel: 'Nach dem Abschluss',
    kurz: 'Übergabe, Kundenerfolg, Onboarding, Erweiterung und Empfehlungen.',
    text: `## After Sales beginnt vor dem Abschluss
Verkaufe nie etwas, das die Lieferung nicht halten kann. Du musst wissen: Was wird geliefert, wann, von wem, unter welchen Voraussetzungen? Was muss der Kunde tun? Was kann schiefgehen? Was wurde versprochen?

Der Kunde darf nach dem Kauf nie denken: „Das wurde mir aber anders verkauft.“

## Die perfekte Übergabe
${schritte(['Kunden begrüßen', 'Leistungsumfang bestätigen', 'Ziele festhalten', 'Ansprechpartner vorstellen', 'Zeitplan erklären', 'Verantwortlichkeiten klären', 'Kommunikationswege festlegen', 'Erfolgskriterien definieren', 'Erste konkrete Schritte festlegen'])}

Der Kunde soll denken: „Ich weiß genau, was jetzt passiert.“

## Kundenerfolg
Kundenerfolg heißt: Der Kunde erreicht das Ergebnis, wegen dem er gekauft hat. Nicht „Wir haben unsere Leistung geliefert“, sondern „Der Kunde hat seinen gewünschten Zustand erreicht“.

Ein gutes Onboarding senkt Unsicherheit, Kündigungen, Missverständnisse und Supportaufwand. Es erhöht Vertrauen, Nutzung, Ergebnisse und Treue.

## Die Reise nach dem Kauf
${liste(['**Tag 0:** Kauf', '**Tag 1:** Begrüßung und Übergabe', '**Tag 7:** erster Check-in', '**Tag 30:** erste Erfolgskontrolle', '**Tag 60:** Fortschrittsgespräch', '**Tag 90:** Rückblick aufs Geschäft'])}

Die zentrale Frage: „Erreicht der Kunde den Wert, für den er gekauft hat?“

## Erweitern und Empfehlungen
Erweitern heißt nicht „Was können wir noch verkaufen?“, sondern „Was braucht der Kunde als Nächstes, um sein Ziel weiter zu erreichen?“: „Sie haben jetzt X erreicht. Der nächste Engpass ist Y. Wollen wir uns anschauen, wie wir den ebenfalls lösen?“

Der beste Zeitpunkt für eine Empfehlung ist nicht direkt nach dem Kauf, sondern nach einem sichtbaren Erfolg: „Sie haben gerade X erreicht und gesagt, dass Sie damit sehr zufrieden sind. Kennen Sie jemanden, der vor einer ähnlichen Herausforderung steht?“ Erst Wert, dann Empfehlung.

## Vertrieb und Kundenbetreuung gehören zusammen
Der Vertrieb weiß, warum der Kunde gekauft hat. Die Kundenbetreuung weiß, ob er bekommen hat, was er wollte. Dieses Wissen muss zurück in den Vertrieb fließen.`,
  },
  {
    titel: 'Kennzahlen',
    kurz: 'Was du misst und warum eine hohe Abschlussquote allein nichts sagt.',
    text: `## Kennzahlen im Vertrieb
${liste(['Leads, Kontaktquote, Gesprächsquote', 'Erscheinensquote, Qualifizierungsquote, Angebotsquote', 'Abschlussquote, Dauer bis zum Abschluss, durchschnittliche Auftragsgröße', 'Umsatz und Marge'])}

## Kennzahlen im Kundenerfolg
${liste(['Aktivierung und Zeit bis zum ersten Nutzen', 'Erfolgsquote der Kunden', 'Bleibequote und Kündigungen', 'Erweiterungsumsatz', 'Empfehlungsquote und Zufriedenheit'])}

## Abschlussquote nie allein betrachten
Verkäufer A: 100 Gespräche, 40 Kunden, davon kündigen 20 schnell. Verkäufer B: 100 Gespräche, 20 Kunden, davon bleiben 18 langfristig. Verkäufer B kann wirtschaftlich der bessere sein.

Qualität im Verkauf schlägt die reine Abschlussquote.

## Die Qualitätskette
${schritte(['**Lead-Qualität:** Sind die richtigen Menschen im Funnel?', '**Qualifizierung:** Werden die richtigen Kunden erkannt?', '**Beratung:** Wird sauber beraten?', '**Abschluss:** Kaufen passende Kunden?', '**Lieferung:** Wird das Versprechen eingehalten?', '**Kundenerfolg:** Erreicht der Kunde sein Ziel?', '**Treue:** Bleibt der Kunde?', '**Empfehlung:** Empfiehlt er euch weiter?'])}`,
  },
  {
    titel: 'Haltung und Ethik',
    kurz: 'Was du nie tust, wer der beste Verkäufer ist und das Mantra zum Merken.',
    text: `## Das tust du nie
${liste(['künstliche Verknappung', 'erfundene Zahlen', 'falsche Versprechen', 'Manipulation', 'versteckte Kosten', 'absichtliche Verwirrung', 'psychologische Tricks gegen den Kunden'])}

## Das tust du immer
${liste(['Klarheit und Ehrlichkeit', 'Transparenz', 'gute Fragen', 'echte Beratung', 'klare Erwartungen', 'Verantwortung übernehmen'])}

Die Frage ist nicht „Wie bringe ich den Kunden dazu, Ja zu sagen?“. Die Frage ist: „Wie helfe ich ihm herauszufinden, ob Ja oder Nein die richtige Entscheidung ist?“

## Der beste Verkäufer ist nicht der beste Redner
Er hört zu, beobachtet, fragt, denkt, diagnostiziert, qualifiziert, erklärt, führt und begleitet. Er versucht nicht, besonders clever zu wirken. Er versucht, dem Kunden Klarheit zu geben.

## Das Mantra
${liste(['Ich verkaufe nicht das Produkt und keine Funktionen.', 'Ich dränge niemanden und manipuliere niemanden.', 'Ich verstehe zuerst, diagnostiziere und qualifiziere.', 'Ich finde den echten Bedarf und mache die Konsequenzen sichtbar.', 'Ich helfe dem Kunden, seine gewünschte Zukunft zu beschreiben.', 'Ich prüfe, ob unsere Lösung dafür geeignet ist, und erkläre nur, was relevant ist.', 'Ich beantworte offene Fragen und nehme Unsicherheit.', 'Ich führe zur Entscheidung und sage Nein, wenn wir nicht passen.', 'Mit der Unterschrift endet der Verkauf nicht. Dann beginnt unsere Verantwortung.'])}

Erfolg erzeugt Zufriedenheit. Zufriedenheit erzeugt Vertrauen. Vertrauen erzeugt Treue. Treue erzeugt Wachstum. Erfolg erzeugt Empfehlungen, und Empfehlungen erzeugen neue Kunden.

## Die eine Formel
Richtiger Kunde + echtes Problem + klares Ziel + Dringlichkeit + Solution Fit + Customer Fit + Vertrauen + klarer Wert + gute Entscheidungsführung + starker After Sales = viele Abschlüsse und langfristiger Kundenwert.

Nicht möglichst viele Menschen zum Kaufen bringen. Die richtigen erkennen, ihnen eine gute Entscheidung ermöglichen und sie so erfolgreich machen, dass sie freiwillig bleiben und andere mitbringen.`,
  },
];

// ---------- Leitprinzipien (Kurzfassung für den Vault) ----------

const leitprinzipien = `# Leitprinzipien

## Die sieben Grundsätze
${liste(['Diagnose vor Präsentation', 'Fragen vor Antworten', 'Kunde vor Produkt', 'Wert vor Preis', 'Fit vor Abschluss', 'Klarheit vor Druck', 'Kundenerfolg vor kurzfristigem Umsatz'])}

## Der Kunde ist der Held
In jedem Gespräch gibt es eine Hauptfigur, und das bist nicht du. Der Kunde hat ein Ziel und ein Hindernis. Du bist der Guide, der ihm das Werkzeug reicht.

- Sprich über sein Ziel, nicht über dein Produkt.
- Erkenne an, was er schon geschafft hat, bevor du etwas vorschlägst.
- Sag „damit können Sie …“ statt „unser System kann …“.
- Er entscheidet. Du hilfst ihm herauszufinden, ob Ja oder Nein richtig ist.

## Die Einwand-Formel
${schritte(['Zuhören', 'Nicht verteidigen', 'Anerkennen', 'Präzisieren', 'Ursache finden', 'Beantworten', 'Prüfen'])}

## Wann eine Geschichte hilft
Jeder Einwand im Baum ist markiert:

- **Muss** – der Einwand kommt aus Angst, Zweifel oder schlechter Erfahrung.
- **Kann** – eine kurze Geschichte macht die Antwort stärker.
- **Nein** – der Kunde will einen Fakt, einen Termin oder seine Ruhe.

Eine gute Geschichte: Ausgangssituation, Problem, Entscheidung, Veränderung, Ergebnis. Danach: „Was davon wäre für Ihre Situation relevant?“ Nur echte Beispiele.

## Das tust du nie
Künstliche Verknappung, erfundene Zahlen, falsche Versprechen, Manipulation, versteckte Kosten.

Mehr dazu im Playbook.
`;

// ---------- Fragen fürs Gespräch ----------

const fragen = [
  ['Aktuelle Situation', ['Wie lösen Sie das aktuell?', 'Wie sieht der Prozess heute aus?', 'Wer ist dafür verantwortlich?', 'Was funktioniert daran bereits gut?']],
  ['Problem', ['Wo stoßen Sie aktuell an Grenzen?', 'Was funktioniert nicht so, wie Sie es gerne hätten?', 'Was ist momentan die größte Herausforderung?']],
  ['Ursache', ['Warum glauben Sie, dass das passiert?', 'Was haben Sie bisher versucht?', 'Warum hat das bisher nicht so funktioniert, wie Sie es wollten?']],
  ['Auswirkung', ['Was bedeutet das für Ihr Team?', 'Was bedeutet das wirtschaftlich für Sie?', 'Wie viel Zeit kostet Sie das?', 'Was bedeutet das für Ihr Wachstum?']],
  ['Persönlich', ['Was bedeutet das für Sie persönlich?', 'Wovon hält Sie das momentan ab?', 'Was wäre für Sie anders, wenn das Problem gelöst wäre?']],
  ['Dringlichkeit', ['Warum ist das gerade jetzt relevant?', 'Was passiert, wenn Sie das die nächsten sechs Monate nicht verändern?', 'Bis wann möchten Sie das Thema lösen?']],
  ['Zielbild', ['Angenommen, wir sprechen in sechs Monaten wieder und das Problem ist gelöst: Was wäre dann anders?', 'Was wäre die ideale Lösung für Sie?', 'Woran würden Sie merken, dass sie funktioniert?', 'Was müsste passieren, damit Sie sagen: Das hat sich gelohnt?']],
  ['Entscheidung', ['Wer ist an der Entscheidung beteiligt?', 'Wie sieht Ihr Entscheidungsprozess aus?', 'Haben Sie dafür bereits einen finanziellen Rahmen vorgesehen?', 'Was ist Ihnen bei einem Anbieter besonders wichtig?']],
  ['Abschluss', ['Darf ich kurz zusammenfassen, ob ich Sie richtig verstanden habe?', 'Welche Fragen sind für Sie noch offen?', 'Was hält Sie aktuell noch von einer Entscheidung ab?', 'Was wäre der sinnvollste nächste Schritt?']],
];

// SPICED, MEDDIC und BANT als eigene Themen hinter der Discovery
fragen.push(...methoden.fragen);

const fragenText = ['# Fragen im Gespräch', '', 'Die Fragen aus dem Playbook, geordnet nach dem Ablauf der Discovery. Eine Frage pro Zeile.', 'Im kleinen Fenster hakst du unter „Fragen“ ab, was du gestellt hast.', '', ...fragen.flatMap(([bereich, l]) => ['## ' + bereich, ...l.map((f) => '- ' + f), ''])].join('\n');

// ---------- Kundentypen ----------

function typ(name, farbe, kurz, frage, will, saetze, sprechen, betonen, vermeiden, satz, schritt) {
  return {
    name,
    farbe,
    kurz,
    frage,
    abschnitte: {
      'Das will er': liste(will),
      'Typische Sätze': liste(saetze.map((s) => `„${s}“`)),
      'So sprichst du mit ihm': liste(sprechen),
      'Das betonst du': liste(betonen),
      'Das vermeidest du': liste(vermeiden),
      'Das kannst du sagen': satz,
      'So kommst du zum nächsten Schritt': schritt,
    },
  };
}

const archetypen = [
  typ(
    'Rot – Der Macher', 'rot', 'Schnell, direkt, will Ergebnisse', 'Was bringt mir das?',
    ['Ergebnisse', 'Geschwindigkeit', 'Kontrolle', 'Effizienz', 'Status und Wettbewerbsvorteile'],
    ['Was bringt mir das?', 'Wie schnell geht das?', 'Was kostet es?', 'Was ist das Ergebnis?'],
    ['Kurz und direkt', 'Klar und ergebnisorientiert', 'Das Ergebnis zuerst, die Details nur auf Nachfrage'],
    ['Ergebnis', 'Wirtschaftlichkeit', 'Geschwindigkeit', 'Kontrolle', 'Wahlmöglichkeiten'],
    ['Unnötigen Smalltalk', 'Lange Produktgeschichten', 'Unnötige Details'],
    '„Kurz gesagt: Damit bleibt bei Ihnen kein Angebot mehr liegen. Wollen Sie erst mit zwei Kollegen testen oder gleich mit dem ganzen Team starten?“',
    'Direkt fragen und zwei klare Möglichkeiten anbieten. Er entscheidet gern selbst und sofort.'
  ),
  typ(
    'Gelb – Der Visionär', 'gelb', 'Offen, begeistert, denkt in Möglichkeiten', 'Was ist möglich?',
    ['Möglichkeiten', 'Innovation', 'Begeisterung', 'Anerkennung', 'Wachstum und Wirkung nach außen'],
    ['Was wäre möglich?', 'Erzählen Sie mir mehr.', 'Was könnte man daraus machen?'],
    ['Lebendig und positiv', 'Mit Bildern und Geschichten', 'Die Zukunft ausmalen'],
    ['Zukunft', 'Möglichkeiten', 'Innovation', 'Geschichten und Beispiele'],
    ['Zu viele Tabellen', 'Unnötige technische Details', 'Starre Abläufe'],
    '„Stellen Sie sich vor, Ihr Team sieht morgens auf einen Blick, wen es heute anrufen sollte. Was würden Sie mit der gewonnenen Zeit anfangen?“',
    'Begeisterung ist noch keine Zusage. Einen festen Termin vereinbaren und alles kurz schriftlich zusammenfassen.'
  ),
  typ(
    'Grün – Der Beziehungsmensch', 'gruen', 'Ruhig, vorsichtig, braucht Vertrauen', 'Kann ich euch vertrauen?',
    ['Sicherheit', 'Vertrauen', 'Harmonie', 'Stabilität', 'Unterstützung und Vorhersehbarkeit'],
    ['Wie funktioniert die Umsetzung?', 'Wer unterstützt uns?', 'Was passiert, wenn etwas nicht funktioniert?', 'Müssen wir uns sofort entscheiden?'],
    ['Ruhig und geduldig', 'Vertrauensvoll und verständnisvoll', 'Schritt für Schritt erklären, was passiert'],
    ['Sicherheit', 'Den Ablauf', 'Betreuung', 'Referenzen und Beispiele', 'Langfristige Zusammenarbeit'],
    ['Druck', 'Künstliche Verknappung', 'Aggressive Abschlusstechniken'],
    '„Wir machen das in Ihrem Tempo. Zuerst nur zwei Kollegen, und ich begleite Sie die ersten Wochen. Was wäre für Ihr Team ein guter erster Schritt?“',
    'Kleine Schritte vorschlagen und Zeit lassen. Er sagt Ja, wenn er sich sicher fühlt.'
  ),
  typ(
    'Blau – Der Analyst', 'blau', 'Genau, sachlich, will Belege', 'Ist das wirklich richtig?',
    ['Logik', 'Genauigkeit', 'Qualität', 'Beweise und Daten', 'Sicherheit durch Fakten'],
    ['Wie genau funktioniert das?', 'Welche Daten belegen das?', 'Wie sieht der Prozess aus?', 'Was sind die genauen Kriterien?'],
    ['Präzise und strukturiert', 'Logisch und faktenbasiert', 'Ehrlich sagen, was du nicht weißt'],
    ['Zahlen und Daten', 'Abläufe und Spezifikationen', 'Beispiele mit Belegen', 'Wirtschaftlichkeit', 'Risiken'],
    ['Werbesprache', 'Übertreibungen', 'Ungenaue Aussagen'],
    '„Das weiß ich gerade nicht sicher. Ich möchte Ihnen keine falsche Zahl nennen. Ich kläre das und reiche es nach.“',
    'Offene Fragen sammeln, schriftlich beantworten und einen Termin nach seiner Prüfung vereinbaren.'
  ),
];

// ---------- Quiz ----------
// Die erste Antwort ist immer die richtige; gemischt wird beim Anzeigen.

const quiz = [
  ['Was ist das Ziel von Sales?', ['Menschen helfen, eine gute Entscheidung zu treffen', 'Möglichst viele Abschlüsse machen', 'Jeden Einwand widerlegen', 'Das Produkt perfekt präsentieren'], 'Sales heißt nicht überreden. Du hilfst dem Kunden, die für ihn richtige Entscheidung zu treffen.'],
  ['Was kommt zuerst?', ['Diagnose', 'Präsentation', 'Preis nennen', 'Abschluss versuchen'], 'Diagnose vor Präsentation: erst verstehen, dann zeigen.'],
  ['Wer ist der Held der Geschichte?', ['Der Kunde', 'Der Verkäufer', 'Das Produkt', 'Die Firma'], 'Der Kunde ist der Held, du bist der Guide.'],
  ['Wozu dient ein Sales Funnel?', ['Schnell herauszufinden, ob Kunde und Lösung zusammenpassen', 'Jeden Lead zum Kunden zu machen', 'Den Kunden unter Zeitdruck zu setzen', 'Möglichst viele Termine zu erzeugen'], 'Der Funnel ist ein Filter. Ziel ist die höchste Quote an passenden Kunden.'],
  ['Ein Kunde hat Budget, aber unrealistische Erwartungen. Was gilt?', ['Nicht jeder Umsatz ist guter Umsatz', 'Hauptsache, er kann zahlen', 'Erwartungen klären sich nach dem Kauf', 'Budget ist das wichtigste Kriterium'], 'Unrealistische Erwartungen sind ein Ausschlusskriterium. Ein falscher Kunde kostet Zeit, Geld und Ruf.'],
  ['Was ist der Unterschied zwischen Customer Fit und Solution Fit?', ['Passt der Kunde zu uns, und passt unsere Lösung zu ihm', 'Kundenzufriedenheit und Produktqualität', 'Preis und Leistung', 'Vertrieb und Kundenbetreuung'], 'Beides wird getrennt geprüft. Ein Kunde kann zu euch passen und trotzdem gerade nicht eure Lösung brauchen.'],
  ['Du merkst, dass eure Lösung nicht passt. Was tust du?', ['Es ehrlich sagen', 'Trotzdem verkaufen, vielleicht klappt es', 'Den Preis senken', 'Das Gespräch vertagen'], '„Ganz ehrlich: Ich glaube aktuell nicht, dass wir die beste Lösung für Sie sind.“ Das schafft langfristig Vertrauen.'],
  ['Welche Frage hat der rote Typ, der Macher, im Kopf?', ['Was bringt mir das?', 'Was ist möglich?', 'Kann ich euch vertrauen?', 'Ist das wirklich richtig?'], 'Rot will Ergebnisse, Tempo und Kontrolle.'],
  ['Wie sprichst du mit dem grünen Typ, dem Beziehungsmenschen?', ['Ruhig, geduldig, ohne Druck', 'Kurz und direkt', 'Mit vielen Zahlen und Tabellen', 'Mit großen Zukunftsbildern'], 'Grün braucht Sicherheit und Vertrauen. Druck und künstliche Verknappung zerstören beides.'],
  ['Der blaue Typ fragt nach einer Zahl, die du nicht sicher kennst. Was sagst du?', ['Dass du es nicht sicher weißt und es nachreichst', 'Eine ungefähre Zahl, die gut klingt', 'Dass das im Detail nicht wichtig ist', 'Dass er dir vertrauen kann'], 'Beim Analysten erzeugt eine ehrliche Lücke mehr Vertrauen als eine erfundene Antwort.'],
  ['Wozu dienen die vier Kundentypen?', ['Die eigene Kommunikation anzupassen', 'Kunden in feste Schubladen zu stecken', 'Schwächen des Kunden auszunutzen', 'Den Abschluss zu erzwingen'], 'Viele Menschen sind Mischtypen. Die Typen helfen dir, verständlicher zu sein, nicht zu manipulieren.'],
  ['Der Kunde sagt: „Wir bekommen zu wenig Leads.“ Was fragst du?', ['„Was bedeutet zu wenig konkret?“', '„Das kostet Sie sicher viel Umsatz, oder?“', '„Wollen Sie unsere Lösung sehen?“', '„Wie hoch ist Ihr Budget?“'], 'Problem nicht erfinden, sondern entdecken. Erst präzisieren, dann die Auswirkung erfragen.'],
  ['Welche ist die tiefste Ebene des Bedarfs?', ['Die persönliche Auswirkung', 'Das Symptom', 'Die Ursache', 'Die wirtschaftliche Auswirkung'], 'Symptom, Ursache, operative, wirtschaftliche und persönliche Auswirkung. Erst ganz unten verstehst du den echten Bedarf.'],
  ['Der Kunde sagt etwas Interessantes. Was tust du?', ['Vertiefen und nachfragen', 'Zur nächsten Frage auf der Liste gehen', 'Sofort die passende Funktion zeigen', 'Zustimmen und weiterreden'], 'Die goldene Gesprächsregel: Frage, zuhören, vertiefen, spiegeln, zusammenfassen, nächste Frage.'],
  ['Wer redet in der Discovery mehr?', ['Der Kunde', 'Der Verkäufer', 'Beide gleich viel', 'Wer mehr weiß'], 'Als Faustregel spricht der Kunde etwa 70 Prozent. Du bist dort, um zu verstehen.'],
  ['Was ist Storyselling?', ['Der Kunde erkennt sich in einer Veränderungsgeschichte wieder', 'Eine tolle Geschichte über die eigene Firma erzählen', 'Erfolgszahlen anderer Kunden aufzählen', 'Den Kunden mit Emotionen überzeugen'], 'Heute, Problem, Konsequenz, Wunsch, Zielbild, Weg, Lösung. Der Kunde ist der Held.'],
  ['Wie beendest du ein Kundenbeispiel?', ['„Was davon wäre für Ihre Situation relevant?“', '„Das können wir für Sie auch erreichen.“', '„Deshalb sollten Sie jetzt starten.“', '„Beeindruckend, oder?“'], 'Die Geschichte wird immer auf den Kunden zurückgeführt.'],
  ['Wie fragst du nach dem Budget?', ['„Haben Sie dafür bereits einen finanziellen Rahmen vorgesehen?“', '„Was ist Ihr Budget?“', '„Wie viel können Sie maximal ausgeben?“', 'Gar nicht, das klärt sich am Ende'], 'Ziel ist nicht der höchste Preis, sondern zu wissen, ob eine echte Kaufmöglichkeit besteht.'],
  ['Wann klärst du, wer an der Entscheidung beteiligt ist?', ['Möglichst früh', 'Nach dem Angebot', 'Kurz vor dem Abschluss', 'Nur wenn der Kunde zögert'], 'Sonst hörst du am Ende: „Das muss mein Geschäftsführer entscheiden.“'],
  ['Was tust du, bevor du die Lösung zeigst?', ['Zusammenfassen und bestätigen lassen', 'Den Preis nennen', 'Alle Funktionen aufzählen', 'Nach dem Budget fragen'], '„Darf ich kurz zusammenfassen, ob ich Sie richtig verstanden habe?“ Erst mit seinem Ja seid ihr auf einer Linie.'],
  ['Wie viel von eurem Angebot zeigst du?', ['Nur das, was für diesen Kunden relevant ist', 'Alles, damit er den vollen Umfang sieht', 'Die neuesten Funktionen', 'Das, was am meisten beeindruckt'], 'Für jede Funktion: Funktion, was sie tut, Nutzen, Wirkung fürs Geschäft. Und immer mit Bezug auf das, was er gesagt hat.'],
  ['Welche ROI-Zahlen darfst du nennen?', ['Nur die, die du mit dem Kunden gemeinsam nachvollziehen kannst', 'Durchschnittswerte, die gut klingen', 'Die besten Werte anderer Kunden', 'Geschätzte Zahlen, wenn du sie als Schätzung nennst'], 'Keine erfundenen Zahlen. Rechne mit den Zahlen des Kunden.'],
  ['Was ist der zweite Schritt der Einwand-Formel nach dem Zuhören?', ['Nicht verteidigen', 'Sofort beantworten', 'Den Preis erklären', 'Ein Gegenargument bringen'], 'Zuhören, nicht verteidigen, anerkennen, präzisieren, Ursache finden, beantworten, prüfen.'],
  ['Der Kunde sagt: „Das ist zu teuer.“ Deine erste Reaktion?', ['„Im Vergleich zu welcher Alternative?“', '„Wir sind jeden Cent wert.“', '„Ich kann Ihnen einen Rabatt anbieten.“', '„Andere zahlen das gerne.“'], 'Erst präzisieren. So findest du heraus, ob der Preis wirklich das Problem ist.'],
  ['Der Kunde sagt: „Ich muss darüber nachdenken.“ Was fragst du?', ['„Was fehlt Ihnen noch für eine fundierte Entscheidung?“', '„Was hält Sie davon ab, jetzt zu unterschreiben?“', '„Das Angebot gilt nur bis Freitag.“', '„Soll ich nächste Woche anrufen?“'], 'Nicht sofort abschließen wollen. Finde heraus, ob wirklich noch Informationen fehlen.'],
  ['Der Kunde sagt: „Schicken Sie mir Informationen.“ Was tust du?', ['Fragen, welche Informationen für seine Entscheidung wichtig sind', 'Sofort alles schicken', 'Sagen, dass ein Termin besser wäre', 'Das Gespräch beenden'], 'Und danach: „Wenn diese Informationen Ihre Fragen beantworten, wie würde der nächste Schritt aussehen?“'],
  ['Was bedeutet Closing?', ['Prüfen, ob der Kunde bereit und in der Lage ist zu entscheiden', 'Den Kunden zu einem Ja bringen', 'Den Vertrag so schnell wie möglich schicken', 'Die letzten Einwände wegargumentieren'], 'Wenn Problem, Ziel, Wert und Fit klar sind, fragst du einfach und direkt nach dem nächsten Schritt.'],
  ['Wie endet ein gutes Gespräch?', ['Mit einem konkreten nächsten Schritt samt Termin', 'Mit „Wir melden uns“', 'Mit dem Versand von Unterlagen', 'Mit einem Rabattangebot'], 'Ein Verkaufsprozess ohne nächsten Schritt verliert seinen Schwung.'],
  ['Was macht ein gutes Follow-up aus?', ['Es liefert Mehrwert und bringt den Prozess voran', '„Ich wollte nur mal nachfragen“', 'Es erinnert an die Frist', 'Es wiederholt das Angebot'], 'Follow-up ist Fortschritt, keine Belästigung.'],
  ['Wann beginnt After Sales?', ['Vor dem Abschluss', 'Mit der Unterschrift', 'Beim Onboarding', 'Nach der ersten Rechnung'], 'Verkaufe nie etwas, das die Lieferung nicht halten kann.'],
  ['Was heißt Kundenerfolg?', ['Der Kunde erreicht das Ergebnis, wegen dem er gekauft hat', 'Wir haben unsere Leistung geliefert', 'Der Kunde beschwert sich nicht', 'Der Kunde verlängert'], 'Entscheidend ist der gewünschte Zustand des Kunden, nicht die gelieferte Leistung.'],
  ['Wann fragst du nach einer Empfehlung?', ['Nach einem sichtbaren Erfolg des Kunden', 'Direkt nach dem Kauf', 'Im ersten Gespräch', 'Wenn der Umsatz fehlt'], 'Erst Wert, dann Empfehlung.'],
  ['Verkäufer A: 40 von 100 kaufen, 20 kündigen schnell. Verkäufer B: 20 von 100 kaufen, 18 bleiben. Wer ist besser?', ['B kann wirtschaftlich der bessere sein', 'A, wegen der höheren Abschlussquote', 'Beide gleich', 'Das lässt sich nicht sagen'], 'Qualität im Verkauf schlägt die reine Abschlussquote.'],
  ['Was davon ist erlaubt?', ['Ehrlich sagen, was die Lösung nicht kann', 'Künstliche Verknappung', 'Geschönte Zahlen', 'Kosten erst später nennen'], 'Klarheit, Ehrlichkeit und Transparenz. Keine Tricks gegen den Kunden.'],
  ['Mit welchem Gedanken gehst du ins Gespräch?', ['„Ich weiß noch nicht, ob ich diesen Kunden gewinnen möchte.“', '„Ich muss diesen Kunden gewinnen.“', '„Ich zeige ihm alles, was wir können.“', '„Ich darf keinen Fehler machen.“'], 'Deine Aufgabe ist herauszufinden, ob es passt. Wenn ja, führe ihn. Wenn nein, sag Nein.'],
  ['Ein schlechtes Ja oder ein gutes Nein?', ['Ein gutes Nein ist oft besser', 'Jedes Ja ist besser als ein Nein', 'Ein Nein ist immer ein Misserfolg', 'Das spielt keine Rolle'], 'Ein falscher Kunde kostet Zeit, Geld, Kapazität, Energie, Ruf, Support und Marge.'],
];

// Verkaufspsychologie kommt als letztes Kapitel dazu, damit die Nummern der
// bisherigen Kapitel-Dateien gleich bleiben.
kapitel.push(psychologie.kapitel, ...methoden.kapitel, ...netzwerk.kapitel);
quiz.push(...psychologie.quiz, ...methoden.quiz, ...netzwerk.quiz);

const quizText = [
  '# Quiz',
  '',
  'Fragen zum Playbook für den Bereich „Üben“. So ist eine Frage aufgebaut:',
  'Überschrift = Frage, [x] = richtige Antwort, [ ] = falsche Antworten, > = Erklärung.',
  '',
  ...quiz.flatMap(([frage, antworten, erklaerung]) => ['## ' + frage, ...antworten.map((a, i) => `- [${i === 0 ? 'x' : ' '}] ${a}`), '> ' + erklaerung, '']),
].join('\n');

module.exports = { kapitel, leitprinzipien, fragen, fragenText, archetypen, quiz, quizText };
