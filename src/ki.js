// KI-Anbindung (Claude API). Zwei Aufgaben:
// 1. frage():   im Gespräch, schnell. Nur wenn die lokale Suche nichts findet.
// 2. erzeuge(): außerhalb des Gesprächs. Aus einem Satz des Kunden wird ein
//               vollständiger Einwand mit Antwort.
// Gesendet werden nur der getippte Text, die Einwand-Titel und Produkt.md.

const STANDARD_MODELL = 'claude-haiku-4-5-20251001';
const AUTOR_MODELL = 'claude-sonnet-5-5';
const STANDARD_TIMEOUT_MS = 4000;
const AUTOR_TIMEOUT_MS = 45000;

// Gilt für jede Antwort, die die KI formuliert.
const HELD = [
  'Grundsatz für jede Antwort: Der Kunde ist der Held, der Vertriebsmitarbeiter nur der Wegbegleiter, der es ihm leichter macht.',
  '- Erkenne zuerst an, was am Einwand des Kunden berechtigt ist oder was er schon richtig macht.',
  '- Sprich über sein Ziel und seinen Alltag, nicht über das Produkt. Schreibe „damit können Sie …“, nie „unser System kann …“.',
  '- Der Kunde soll selbst auf die Idee kommen. Überrede nicht und liefere keine fertige Lösung, sondern ende mit einer offenen Frage, durch die er die Antwort selbst findet.',
  '- Keine Argumentliste, kein Druck, kein Rabatt, keine Behauptung, was der Kunde braucht.',
  'Halte dich an die Einwand-Formel: zuhören, nicht verteidigen, anerkennen, präzisieren (nachfragen, was genau gemeint ist), Ursache finden, beantworten, prüfen.',
  'Verkaufspsychologie nur ehrlich: Der Kunde soll Problem, Kosten des Nichtstuns, Ziel und Wert selbst aussprechen. Frage danach, statt es zu behaupten. Zahlen nennt nur der Kunde.',
  'Niemals: künstliche Verknappung, erfundene Zahlen, falsche Versprechen, Manipulation. Wenn die Lösung nicht passt, darf die Antwort das ehrlich sagen.',
];
const STORY_REGEL =
  'Ob eine Kundengeschichte hilft: "muss" bei Angst, Zweifel oder schlechter Erfahrung, "kann" wenn sie die Antwort nur stärker macht, "nein" wenn der Kunde einen Fakt, einen Termin oder seine Ruhe will. Erfinde selbst keine Geschichte.';
const FAKTEN = 'Nutze nur Fakten aus den Produktinformationen. Erfinde keine Zahlen, Preise, Funktionen oder Kundennamen. Fehlt ein Fakt, bleibe allgemein.';

function kontext(titel, produkt) {
  return ['Bekannte Einwände:', titel.length ? titel.map((t) => '- ' + t).join('\n') : '(noch keine)', '', 'Produktinformationen:', (produkt || '(keine hinterlegt)').slice(0, 6000)];
}

function baueAnfrage({ eingabe, titel, produkt, modell }) {
  const system = [
    'Du hilfst einem Vertriebsmitarbeiter live in einem Verkaufsgespräch über ein KI-CRM.',
    'Er tippt in Stichworten, was der Kunde gerade eingewendet hat.',
    'Aufgabe 1: Passt die Eingabe inhaltlich zu einem der bekannten Einwände, nenne dessen Titel exakt.',
    'Aufgabe 2: Sonst formuliere eine kurze Antwort, die er direkt sagen kann: höchstens 4 Sätze, Sie-Form, ruhig, ohne Druck.',
    '',
    ...HELD,
    '',
    'Gib zusätzlich an: ' + STORY_REGEL,
    FAKTEN,
    'Antworte ausschließlich mit JSON: {"treffer": "<Titel oder null>", "antwort": "<Text oder null>", "storytelling": "muss" | "kann" | "nein"}',
  ].join('\n');
  return {
    model: modell || STANDARD_MODELL,
    max_tokens: 400,
    system,
    messages: [{ role: 'user', content: [...kontext(titel, produkt), '', 'Eingabe des Vertriebsmitarbeiters: ' + eingabe].join('\n') }],
  };
}

function leseJson(text) {
  const m = /\{[\s\S]*\}/.exec(String(text || ''));
  if (!m) return null;
  try {
    const daten = JSON.parse(m[0]);
    return daten && typeof daten === 'object' ? daten : null;
  } catch {
    return null;
  }
}

const klar = (v) => (typeof v === 'string' ? v.trim() : '');
const bekannterTitel = (v, titel) => titel.find((t) => t.toLowerCase() === klar(v).toLowerCase()) || null;

// Die Antwort des Modells wird nie blind übernommen: ein genannter Treffer
// zählt nur, wenn es den Titel wirklich gibt.
function werteAus(text, titel) {
  const daten = leseJson(text);
  if (!daten) return { treffer: null, antwort: null };
  const treffer = bekannterTitel(daten.treffer, titel);
  const ergebnis = { treffer, antwort: treffer ? null : klar(daten.antwort) || null };
  if (ergebnis.antwort && ['muss', 'kann', 'nein'].includes(daten.storytelling)) ergebnis.storytelling = daten.storytelling;
  return ergebnis;
}

function baueErzeugeAnfrage({ satz, titel, produkt, phasen, kategorien, modell }) {
  const system = [
    'Du schreibst Einträge für einen Gesprächsleitfaden im Vertrieb eines KI-CRM. Die Nutzer haben keine Vertriebserfahrung.',
    'Du bekommst einen Satz, den ein Kunde gesagt hat. Daraus machst du einen Einwand mit Antwort.',
    'Schreibe einfach und kurz, in Alltagssprache, ohne Fachbegriffe. Antworten in Sie-Form.',
    '',
    'Passt der Satz inhaltlich zu einem bekannten Einwand, antworte nur mit {"treffer": "<exakter Titel>"}.',
    '',
    ...HELD,
    '',
    STORY_REGEL,
    FAKTEN,
    '',
    'Sonst antworte ausschließlich mit diesem JSON:',
    '{',
    '  "treffer": null,',
    '  "titel": "Name des Einwands in 2 bis 6 Wörtern, aus Sicht des Kunden",',
    '  "formulierungen": ["3 bis 6 kurze Stichwort-Varianten, klein geschrieben, so wie man sie schnell tippt"],',
    `  "phase": "eine von: ${phasen.join(' | ') || 'frei wählbar'}",`,
    `  "kategorie": "ein bis drei Wörter${kategorien.length ? ', möglichst eine von: ' + kategorien.join(' | ') : ''}",`,
    '  "ziel": "1 bis 2 Sätze: was der Kunde eigentlich will und wie man ihm dabei hilft",',
    '  "dahinter": "1 bis 2 Sätze: was psychologisch hinter dem Einwand steckt (z. B. Gewohnheit, Angst vor einem Fehler, Schutz vor Druck) und was dann hilft",',
    '  "argumente": [{"stichwort": "2 bis 4 Wörter", "erklaerung": "ein Satz"}],',
    '  "antwort": "Was man wörtlich sagt, höchstens 3 Sätze, endet mit einer offenen Frage",',
    '  "variationen": [{"name": "1 bis 3 Wörter", "text": "eine kürzere oder andere Fassung"}],',
    '  "storytelling": "muss" | "kann" | "nein",',
    '  "storyGrund": "ein Satz, warum eine Geschichte hier hilft oder nicht",',
    '  "hinweis": "ein Satz, worauf man achten muss",',
    '  "danach": ["höchstens 2 exakte Titel bekannter Einwände, die oft folgen"]',
    '}',
    'Liefere 2 bis 3 Argumente und 2 bis 3 Variationen.',
  ].join('\n');
  const model = modell || AUTOR_MODELL;
  const anfrage = {
    model,
    // Das Modell denkt vor dem Schreiben nach, und dieses Nachdenken zählt zum
    // Limit. Zu knapp bemessen käme das JSON abgeschnitten an.
    max_tokens: 8000,
    system,
    messages: [{ role: 'user', content: [...kontext(titel, produkt), '', 'Der Kunde hat gesagt: ' + satz].join('\n') }],
  };
  // Wenig Nachdenken reicht für diese Aufgabe und hält die Kosten niedrig.
  // Haiku 4.5 kennt die Einstellung nicht und lehnt sie ab.
  if (!/haiku/i.test(model)) anfrage.output_config = { effort: 'low' };
  return anfrage;
}

// Prüft die erzeugten Felder und gibt nur zurück, was brauchbar ist.
function werteErzeugungAus(text, { titel, phasen }) {
  const d = leseJson(text);
  if (!d) return { fehler: 'Die KI hat nichts Verwertbares geliefert' };
  const treffer = bekannterTitel(d.treffer, titel);
  if (treffer) return { treffer };
  if (!klar(d.titel) || !klar(d.antwort)) return { fehler: 'Die KI hat nichts Verwertbares geliefert' };
  const paare = (liste, a, b) =>
    (Array.isArray(liste) ? liste : [])
      .map((x) => [klar(x && x[a]), klar(x && x[b])])
      .filter(([, zweites]) => zweites)
      .slice(0, 4);
  return {
    einwand: {
      titel: klar(d.titel).replace(/[.!?]+$/, '').slice(0, 80),
      formulierungen: (Array.isArray(d.formulierungen) ? d.formulierungen : []).map(klar).filter(Boolean).slice(0, 8),
      phase: phasen.find((p) => p.toLowerCase() === klar(d.phase).toLowerCase()) || '',
      kategorie: klar(d.kategorie).slice(0, 40),
      ziel: klar(d.ziel),
      dahinter: klar(d.dahinter),
      argumente: paare(d.argumente, 'stichwort', 'erklaerung'),
      antwort: klar(d.antwort),
      variationen: paare(d.variationen, 'name', 'text'),
      storytelling: ['muss', 'kann', 'nein'].includes(d.storytelling) ? d.storytelling : '',
      storyGrund: klar(d.storyGrund),
      hinweis: klar(d.hinweis),
      danach: (Array.isArray(d.danach) ? d.danach : []).map((t) => bekannterTitel(t, titel)).filter(Boolean).slice(0, 3),
    },
  };
}

// Rückmeldung zu einer Antwort, die jemand beim Üben getippt hat.
function baueFeedbackAnfrage({ einwand, zitat, antwort, muster, modell }) {
  const system = [
    'Du bist Coach für Vertriebs-Einsteiger. Jemand übt, auf einen Einwand eines Kunden zu antworten.',
    'Bewerte seine Antwort kurz, ehrlich und ermutigend, in Alltagssprache und per Du.',
    '',
    ...HELD,
    '',
    'Antworte ausschließlich mit JSON:',
    '{"gut": "ein Satz: was an der Antwort gelungen ist", "besser": "ein Satz: der wichtigste Punkt zum Verbessern", "fassung": "eine verbesserte Antwort in höchstens 3 Sätzen, Sie-Form, endet mit einer offenen Frage"}',
    'Erfinde keine Zahlen, Preise, Funktionen oder Kundennamen.',
  ].join('\n');
  const nutzer = ['Einwand: ' + einwand, zitat ? 'Der Kunde sagt: „' + zitat + '“' : '', muster ? 'Musterantwort zum Vergleich: ' + muster : '', '', 'Antwort des Lernenden: ' + antwort].filter((x) => x !== '').join('\n');
  const model = modell || AUTOR_MODELL;
  const anfrage = { model, max_tokens: 4000, system, messages: [{ role: 'user', content: nutzer }] };
  if (!/haiku/i.test(model)) anfrage.output_config = { effort: 'low' };
  return anfrage;
}

function werteFeedbackAus(text) {
  const d = leseJson(text);
  if (!d || !klar(d.fassung)) return { fehler: 'Die KI hat nichts Verwertbares geliefert' };
  return { gut: klar(d.gut), besser: klar(d.besser), fassung: klar(d.fassung) };
}

async function sende({ schluessel, anfrage, timeoutMs, fetchImpl }) {
  const holen = fetchImpl || fetch;
  const abbruch = new AbortController();
  const timer = setTimeout(() => abbruch.abort(), timeoutMs);
  try {
    const antwort = await holen('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': schluessel, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(anfrage),
      signal: abbruch.signal,
    });
    if (!antwort.ok) return { fehler: antwort.status === 401 ? 'API-Schlüssel ungültig' : `KI nicht erreichbar (${antwort.status})` };
    const daten = await antwort.json();
    return { text: (daten.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('') };
  } catch (e) {
    return { fehler: e.name === 'AbortError' ? 'KI hat zu lange gebraucht' : 'Keine Verbindung zur KI' };
  } finally {
    clearTimeout(timer);
  }
}

// Für die englische Fassung der App: gleiche Regeln, englische Texte.
const ENGLISCH = '\n\nWichtig: Schreibe alle Texte, die der Nutzer liest oder sagt, auf Englisch (Anrede „you“). Die Feldnamen im JSON und die Werte muss, kann, nein bleiben unverändert.';
const inSprache = (anfrage, sprache) => (sprache === 'en' ? { ...anfrage, system: anfrage.system + ENGLISCH } : anfrage);

async function frage({ schluessel, eingabe, titel, produkt, modell, timeoutMs, fetchImpl, sprache }) {
  const r = await sende({ schluessel, anfrage: baueAnfrage({ eingabe, titel, produkt, modell }), timeoutMs: timeoutMs || STANDARD_TIMEOUT_MS, fetchImpl });
  return r.fehler ? r : werteAus(r.text, titel);
}

async function erzeuge({ schluessel, satz, titel, produkt, phasen, kategorien, modell, timeoutMs, fetchImpl, sprache }) {
  const anfrage = baueErzeugeAnfrage({ satz, titel, produkt, phasen: phasen || [], kategorien: kategorien || [], modell });
  const r = await sende({ schluessel, anfrage, timeoutMs: timeoutMs || AUTOR_TIMEOUT_MS, fetchImpl });
  return r.fehler ? r : werteErzeugungAus(r.text, { titel, phasen: phasen || [] });
}

async function feedback({ schluessel, einwand, zitat, antwort, muster, modell, timeoutMs, fetchImpl, sprache }) {
  const r = await sende({ schluessel, anfrage: baueFeedbackAnfrage({ einwand, zitat, antwort, muster, modell }), timeoutMs: timeoutMs || AUTOR_TIMEOUT_MS, fetchImpl });
  return r.fehler ? r : werteFeedbackAus(r.text);
}

// Ein Sales-Framework aus einem eingefügten Text (z. B. aus dem Firmen-
// Handbuch) als Struktur. Die KI erfindet keine Teile, die im Text fehlen.
// "pdf": Base64 eines PDF; dann liest die KI das Dokument selbst.
function baueFrameworkAnfrage({ text, pdf, modell }) {
  const system = [
    'Du hilfst Vertriebs-Einsteigern, das Sales-Framework ihrer Firma zu lernen.',
    'Lies das Dokument und gib das Framework als JSON zurück, ohne weiteren Text:',
    '{"name": "Kurzname, z. B. CHAMP", "kurz": "ein Satz, wofür es da ist", "teile": [{"kuerzel": "Buchstabe oder Abkürzung", "name": "Name des Teils", "bedeutung": "ein klarer Satz für Einsteiger", "frage": "eine offene Beispielfrage an den Kunden"}], "quiz": [{"frage": "Frage zum Inhalt", "richtig": "die richtige Antwort", "falsch": ["drei", "plausible", "falsche Antworten"], "erklaerung": "ein Satz, warum"}]}',
    'Regeln: Nur Teile, die im Dokument stehen, in seiner Reihenfolge, höchstens 12. Erfinde nichts dazu. Die Beispielfrage ist offen (Was, Wie, Woran …) und respektvoll, ohne Druck.',
    'Quiz: bis zu 10 Fragen, die prüfen, ob man das Framework verstanden hat und anwenden kann (wann man welchen Teil nutzt, worauf es ankommt). Alles muss aus dem Dokument belegbar sein. Falsche Antworten sind plausibel, aber eindeutig falsch.',
    'Steht im Dokument kein erkennbares Framework, antworte mit {"fehler": "kurzer Grund"}.',
  ].join('\n');
  const model = modell || AUTOR_MODELL;
  const inhalt = pdf
    ? [{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf } }, { type: 'text', text: 'Hier ist das Dokument mit unserem Sales-Framework.' }]
    : String(text || '').slice(0, 40000);
  const anfrage = { model, max_tokens: 6000, system, messages: [{ role: 'user', content: inhalt }] };
  if (!/haiku/i.test(model)) anfrage.output_config = { effort: 'low' };
  return anfrage;
}

function werteFrameworkAus(text) {
  const d = leseJson(text);
  if (!d) return { fehler: 'Die KI hat nichts Verwertbares geliefert' };
  if (d.fehler) return { fehler: String(d.fehler).slice(0, 200) };
  const teile = (Array.isArray(d.teile) ? d.teile : []).slice(0, 12).map((t) => ({ kuerzel: klar(t.kuerzel).slice(0, 6), name: klar(t.name).slice(0, 40), bedeutung: klar(t.bedeutung).slice(0, 400), frage: klar(t.frage).slice(0, 400) })).filter((t) => t.name && t.bedeutung);
  if (!klar(d.name) || teile.length < 2) return { fehler: 'Im Text war kein vollständiges Framework zu erkennen' };
  const quiz = (Array.isArray(d.quiz) ? d.quiz : [])
    .map((q) => ({ frage: klar(q.frage).slice(0, 300), richtig: klar(q.richtig).slice(0, 200), falsch: (Array.isArray(q.falsch) ? q.falsch : []).map(klar).filter(Boolean).slice(0, 3).map((f) => f.slice(0, 200)), erklaerung: klar(q.erklaerung).slice(0, 300) }))
    .filter((q) => q.frage && q.richtig && q.falsch.length === 3)
    .slice(0, 10);
  return { name: klar(d.name).slice(0, 40), kurz: klar(d.kurz).slice(0, 200), teile, quiz };
}

async function framework({ schluessel, text, pdf, modell, timeoutMs, fetchImpl, sprache }) {
  // Ein PDF zu lesen dauert länger als eine kurze Antwort.
  const r = await sende({ schluessel, anfrage: inSprache(baueFrameworkAnfrage({ text, pdf, modell }), sprache), timeoutMs: timeoutMs || (pdf ? 120000 : AUTOR_TIMEOUT_MS), fetchImpl });
  return r.fehler ? r : werteFrameworkAus(r.text);
}

module.exports = { baueFrameworkAnfrage, werteFrameworkAus, framework, baueFeedbackAnfrage, werteFeedbackAus, feedback, baueAnfrage, werteAus, frage, baueErzeugeAnfrage, werteErzeugungAus, erzeuge, STANDARD_MODELL, AUTOR_MODELL, STANDARD_TIMEOUT_MS };
