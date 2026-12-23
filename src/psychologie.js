// Verkaufspsychologie, so eingesetzt, wie es zum Playbook passt: Sie macht
// dem passenden Kunden die Entscheidung klar und leicht. Sie ersetzt keine
// Passung und dient nie dazu, jemanden gegen sein Interesse zu bewegen.
//
// Enthält: ein Playbook-Kapitel, zu jedem Einwand "Was dahinter steckt",
// und zusätzliche Quizfragen.

const liste = (l) => l.map((x) => '- ' + x).join('\n');
const schritte = (l) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');

const kapitel = {
  titel: 'Verkaufspsychologie: warum Menschen Ja sagen',
  kurz: 'Die Entscheidungskette und zehn Hebel, die dem passenden Kunden das Ja leicht machen.',
  text: `## Das Ziel
Ein Kunde kauft nicht, weil du gut redest. Er kauft, wenn für ihn selbst klar ist: Mein Problem ist echt, es kostet mich etwas, die Lösung passt, sie ist mehr wert als sie kostet, und das Risiko ist klein. Stehen diese Punkte, ist ein Ja die logische Folge. Dann wäre es für ihn unlogisch, nichts zu tun.

Deine Aufgabe ist, dass er diese Punkte **selbst ausspricht**. Was ein Mensch selbst sagt, glaubt er. Was du ihm sagst, prüft er.

## Die Entscheidungskette
${schritte([
  '**Problem:** Er hat sein Problem selbst benannt.',
  '**Kosten:** Er weiß, was es ihn kostet, in seinen Zahlen.',
  '**Ziel:** Er hat beschrieben, wie es sein soll.',
  '**Passung:** Er sagt selbst, dass die Lösung dazu passt.',
  '**Wert:** Der Wert ist für ihn größer als der Preis.',
  '**Risiko:** Das Risiko ist für ihn klein genug.',
  '**Schritt:** Es gibt einen leichten nächsten Schritt.',
])}

Im kleinen Fenster hakst du diese Kette unter **Wert** ab. Fehlt ein Glied, drängst du nicht, sondern fragst nach. Bricht die Kette, weil es wirklich nicht passt, ist ein ehrliches Nein die richtige Antwort.

## Zehn Hebel, ehrlich eingesetzt
${schritte([
  '**Was Nichtstun kostet.** Menschen wollen Verluste stärker vermeiden als Gewinne erzielen. Frag: „Was passiert, wenn Sie die nächsten sechs Monate nichts verändern?“ Die Zahl nennt der Kunde, nie du.',
  '**Kleine Jas.** Wer mehrmals zugestimmt hat, bleibt bei seiner Linie. Darum fasst du zusammen und fragst: „Habe ich das richtig verstanden?“',
  '**Eigene Worte.** Wiederhole seine Formulierungen. Er fühlt sich verstanden, und es ist seine Begründung, nicht deine.',
  '**Sein Zukunftsbild.** Wer sich das Ergebnis schon vorgestellt hat, will es nicht wieder hergeben. Frag: „Was wäre dann anders?“',
  '**Echte Beispiele.** Menschen orientieren sich an ähnlichen Menschen. Erzähle von einem Kunden in vergleichbarer Lage und gib zurück: „Was davon wäre für Sie relevant?“',
  '**Der Vergleich.** Ein Preis wirkt nur im Vergleich. Stell ihn neben die Kosten des Problems, nicht neben null.',
  '**Risiko herausnehmen.** Kleiner Start, Test, klare Betreuung. Je kleiner das Risiko, desto leichter das Ja.',
  '**Erst geben.** Wer im Gespräch schon Klarheit bekommen hat, vertraut eher. Hilf ihm, auch wenn er nicht kauft.',
  '**Ehrlichkeit als Stärke.** Wer eine Schwäche zugibt, dem glaubt man die Stärken. Sag offen, was die Lösung nicht kann.',
  '**Die Wahl einfach machen.** Zu viele Möglichkeiten lähmen. Biete höchstens zwei Wege an und einen konkreten nächsten Schritt mit Termin.',
])}

## Warum Menschen zögern
${liste([
  '**Gewohnheit:** Das Bekannte fühlt sich sicher an, auch wenn es Geld kostet. Mach die Kosten des Bekannten sichtbar.',
  '**Angst vor dem Fehler:** Ein falscher Kauf wiegt schwerer als eine verpasste Chance. Nimm Risiko heraus.',
  '**Druck erzeugt Gegendruck:** Wer sich gedrängt fühlt, sagt Nein, um frei zu bleiben. Lass ihm die Wahl.',
  '**Unklarheit:** Ein verwirrter Kunde kauft nicht. Zeig weniger, aber das Richtige.',
  '**Verantwortung:** Wer vor anderen geradestehen muss, braucht Argumente zum Weitergeben. Rüste ihn aus.',
])}

## Die Wert-Rechnung
Rechne mit den Zahlen des Kunden:

${schritte(['„Was ist ein neuer Kunde für Sie wert?“', '„Wie viele gehen Ihnen im Monat verloren, weil niemand nachfasst?“', 'Daraus ergibt sich, was das Problem im Monat kostet.', 'Daneben steht, was die Lösung im Monat kostet.', '„Ab wie vielen zusätzlichen Kunden hätte es sich für Sie gelohnt?“'])}

Im kleinen Fenster rechnet der Reiter **Wert** das für dich aus. Nenne nie eine Zahl, die nicht vom Kunden kommt.

## Wo die Grenze liegt
Psychologie macht eine gute Entscheidung leichter. Sie darf nie eine schlechte herbeiführen. Verboten bleiben künstliche Verknappung, erfundene Zahlen, falsche Versprechen und Druck. Der Test: Würdest du dem Kunden offen erklären, was du gerade tust und warum? Wenn ja, ist es Beratung. Wenn nein, ist es Manipulation.`,
};

// Was hinter einem Einwand psychologisch steckt und welcher Hebel hilft.
const DAHINTER = {
  'Kein Interesse': 'Ein Schutzreflex: Wer überrascht angerufen wird, wehrt ab, um frei zu bleiben. Druck verstärkt das. Was hilft: ihm die Wahl lassen und eine Frage zu seinem Alltag stellen.',
  'Keine Zeit': 'Er schützt seine Zeit, und das Thema hat noch keine Dringlichkeit für ihn. Was hilft: seine Zeit respektieren und ihm zwei Termine zur Wahl geben.',
  'Schicken Sie mir Unterlagen': 'Ein höflicher Ausweg, um nicht Nein sagen zu müssen. Was hilft: ein kleines Ja holen, indem er sagt, was für ihn wichtig wäre.',
  'Wir haben schon ein CRM': 'Er hat sich festgelegt und möchte seine Entscheidung nicht infrage stellen. Was hilft: seine Wahl anerkennen und ihn selbst sagen lassen, was er sich noch wünscht.',
  'Wir arbeiten mit Excel': 'Gewohnheit: Das Selbstgebaute fühlt sich sicher an, die versteckten Kosten sieht er nicht. Was hilft: ihn die Kosten selbst entdecken lassen, etwa bei Urlaub oder verlorenen Angeboten.',
  'KI brauchen wir nicht': 'Unbekanntes löst Misstrauen aus, und er fürchtet Kontrollverlust. Was hilft: vom Schlagwort weg zu einer konkreten Aufgabe, bei der er die Kontrolle behält.',
  'Zu teuer': 'Der Preis steht für ihn allein da, ohne Vergleich. Meist ist der Wert noch nicht klar, nicht der Preis zu hoch. Was hilft: den Vergleich klären und den Preis neben die Kosten des Problems stellen, mit seinen Zahlen.',
  'Kein Budget': 'Budget folgt Dringlichkeit. Für Wichtiges findet sich Geld, für Nettes nicht. Was hilft: klären, was Nichtstun kostet, und einen kleinen Start anbieten.',
  'Wechsel ist zu aufwendig': 'Die Angst vor dem Verlust (Chaos, Zeit) wiegt schwerer als der mögliche Gewinn. Was hilft: die Sorge konkret machen und das Risiko mit kleinen Schritten herausnehmen.',
  'Mein Team nimmt das nicht an': 'Eine schlechte Erfahrung prägt stärker als jedes Argument. Was hilft: die Erfahrung ernst nehmen, ein echtes Gegenbeispiel und die Skeptiker früh einbinden.',
  'Datenschutz bei KI': 'Er trägt Verantwortung und will sich absichern. Was hilft: belegbare Fakten, schriftlich. Ehrlichkeit bei Lücken schafft hier mehr Vertrauen als jede Zusicherung.',
  'Das muss ich intern abstimmen': 'Er muss vor anderen geradestehen und will keinen Fehler allein verantworten. Was hilft: seine eigene Meinung abholen und ihm Argumente zum Weitergeben mitgeben.',
  'Das muss ich mir überlegen': 'Angst vor der falschen Entscheidung. Ein Glied der Entscheidungskette fehlt noch. Was hilft: herausfinden, welches, statt auf den Abschluss zu drängen.',
  'Melden Sie sich später noch einmal': 'Aufschieben fühlt sich sicherer an als entscheiden. Was hilft: klären, was sich bis dahin ändert, und was das Warten bis dahin kostet.',
  'Woher haben Sie meine Nummer': 'Er fühlt seine Privatsphäre verletzt und prüft, ob er dir trauen kann. Was hilft: sofortige Ehrlichkeit und das Angebot, ihn zu streichen.',
  'Wir bekommen ständig solche Anrufe': 'Er hat dich in die Schublade „Verkäufer“ gesteckt. Was hilft: ihm recht geben und dich durch eine Frage statt eines Angebots unterscheiden.',
  'Ich bin nicht zuständig': 'Er will die Verantwortung nicht übernehmen. Was hilft: ihn als Helfer gewinnen, indem du um einen Namen bittest, statt ihn überzeugen zu wollen.',
  'Bei uns läuft alles gut': 'Zufriedenheit mit dem Bestehenden, und niemand gibt gern Schwächen zu. Was hilft: seinen Erfolg anerkennen und nach dem fragen, was trotzdem Nerven kostet.',
  'Wir sind zu klein dafür': 'Er sieht sich nicht als Zielgruppe. Was hilft: ein echtes Beispiel eines ebenso kleinen Betriebs, sonst nichts.',
  'Wir haben schlechte Erfahrungen gemacht': 'Wer einmal verloren hat, vermeidet das Risiko doppelt. Was hilft: zuhören, bis er alles erzählt hat, und dann genau diese Risiken herausnehmen.',
  'Wir entwickeln das selbst': 'Selbstgemachtes ist einem mehr wert als Gekauftes. Was hilft: die Leistung anerkennen und nach dem laufenden Aufwand fragen.',
  'Unsere Branche ist anders': 'Jeder hält seine Lage für besonders. Was hilft: sich die Besonderheit erklären lassen und ein Beispiel aus ähnlicher Lage, falls es eines gibt.',
  'Andere sind günstiger': 'Er hat einen Vergleichspreis im Kopf und prüft, ob du deinen wert bist. Was hilft: mit ihm klären, was er wirklich vergleicht, statt den Preis zu verteidigen.',
  'Gibt es einen Rabatt': 'Meist ein Kaufsignal: Er will das Gefühl, gut verhandelt zu haben. Was hilft: erst die Passung bestätigen lassen, dann über Umfang reden statt über Nachlass.',
  'Ich will erst testen': 'Er will das Risiko selbst prüfen. Das ist der stärkste Weg, weil er sich selbst überzeugt. Was hilft: ein Test mit klarem Ziel und Termin.',
  'Die Vertragslaufzeit ist zu lang': 'Angst, festzusitzen, falls es nicht passt. Was hilft: die konkrete Sorge erfragen und genau dieses Risiko absichern.',
  'Das ist zu kompliziert': 'Zu viel Auswahl und zu viele Details lähmen. Ein verwirrter Kunde kauft nicht. Was hilft: auf die eine Sache verkleinern, die er wirklich braucht.',
  'Gibt es Sie in einem Jahr noch': 'Er will nicht von jemandem abhängig werden, den er nicht kennt. Was hilft: Fakten und ein Ausweg, etwa dass er seine Daten jederzeit mitnehmen kann.',
  'Uns fehlt eine Funktion': 'Er hat ein festes Bild der Lösung im Kopf. Was hilft: nach dem Zweck dahinter fragen und ehrlich sagen, was geht und was nicht.',
  'Wir haben gerade etwas anderes eingeführt': 'Er steht zu seiner frischen Entscheidung und wird sie verteidigen. Was hilft: sie respektieren und später wiederkommen.',
  'Schicken Sie mir ein Angebot': 'Er will Kontrolle und etwas zum Vorzeigen. Was hilft: das Angebot auf ihn zuschneiden und einen Termin zum Durchgehen vereinbaren.',
  'Ich melde mich bei Ihnen': 'Er will das Tempo bestimmen und sich nicht festlegen. Was hilft: ihm das Tempo lassen und ihm das Erinnern abnehmen.',
  'Wir vergleichen noch Angebote': 'Er will die Entscheidung absichern, auch vor anderen. Was hilft: ihm helfen, seine eigenen Kriterien zu benennen.',
};

// Zusätzliche Formulierungen für die Einwände, bei denen ein Glied der
// Entscheidungskette (Kosten, Wert, Risiko) noch zu kurz kam.
const FOLGE = {
  'Zu teuer': [['Preis neben das Problem', 'Wenn Sie den Preis neben das stellen, was Ihnen heute an Anfragen verloren geht: Wie sehen Sie das Verhältnis?']],
  'Kein Budget': [['Was Nichtstun kostet', 'Was kostet es Sie, wenn das Thema ein weiteres Jahr liegen bleibt?']],
  'Wir arbeiten mit Excel': [['Kosten entdecken', 'Wie viele Anfragen gehen Ihnen schätzungsweise im Monat durch, weil niemand rechtzeitig nachfasst?']],
  'Wechsel ist zu aufwendig': [['Einmal gegen jeden Monat', 'Wenn Sie den einmaligen Aufwand neben das stellen, was heute jeden Monat liegen bleibt: Wie sehen Sie das Verhältnis?']],
  'Das muss ich mir überlegen': [
    ['Kette prüfen', 'Damit ich Sie richtig verstehe: Passt die Lösung grundsätzlich und es geht noch um einen bestimmten Punkt, oder sind Sie insgesamt unsicher?'],
    ['Risiko', 'Was müsste sichergestellt sein, damit Sie sich mit der Entscheidung wohlfühlen?'],
  ],
  'Melden Sie sich später noch einmal': [['Was Warten kostet', 'Was passiert in der Zwischenzeit mit den Anfragen, die heute liegen bleiben?']],
  'Bei uns läuft alles gut': [['Zukunftsbild', 'Wenn Sie eine Sache noch einfacher machen könnten: Welche wäre das, und was würde es Ihnen bringen?']],
  'Die Vertragslaufzeit ist zu lang': [['Risiko herausnehmen', 'Was müsste geregelt sein, damit die Laufzeit für Sie kein Risiko mehr ist?']],
};

const quiz = [
  ['Warum soll der Kunde die wichtigen Punkte selbst aussprechen?', ['Was er selbst sagt, glaubt er', 'Damit du weniger reden musst', 'Damit das Gespräch schneller geht', 'Weil es höflicher ist'], 'Was du sagst, prüft er. Was er selbst sagt, ist seine eigene Begründung.'],
  ['Wann ist ein Ja für den Kunden die logische Folge?', ['Wenn Problem, Kosten, Ziel, Passung, Wert, Risiko und nächster Schritt für ihn klar sind', 'Wenn er keine Einwände mehr nennt', 'Wenn der Preis niedrig genug ist', 'Wenn du oft genug nachgefragt hast'], 'Das ist die Entscheidungskette. Fehlt ein Glied, fragst du nach, statt zu drängen.'],
  ['Der Kunde zögert. Was ist meistens der Grund?', ['Ein Glied der Entscheidungskette fehlt noch', 'Er will einen Rabatt', 'Er hat kein Interesse', 'Du warst nicht überzeugend genug'], 'Finde heraus, welches Glied fehlt. Meist sind es die Kosten des Problems oder das Risiko.'],
  ['Woher kommt die Zahl für das, was das Problem kostet?', ['Vom Kunden', 'Aus deiner Erfahrung', 'Aus einem Branchendurchschnitt', 'Du schätzt großzügig'], 'Nur seine eigene Zahl überzeugt ihn. Und nur sie ist ehrlich.'],
  ['Wie machst du einen Preis verständlich?', ['Du stellst ihn neben die Kosten des Problems', 'Du nennst ihn möglichst spät', 'Du nennst zuerst einen höheren Preis', 'Du bietest sofort einen Nachlass an'], 'Ein Preis wirkt nur im Vergleich. Der ehrliche Vergleich sind die Kosten des Nichtstuns.'],
  ['Der Kunde fühlt sich gedrängt. Was passiert?', ['Er sagt Nein, um frei zu bleiben', 'Er entscheidet schneller', 'Er vertraut dir mehr', 'Nichts'], 'Druck erzeugt Gegendruck. Lass ihm die Wahl.'],
  ['Was macht dich glaubwürdiger?', ['Offen zu sagen, was die Lösung nicht kann', 'Auf jede Frage sofort eine Antwort zu haben', 'Möglichst viele Vorteile aufzuzählen', 'Den Wettbewerb zu kritisieren'], 'Wer eine Schwäche zugibt, dem glaubt man die Stärken.'],
  ['Woran erkennst du Manipulation?', ['Du würdest dem Kunden nicht offen erklären, was du gerade tust', 'Du stellst viele Fragen', 'Du nennst den Preis', 'Du erzählst ein Kundenbeispiel'], 'Der Test: Könntest du offen sagen, was du tust und warum? Dann ist es Beratung.'],
  ['Wie viele Möglichkeiten bietest du am Ende an?', ['Höchstens zwei und einen konkreten nächsten Schritt', 'So viele wie möglich', 'Keine, er soll selbst vorschlagen', 'Alle Pakete nacheinander'], 'Zu viel Auswahl lähmt. Mach die Wahl einfach.'],
  ['Die Kette bricht, weil die Lösung nicht passt. Was tust du?', ['Ehrlich Nein sagen', 'Den Preis senken', 'Mehr Funktionen zeigen', 'Später noch einmal anrufen und es erneut versuchen'], 'Psychologie macht eine gute Entscheidung leichter. Sie darf nie eine schlechte herbeiführen.'],
];

module.exports = { kapitel, DAHINTER, FOLGE, quiz };
