// Drei bekannte Qualifizierungs-Methoden, eingeordnet ins Playbook: SPICED
// (Winning by Design), MEDDIC und BANT. Je ein Kapitel, ein Thema im Reiter
// „Fragen“, Quizfragen und Fachbegriffe. Wie überall gilt: Zahlen kommen vom
// Kunden, und die Methode dient dem Verstehen, nicht dem Verhör.

const liste = (l) => l.map((x) => '- ' + x).join('\n');
const schritte = (l) => l.map((x, i) => `${i + 1}. ${x}`).join('\n');

const kapitel = [
  {
    titel: 'SPICED: Discovery in fünf Schritten',
    kurz: 'Situation, Pain, Impact, Critical Event, Decision: die Struktur von Winning by Design, um den Kunden wirklich zu verstehen.',
    text: `## Wozu SPICED da ist
SPICED gibt deiner Discovery einen roten Faden. Du verstehst der Reihe nach, wo der Kunde steht, was ihn drückt, was es ihn kostet, warum es jetzt wichtig ist und wie er entscheidet. Entwickelt hat die Methode Winning by Design.

## Die fünf Teile
${schritte([
  '**Situation:** Wie sieht es heute aus? Ablauf, Team, Werkzeuge. „Wie läuft das bei Ihnen heute, vom ersten Kontakt bis zum Abschluss?“',
  '**Pain:** Was funktioniert nicht? „Was davon kostet Sie am meisten Nerven?“',
  '**Impact:** Was bedeutet das in Zahlen und für ihn persönlich? „Was heißt das in Zeit, Umsatz oder verlorenen Kunden?“',
  '**Critical Event:** Gibt es ein Datum, bis zu dem sich etwas ändern muss, mit echten Folgen, wenn es verstreicht? „Was passiert, wenn das bis zum Jahresende nicht gelöst ist?“',
  '**Decision:** Wie wird entschieden, von wem, nach welchen Kriterien? „Wie entscheiden Sie so etwas, und wer ist dabei?“',
])}

## Critical Event ist kein Wunschtermin
„Wir wollen das bis Sommer haben“ ist ein Wunsch. Ein Critical Event hat Folgen: ein Vertrag läuft aus, eine Messe beginnt, ein neues Team startet, ein Ziel muss erreicht sein. Ohne Critical Event fehlt die Dringlichkeit, und Deals schlafen ein. Erfinde nie eins, frag danach.

## So nutzt du es
${liste(['Arbeite die Teile der Reihe nach ab, aber bleib im Gespräch, nicht im Formular.', 'Schreib die Worte des Kunden mit, nicht deine Übersetzung.', 'Impact und Critical Event sind die Teile, die Einsteiger am häufigsten auslassen. Genau sie machen aus Interesse eine Entscheidung.', 'Im kleinen Fenster findest du die Fragen unter **Fragen → SPICED**.'])}`,
  },
  {
    titel: 'MEDDIC: Ist der Deal wirklich gewinnbar?',
    kurz: 'Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion: sechs Punkte, mit denen du einen Deal ehrlich prüfst.',
    text: `## Wozu MEDDIC da ist
MEDDIC beantwortet eine Frage: Wissen wir genug, um diesen Deal zu gewinnen? Die Methode ist besonders hilfreich, wenn mehrere Menschen mitentscheiden. Fehlt ein Buchstabe, weißt du, wonach du als Nächstes fragen musst.

## Die sechs Buchstaben
${schritte([
  '**Metrics:** Der messbare Nutzen, in Zahlen des Kunden. „Woran würden Sie in Zahlen merken, dass es sich gelohnt hat?“',
  '**Economic Buyer:** Die Person, die das Geld wirklich freigibt. Oft nicht dein Gesprächspartner. „Wer gibt so eine Investition bei Ihnen am Ende frei?“',
  '**Decision Criteria:** Woran der Kunde die Lösungen misst. „Was muss eine Lösung unbedingt können, damit sie für Sie infrage kommt?“',
  '**Decision Process:** Wie und bis wann entschieden wird, Schritt für Schritt. „Welche Schritte gehen Sie bis zur Entscheidung, und bis wann?“',
  '**Identify Pain:** Das Problem, das wirklich drückt. „Welches Problem wollen Sie damit vor allem lösen?“',
  '**Champion:** Jemand beim Kunden, der Einfluss hat und sich intern aktiv für die Lösung einsetzt. „Wer hätte am meisten davon und würde das Thema intern vorantreiben?“',
])}

## Champion ist nicht gleich freundlicher Kontakt
Ein freundlicher Kontakt beantwortet deine Mails. Ein Champion hat Einfluss, will die Veränderung und setzt sich ein, wenn du nicht im Raum bist. Prüfe es: Würde er dich zum Economic Buyer bringen? Würde er dir sagen, wenn der Deal kippt?

## Die Erweiterung MEDDPICC
Manche Teams ergänzen zwei Punkte: **Paper Process** (Vertrag, Einkauf, Rechtsabteilung) und **Competition** (gegen wen oder was du antrittst, auch gegen „wir machen nichts“).

## So nutzt du es
${liste(['MEDDIC ist eine Prüfliste für dich, kein Fragebogen für den Kunden.', 'Metrics kommen immer vom Kunden. Nie eigene Zahlen einsetzen.', 'Fehlen Economic Buyer oder Champion, ist der Deal noch nicht sicher, egal wie gut das Gespräch lief.', 'Im kleinen Fenster findest du die Fragen unter **Fragen → MEDDIC**.'])}`,
  },
  {
    titel: 'BANT und welche Methode wann',
    kurz: 'Budget, Authority, Need, Timeline: der schnelle Filter, und ein Vergleich von BANT, SPICED und MEDDIC.',
    text: `## Was BANT ist
BANT ist die älteste der drei Methoden und stammt von IBM. Vier Punkte zeigen schnell, ob sich ein Lead lohnt:

${schritte([
  '**Budget:** Kann und will der Kunde investieren? „Haben Sie für die Lösung dieses Problems bereits einen finanziellen Rahmen vorgesehen?“',
  '**Authority:** Wer entscheidet? „Wer ist an so einer Entscheidung bei Ihnen beteiligt?“',
  '**Need:** Gibt es einen echten Bedarf? „Was soll sich durch eine neue Lösung ändern?“',
  '**Timeline:** Bis wann soll etwas passieren? „Bis wann möchten Sie das gelöst haben?“',
])}

## Die Reihenfolge im Gespräch
Auch wenn die Abkürzung mit Budget beginnt: Frag zuerst nach dem Bedarf. Wer im ersten Satz nach dem Budget fragt, klingt nach Verhör und bekommt eine Schutzantwort. Erst wenn der Kunde sein Problem beschrieben hat, sind Budget, Entscheider und Zeitpunkt natürliche Fragen.

## Welche Methode wann
| | Gut für | Stärke | Schwäche |
|---|---|---|---|
| **BANT** | Erstes Gespräch, schneller Filter | Einfach, schnell | Kratzt nur an der Oberfläche |
| **SPICED** | Discovery bei jedem Kunden | Versteht Problem, Kosten und Dringlichkeit | Braucht Zeit und gutes Zuhören |
| **MEDDIC** | Größere Deals mit mehreren Entscheidern | Zeigt, ob der Deal wirklich gewinnbar ist | Für kleine, schnelle Deals zu schwer |

Alle drei passen zu deinem Playbook: Diagnose vor Präsentation, Fit vor Abschluss. Sie überschneiden sich mit den neun Prüfpunkten der Qualifikation und der Entscheidungskette. Nimm die Methode, die dein Team nutzt, und nutze die anderen als Erinnerung, was du noch nicht weißt.

## So nutzt du es
${liste(['BANT im Erstgespräch im Hinterkopf, SPICED für die Discovery, MEDDIC vor einem Angebot an einen größeren Kunden.', 'Keine Methode ersetzt das Zuhören. Sie zeigen dir nur, welche Frage noch fehlt.', 'Im kleinen Fenster findest du die Fragen unter **Fragen → BANT**.'])}`,
  },
];

const fragen = [
  ['SPICED', ['Situation – Wie läuft das bei Ihnen heute, vom ersten Kontakt bis zum Abschluss?', 'Pain – Was davon kostet Sie am meisten Nerven?', 'Impact – Was heißt das in Zeit, Umsatz oder verlorenen Kunden?', 'Critical Event – Gibt es ein Datum, bis zu dem sich etwas ändern muss? Was passiert, wenn es verstreicht?', 'Decision – Wie entscheiden Sie so etwas, und wer ist dabei?']],
  ['MEDDIC', ['Metrics – Woran würden Sie in Zahlen merken, dass es sich gelohnt hat?', 'Economic Buyer – Wer gibt so eine Investition am Ende frei?', 'Decision Criteria – Was muss eine Lösung unbedingt können, damit sie infrage kommt?', 'Decision Process – Welche Schritte gehen Sie bis zur Entscheidung, und bis wann?', 'Identify Pain – Welches Problem wollen Sie damit vor allem lösen?', 'Champion – Wer hätte am meisten davon und würde das Thema intern vorantreiben?']],
  ['BANT', ['Need – Was soll sich durch eine neue Lösung ändern?', 'Budget – Haben Sie dafür bereits einen finanziellen Rahmen vorgesehen?', 'Authority – Wer ist an so einer Entscheidung beteiligt?', 'Timeline – Bis wann möchten Sie das gelöst haben?']],
];

// Für das Training unter „Üben“: jedes Framework mit seinen Teilen. Die
// Beispielfrage kommt aus den Fragen oben, damit beides gleich bleibt.
const BEDEUTUNG = {
  SPICED: ['Wie es heute aussieht: Ablauf, Team, Werkzeuge.', 'Was nicht funktioniert und den Kunden drückt.', 'Was das Problem in Zahlen und für ihn persönlich bedeutet.', 'Ein Datum mit echten Folgen, bis zu dem sich etwas ändern muss.', 'Wie, von wem und nach welchen Kriterien entschieden wird.'],
  MEDDIC: ['Der messbare Nutzen, in Zahlen des Kunden.', 'Die Person, die das Geld wirklich freigibt.', 'Woran der Kunde die Lösungen misst.', 'Wie und bis wann entschieden wird.', 'Das Problem, das wirklich drückt.', 'Jemand mit Einfluss, der sich intern für die Lösung einsetzt.'],
  // gleiche Reihenfolge wie die Fragen oben: Need, Budget, Authority, Timeline
  BANT: ['Ob es einen echten Bedarf gibt.', 'Ob der Kunde investieren kann und will.', 'Wer entscheidet oder mitentscheidet.', 'Bis wann etwas passieren soll.'],
};
const KURZ = { SPICED: 'Discovery in fünf Schritten', MEDDIC: 'Ist der Deal wirklich gewinnbar?', BANT: 'Der schnelle Filter' };

const rahmen = fragen.map(([name, liste]) => {
  const teile = liste.map((zeile, i) => {
    const [teil, frage] = zeile.split(' – ');
    return { name: teil, kuerzel: teil[0], bedeutung: BEDEUTUNG[name][i], frage };
  });
  // BANT steht in der Reihenfolge B, A, N, T, gefragt wird aber zuerst der Bedarf.
  if (name === 'BANT') teile.sort((a, b) => 'BANT'.indexOf(a.kuerzel) - 'BANT'.indexOf(b.kuerzel));
  return { name, kurz: KURZ[name], teile };
});

// Satzbausteine für die Übungsfragen. {f} Framework, {k} Buchstabe, {n} Stelle, {t} Teil.
const vorlagen = {
  buchstabe: 'Wofür steht das {k} in {f}?',
  buchstabeStelle: 'Wofür steht der {n}. Buchstabe in {f}, das {k}?',
  frage: 'Zu welchem Teil von {f} gehört diese Frage an den Kunden?',
  bedeutung: 'Was bedeutet {t} in {f}?',
  reihe: 'Was kommt in {f} nach {t}?',
  einwand: 'Der Kunde sagt: „{z}“ Welche Antwort passt am besten?',
  typ: 'Welcher Kundentyp sagt so etwas: „{s}“?',
  typErklaerung: 'Seine Frage im Kopf: „{q}“',
};

// Die erste Antwort ist immer die richtige.
const quiz = [
  ['Wofür steht das C in SPICED?', ['Critical Event: ein Datum mit echten Folgen, bis zu dem sich etwas ändern muss', 'Champion', 'Closing', 'Customer Fit'], 'Situation, Pain, Impact, Critical Event, Decision. Ohne Critical Event fehlt die Dringlichkeit.'],
  ['Was unterscheidet ein Critical Event von einem Wunschtermin?', ['Wenn es verstreicht, hat das echte Folgen', 'Es steht im Kalender', 'Du hast es vorgeschlagen', 'Es liegt im laufenden Quartal'], 'Ein auslaufender Vertrag oder ein Teamstart ist ein Critical Event. „Bis Sommer wäre schön“ ist ein Wunsch.'],
  ['In welcher Reihenfolge baut SPICED die Discovery auf?', ['Situation, Pain, Impact, Critical Event, Decision', 'Pain, Situation, Decision, Impact, Critical Event', 'Decision zuerst, dann die anderen', 'Impact, Pain, Situation, Decision, Critical Event'], 'Erst verstehen, wo der Kunde steht, dann was drückt, was es kostet, warum jetzt und wie entschieden wird.'],
  ['Was gehört bei SPICED zu Impact?', ['Was das Problem in Zeit, Geld oder Kunden kostet', 'Wie gut eure Lösung ist', 'Welche Funktionen der Kunde braucht', 'Wer entscheidet'], 'Impact macht aus einem Problem ein Geschäftsproblem, mit den Zahlen des Kunden.'],
  ['Wer ist bei MEDDIC der Economic Buyer?', ['Die Person, die das Geld wirklich freigibt', 'Dein erster Ansprechpartner', 'Der spätere Nutzer', 'Der Einkauf'], 'Oft ist es nicht die Person, mit der du sprichst. Frag früh danach.'],
  ['Was macht einen echten Champion aus?', ['Er hat Einfluss und setzt sich intern aktiv für die Lösung ein', 'Er antwortet schnell und ist freundlich', 'Er hat die Demo gebucht', 'Er mag das Produkt'], 'Ein Champion wirkt, wenn du nicht im Raum bist. Ein freundlicher Kontakt nicht unbedingt.'],
  ['Woher kommen die Metrics bei MEDDIC?', ['Vom Kunden, in seinen Zahlen', 'Aus Branchenstudien', 'Aus euren Erfolgsgeschichten', 'Du schätzt sie großzügig'], 'Nur Zahlen des Kunden überzeugen ihn, und nur sie sind ehrlich.'],
  ['Was ist der Unterschied zwischen Decision Criteria und Decision Process?', ['Kriterien sagen, woran entschieden wird, der Prozess, wie und bis wann', 'Es gibt keinen', 'Die Kriterien legt der Verkäufer fest', 'Der Prozess betrifft nur den Einkauf'], 'Beides fragst du getrennt ab. Wer nur eins kennt, wird im letzten Schritt überrascht.'],
  ['Dir fehlen Economic Buyer und Champion. Was heißt das?', ['Der Deal ist noch nicht sicher, frag gezielt nach', 'Der Deal ist verloren', 'Du kannst trotzdem fest mit dem Abschluss rechnen', 'Du solltest den Preis senken'], 'MEDDIC zeigt dir, was du noch nicht weißt. Genau danach fragst du als Nächstes.'],
  ['Wofür stehen die zwei zusätzlichen Buchstaben in MEDDPICC?', ['Paper Process und Competition', 'Price und Closing', 'Pain und Champion', 'Pipeline und Customer'], 'Der Weg durch Vertrag und Einkauf und die Frage, gegen wen oder was du antrittst.'],
  ['Wofür steht BANT?', ['Budget, Authority, Need, Timeline', 'Bedarf, Angebot, Nutzen, Termin', 'Budget, Abschluss, Nachfassen, Treue', 'Buyer, Agenda, Need, Trust'], 'BANT ist der schnelle Filter, ob sich ein Lead lohnt.'],
  ['Womit fängst du im Gespräch an, auch wenn BANT mit Budget beginnt?', ['Mit dem Bedarf', 'Mit dem Budget', 'Mit dem Zeitplan', 'Mit dem Preis'], 'Wer zuerst nach dem Budget fragt, klingt nach Verhör und bekommt eine Schutzantwort.'],
  ['Welche Methode passt am besten zu einem größeren Deal mit mehreren Entscheidern?', ['MEDDIC', 'BANT', 'Keine, da hilft nur Bauchgefühl', 'Immer die kürzeste'], 'MEDDIC zeigt, ob Economic Buyer, Champion und Entscheidungsweg wirklich bekannt sind.'],
  ['Was ist die Schwäche von BANT?', ['Es kratzt nur an der Oberfläche', 'Es ist zu kompliziert', 'Es braucht eine Software', 'Es gilt nur für große Firmen'], 'Für den ersten Filter gut, für echtes Verständnis braucht es SPICED oder die Discovery-Fragen.'],
];

const begriffe = [
  ['BANT', 'Budget, Authority, Need, Timeline. Schneller Filter, ob ein Lead Budget, Entscheider, Bedarf und einen Zeitpunkt hat.'],
  ['SPICED', 'Situation, Pain, Impact, Critical Event, Decision. Struktur für die Discovery, entwickelt von Winning by Design.'],
  ['MEDDIC', 'Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion. Prüfliste, ob ein Deal wirklich gewinnbar ist.'],
  ['Economic Buyer', 'Die Person, die das Budget wirklich freigibt. Oft nicht dein Gesprächspartner.'],
  ['Champion', 'Jemand beim Kunden mit Einfluss, der sich intern aktiv für eure Lösung einsetzt.'],
  ['Critical Event', 'Ein Ereignis mit Datum, bis zu dem sich etwas ändern muss, und mit echten Folgen, wenn es verstreicht.'],
  ['Decision Criteria', 'Die Kriterien, nach denen der Kunde die Lösungen vergleicht und entscheidet.'],
];

module.exports = { kapitel, fragen, quiz, begriffe, rahmen, vorlagen };
