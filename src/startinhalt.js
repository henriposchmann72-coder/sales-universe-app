// Startinhalt für einen neuen Vault: Gesprächsleitfaden und typische Einwände
// im Vertrieb eines CRM. Das allgemeine Sales-Wissen steht in playbook.js.
//
// Zwei Grundsätze ziehen sich durch alle Texte:
// 1. Der Kunde ist der Held, du bist der Wegbegleiter. Jede Antwort dreht sich
//    um sein Ziel, nicht um das Produkt.
// 2. Bei jedem Einwand steht, ob eine Geschichte hilft (muss / kann / nein).
//
// Alle Einwände starten als "entwurf", weil es Vorlagen sind. Produktfakten und
// echte Kundengeschichten stehen bewusst nicht drin, die gehören in Produkt.md.

const playbook = require('./playbook');
const psychologie = require('./psychologie');

// So ist ein Kundenbeispiel laut Playbook aufgebaut.
const GESCHICHTE_GERUEST = [
  '1. **Ausgangssituation** – „Ich erzähle Ihnen kurz von einem Unternehmen, das eine ähnliche Ausgangssituation hatte.“',
  '2. **Problem** – woran es dort gehakt hat.',
  '3. **Entscheidung** – wozu es sich entschieden hat.',
  '4. **Veränderung** – was danach anders lief.',
  '5. **Ergebnis** – was konkret dabei herauskam.',
  '6. **Zurückgeben** – „Was davon wäre für Ihre Situation relevant?“',
].join('\n');

const phasen = [
  {
    name: 'Gesprächseinstieg',
    abschnitte: {
      'Worum es geht': 'Du setzt den Rahmen: Beratung statt Druck. Der Kunde soll wissen, dass du erst verstehen willst und offen sagst, wenn ihr nicht zusammenpasst.',
      'So gehst du vor': '1. Kurz bedanken und eine menschliche Verbindung herstellen. Zehn Minuten Smalltalk braucht es nicht.\n2. Sagen, wie das Gespräch abläuft: erst verstehen, dann gegebenenfalls zeigen.\n3. Ankündigen, dass du auch offen sagst, wenn ihr nicht passt.\n4. Um Zustimmung bitten.',
      'Das kannst du sagen': '„Danke, dass Sie sich die Zeit nehmen. Ich würde heute gerne erst verstehen, wo Sie aktuell stehen, was Sie erreichen möchten und wo die größten Herausforderungen liegen. Wenn ich am Ende glaube, dass wir sinnvoll helfen können, zeige ich Ihnen gerne, wie. Wenn ich glaube, dass wir nicht passen, sage ich Ihnen das genauso offen. Passt das für Sie?“',
      'Bei Kaltanrufen': 'Name und Firma nennen, in einem Satz aus Sicht des Kunden sagen, warum du anrufst, und um zwei Minuten bitten: „Haben Sie zwei Minuten, damit ich herausfinde, ob das bei Ihnen überhaupt ein Thema ist?“',
      'Der Kunde ist der Held': 'Dein Gedanke vor dem Gespräch: „Ich weiß noch nicht, ob ich diesen Kunden gewinnen möchte.“ Sprich über seinen Alltag, nicht über dein Produkt.',
      Storytelling: 'Nein. Für eine Geschichte ist es zu früh, du kennst seine Situation noch nicht.',
    },
  },
  {
    name: 'Bedarf ermitteln',
    abschnitte: {
      'Worum es geht': 'Diagnose vor Präsentation. Du willst verstehen, was aktuell passiert, warum es passiert, was es bedeutet und was stattdessen passieren soll. Der Kunde redet etwa 70 Prozent der Zeit.',
      'So gehst du vor': '1. **Aktuelle Situation:** Wie lösen Sie das heute?\n2. **Problem:** Wo stoßen Sie an Grenzen?\n3. **Ursache:** Warum passiert das, was haben Sie versucht?\n4. **Auswirkung:** Was bedeutet das für Team, Umsatz, Zeit?\n5. **Persönlich:** Was bedeutet das für Sie selbst?\n6. **Dringlichkeit:** Warum gerade jetzt?\n7. **Zielbild:** Was wäre in sechs Monaten anders?\n8. **Entscheidung:** Wer ist beteiligt, gibt es einen Rahmen?',
      'Das kannst du fragen': '- „Wie lösen Sie das aktuell?“\n- „Wo stoßen Sie an Grenzen?“\n- „Was passiert, wenn Sie nichts verändern?“\n- „Was bedeutet das wirtschaftlich für Sie?“\n- „Woran würden Sie merken, dass die Lösung funktioniert?“\n\nAlle Fragen stehen im kleinen Fenster unter **Fragen**.',
      'Die goldene Regel': 'Frage, zuhören, vertiefen, spiegeln, zusammenfassen, nächste Frage. Sagt der Kunde etwas Interessantes, gehst du nicht weiter, sondern fragst nach: „Was genau kostet dabei am meisten Zeit?“',
      'Der Kunde ist der Held': 'Du redest ihm kein Problem ein, du findest heraus, ob eines existiert. Schreib seine Worte mit, du brauchst sie für die Zusammenfassung.',
      Storytelling: 'Die Geschichte erzählt hier der Kunde, auch die seiner gewünschten Zukunft. Du hörst zu und fragst nach.',
    },
  },
  {
    name: 'Angebot',
    abschnitte: {
      'Worum es geht': 'Du zeigst nur, was für diesen Kunden relevant ist, und verkaufst den Wert, nicht den Preis. Vorher fasst du zusammen und lässt dir das bestätigen.',
      'So gehst du vor': '1. **Zusammenfassen:** „Darf ich kurz zusammenfassen, ob ich Sie richtig verstanden habe?“\n2. **Überleiten:** „Ich sehe drei Bereiche, an denen wir ansetzen müssten.“\n3. **Zeigen:** pro Punkt die Kette Funktion, was sie tut, Nutzen, Wirkung fürs Geschäft.\n4. **Beispiel erzählen:** ein echtes, ähnliches Unternehmen.\n5. **Wert rechnen:** mit seinen Zahlen, nie mit erfundenen. Der Reiter „Wert“ im kleinen Fenster rechnet für dich.\n6. **Preis nennen** und zuhören.',
      'Das kannst du sagen': '„Aktuell haben Sie X. Das führt zu Y. Besonders problematisch ist Z. Ihr Ziel wäre A. Habe ich das richtig verstanden?“\n\n„Sie haben mir gesagt, dass X für Sie wichtig ist. Genau dafür haben wir Y entwickelt.“',
      'Der Kunde ist der Held': 'Nicht „Wir haben X, Y und Z“, sondern „damit können Sie …“. Der Kunde soll immer verstehen, warum du ihm etwas erzählst.',
      Storytelling: 'Muss. Ein echtes Beispiel eines ähnlichen Kunden überzeugt mehr als jede Funktionsliste.\n\n' + GESCHICHTE_GERUEST,
    },
  },
  {
    name: 'Entscheidung',
    abschnitte: {
      'Worum es geht': 'Closing heißt nicht, jemanden zu einem Ja zu zwingen. Du prüfst, ob der Kunde bereit und in der Lage ist zu entscheiden, und machst den nächsten Schritt konkret.',
      'So gehst du vor': '1. Die Entscheidungskette prüfen (Reiter „Wert“): Problem, Kosten, Ziel, Passung, Wert, Risiko, nächster Schritt. Steht jedes Glied, ist das Ja für ihn die logische Folge.\n2. Einfach und direkt nach dem nächsten Schritt fragen.\n3. Bei Zögern nicht drängen, sondern das fehlende Glied der Kette suchen und danach fragen.\n4. Immer mit einem konkreten Schritt samt Termin enden.\n5. Wenn es nicht passt: ehrlich Nein sagen.',
      'Das kannst du sagen': '„Ich glaube, wir haben jetzt ein gutes Bild davon, was Sie brauchen und wie wir Sie unterstützen können. Wäre der nächste Schritt für Sie, dass wir gemeinsam starten?“\n\n„Dann machen wir Folgendes: Sie schicken uns X bis Mittwoch, wir bereiten Y vor, und am Donnerstag um 14 Uhr besprechen wir die nächsten Schritte.“',
      'Der Kunde ist der Held': 'Er entscheidet. Deine Frage ist nicht „Wie bringe ich ihn zum Ja?“, sondern „Wie helfe ich ihm herauszufinden, ob Ja oder Nein richtig ist?“',
      Storytelling: 'Kann. Ein kurzes Bild vom Ergebnis hilft, künstlicher Druck nie.',
    },
  },
];

// Bewusst leer: die App speichert keine Kundentypen nach Branche. Die
// Kundentypen nach Persönlichkeit stehen in playbook.archetypen.
const kundentypen = [];

const leitprinzipien = playbook.leitprinzipien;


const produkt = `# Produkt

Diese Notiz ist die Faktenbasis für KI-Entwürfe. Die KI darf nur verwenden,
was hier steht. Je genauer du sie ausfüllst, desto besser werden die Entwürfe.

## Was ist das Produkt?
(ausfüllen: ein bis zwei Sätze)

## Für wen ist es gedacht?
(ausfüllen)

## Preise
- 50 € pro Seat und Monat
- Einstieg ab 200 € pro Monat
- (Laufzeit, Kündigungsfrist, Testphase: ausfüllen)

## Was die KI im Produkt konkret macht
(ausfüllen)

## Einrichtung und Wechsel
(ausfüllen: Datenimport, Dauer, Unterstützung)

## Datenschutz
(ausfüllen: Serverstandort, AV-Vertrag, was mit Kundendaten passiert)

## Belege
Echte Kundengeschichten, die du erzählen darfst. Pro Geschichte: wer, welches
Ziel, welches Hindernis, welcher Schritt, welches Ergebnis.
(ausfüllen)
`;

// Start-Glossar. Jeder ergänzt die Begriffe seines Bereichs selbst.
const begriffeText = require('./begriffe').startText('Fachbegriffe', 'Die wichtigsten Begriffe im Vertrieb, kurz erklärt. Unter „Fachbegriffe“ kannst du eigene hinzufügen, ändern und löschen.', [
  ['Lead', 'Ein möglicher Kunde, der Interesse gezeigt hat oder zur Zielgruppe gehört.'],
  ['Kaltakquise', 'Erster Kontakt zu jemandem, der dich noch nicht kennt.'],
  ['Discovery', 'Der Teil des Gesprächs, in dem du die Situation des Kunden verstehst, bevor du etwas zeigst.'],
  ['Qualifizierung', 'Prüfen, ob Kunde und Lösung zusammenpassen und ob eine echte Kaufmöglichkeit besteht.'],
  ['ICP', 'Ideal Customer Profile. Die Beschreibung des Kunden, der am besten zu euch passt.'],
  ['Pain Point', 'Das Problem, das den Kunden wirklich drückt und ihn Zeit, Geld oder Nerven kostet.'],
  ['Entscheider', 'Die Person, die am Ende Ja oder Nein sagen darf.'],
  ['Pipeline', 'Alle laufenden Verkaufschancen, geordnet nach ihrem Stand.'],
  ['Demo', 'Vorführung der Lösung, zugeschnitten auf das, was der Kunde vorher gesagt hat.'],
  ['Einwand', 'Ein Grund, den der Kunde nennt, warum er gerade nicht will.'],
  ['Closing', 'Der Moment, in dem du prüfst, ob der Kunde bereit ist zu entscheiden, und den nächsten Schritt vereinbarst.'],
  ['Follow-up', 'Nachfassen nach einem Gespräch, mit Mehrwert statt bloßem Nachfragen.'],
  ['Onboarding', 'Die ersten Wochen nach dem Kauf, in denen der Kunde startklar gemacht wird.'],
  ['Churn', 'Kunden, die kündigen. Die Churn-Rate ist ihr Anteil in einem Zeitraum.'],
  ['Upselling', 'Einem bestehenden Kunden etwas Größeres oder Zusätzliches anbieten, wenn es ihm weiterhilft.'],
  ['ROI', 'Return on Investment. Was der Kunde zurückbekommt im Verhältnis zu dem, was er ausgibt.'],
  ['CRM', 'Customer Relationship Management. Ein System, in dem Kontakte, Gespräche und Verkaufschancen festgehalten werden.'],
  ['Seat', 'Ein Nutzerplatz in einer Software. Abgerechnet wird oft pro Seat und Monat.'],
  ...require('./methoden').begriffe,
  ...require('./netzwerk').begriffe,
]);

const STORY_NEIN = (grund) => `**Nein.** ${grund}`;
const STORY = (wann, grund) => `**${wann === 'muss' ? 'Muss' : 'Kann'}.** ${grund}\n\n${GESCHICHTE_GERUEST}\n\nNur mit einem echten Beispiel erzählen.`;

function einwand(titel, zitat, aliases, phase, kategorie, a) {
  return {
    titel,
    zitat,
    aliases,
    phase,
    kategorie,
    kundentypen: [],
    storytelling: a.story[0],
    abschnitte: {
      'Ziel der Antwort': a.ziel,
      'Was dahinter steckt': psychologie.DAHINTER[titel] || '',
      Kernargumente: a.argumente.map((x, i) => `${i + 1}. **${x[0]}** – ${x[1]}`).join('\n'),
      Beispielantwort: a.antwort,
      Variationen: [...a.variationen, ...(psychologie.FOLGE[titel] || [])].map((v) => `- **${v[0]}:** ${v[1]}`).join('\n'),
      Geschichte: a.story[0] === 'nein' ? STORY_NEIN(a.story[1]) : STORY(a.story[0], a.story[1]),
      Hinweis: a.hinweis,
      'Ähnliche Einwände': (a.aehnlich || []).map((t) => `- [[${t}]]`).join('\n'),
    },
  };
}

const einwaende = [
  einwand('Kein Interesse', 'Danke, kein Interesse.', ['kein interesse', 'brauchen wir nicht', 'nicht interessiert', 'kein bedarf'], 'Gesprächseinstieg', 'Abwehr', {
    ziel: 'Der Kunde schützt seine Zeit, das ist sein gutes Recht. Du erkennst das an und findest mit einer einzigen Frage heraus, ob es ein echtes Nein ist.',
    argumente: [
      ['Sein Reflex ist berechtigt', 'Er weiß noch nicht, worum es geht. Das Nein gilt dem Anruf, nicht der Sache.'],
      ['Eine Frage zu seinem Alltag', 'Eine Frage über ihn öffnet eher als jedes Argument über dich.'],
      ['Er darf gehen', 'Wer ohne Druck auflegen darf, bleibt eher im Gespräch.'],
    ],
    antwort: 'Das verstehe ich, Sie haben mich ja auch nicht erwartet. Eine kurze Frage zu Ihnen, dann lasse ich Sie sofort in Ruhe: Wie behalten Sie aktuell den Überblick, welcher Interessent wann nachgefasst werden muss?',
    variationen: [
      ['Kurz', 'Verstanden. Darf ich eine Frage stellen, bevor ich auflege?'],
      ['Direkt', 'Kein Interesse am Thema generell, oder passt es nur gerade nicht?'],
    ],
    story: ['nein', 'Der Kunde hat dir noch keine Zeit geschenkt. Eine Geschichte wirkt jetzt aufdringlich.'],
    hinweis: 'Kommt der Satz ein zweites Mal: freundlich bedanken und beenden. Nicht drücken.',
    aehnlich: ['Keine Zeit', 'Schicken Sie mir Unterlagen'],
  }),
  einwand('Keine Zeit', 'Ich habe gerade keine Zeit.', ['keine zeit', 'gerade schlecht', 'bin im termin', 'ungünstig', 'passt gerade nicht'], 'Gesprächseinstieg', 'Abwehr', {
    ziel: 'Seine Zeit ist wertvoll, und du behandelst sie so. Du vereinbarst einen festen Termin, statt jetzt weiterzureden.',
    argumente: [
      ['Seine Zeit geht vor', 'Wer den Zeitdruck sofort akzeptiert, wird als angenehm erinnert.'],
      ['Er wählt den Termin', 'Zwei Vorschläge mit Uhrzeit sind leichter anzunehmen als „später“.'],
      ['Klare Dauer', '15 Minuten sind überschaubar und planbar.'],
    ],
    antwort: 'Kein Problem, dann halte ich Sie nicht auf. Wann passt es Ihnen besser für 15 Minuten: morgen Vormittag oder Donnerstag am Nachmittag?',
    variationen: [
      ['30 Sekunden', 'Geben Sie mir 30 Sekunden, dann entscheiden Sie, ob sich ein Termin für Sie lohnt?'],
      ['Per Mail', 'Soll ich Ihnen zwei Terminvorschläge schicken, dann wählen Sie in Ruhe?'],
    ],
    story: ['nein', 'Er hat keine Zeit. Alles, was länger als ein Satz ist, bestätigt ihn darin, aufzulegen.'],
    hinweis: 'Den Termin sofort eintragen und per Einladung bestätigen.',
    aehnlich: ['Kein Interesse', 'Melden Sie sich später noch einmal'],
  }),
  einwand('Schicken Sie mir Unterlagen', 'Schicken Sie mir einfach etwas zu.', ['unterlagen schicken', 'infos per mail', 'schicken sie was', 'mail senden', 'broschüre'], 'Gesprächseinstieg', 'Abwehr', {
    ziel: 'Der Kunde will selbst prüfen und entscheiden. Du hilfst ihm, indem er nur bekommt, was für ihn zählt, und ihr einen Termin dazu habt.',
    argumente: [
      ['Er bestimmt den Inhalt', 'Zwei Fragen sorgen dafür, dass er etwas Nützliches bekommt statt einer Broschüre.'],
      ['Termin dazu', 'Unterlagen ohne Termin enden im Postfach.'],
    ],
    antwort: 'Gerne. Damit ich Ihnen nichts Unnötiges schicke: Welche Informationen wären für Ihre Entscheidung besonders relevant?',
    variationen: [
      ['Nächster Schritt', 'Und wenn Sie diese Informationen haben und sie Ihre Fragen beantworten: Wie würde der nächste Schritt aussehen?'],
      ['Ehrlich', 'Mache ich. Ganz offen: Ist das ein höfliches Nein, oder schauen Sie wirklich rein?'],
    ],
    story: ['nein', 'Er will das Gespräch gerade beenden. Erst wenn er eine Frage beantwortet, lohnt sich mehr.'],
    hinweis: 'Oft ein höfliches Abwimmeln. Die Rückfrage zeigt schnell, ob echtes Interesse da ist.',
    aehnlich: ['Kein Interesse', 'Das muss ich mir überlegen'],
  }),
  einwand('Wir haben schon ein CRM', 'Wir haben bereits ein CRM.', ['haben schon crm', 'nutzen hubspot', 'nutzen salesforce', 'nutzen pipedrive', 'sind versorgt', 'haben ein system'], 'Bedarf ermitteln', 'Wettbewerb', {
    ziel: 'Der Kunde hat sich bereits gekümmert, das verdient Anerkennung. Du findest heraus, was er sich von seinem System noch wünscht.',
    argumente: [
      ['Er ist schon weiter als die meisten', 'Wer ein CRM hat, kennt den Wert und muss nicht überzeugt werden.'],
      ['Sein Wunsch zählt', 'Fast jeder hat zwei, drei Dinge, die im aktuellen System nerven. Die nennt er selbst.'],
      ['Seine Wahl respektieren', 'Den Anbieter hat er ausgesucht. Wer ihn angreift, greift den Kunden an.'],
    ],
    antwort: 'Das ist gut, dann haben Sie sich um das Thema schon gekümmert und wissen, was so ein System leisten soll. Wenn Sie an Ihrem jetzigen CRM eine Sache ändern könnten, welche wäre das?',
    variationen: [
      ['Mit Pflegeaufwand', 'Wie viel Zeit geht bei Ihnen pro Woche für das Pflegen der Daten drauf?'],
      ['Mit Nutzung', 'Wird es vom ganzen Team wirklich genutzt, oder pflegt es nur ein Teil?'],
    ],
    story: ['kann', 'Erst nachdem er eine Schwäche genannt hat. Dann hilft die Geschichte eines Kunden, der genau deshalb gewechselt ist.'],
    hinweis: 'Nie den Wettbewerber schlechtmachen.',
    aehnlich: ['Wechsel ist zu aufwendig', 'Wir arbeiten mit Excel'],
  }),
  einwand('Wir arbeiten mit Excel', 'Wir machen das mit Excel, das reicht uns.', ['excel reicht', 'machen das mit excel', 'tabelle reicht', 'outlook reicht', 'brauchen kein crm'], 'Bedarf ermitteln', 'Wettbewerb', {
    ziel: 'Der Kunde hat sich eine eigene Lösung gebaut, und sie hat ihn bis hierher getragen. Du lässt ihn selbst entdecken, wo sie an Grenzen kommt.',
    argumente: [
      ['Seine Lösung hat funktioniert', 'Erst anerkennen, dann fragen. Wer seine Tabelle belächelt, verliert ihn.'],
      ['Er findet die Lücke selbst', 'Fragen nach Urlaub und Nachfassen zeigen ihm, wo Anfragen verloren gehen.'],
      ['Wissen im Kopf', 'Fällt jemand aus, weiß niemand, wo ein Kunde steht.'],
    ],
    antwort: 'Viele starten so, und Sie sind damit ja offensichtlich weit gekommen. Woran merken Sie heute, dass bei einem Interessenten nachgefasst werden muss?',
    variationen: [
      ['Mit Urlaub', 'Was passiert mit den offenen Anfragen, wenn jemand zwei Wochen ausfällt?'],
      ['Mit Zahl', 'Wie viele Angebote sind im letzten Monat ohne Rückmeldung geblieben?'],
    ],
    story: ['muss', 'Er hält seine Lösung für ausreichend. Das ändert kein Argument, aber die Geschichte von jemandem, der genauso dachte.'],
    hinweis: 'Zahlen kommen vom Kunden, nicht von dir. Frag sie ab, statt welche zu behaupten.',
    aehnlich: ['Wir haben schon ein CRM', 'KI brauchen wir nicht'],
  }),
  einwand('KI brauchen wir nicht', 'Mit KI können wir nichts anfangen.', ['ki brauchen wir nicht', 'ki skeptisch', 'traue ki nicht', 'ki ist hype', 'ki macht fehler'], 'Bedarf ermitteln', 'Nutzen', {
    ziel: 'Seine Skepsis ist gesund. Du lässt das Schlagwort KI weg und sprichst über eine Arbeit, die ihm und seinem Team abgenommen wird.',
    argumente: [
      ['Er kauft Zeit, keine Technik', 'Über seine Aufgaben reden, nicht über KI.'],
      ['Er behält die Kontrolle', 'Die Sorge, dass eine Maschine Fehler macht, ernst nehmen statt wegreden.'],
    ],
    antwort: 'Die Skepsis teile ich bei vielem, was gerade als KI verkauft wird. Lassen Sie uns das Wort kurz weglassen: Welche Aufgabe rund um Ihre Kundenkontakte kostet Ihr Team am meisten Zeit?',
    variationen: [['Kurz', 'Verständlich. Was müsste so ein System können, damit es Ihnen wirklich Arbeit abnimmt?']],
    story: ['muss', 'KI ist für ihn abstrakt oder unheimlich. Ein konkretes Beispiel aus dem Alltag eines ähnlichen Betriebs macht es greifbar.'],
    hinweis: 'Konkrete KI-Funktionen nur nennen, wenn sie in Produkt.md stehen.',
    aehnlich: ['Datenschutz bei KI', 'Wir arbeiten mit Excel'],
  }),
  einwand('Zu teuer', 'Das ist uns aktuell zu teuer.', ['zu teuer', 'preis zu hoch', 'kostet zu viel', '50 euro zu viel', 'teuer'], 'Angebot', 'Preis', {
    ziel: 'Der Kunde achtet auf sein Geld, das spricht für ihn. Du findest heraus, womit er vergleicht, und rechnest mit seinen eigenen Zahlen.',
    argumente: [
      ['Sein Maßstab', 'Teuer ist immer teuer im Vergleich zu etwas. Dieses Etwas nennt er selbst.'],
      ['Sein Gewinn statt dein Preis', 'Was ist ihm ein neuer Kunde wert? Mit seiner Zahl rechnen, nicht mit deiner.'],
      ['Was Nichtstun kostet', 'Verlorene Anfragen kosten auch, nur steht es auf keiner Rechnung.'],
    ],
    antwort: 'Verstehe, und gut, dass Sie genau auf die Kosten schauen. Wenn Sie sagen zu teuer: im Vergleich zu welcher Alternative?',
    variationen: [
      ['Kurz', 'Zu teuer im Vergleich wozu?'],
      ['Mit seiner Rechnung', 'Was ist bei Ihnen ein einzelner neuer Kunde im Schnitt wert? Dann rechnen wir es kurz mit Ihren Zahlen durch.'],
      ['Prüfen', 'Wenn wir gemeinsam feststellen, dass der Nutzen die Investition wirtschaftlich rechtfertigt: Wäre der Preis dann grundsätzlich noch ein Hindernis?'],
      ['Bei starkem Widerstand', 'Angenommen, der Preis wäre kein Thema: Wäre es dann die richtige Lösung für Sie?'],
    ],
    story: ['muss', 'Beim Preis zählt der Beweis, dass es sich lohnt. Die Geschichte eines Kunden, bei dem es sich gerechnet hat, wirkt stärker als jede Rechnung von dir.'],
    hinweis: 'Erst klären, ob es wirklich am Preis liegt oder ob der Nutzen noch nicht klar ist. Keinen Rabatt anbieten, bevor das geklärt ist.',
    aehnlich: ['Kein Budget', 'Das muss ich mir überlegen'],
  }),
  einwand('Kein Budget', 'Dafür haben wir kein Budget.', ['kein budget', 'budget aufgebraucht', 'kein geld', 'nicht eingeplant', 'budget fehlt'], 'Angebot', 'Preis', {
    ziel: 'Der Kunde plant sein Geld verantwortungsvoll. Du klärst, ob wirklich kein Geld da ist oder ob das Thema nur noch keinen Platz in seiner Planung hat.',
    argumente: [
      ['Seine Prioritäten', 'Für Dringendes findet sich meist ein Weg. Die Frage ist, wie dringend es für ihn ist.'],
      ['Sein Zeitplan', 'Wann plant er das nächste Budget, und wer entscheidet mit?'],
      ['Kleiner Anfang', 'Ein Start mit wenigen Plätzen senkt die Hürde.'],
    ],
    antwort: 'Verstehe, das ist ein fairer Punkt. Ist das Budget in diesem Jahr komplett verplant, oder steht das Thema Kundenverwaltung bei Ihnen einfach noch nicht auf der Liste?',
    variationen: [
      ['Mit Zeitpunkt', 'Wann planen Sie das Budget für das nächste Quartal? Dann melde ich mich passend dazu.'],
      ['Mit kleinem Start', 'Was wäre, wenn Sie mit einem kleinen Team anfangen und erst erweitern, wenn es sich für Sie rechnet?'],
    ],
    story: ['kann', 'Wenn er grundsätzlich interessiert ist: die Geschichte eines Kunden, der klein angefangen hat.'],
    hinweis: 'Notieren, wer über das Budget entscheidet und wann geplant wird.',
    aehnlich: ['Zu teuer', 'Das muss ich intern abstimmen'],
  }),
  einwand('Wechsel ist zu aufwendig', 'Der Umstieg ist uns zu aufwendig.', ['wechsel zu aufwendig', 'umstieg aufwand', 'migration', 'daten umziehen', 'zu viel arbeit', 'keine kapazität'], 'Angebot', 'Aufwand & Risiko', {
    ziel: 'Der Kunde schützt sein Team vor Chaos. Du machst die Sorge konkret und zeigst für genau diesen Teil einen sicheren Weg.',
    argumente: [
      ['Seine Sorge ist berechtigt', 'Ein Wechsel im laufenden Betrieb ist ein Risiko. Das zuerst anerkennen.'],
      ['Er benennt den schwierigen Teil', '„Zu aufwendig“ ist meist eine Befürchtung, kein gemessener Aufwand.'],
      ['Kleine Schritte', 'Ein Team oder ein Ablauf zuerst nimmt ihm das Risiko.'],
    ],
    antwort: 'Die Sorge ist berechtigt, Sie wollen Ihr Team ja nicht mitten im Tagesgeschäft ausbremsen. Was stellen Sie sich am aufwendigsten vor: die Daten umzuziehen, das Team einzuarbeiten oder den laufenden Betrieb nicht zu stören?',
    variationen: [
      ['Kurz', 'Welcher Teil des Wechsels bereitet Ihnen am meisten Sorgen?'],
      ['Schrittweise', 'Wie wäre es, mit einem kleinen Team zu starten und den Rest erst danach umzuziehen?'],
    ],
    story: ['muss', 'Hinter dem Einwand steckt Angst vor Chaos. Die nimmt nur jemand, der den Wechsel schon hinter sich hat.'],
    hinweis: 'Zusagen zu Import und Einrichtung nur machen, wenn sie in Produkt.md stehen.',
    aehnlich: ['Wir haben schon ein CRM', 'Mein Team nimmt das nicht an'],
  }),
  einwand('Mein Team nimmt das nicht an', 'Meine Leute nutzen so etwas am Ende nicht.', ['team nutzt es nicht', 'mitarbeiter wollen nicht', 'akzeptanz', 'keiner pflegt das', 'leute machen nicht mit'], 'Angebot', 'Aufwand & Risiko', {
    ziel: 'Der Kunde kennt seine Leute und hat vermutlich schon ein System scheitern sehen. Du nimmst diese Erfahrung ernst und fragst, woran es lag.',
    argumente: [
      ['Seine Erfahrung zählt', 'Viele Systeme scheitern an der Pflege, nicht an der Technik. Er hat recht.'],
      ['Weniger tippen', 'Sein Team macht mit, wenn das System Arbeit abnimmt statt neue zu machen.'],
      ['Sein kritischster Kollege', 'Wer früh mitreden darf, trägt die Einführung mit.'],
    ],
    antwort: 'Das ist tatsächlich der häufigste Grund, warum solche Systeme scheitern, da liegen Sie richtig. Woran lag es beim letzten Mal, dass es nicht genutzt wurde?',
    variationen: [['Mit Einbindung', 'Wer aus Ihrem Team wäre der kritischste Tester? Den würde ich gern von Anfang an dazuholen.']],
    story: ['muss', 'Er hat eine schlechte Erfahrung gemacht. Dagegen hilft nur eine bessere Erfahrung von jemand anderem.'],
    hinweis: 'Gute Gelegenheit, einen Test mit zwei Anwendern vorzuschlagen.',
    aehnlich: ['Wechsel ist zu aufwendig', 'Wir haben schon ein CRM'],
  }),
  einwand('Datenschutz bei KI', 'Wie sieht es da mit dem Datenschutz aus?', ['datenschutz', 'dsgvo', 'kundendaten ki', 'wo liegen die daten', 'server', 'datensicherheit'], 'Angebot', 'Sicherheit & Risiken', {
    ziel: 'Der Kunde schützt die Daten seiner Kunden, das ist verantwortungsvoll. Du antwortest sachlich und versprichst nichts, was nicht belegt ist.',
    argumente: [
      ['Er denkt schon an die Einführung', 'Wer nach Datenschutz fragt, überlegt ernsthaft. Ein gutes Zeichen.'],
      ['Fakten für seine Prüfung', 'Serverstandort, Vertrag zur Auftragsverarbeitung, Umgang mit den Daten.'],
      ['Schriftlich für ihn', 'Was du nicht sicher weißt, lieferst du nach. Das schafft mehr Vertrauen als eine schnelle Antwort.'],
    ],
    antwort: 'Gute Frage, die sollte jeder stellen, der Kundendaten ernst nimmt. Welcher Punkt ist Ihnen am wichtigsten: wo die Daten liegen, wer darauf zugreifen kann, oder was die KI mit den Daten macht? Dann beantworte ich genau das und schicke es Ihnen schriftlich.',
    variationen: [['Wenn du es nicht weißt', 'Das möchte ich Ihnen nicht aus dem Kopf beantworten. Ich kläre es, und Sie bekommen es heute noch schriftlich.']],
    story: ['nein', 'Er will Fakten, die er prüfen kann. Eine Geschichte wirkt hier wie Ausweichen.'],
    hinweis: 'Niemals raten. Die Fakten gehören in Produkt.md, Abschnitt Datenschutz.',
    aehnlich: ['KI brauchen wir nicht', 'Das muss ich intern abstimmen'],
  }),
  einwand('Das muss ich intern abstimmen', 'Das muss ich erst mit meinem Geschäftspartner besprechen.', ['intern abstimmen', 'mit chef besprechen', 'geschäftsführung fragen', 'partner fragen', 'nicht allein entscheiden', 'mit dem team klären'], 'Entscheidung', 'Entscheider', {
    ziel: 'Der Kunde muss jetzt selbst überzeugen, nämlich seinen Partner. Du rüstest ihn dafür aus, damit er intern gut dasteht.',
    argumente: [
      ['Er wird zum Fürsprecher', 'Erst fragen, ob er selbst überzeugt ist. Nur dann setzt er sich intern ein.'],
      ['Die Frage seines Partners', 'Was wird der andere wissen wollen? Darauf bereitest du ihn vor.'],
      ['Gemeinsamer Termin', 'So muss er nicht alles nacherzählen und trägt das Risiko nicht allein.'],
    ],
    antwort: 'Das ist sinnvoll, so eine Entscheidung trifft man nicht allein. Wie stehen Sie selbst dazu: Würden Sie es empfehlen? Und was wird für Ihren Partner die wichtigste Frage sein?',
    variationen: [
      ['Mit Termin', 'Sollen wir einen kurzen Termin zu dritt machen? Dann müssen Sie nicht alles nacherzählen.'],
      ['Mit Zeitrahmen', 'Bis wann sprechen Sie miteinander? Dann melde ich mich am Tag danach.'],
    ],
    story: ['muss', 'Er braucht etwas, das er weitererzählen kann. Eine kurze Geschichte merkt er sich, eine Funktionsliste nicht.'],
    hinweis: 'Namen und Rolle des zweiten Entscheiders notieren. Immer einen konkreten Folgetermin vereinbaren.',
    aehnlich: ['Das muss ich mir überlegen', 'Kein Budget'],
  }),
  einwand('Das muss ich mir überlegen', 'Ich muss mir das noch einmal überlegen.', ['überlegen', 'drüber schlafen', 'bedenkzeit', 'nachdenken', 'noch nicht sicher'], 'Entscheidung', 'Zögern', {
    ziel: 'Der Kunde will eine gute Entscheidung treffen. Du hilfst ihm, den einen Punkt zu finden, der ihm noch fehlt.',
    argumente: [
      ['Seine Entscheidung, sein Tempo', 'Druck verlängert das Zögern.'],
      ['Sein offener Punkt', 'Hinter „überlegen“ steckt fast immer eine konkrete Frage.'],
      ['Ein fester nächster Schritt', 'Ohne Termin bleibt es beim Überlegen.'],
    ],
    antwort: 'Natürlich, das soll ja für Sie passen. Was sind die Punkte, über die Sie noch nachdenken möchten?',
    variationen: [
      ['Was fehlt', 'Was fehlt Ihnen aktuell noch, um eine fundierte Entscheidung treffen zu können?'],
      ['Mit Auswahl', 'Liegt es eher am Preis, am Aufwand oder daran, ob es wirklich zu Ihnen passt?'],
    ],
    story: ['kann', 'Erst wenn er den offenen Punkt genannt hat. Dann die Geschichte, die genau zu diesem Punkt passt.'],
    hinweis: 'Nennt der Kunde einen Punkt, ist das der echte Einwand. Dorthin im Baum wechseln.',
    aehnlich: ['Das muss ich intern abstimmen', 'Zu teuer'],
  }),
  einwand('Melden Sie sich später noch einmal', 'Rufen Sie in ein paar Monaten noch einmal an.', ['später melden', 'in ein paar monaten', 'nächstes jahr', 'nächstes quartal', 'gerade kein thema', 'andere prioritäten'], 'Entscheidung', 'Zögern', {
    ziel: 'Der Kunde hat gerade Wichtigeres vor, und das respektierst du. Du klärst, was sich bis dahin ändert, und vereinbarst einen festen Termin.',
    argumente: [
      ['Seine Prioritäten gehen vor', 'Erst anerkennen, dann fragen, was bis dahin anders sein wird.'],
      ['Sein Datum', 'Ein Kalendereintrag statt einer Absichtserklärung.'],
      ['Was Warten ihn kostet', 'Wenn das Problem heute besteht, kostet ihn jeder Monat.'],
    ],
    antwort: 'Mache ich gern, Sie haben gerade offenbar Wichtigeres auf dem Tisch. Damit ich zum richtigen Zeitpunkt anrufe: Was wird sich bis dahin bei Ihnen geändert haben?',
    variationen: [['Mit Termin', 'Einverstanden. Ich trage mir den 15. ein, passt Ihnen der Vormittag?']],
    story: ['kann', 'Kurz, wenn er offen wirkt: ein Kunde, der gewartet hat und es im Nachhinein früher gemacht hätte.'],
    hinweis: 'Folgetermin direkt eintragen. Den genannten Grund notieren und beim nächsten Anruf aufgreifen.',
    aehnlich: ['Keine Zeit', 'Das muss ich mir überlegen'],
  }),

  // ---- Erweiterung (Version 2) ----
  einwand('Woher haben Sie meine Nummer', 'Woher haben Sie eigentlich meine Nummer?', ['woher nummer', 'woher kontakt', 'wer hat ihnen die nummer gegeben', 'woher haben sie meine daten'], 'Gesprächseinstieg', 'Abwehr', {
    ziel: 'Der Kunde achtet auf seine Daten, das ist sein gutes Recht. Du antwortest ehrlich und kurz und lässt ihn entscheiden, ob er weiterreden will.',
    argumente: [
      ['Ehrlich und sofort', 'Eine klare Antwort ohne Zögern schafft Vertrauen.'],
      ['Er entscheidet', 'Das Angebot, die Nummer zu löschen, nimmt den Druck raus.'],
    ],
    antwort: 'Berechtigte Frage. Ihre Nummer steht öffentlich auf Ihrer Website, daher habe ich sie. Wenn Sie nicht angerufen werden möchten, streiche ich Sie sofort. Darf ich vorher in einem Satz sagen, warum ich mich melde?',
    variationen: [['Kurz', 'Von Ihrer Website. Soll ich Sie von der Liste nehmen, oder darf ich kurz sagen, worum es geht?']],
    story: ['nein', 'Er will eine ehrliche Auskunft. Alles andere wirkt wie Ablenkung.'],
    hinweis: 'Nur sagen, was stimmt. Wer gestrichen werden will, wird sofort gestrichen.',
    aehnlich: ['Kein Interesse', 'Wir bekommen ständig solche Anrufe'],
  }),
  einwand('Wir bekommen ständig solche Anrufe', 'Wir bekommen jeden Tag solche Anrufe.', ['ständig anrufe', 'schon wieder ein anruf', 'täglich anrufe', 'noch ein verkäufer', 'werbeanruf'], 'Gesprächseinstieg', 'Abwehr', {
    ziel: 'Der Kunde ist genervt, und das zu Recht. Du gibst ihm recht und unterscheidest dich, indem du fragst statt zu verkaufen.',
    argumente: [
      ['Ihm recht geben', 'Wer den Ärger anerkennt, ist schon anders als die anderen Anrufer.'],
      ['Eine Frage, kein Pitch', 'Er merkt am ersten Satz, ob du ihm etwas aufdrängen willst.'],
    ],
    antwort: 'Das glaube ich Ihnen sofort, das würde mich auch nerven. Ich will Ihnen nichts aufdrängen. Eine Frage, und Sie entscheiden, ob es sich lohnt: Geht bei Ihnen manchmal eine Anfrage unter, weil niemand nachgefasst hat?',
    variationen: [['Kurz', 'Verstehe ich. Dann nur eine Frage, und Sie sagen mir, ob ich auflegen soll?']],
    story: ['nein', 'Er ist genervt. Je kürzer du bist, desto besser.'],
    hinweis: 'Nicht rechtfertigen und nicht über andere Anrufer schimpfen.',
    aehnlich: ['Kein Interesse', 'Keine Zeit'],
  }),
  einwand('Ich bin nicht zuständig', 'Dafür bin ich nicht zuständig.', ['nicht zuständig', 'falscher ansprechpartner', 'macht ein kollege', 'da müssen sie jemand anderen fragen', 'nicht mein bereich'], 'Gesprächseinstieg', 'Entscheider', {
    ziel: 'Der Kunde hilft dir gerade, indem er dich nicht unnötig aufhält. Du bedankst dich und bittest ihn um den richtigen Namen.',
    argumente: [
      ['Er ist dein Türöffner', 'Wer freundlich bleibt, bekommt Namen und Durchwahl.'],
      ['Mit Empfehlung anrufen', '„Frau X hat mich an Sie verwiesen“ öffnet das nächste Gespräch.'],
    ],
    antwort: 'Danke, dass Sie das gleich sagen, das spart uns beiden Zeit. Wer kümmert sich bei Ihnen darum, wie Kundenanfragen nachverfolgt werden? Und darf ich sagen, dass Sie mich weitergeleitet haben?',
    variationen: [['Kurz', 'Danke. An wen wende ich mich da am besten?']],
    story: ['nein', 'Du brauchst hier nur einen Namen.'],
    hinweis: 'Namen, Rolle und wenn möglich Durchwahl notieren.',
    aehnlich: ['Das muss ich intern abstimmen', 'Keine Zeit'],
  }),
  einwand('Bei uns läuft alles gut', 'Bei uns läuft das eigentlich gut.', ['läuft alles gut', 'kein problem', 'sind zufrieden', 'funktioniert bei uns', 'brauchen nichts ändern'], 'Bedarf ermitteln', 'Nutzen', {
    ziel: 'Der Kunde ist stolz auf seinen Betrieb, und das darf er sein. Du fragst nach dem, was heute gut läuft, und lässt ihn selbst sehen, wo noch Luft ist.',
    argumente: [
      ['Erfolg anerkennen', 'Wer gut dasteht, will das hören, bevor er über Schwächen spricht.'],
      ['Er findet die Lücke selbst', 'Eine Frage nach dem besten und dem nervigsten Teil reicht.'],
    ],
    antwort: 'Das freut mich, das hört man nicht oft. Was läuft bei Ihnen besonders gut, wenn eine neue Anfrage reinkommt? Und gibt es einen Teil, der Sie trotzdem manchmal Nerven kostet?',
    variationen: [['Mit Wachstum', 'Schön. Was würde passieren, wenn nächsten Monat doppelt so viele Anfragen kämen?']],
    story: ['kann', 'Wenn er eine kleine Schwäche nennt: ein Kunde, bei dem es auch gut lief und der trotzdem etwas gewonnen hat.'],
    hinweis: 'Kein Problem einreden. Wenn wirklich alles passt, freundlich verabschieden.',
    aehnlich: ['Wir arbeiten mit Excel', 'Kein Interesse'],
  }),
  einwand('Wir sind zu klein dafür', 'Dafür sind wir zu klein.', ['zu klein', 'lohnt sich nicht für uns', 'nur drei leute', 'kleiner betrieb', 'das ist was für große'], 'Bedarf ermitteln', 'Nutzen', {
    ziel: 'Der Kunde hält sein Team schlank und will keinen Ballast. Du fragst, wie die Arbeit heute verteilt ist, statt Größe zu diskutieren.',
    argumente: [
      ['Klein heißt wenig Zeit', 'Gerade im kleinen Team fehlt die Stunde zum Nachfassen.'],
      ['Sein Maß', 'Er sagt selbst, ab wann sich etwas für ihn lohnt.'],
    ],
    antwort: 'Verstehe, Sie wollen sich nichts ans Bein binden, das mehr Arbeit macht als es spart. Wer kümmert sich bei Ihnen heute darum, dass kein Interessent vergessen wird?',
    variationen: [['Mit Maßstab', 'Ab wann würde sich so etwas für Sie lohnen: bei wie vielen Anfragen im Monat?']],
    story: ['muss', 'Er glaubt, das sei nur etwas für Große. Das widerlegt nur ein Beispiel von einem ebenso kleinen Betrieb.'],
    hinweis: 'Mindestgröße und Einstiegspreis stehen in Produkt.md. Nichts schönreden.',
    aehnlich: ['Zu teuer', 'Wir arbeiten mit Excel'],
  }),
  einwand('Wir haben schlechte Erfahrungen gemacht', 'Wir haben mit so etwas schlechte Erfahrungen gemacht.', ['schlechte erfahrungen', 'schon mal probiert', 'hat nicht funktioniert', 'reingefallen', 'enttäuscht worden'], 'Bedarf ermitteln', 'Aufwand & Risiko', {
    ziel: 'Der Kunde hat Lehrgeld bezahlt und ist deshalb vorsichtig. Du lässt ihn erzählen, was passiert ist, bevor du irgendetwas vorschlägst.',
    argumente: [
      ['Erst zuhören', 'Seine Geschichte zeigt dir genau, was er nie wieder erleben will.'],
      ['Nicht verteidigen', 'Wer sofort sagt „bei uns ist das anders“, klingt wie der letzte Anbieter.'],
    ],
    antwort: 'Das tut mir leid, dann ist Ihre Vorsicht absolut verständlich. Was ist damals passiert?',
    variationen: [['Danach', 'Was müsste diesmal anders sein, damit Sie sagen: Das war es wert?']],
    story: ['muss', 'Gegen eine schlechte Erfahrung hilft nur eine bessere von jemand anderem. Aber erst, nachdem er seine erzählt hat.'],
    hinweis: 'Lange zuhören. Seine Punkte mitschreiben und später Punkt für Punkt aufgreifen.',
    aehnlich: ['Mein Team nimmt das nicht an', 'Wechsel ist zu aufwendig'],
  }),
  einwand('Wir entwickeln das selbst', 'Das bauen wir uns selbst.', ['bauen wir selbst', 'eigene lösung', 'unsere it macht das', 'selbst programmieren', 'eigenentwicklung'], 'Bedarf ermitteln', 'Wettbewerb', {
    ziel: 'Der Kunde traut seinem Team viel zu, das spricht für ihn. Du fragst nach Aufwand und Pflege, damit er selbst abwägt.',
    argumente: [
      ['Sein Können anerkennen', 'Eine eigene Lösung ist eine Leistung, kein Fehler.'],
      ['Die versteckte Arbeit', 'Bauen ist der kleinere Teil, Pflege und Weiterentwicklung kommen jedes Jahr dazu.'],
    ],
    antwort: 'Respekt, das kann nicht jeder. Wie weit sind Sie damit, und wer kümmert sich darum, wenn derjenige mal ausfällt oder andere Projekte Vorrang haben?',
    variationen: [['Mit Zeit', 'Wie viel Zeit steckt Ihr Team im Monat in die Pflege, die dann woanders fehlt?']],
    story: ['kann', 'Ein Kunde, der selbst gebaut hat und später gewechselt ist, weil die Pflege zu viel wurde.'],
    hinweis: 'Die Eigenentwicklung nie abwerten.',
    aehnlich: ['Wir haben schon ein CRM', 'Wir arbeiten mit Excel'],
  }),
  einwand('Unsere Branche ist anders', 'Das passt nicht zu unserer Branche.', ['branche ist anders', 'bei uns speziell', 'passt nicht zu uns', 'wir sind ein sonderfall', 'funktioniert bei uns nicht'], 'Bedarf ermitteln', 'Nutzen', {
    ziel: 'Der Kunde kennt sein Geschäft besser als jeder andere. Du lässt dir erklären, was bei ihm besonders ist.',
    argumente: [
      ['Er ist der Fachmann', 'Wer fragt statt zu widersprechen, lernt die echten Anforderungen.'],
      ['Seine Besonderheit ernst nehmen', 'Erst wenn du sie verstanden hast, kannst du sagen, ob es passt.'],
    ],
    antwort: 'Das kann gut sein, Sie kennen Ihre Branche besser als ich. Was läuft bei Ihnen mit Kundenanfragen anders als anderswo?',
    variationen: [['Ehrlich', 'Erklären Sie es mir kurz? Dann sage ich Ihnen ehrlich, ob es passt oder nicht.']],
    story: ['muss', 'Nur ein Beispiel aus seiner oder einer ähnlichen Branche überzeugt ihn. Gibt es keines, sag das offen.'],
    hinweis: 'Wenn es wirklich nicht passt, sag es. Das bringt Empfehlungen.',
    aehnlich: ['Wir sind zu klein dafür', 'Bei uns läuft alles gut'],
  }),
  einwand('Andere sind günstiger', 'Das bekomme ich woanders günstiger.', ['woanders günstiger', 'konkurrenz billiger', 'anderes angebot günstiger', 'wettbewerber billiger', 'gibt es billiger'], 'Angebot', 'Preis', {
    ziel: 'Der Kunde vergleicht, und das ist klug. Du hilfst ihm, richtig zu vergleichen, statt den Preis zu verteidigen.',
    argumente: [
      ['Vergleichen ist richtig', 'Wer ihm das zugesteht, darf beim Vergleich helfen.'],
      ['Gleiches mit Gleichem', 'Er prüft selbst, ob das günstigere Angebot dasselbe löst.'],
    ],
    antwort: 'Gut, dass Sie vergleichen, das würde ich auch tun. Was ist Ihnen bei der Entscheidung am wichtigsten, außer dem Preis? Dann schauen wir, ob das andere Angebot das genauso abdeckt.',
    variationen: [
      ['Kurz', 'Was genau ist dort enthalten? Dann vergleichen wir es ehrlich.'],
      ['Wenn es wirklich passt', 'Wenn das andere Angebot alles abdeckt, was Sie brauchen, sollten Sie es nehmen. Was fehlt Ihnen dort noch?'],
    ],
    story: ['kann', 'Ein Kunde, der erst das Günstigere genommen hat und warum er gewechselt ist. Nur wenn es so jemanden wirklich gibt.'],
    hinweis: 'Den Wettbewerber nie schlechtmachen und keinen Preis nachlassen.',
    aehnlich: ['Zu teuer', 'Wir vergleichen noch Angebote'],
  }),
  einwand('Gibt es einen Rabatt', 'Können Sie am Preis noch etwas machen?', ['rabatt', 'nachlass', 'am preis was machen', 'sonderpreis', 'günstiger machen'], 'Angebot', 'Preis', {
    ziel: 'Der Kunde will ein gutes Geschäft machen und ist offenbar schon interessiert. Du klärst, was er wirklich braucht, bevor über Geld gesprochen wird.',
    argumente: [
      ['Kaufsignal', 'Wer nach Rabatt fragt, hat innerlich oft schon Ja gesagt.'],
      ['Umfang statt Preis', 'Weniger Plätze oder ein kleinerer Start senken die Kosten, ohne den Wert zu senken.'],
    ],
    antwort: 'Ich verstehe, dass Sie das bestmögliche Ergebnis wollen. Bevor wir über den Preis reden: Passt die Lösung sonst genau so, wie Sie sie brauchen, oder gibt es etwas, das Sie gar nicht benötigen?',
    variationen: [['Mit kleinem Start', 'Wir könnten mit weniger Plätzen starten. Wie viele Kollegen bräuchten es am Anfang wirklich?']],
    story: ['nein', 'Er will eine Zahl. Eine Geschichte wirkt hier wie Hinhalten.'],
    hinweis: 'Nur zusagen, was du zusagen darfst. Rabatte stehen, wenn überhaupt, in Produkt.md.',
    aehnlich: ['Zu teuer', 'Kein Budget'],
  }),
  einwand('Ich will erst testen', 'Kann ich das erst einmal testen?', ['erst testen', 'testphase', 'probeversion', 'ausprobieren', 'demo zugang'], 'Angebot', 'Aufwand & Risiko', {
    ziel: 'Der Kunde will sich selbst überzeugen, das ist der beste Weg. Du sorgst dafür, dass der Test ein klares Ziel hat.',
    argumente: [
      ['Er überzeugt sich selbst', 'Was er selbst erlebt, glaubt er mehr als jede Zusage.'],
      ['Test mit Ziel', 'Ohne Ziel verläuft ein Test im Sand.'],
    ],
    antwort: 'Gute Idee, so sehen Sie selbst, ob es Ihnen Arbeit abnimmt. Woran würden Sie nach zwei Wochen erkennen, dass es sich für Sie lohnt?',
    variationen: [['Mit Termin', 'Gern. Wann schauen wir gemeinsam auf das Ergebnis, damit der Test nicht im Alltag untergeht?']],
    story: ['kann', 'Kurz: wie ein anderer Kunde seinen Test aufgebaut hat.'],
    hinweis: 'Ob und wie lange getestet werden kann, steht in Produkt.md.',
    aehnlich: ['Das muss ich mir überlegen', 'Mein Team nimmt das nicht an'],
  }),
  einwand('Die Vertragslaufzeit ist zu lang', 'Ich will mich nicht so lange binden.', ['laufzeit zu lang', 'nicht binden', 'monatlich kündbar', 'kündigungsfrist', 'vertrag zu lang'], 'Angebot', 'Aufwand & Risiko', {
    ziel: 'Der Kunde will beweglich bleiben, das ist vernünftig. Du fragst, wovor genau er sich schützen will.',
    argumente: [
      ['Seine Freiheit', 'Die Sorge ist meist: Was, wenn es nicht funktioniert?'],
      ['Das eigentliche Risiko', 'Wenn klar ist, wovor er Angst hat, lässt sich genau das absichern.'],
    ],
    antwort: 'Das kann ich gut verstehen, niemand bindet sich gern blind. Was wäre Ihre größte Sorge, wenn Sie sich festlegen?',
    variationen: [['Mit Rahmen', 'Mit welcher Laufzeit würden Sie sich wohlfühlen?']],
    story: ['kann', 'Ein Kunde mit derselben Sorge und wie es für ihn ausging.'],
    hinweis: 'Laufzeit und Kündigungsfrist stehen in Produkt.md. Nichts versprechen, was dort nicht steht.',
    aehnlich: ['Ich will erst testen', 'Das muss ich mir überlegen'],
  }),
  einwand('Das ist zu kompliziert', 'Das ist mir zu kompliziert.', ['zu kompliziert', 'versteht keiner', 'zu viele funktionen', 'zu technisch', 'überfordert'], 'Angebot', 'Aufwand & Risiko', {
    ziel: 'Der Kunde will, dass es im Alltag einfach bleibt. Du fragst nach der einen Sache, die er wirklich braucht, und lässt den Rest weg.',
    argumente: [
      ['Er hat recht', 'Wenn es kompliziert wirkt, hast du zu viel gezeigt.'],
      ['Eine Sache', 'Mit einem einzigen Nutzen starten, alles andere später.'],
    ],
    antwort: 'Danke, dass Sie das so offen sagen, dann habe ich zu viel auf einmal gezeigt. Wenn es nur eine einzige Sache für Sie erledigen sollte: Welche wäre das?',
    variationen: [['Kurz', 'Was davon brauchen Sie wirklich, und was können wir weglassen?']],
    story: ['muss', 'Ein Kunde ohne Technik-Erfahrung, der es im Alltag nutzt, nimmt die Angst.'],
    hinweis: 'Danach nur noch über diese eine Sache sprechen.',
    aehnlich: ['Mein Team nimmt das nicht an', 'Wechsel ist zu aufwendig'],
  }),
  einwand('Gibt es Sie in einem Jahr noch', 'Wer sagt mir, dass es Sie in einem Jahr noch gibt?', ['gibt es sie noch', 'junges unternehmen', 'startup risiko', 'was wenn sie pleite gehen', 'kenne ihre firma nicht'], 'Angebot', 'Sicherheit & Risiken', {
    ziel: 'Der Kunde schützt sein Geschäft vor Abhängigkeit. Du antwortest mit Fakten und zeigst, wie er an seine Daten kommt.',
    argumente: [
      ['Berechtigte Vorsicht', 'Er vertraut dir seine Kundendaten an.'],
      ['Sein Ausweg', 'Wer weiß, dass er seine Daten jederzeit mitnehmen kann, entscheidet leichter.'],
    ],
    antwort: 'Die Frage ist völlig berechtigt, Sie vertrauen uns schließlich Ihre Kundendaten an. Was wäre Ihnen wichtig zu wissen, damit Sie sich sicher fühlen: wer hinter uns steht, oder wie Sie jederzeit an Ihre Daten kommen?',
    variationen: [['Wenn du es nicht weißt', 'Das beantworte ich Ihnen lieber schriftlich und genau. Sie haben es heute noch.']],
    story: ['nein', 'Er will Fakten und Sicherheiten, keine Erzählung.'],
    hinweis: 'Nur Fakten aus Produkt.md nennen. Nichts über die Firma behaupten, was du nicht belegen kannst.',
    aehnlich: ['Datenschutz bei KI', 'Die Vertragslaufzeit ist zu lang'],
  }),
  einwand('Uns fehlt eine Funktion', 'Das kann ja gar nicht, was wir brauchen.', ['funktion fehlt', 'kann das nicht', 'schnittstelle fehlt', 'brauchen integration', 'fehlt uns'], 'Angebot', 'Nutzen', {
    ziel: 'Der Kunde weiß genau, was er braucht, das macht es einfach. Du fragst, wofür er die Funktion braucht.',
    argumente: [
      ['Der Zweck dahinter', 'Oft lässt sich das Ziel auf einem anderen Weg erreichen.'],
      ['Ehrlichkeit', 'Wenn es nicht geht, sagst du es. Das schafft Vertrauen für später.'],
    ],
    antwort: 'Gut, dass Sie das so klar sagen. Wofür genau brauchen Sie das im Alltag? Dann kann ich Ihnen ehrlich sagen, ob es einen Weg gibt oder nicht.',
    variationen: [['Mit Gewicht', 'Wie wichtig ist das für Sie: unverzichtbar, oder wäre es schön zu haben?']],
    story: ['nein', 'Er fragt nach einer Funktion. Darauf gehört eine klare Antwort.'],
    hinweis: 'Nie eine Funktion zusagen, die nicht in Produkt.md steht.',
    aehnlich: ['Unsere Branche ist anders', 'Wir haben schon ein CRM'],
  }),
  einwand('Wir haben gerade etwas anderes eingeführt', 'Wir haben gerade erst ein anderes System eingeführt.', ['gerade eingeführt', 'gerade umgestellt', 'neues system gestartet', 'eben erst gewechselt', 'frisch entschieden'], 'Angebot', 'Wettbewerb', {
    ziel: 'Der Kunde hat gerade eine Entscheidung getroffen und will sie erst einmal leben. Du respektierst das und bleibst als Ansprechpartner in Erinnerung.',
    argumente: [
      ['Seine Entscheidung zählt', 'Wer sie infrage stellt, verliert ihn für immer.'],
      ['Später wiederkommen', 'Nach einigen Monaten weiß er, was ihm fehlt.'],
    ],
    antwort: 'Dann wünsche ich Ihnen erst einmal viel Erfolg damit, so eine Einführung ist Arbeit genug. Darf ich mich in einem halben Jahr melden und fragen, wie es läuft?',
    variationen: [['Mit Frage', 'Glückwunsch zur Entscheidung. Was war für Sie der wichtigste Grund dafür?']],
    story: ['nein', 'Jetzt ist nicht der Moment. Er hat sich gerade entschieden.'],
    hinweis: 'Termin für die Nachfrage eintragen.',
    aehnlich: ['Wir haben schon ein CRM', 'Melden Sie sich später noch einmal'],
  }),
  einwand('Schicken Sie mir ein Angebot', 'Schicken Sie mir einfach ein Angebot.', ['angebot schicken', 'schriftliches angebot', 'angebot per mail', 'machen sie mir ein angebot'], 'Entscheidung', 'Zögern', {
    ziel: 'Der Kunde will etwas Schriftliches in der Hand haben. Du sorgst dafür, dass das Angebot genau zu ihm passt und ihr darüber sprecht.',
    argumente: [
      ['Passgenau für ihn', 'Zwei Fragen machen aus einem Standardangebot sein Angebot.'],
      ['Gemeinsam durchgehen', 'Ein Termin verhindert, dass es ungelesen liegen bleibt.'],
    ],
    antwort: 'Sehr gern. Damit es genau zu Ihnen passt: Für wie viele Kollegen soll es sein, und was muss unbedingt drinstehen? Dann gehen wir es am Donnerstag zehn Minuten zusammen durch.',
    variationen: [['Kurz', 'Gern. Wann schauen wir kurz gemeinsam drauf, damit keine Frage offen bleibt?']],
    story: ['nein', 'Er will ein Dokument. Liefere es und vereinbare den Termin.'],
    hinweis: 'Angebot und Termin am selben Tag verschicken.',
    aehnlich: ['Schicken Sie mir Unterlagen', 'Das muss ich intern abstimmen'],
  }),
  einwand('Ich melde mich bei Ihnen', 'Ich melde mich dann bei Ihnen.', ['ich melde mich', 'ich rufe zurück', 'komme auf sie zu', 'wir melden uns'], 'Entscheidung', 'Zögern', {
    ziel: 'Der Kunde will das Tempo selbst bestimmen. Du lässt ihm das und nimmst ihm trotzdem die Arbeit ab, daran denken zu müssen.',
    argumente: [
      ['Sein Tempo', 'Kein Druck, aber ein leichter Vorschlag.'],
      ['Arbeit abnehmen', 'Er hat genug im Kopf. Du übernimmst das Erinnern.'],
    ],
    antwort: 'Sehr gern, ganz in Ihrem Tempo. Damit Sie nicht auch noch daran denken müssen: Darf ich mich nächsten Dienstag kurz melden, falls ich bis dahin nichts höre?',
    variationen: [['Mit Frage', 'Gern. Gibt es etwas, das Ihnen für die Entscheidung noch fehlt?']],
    story: ['nein', 'Das Gespräch ist für ihn beendet. Nur noch den nächsten Schritt klären.'],
    hinweis: 'Den genannten Tag eintragen und wirklich anrufen.',
    aehnlich: ['Das muss ich mir überlegen', 'Melden Sie sich später noch einmal'],
  }),
  einwand('Wir vergleichen noch Angebote', 'Wir schauen uns noch andere Anbieter an.', ['vergleichen noch', 'andere anbieter', 'mehrere angebote', 'holen angebote ein', 'noch in der auswahl'], 'Entscheidung', 'Wettbewerb', {
    ziel: 'Der Kunde entscheidet gründlich, das ist gut für alle. Du hilfst ihm, seine eigenen Kriterien klar zu bekommen.',
    argumente: [
      ['Gründlichkeit loben', 'Wer vergleicht, bleibt später eher dabei.'],
      ['Seine Kriterien', 'Er nennt selbst, worauf es ankommt. Daran misst er dann alle.'],
    ],
    antwort: 'Das ist genau richtig, so eine Entscheidung sollte man vergleichen. Welche drei Punkte sind für Sie am Ende ausschlaggebend?',
    variationen: [['Mit Zeitrahmen', 'Bis wann möchten Sie sich entschieden haben? Dann melde ich mich passend.']],
    story: ['kann', 'Ein Kunde, der auch verglichen hat, und woran er es am Ende festgemacht hat.'],
    hinweis: 'Seine Kriterien notieren und im Angebot genau darauf eingehen.',
    aehnlich: ['Andere sind günstiger', 'Schicken Sie mir ein Angebot'],
  }),
];

// Erhöhen, wenn sich Vorlagen ändern oder neue dazukommen: bestehende Vaults
// bekommen fehlende Notizen ergänzt und unveränderte Vorlagen aktualisiert.
// Vorher `node scripts/fassungen.js` ausführen, damit die bisherigen
// Fassungen als "unverändert" erkannt werden.
const VERSION = 12;

// Vorlagen früherer Versionen, die es so nicht mehr gibt. Liegen sie noch
// unverändert im Vault, werden sie beim Aktualisieren entfernt.
const ENTFERNT = ['Archetypen/Der Macher.md', 'Archetypen/Der Begeisterte.md', 'Archetypen/Der Beständige.md', 'Archetypen/Der Analytiker.md'];

// Text für den Abschnitt "Geschichte" eines Einwands.
const geschichteText = (wann, grund) => (wann === 'nein' ? STORY_NEIN(grund) : STORY(wann, grund));

// Startinhalt in der gewünschten Sprache. Version und Aufräumliste gelten
// für beide Sprachen.
function fuer(sprache) {
  if (sprache !== 'en') return module.exports;
  return { VERSION, ENTFERNT: [], ...require('./en/startinhalt') };
}

module.exports = {
  fuer,
  VERSION,
  ENTFERNT,
  phasen,
  kundentypen,
  produkt,
  leitprinzipien,
  archetypen: playbook.archetypen,
  kapitel: playbook.kapitel,
  fragenText: playbook.fragenText,
  quizText: playbook.quizText,
  begriffeText,
  vokabelnText: require('./vokabeln').startText('Startup-Vokabeln', 'Die wichtigsten Begriffe aus der Startup-Welt, in eigenen Worten erklärt. Die Liste der Begriffe folgt dem Startup-Glossar von munich-startup.de. Unter „Üben“ → „Vokabeln“ lernst du sie wie mit Karteikarten. Du kannst hier Begriffe ändern oder ergänzen; jede Zeile „Gebiet:“ ordnet einen Begriff einem Stapel zu.', require('./vokabelliste')),
  methoden: require('./methoden'),
  netzwerk: require('./netzwerk'),
  einwaende,
  geschichteText,
};
