// Mini-Fenster für das Gespräch. Vier Reiter:
// Einwand (nachschlagen), Fragen (Discovery), Wert (Entscheidungskette und
// Rechnung mit Kundenzahlen), Kundentyp.
// Am Ende steht ein kurzer Rückblick auf das eigene Gespräch.

const inhalt = document.getElementById('inhalt');
const hilfe = document.getElementById('hilfe');
const reiterLeiste = document.getElementById('reiter');

const REITER = [
  ['einwand', 'Einwand'],
  ['fragen', 'Fragen'],
  ['wert', 'Wert'],
  ['typ', 'Typ'],
];

// Die Reiter, die gerade zu sehen sind. Der Reiter Einwand bleibt immer.
const reiterListe = () => REITER.filter(([name]) => name === 'einwand' || !((z && z.einstellungen.ausgeblendet) || []).includes('mini:' + name));
const reiterTaste = () => (reiterListe().length > 1 ? `Strg+1–${reiterListe().length}` : 'Strg+1');
const offeneThemen = new Set(); // aufgeklappte Themen im Reiter Fragen

let z = null;
let g = null; // laufendes Gespräch (Kopie des Stands aus dem Hauptprozess)
let reiter = 'einwand'; // einwand | fragen | wert | typ | abschluss | fertig
let modus = 'suche'; // nur im Reiter Einwand: suche | detail
let eingabe = '';
let treffer = [];
let haeufig = []; // Vorschläge bei leerem Suchfeld
let wahl = 0;
let aktuell = null; // { id, hinweis, ki }
let lauf = 0;
let fertig = null; // Ergebnis nach dem Abschließen

const einwand = (id) => z.einwaende.find((e) => e.id === id);
const liste = () => (eingabe.trim() ? treffer : haeufig);

function tasten(...paare) {
  hilfe.replaceChildren(...paare.map(([taste, text]) => el('span', null, el('kbd', { text: taste }), ' ', text)));
}

// ---------- Speichern ----------
// Jede Eingabe geht sofort an den Hauptprozess, gebündelt, damit Tippen nicht
// bei jedem Buchstaben eine Datei schreibt.

let wartend = {};
let timer = null;

async function schicke() {
  clearTimeout(timer);
  timer = null;
  if (!Object.keys(wartend).length) return;
  const patch = wartend;
  wartend = {};
  try {
    g = await ruf('gespraechSetze', patch);
    zeichneReiter();
  } catch {
    // nächster Versuch mit der nächsten Eingabe
    wartend = { ...patch, ...wartend };
  }
}

function merke(patch, sofort) {
  wartend = { ...wartend, ...patch };
  Object.assign(g, patch);
  clearTimeout(timer);
  if (sofort) return schicke();
  timer = setTimeout(schicke, 400);
}

// ---------- Rahmen ----------

function zeichneReiter() {
  if (!g) return;
  fuelle(
    reiterLeiste,
    ...reiterListe().map(([name, text], i) =>
      el('button', { class: 'reiter-knopf' + (reiter === name ? ' aktiv' : ''), title: `Strg+${i + 1}`, onclick: () => wechsle(name) }, text, name === 'einwand' && g.einwaende.length ? el('span', { class: 'zahl', text: g.einwaende.length }) : null)
    ),
    el('span', { class: 'platz' }),
    g.aktiv || g.einwaende.length || reiter === 'abschluss' ? el('button', { class: 'haupt klein-knopf', text: 'Rückblick', title: 'Nach dem Gespräch: Was ist dir gelungen, was machst du besser?', onclick: () => wechsle('abschluss') }) : null
  );
}

function wechsle(name) {
  schicke();
  reiter = name;
  zeichne();
}

function zeichne() {
  wendeAussehenAn(z.einstellungen);
  // Ein Reiter, der gerade ausgeblendet wurde, ist nicht mehr erreichbar.
  if (REITER.some(([name]) => name === reiter) && !reiterListe().some(([name]) => name === reiter)) reiter = 'einwand';
  zeichneReiter();
  const banner = [
    z.protokollFehler ? el('div', { class: 'banner warn', text: 'Protokoll gerade nicht schreibbar. Einträge werden nachgetragen.' }) : null,
    g.alt && reiter !== 'abschluss' && reiter !== 'fertig'
      ? el('div', { class: 'banner warn' }, 'Hier ist noch dein letztes Gespräch abgehakt. ', el('span', { class: 'verweis', role: 'link', tabindex: '0', text: 'Rückblick machen', onclick: () => wechsle('abschluss') }), ' oder ', el('span', { class: 'verweis', role: 'link', tabindex: '0', text: 'neu anfangen', onclick: verwerfe }))
      : null,
  ];
  if (reiter === 'fragen') zeichneFragen(banner);
  else if (reiter === 'wert') zeichneWert(banner);
  else if (reiter === 'typ') zeichneTyp(banner);
  else if (reiter === 'abschluss') zeichneAbschluss(banner);
  else if (reiter === 'fertig') zeichneFertig(banner);
  else if (modus === 'detail') zeichneDetail(banner);
  else zeichneSuche(banner);
}

// ---------- Reiter: Einwand ----------

function zeichneSuche(banner) {
  const feld = el('input', {
    id: 'eingabe',
    type: 'text',
    value: eingabe,
    placeholder: 'Was sagt der Kunde gerade?',
    'aria-label': 'Einwand des Kunden in Stichworten',
    autocomplete: 'off',
    spellcheck: 'false',
    oninput: (e) => sucheNach(e.target.value),
  });
  // Spickzettel: der eigene Vorsatz aus dem letzten Rückblick, sonst der Tipp
  // zu dem Punkt, der zuletzt am häufigsten gefehlt hat.
  const f = z.fokus || {};
  const merk = f.vorsatz ? ['Dein Vorsatz: ', f.vorsatz.text] : f.schwach && f.schwach[0] ? ['Denk dran: ', f.schwach[0].tipp] : null;
  fuelle(inhalt, banner, feld, merk ? el('p', { class: 'worum vorsatz' }, el('strong', { text: merk[0] }), merk[1]) : null, el('div', { id: 'liste', class: 'stapel' }));
  zeichneListe();
  feld.focus();
  feld.setSelectionRange(feld.value.length, feld.value.length);
  tasten(['↑↓', 'wählen'], ['Enter', 'Antwort zeigen'], [reiterTaste(), 'Reiter'], ['Esc', 'ausblenden']);
}

function zeile(t, i) {
  const e = einwand(t.id);
  return el(
    'div',
    { class: 'zeile' + (i === wahl ? ' aktiv' : ''), onclick: () => oeffne(i) },
    el('span', { class: 'titel', text: e.titel }),
    storyChip(e),
    e.ordner === 'Eingang' ? el('span', { class: 'chip', text: 'neu' }) : null,
    t.anzahl ? el('span', { class: 'klein leise', text: t.anzahl + '×' }) : el('span', { class: 'klein leise', text: e.kategorie })
  );
}

function zeichneListe() {
  const ziel = document.getElementById('liste');
  if (!ziel) return;
  const text = eingabe.trim();
  if (!text) {
    fuelle(ziel, el('p', { class: 'leise klein', text: haeufig.length ? 'Tippe ein paar Stichworte, zum Beispiel „zu teuer“. Oder wähle direkt:' : 'Tippe ein paar Stichworte, zum Beispiel „zu teuer“, und drücke Enter.' }), ...haeufig.map(zeile));
    return;
  }
  const direkt = treffer.filter((t) => !t.aehnlich);
  const erster = treffer.findIndex((t) => t.aehnlich);
  const kennt = normal(text);
  // Eigene Fachbegriffe zuerst, dann die Startup-Vokabeln (dort nur nach dem Begriff, sonst wird es zu viel).
  const eigene = (z.begriffe || []).filter((b) => normal(b.begriff).includes(kennt) || (kennt.length >= 4 && normal(b.erklaerung).includes(kennt)));
  const startup = (z.vokabeln || []).filter((v) => normal(v.begriff).includes(kennt) && !eigene.some((b) => normal(b.begriff) === normal(v.begriff)));
  const passend = kennt.length >= 2 ? [...eigene, ...startup].slice(0, 3) : [];
  fuelle(
    ziel,
    direkt.length ? null : el('p', { class: 'leise klein', text: erster >= 0 ? 'Kein genauer Treffer. Meintest du einen von diesen? Sonst merke ich es mir mit Enter für später.' : passend.length ? 'Kein Einwand dazu, aber unten steht, was der Begriff bedeutet. Mit Enter merke ich ihn als Einwand.' : 'Dazu kenne ich noch nichts. Mit Enter merke ich es mir für später.' }),
    ...treffer.flatMap((t, i) => [i === erster && direkt.length ? el('p', { class: 'trenner', text: 'Ähnliche Einwände' }) : null, zeile(t, i)]),
    el('div', { class: 'zeile' + (wahl === treffer.length ? ' aktiv' : ''), onclick: notiere }, el('span', { class: 'nr', text: '+' }), el('span', { class: 'titel', text: `Als neuen Einwand merken: „${text}“` })),
    passend.length ? el('p', { class: 'trenner', text: 'Fachbegriffe' }) : null,
    ...passend.map((b) => el('div', { class: 'begriffkarte' }, el('strong', { text: b.begriff + ': ' }), b.erklaerung))
  );
}

// Vergleich ohne Groß/Klein und Umlaute, wie in der Suche.
const normal = (s) => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').trim();

async function sucheNach(text) {
  eingabe = text;
  const meiner = ++lauf;
  const r = text.trim() ? await ruf('suche', text) : [];
  if (meiner !== lauf) return;
  treffer = r.filter((t) => einwand(t.id));
  // Ohne genauen Treffer steht die Auswahl auf "merken": Enter soll dann nicht
  // versehentlich einen nur ähnlichen Einwand öffnen.
  wahl = treffer.some((t) => !t.aehnlich) ? 0 : treffer.length;
  zeichneListe();
}

async function oeffne(i) {
  const eintraege = liste();
  if (i >= eintraege.length) return notiere();
  // Aus der Vorschlagsliste gewählt: nichts getippt, also auch nichts zu lernen
  const t = eintraege[i];
  const getippt = t.aehnlich ? '' : eingabe.trim();
  await zeigeEinwand(t.id, getippt, getippt ? t.punkte : 100);
}

async function zeigeEinwand(id, getippt, punkte, hinweis) {
  aktuell = { id, hinweis: hinweis || '', ki: null };
  reiter = 'einwand';
  modus = 'detail';
  zeichne();
  try {
    const r = await ruf('einwandGezeigt', { id, eingabe: getippt, punkte });
    z.protokollFehler = r.protokollFehler;
    const titel = einwand(id).titel;
    if (!g.einwaende.includes(titel)) g.einwaende.push(titel);
    if (r.gelernt && aktuell && aktuell.id === id) aktuell.hinweis = `„${getippt}“ gemerkt. Nächstes Mal finde ich es sofort.`;
    zeichne();
  } catch (e) {
    aktuell.hinweis = e.message;
    zeichne();
  }
}

// Unbekannter Einwand: sofort notieren, danach optional die KI fragen.
async function notiere() {
  const text = eingabe.trim();
  if (!text) return;
  const meiner = ++lauf;
  try {
    const { id } = await ruf('neu', { eingabe: text });
    z = await ruf('zustand');
    aktuell = { id, hinweis: 'Gemerkt. Du findest es nach dem Gespräch im Eingang.', ki: 'Ich suche einen Vorschlag …' };
    modus = 'detail';
    zeichne();
    const r = await ruf('kiVorschlag', { eingabe: text, id });
    if (meiner !== lauf || !aktuell) return;
    z = await ruf('zustand');
    if (r.trefferId && einwand(r.trefferId)) {
      await zeigeEinwand(r.trefferId, text, 100, 'Das klingt nach diesem Einwand. Bitte nach dem Gespräch im Eingang bestätigen.');
      return;
    }
    if (r.antwort) aktuell = { id: r.id, hinweis: 'Gemerkt. Der Vorschlag unten ist ungeprüft.', ki: null };
    else aktuell.ki = (r.aus || 'Kein Vorschlag.') + ' Trag die Antwort nach dem Gespräch im Eingang nach.';
    zeichne();
  } catch (e) {
    aktuell = aktuell || { id: null };
    aktuell.ki = null;
    aktuell.hinweis = e.message;
    zeichne();
  }
}

function zeichneDetail(banner) {
  const e = aktuell && aktuell.id ? einwand(aktuell.id) : null;
  if (!e) {
    fuelle(inhalt, banner, el('p', { class: 'leise', text: (aktuell && aktuell.hinweis) || 'Notiz nicht gefunden.' }));
    tasten(['Esc', 'zurück']);
    return;
  }
  const antworten = antwortenVon(e);
  const a = e.abschnitte;
  const story = STORY[e.storytelling];
  const typ = z.archetypen.find((t) => t.titel === g.archetyp);
  const karte = (name, klasse) => (a[name] ? el('div', { class: 'karte ' + (klasse || '') }, el('h3', { text: anzeige(name) }), md(a[name])) : null);
  fuelle(
    inhalt,
    banner,
    el('div', null, el('h1', { text: e.titel }), e.zitat ? el('p', { class: 'leise', text: `Kunde: „${e.zitat}“` }) : null),
    el('div', { class: 'chips' }, statusChip(e), storyChip(e), aktuell.hinweis ? el('span', { class: 'chip gold', text: aktuell.hinweis }) : null),
    aktuell.ki ? el('div', { class: 'karte', text: aktuell.ki }) : null,
    a['Ziel der Antwort'] ? el('p', { class: 'worum' }, el('strong', { text: 'Worum es geht: ' }), a['Ziel der Antwort']) : null,
    antworten.length
      ? el(
          'div',
          { class: 'karte gold' },
          el('h3', { text: 'Das sagst du' }),
          ...antworten.map((v, i) =>
            el(
              'div',
              { class: 'variante', title: 'Klicken oder Ziffer drücken: diese Antwort habe ich benutzt', onclick: () => genutzt(i) },
              el('span', { class: 'nr', text: i + 1 }),
              el('div', null, i ? el('div', { class: 'klein leise', text: v.name }) : null, el('div', { class: i ? '' : 'antwort' }, zeileZuKnoten(v.text)))
            )
          )
        )
      : aktuell.ki
        ? null
        : el('div', { class: 'karte leise', text: 'Hier fehlt noch eine Antwort. Trag sie nach dem Gespräch im Hauptfenster ein.' }),
    typ && typ.abschnitte['So sprichst du mit ihm'] ? el('div', { class: 'karte' }, el('h3', { text: `Bei diesem Kunden (${typ.titel})` }), md(typ.abschnitte['So sprichst du mit ihm'])) : null,
    story && e.storytelling !== 'nein' && a['Geschichte'] ? el('div', { class: 'karte' + (e.storytelling === 'muss' ? ' gold' : '') }, el('h3', { text: story.lang }), md(a['Geschichte'])) : null,
    karte('Was dahinter steckt'),
    karte('Kernargumente'),
    karte('Hinweis'),
    karte('Ähnliche Einwände')
  );
  inhalt.scrollTop = 0;
  tasten(['1–9', 'diese Antwort benutzt'], ['Esc', 'nächster Einwand']);
}

async function genutzt(i) {
  const e = einwand(aktuell.id);
  const v = antwortenVon(e)[i];
  if (!v) return;
  try {
    await ruf('antwortGenutzt', { id: e.id, antwort: v.name });
    aktuell.hinweis = `Notiert: Antwort ${i + 1} benutzt.`;
  } catch (err) {
    aktuell.hinweis = err.message;
  }
  zeichne();
}

async function ladeHaeufig() {
  try {
    haeufig = (await ruf('haeufig')).filter((t) => einwand(t.id)).slice(0, Number(z.einstellungen.vorschlaege ?? 7));
  } catch {
    haeufig = [];
  }
}

function zurSuche() {
  modus = 'suche';
  eingabe = '';
  treffer = [];
  wahl = 0;
  aktuell = null;
  lauf++;
  zeichne();
  // Reihenfolge der Vorschläge folgt der Häufigkeit, die sich gerade geändert hat
  ladeHaeufig().then(zeichneListe);
}

// ---------- Reiter: Fragen ----------
// Die Discovery-Fragen aus dem Playbook. Anklicken hakt eine Frage als
// gestellt ab; so siehst du im Gespräch, welche Bereiche noch fehlen.

function zeichneFragen(banner) {
  const bereiche = z.fragen;
  if (!bereiche.length) {
    fuelle(inhalt, banner, el('div', { class: 'karte leise', text: 'Es gibt noch keine Fragen. Lege sie im großen Fenster unter „Wissen“ → „Fragen“ an.' }));
    tasten([reiterTaste(), 'Reiter'], ['Esc', 'ausblenden']);
    return;
  }
  const gestellt = (frage) => g.fragen.some((x) => x.toLowerCase() === frage.toLowerCase());
  const kopf = el('p', { class: 'worum' });
  const zeichneKopf = () => fuelle(kopf, el('strong', { text: 'Erst verstehen, dann zeigen. ' }), tx(`Frage, zuhören, nachfragen, zusammenfassen. ${bereiche.filter((b) => b.fragen.some(gestellt)).length} von ${bereiche.length} Bereichen angesprochen.`));
  // Nur die Themen sind zu sehen; ein Klick klappt die Fragen dazu auf.
  const thema = (b) => {
    const huelle = el('div', { class: 'stapel eng' });
    const zeichneThema = () => {
      const auf = offeneThemen.has(b.bereich);
      const n = b.fragen.filter(gestellt).length;
      fuelle(
        huelle,
        el(
          'button',
          { class: 'thema' + (auf ? ' auf' : ''), 'aria-expanded': String(auf), onclick: () => (auf ? offeneThemen.delete(b.bereich) : offeneThemen.add(b.bereich), zeichneThema()) },
          el('span', { class: 'pfeil', text: auf ? '▾' : '▸' }),
          el('span', { class: 'platz', text: b.bereich }),
          el('span', { class: 'stand' + (n ? ' voll' : ''), text: `${n}/${b.fragen.length}` })
        ),
        auf
          ? el(
              'div',
              { class: 'themafragen' },
              ...b.fragen.map((frage) =>
                el(
                  'label',
                  { class: 'haken' },
                  el('input', {
                    type: 'checkbox',
                    checked: gestellt(frage),
                    onchange: (ev) => {
                      merke({ fragen: ev.target.checked ? [...g.fragen, frage] : g.fragen.filter((x) => x.toLowerCase() !== frage.toLowerCase()) }, true);
                      zeichneThema();
                      zeichneKopf();
                    },
                  }),
                  el('span', { text: frage })
                )
              )
            )
          : null
      );
    };
    zeichneThema();
    return huelle;
  };
  zeichneKopf();
  fuelle(inhalt, banner, kopf, ...bereiche.map(thema));
  tasten(['Klick', 'Thema aufklappen'], [reiterTaste(), 'Reiter'], ['Esc', 'ausblenden']);
}

// ---------- Reiter: Wert ----------
// Die Entscheidungskette (was muss für den Kunden klar sein, damit ein Ja die
// logische Folge ist) und die Rechnung mit seinen eigenen Zahlen.

const euro = (n) => Math.round(n).toLocaleString('de-DE') + ' €';

function zeichneWert(banner) {
  const ketteKarte = el('div', { class: 'karte gold' });
  const zeichneKette = () => {
    const fehlt = z.kette.find(([k]) => !g.kette.includes(k));
    fuelle(
      ketteKarte,
      el('h3', { text: `Entscheidungskette: ${g.kette.length} von ${z.kette.length}` }),
      el('p', { class: 'leise klein', text: 'Hake ab, was der Kunde selbst gesagt hat. Steht alles, ist ein Ja für ihn die logische Folge.' }),
      ...z.kette.map(([schluessel, satz, frage]) =>
        el(
          'label',
          { class: 'haken' },
          el('input', {
            type: 'checkbox',
            checked: g.kette.includes(schluessel),
            onchange: (ev) => {
              merke({ kette: ev.target.checked ? [...g.kette, schluessel] : g.kette.filter((k) => k !== schluessel) }, true);
              zeichneKette();
            },
          }),
          el('span', null, satz, g.kette.includes(schluessel) ? null : el('div', { class: 'leise klein', text: '„' + frage + '“' }))
        )
      ),
      el('p', { class: 'worum' }, el('strong', { text: fehlt ? 'Als Nächstes: ' : 'Alles steht. ' }), fehlt ? `${fehlt[1]}. Nicht drängen, sondern fragen.` : 'Frag jetzt einfach und direkt nach dem nächsten Schritt.')
    );
  };

  const ergebnis = el('div');
  const zeichneErgebnis = () => {
    const r = g.rechnung;
    if (!r || (!r.problemMonat && !r.loesungMonat)) return fuelle(ergebnis, el('p', { class: 'leise klein', text: 'Trag ein, was der Kunde dir sagt. Nenne nie eine Zahl, die nicht von ihm kommt.' }));
    const zeile = (titel, text) => el('div', null, el('span', { class: 'leise klein', text: titel + ' ' }), text);
    fuelle(
      ergebnis,
      r.vollstaendig ? el('div', { class: 'score ' + (r.lohnt ? 'ok' : 'warn') }, el('span', { class: 'wert', text: r.lohnt ? Math.round(r.problemMonat / r.loesungMonat) + '×' : '!' }), el('span', null, el('strong', { text: r.lohnt ? 'Das Problem kostet ihn mehr als die Lösung' : 'Mit diesen Zahlen geht die Rechnung nicht auf' }), el('div', { class: 'klein leise', text: r.lohnt ? 'Stell beides nebeneinander und lass ihn das Verhältnis selbst bewerten.' : 'Sag das offen. Vielleicht fehlt dir noch ein Teil des Problems, vielleicht passt es nicht.' }))) : null,
      r.problemMonat ? zeile('Das Problem kostet ihn:', `etwa ${euro(r.problemMonat)} im Monat, ${euro(r.problemJahr)} im Jahr`) : null,
      r.loesungMonat ? zeile('Die Lösung kostet:', `${euro(r.loesungMonat)} im Monat, ${euro(r.loesungJahr)} im Jahr`) : null,
      r.kundenProJahr ? zeile('Trägt sich ab:', `${r.kundenProJahr} zusätzlichen Kunden im Jahr`) : null,
      r.vollstaendig && r.lohnt
        ? el('div', { class: 'karte' }, el('h3', { text: 'Das sagst du' }), el('div', { class: 'antwort', text: `Sie haben gesagt, ein neuer Kunde ist Ihnen etwa ${euro(r.kundenwert)} wert und rund ${r.verloren.toLocaleString('de-DE')} gehen im Monat verloren. Das wären etwa ${euro(r.problemMonat)} im Monat. Die Lösung liegt bei ${euro(r.loesungMonat)} im Monat. Wie sehen Sie das Verhältnis?` }))
        : null
    );
  };
  const feld = (schluessel, frage, platzhalter) =>
    el(
      'div',
      null,
      el('label', { text: frage }),
      el('input', {
        type: 'text',
        inputmode: 'decimal',
        value: g.wert[schluessel] ? String(g.wert[schluessel]).replace('.', ',') : '',
        placeholder: platzhalter,
        oninput: (ev) => {
          g.wert = { ...g.wert, [schluessel]: ev.target.value };
          wartend = { ...wartend, wert: g.wert };
          clearTimeout(timer);
          timer = setTimeout(async () => {
            await schicke();
            if (reiter === 'wert') zeichneErgebnis();
          }, 300);
        },
      })
    );
  zeichneKette();
  zeichneErgebnis();
  fuelle(
    inhalt,
    banner,
    ketteKarte,
    el(
      'div',
      { class: 'karte' },
      el('h3', { text: 'Wert-Rechnung mit seinen Zahlen' }),
      feld('kundenwert', '„Was ist ein neuer Kunde für Sie wert?“ (in €)', 'z. B. 1.500'),
      feld('verloren', '„Wie viele gehen im Monat verloren, weil niemand nachfasst?“', 'z. B. 2'),
      feld('plaetze', 'Wie viele Plätze bräuchte er?', 'z. B. 5'),
      ergebnis,
      el('p', { class: 'leise klein', text: `Gerechnet mit ${z.einstellungen.preisProPlatz} € pro Platz, mindestens ${z.einstellungen.mindestpreis} € im Monat. Änderbar in den Optionen.` })
    )
  );
  tasten(['Klick', 'anhaken'], [reiterTaste(), 'Reiter'], ['Esc', 'ausblenden']);
}

// ---------- Reiter: Kundentyp ----------

function zeichneTyp(banner) {
  const gewaehlt = z.archetypen.find((t) => t.titel === g.archetyp);
  const karte = (t, name, klasse) => (t.abschnitte[name] ? el('div', { class: 'karte ' + (klasse || '') }, el('h3', { text: anzeige(name) }), md(t.abschnitte[name])) : null);
  fuelle(
    inhalt,
    banner,
    el('p', { class: 'leise klein', text: gewaehlt ? 'Tippe einen anderen Typ an, wenn du dich umentscheidest. Viele Menschen sind Mischtypen.' : 'Welche Frage hat der Kunde gerade im Kopf? Tippe den Typ an, der am ehesten passt.' }),
    el(
      'div',
      { class: 'typen' },
      ...z.archetypen.map((t, i) =>
        el(
          'button',
          { class: 'typ farbe-' + (t.farbe || 'neutral') + (t.titel === g.archetyp ? ' aktiv' : ''), onclick: () => (merke({ archetyp: t.titel === g.archetyp ? '' : t.titel }, true), zeichne()) },
          el('strong', { text: `${i + 1}  ${t.titel}` }),
          el('span', { class: 'klein', text: t.frage ? `„${t.frage}“` : t.kurz })
        )
      )
    ),
    gewaehlt
      ? [karte(gewaehlt, 'So sprichst du mit ihm', 'gold'), karte(gewaehlt, 'Das betonst du'), karte(gewaehlt, 'Das vermeidest du'), karte(gewaehlt, 'Das kannst du sagen'), karte(gewaehlt, 'So kommst du zum nächsten Schritt')]
      : z.archetypen.map((t) => el('div', { class: 'karte' }, el('h3', { text: `${t.titel}: daran erkennst du ihn` }), el('p', { class: 'leise klein', text: t.kurz }), md(t.abschnitte['Typische Sätze'] || t.abschnitte['Daran erkennst du ihn'] || '')))
  );
  tasten(['1–4', 'Typ wählen'], [reiterTaste(), 'Reiter'], ['Esc', 'ausblenden']);
}

// ---------- Rückblick ----------
// Nach dem Gespräch: Was ist mir gelungen, was mache ich besser? Gespeichert
// wird nur das, nichts über den Kunden.

function zeichneAbschluss(banner) {
  const zeileText = (titel, text) => el('div', null, el('span', { class: 'leise klein', text: titel + ' ' }), text);
  const fehlt = z.kette.find(([k]) => !g.kette.includes(k));
  fuelle(
    inhalt,
    banner,
    el('div', null, el('h1', { text: 'Rückblick' }), el('p', { class: 'leise klein', text: 'Zwei Minuten ehrlicher Rückblick machen dich schneller besser als jedes Buch. Über den Kunden wird nichts gespeichert.' })),
    el(
      'div',
      { class: 'karte gold' },
      el('h3', { text: 'Was ist dir gelungen?' }),
      ...z.gewohnheiten.map(([schluessel, satz]) =>
        el(
          'label',
          { class: 'haken' },
          el('input', { type: 'checkbox', checked: g.check.includes(schluessel), onchange: (ev) => merke({ check: ev.target.checked ? [...g.check, schluessel] : g.check.filter((k) => k !== schluessel) }, true) }),
          el('span', { text: satz })
        )
      )
    ),
    el('div', null, el('label', { text: 'Wie ging es aus? (freiwillig)' }), el('div', { class: 'wahlreihe' }, ...z.ergebnisse.map(([schluessel, name]) => el('button', { class: 'reiter-knopf' + (g.ergebnis === schluessel ? ' aktiv' : ''), text: name, onclick: () => (merke({ ergebnis: g.ergebnis === schluessel ? '' : schluessel }, true), zeichne()) })))),
    el('div', null, el('label', { text: 'Das mache ich nächstes Mal besser' }), el('input', { type: 'text', value: g.lernpunkt, placeholder: 'Ein Satz reicht.', oninput: (ev) => merke({ lernpunkt: ev.target.value }) })),
    el(
      'div',
      { class: 'karte' },
      el('h3', { text: 'So lief dieses Gespräch' }),
      zeileText('Fragen gestellt:', g.fragen.length ? String(g.fragen.length) : 'keine abgehakt'),
      zeileText('Entscheidungskette:', g.kette.length ? `${g.kette.length} von ${z.kette.length}` + (fehlt ? `, offen: ${fehlt[1]}` : '') : 'nicht abgehakt'),
      zeileText('Einwände nachgeschlagen:', g.einwaende.length ? g.einwaende.join(', ') : 'keine'),
      zeileText('Kundentyp:', g.archetyp || 'nicht eingeschätzt')
    ),
    el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: 'Rückblick speichern', onclick: schliesseAb }), el('button', { class: 'still', text: 'Zurück', onclick: () => wechsle('einwand') }), el('button', { class: 'still gefahr', text: 'Ohne Rückblick neu anfangen', onclick: verwerfe }))
  );
  inhalt.scrollTop = 0;
  tasten([reiterTaste(), 'zurück zu den Reitern'], ['Esc', 'ausblenden']);
}

async function schliesseAb() {
  try {
    await schicke();
    fertig = await ruf('gespraechAbschliessen');
    z = await ruf('zustand');
    g = z.gespraech;
    modus = 'suche';
    eingabe = '';
    aktuell = null;
  } catch (e) {
    fertig = { fehler: e.message };
  }
  reiter = 'fertig';
  zeichne();
}

function zeichneFertig(banner) {
  if (!fertig || fertig.fehler) {
    fuelle(inhalt, banner, el('div', { class: 'banner err', text: (fertig && fertig.fehler) || 'Nichts zu zeigen.' }), el('button', { text: 'Zurück', onclick: () => wechsle('abschluss') }));
    return;
  }
  fuelle(
    inhalt,
    banner,
    el('div', { class: 'banner ok', text: 'Gespeichert. Wie du dich über die Wochen entwickelst, siehst du im großen Fenster unter „Profil“.' }),
    el('div', { class: 'karte' }, el('div', { class: 'aufstieg' }, figur(fertig.aufstieg.stufe.nr, 'klein'), el('div', { class: 'platz' }, el('strong', { text: fertig.aufgestiegen ? `Aufgestiegen: ${fertig.aufstieg.stufe.titel}!` : `+${fertig.punkte} XP` }), el('div', { class: 'leise klein', text: fertig.aufgestiegen ? `+${fertig.punkte} XP. ${fertig.aufstieg.stufe.text}` : fertig.aufstieg.naechste ? `${fertig.aufstieg.stufe.titel} · noch ${fertig.aufstieg.naechste.fehlt} bis „${fertig.aufstieg.naechste.titel}“` : fertig.aufstieg.stufe.titel })))),
    el('div', { class: 'karte gold' }, el('h3', { text: `${fertig.gelungen} von ${z.gewohnheiten.length} gelungen` }), fertig.lernpunkt ? el('p', null, el('strong', { text: 'Nächstes Mal: ' }), fertig.lernpunkt) : el('p', { class: 'leise', text: 'Nimm dir beim nächsten Mal einen Punkt vor, den du besser machen willst.' })),
    el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: 'Nächstes Gespräch', onclick: () => wechsle('einwand') }), el('button', { text: 'Jetzt üben', onclick: () => ruf('hauptOeffnen', 'ueben') }))
  );
  inhalt.scrollTop = 0;
  tasten(['Strg+1', 'nächstes Gespräch'], ['Esc', 'ausblenden']);
}

async function verwerfe() {
  try {
    wartend = {};
    clearTimeout(timer);
    const r = await ruf('gespraechVerwerfen');
    if (!r.ok) return;
    z = await ruf('zustand');
    g = z.gespraech;
    reiter = 'einwand';
    zeichne();
  } catch {
    // Fenster bleibt, wie es ist
  }
}

// ---------- Tastatur ----------

document.addEventListener('keydown', (e) => {
  if (!z) return;
  const strg = e.ctrlKey || e.metaKey;
  if (strg && e.key >= '1' && e.key <= String(reiterListe().length)) {
    e.preventDefault();
    return wechsle(reiterListe()[Number(e.key) - 1][0]);
  }
  if (reiter !== 'einwand') {
    if (e.key === 'Escape') {
      schicke();
      return ruf('miniSchliessen');
    }
    // Kundentyp per Ziffer, solange nicht in einem Feld getippt wird
    if (reiter === 'typ' && e.key >= '1' && e.key <= String(z.archetypen.length)) {
      const t = z.archetypen[Number(e.key) - 1];
      merke({ archetyp: t.titel === g.archetyp ? '' : t.titel }, true);
      zeichne();
    }
    return;
  }
  if (modus === 'detail') {
    if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault();
      return zurSuche();
    }
    const n = Number(e.key);
    if (n >= 1 && n <= 9) return genutzt(n - 1);
    return;
  }
  // Suche
  const letzte = eingabe.trim() ? treffer.length : haeufig.length - 1;
  if (e.key === 'Escape') return ruf('miniSchliessen');
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    wahl = Math.min(wahl + 1, Math.max(letzte, 0));
    return zeichneListe();
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    wahl = Math.max(wahl - 1, 0);
    return zeichneListe();
  }
  if (e.key === 'Enter' && liste().length + (eingabe.trim() ? 1 : 0) > 0) {
    e.preventDefault();
    return oeffne(wahl);
  }
});

// Verweise wie "Kommt oft danach" führen direkt zum nächsten Einwand.
document.addEventListener('click', (e) => {
  const verweis = e.target.closest('.link');
  if (!verweis || !z) return;
  const ziel = z.einwaende.find((x) => x.titel === verweis.dataset.ziel);
  if (ziel) zeigeEinwand(ziel.id, '', 100);
});

document.getElementById('zu').addEventListener('click', () => (schicke(), ruf('miniSchliessen')));
document.getElementById('oeffnen').addEventListener('click', () => ruf('hauptOeffnen'));
window.addEventListener('blur', schicke);

async function beimZeigen() {
  await schicke();
  z = await ruf('zustand');
  g = z.gespraech;
  await ladeHaeufig();
  // Der Reiter bleibt, wo du warst. Die Einwand-Suche beginnt jedes Mal leer:
  // im Gespräch zählt der nächste Einwand.
  eingabe = '';
  treffer = [];
  wahl = 0;
  aktuell = null;
  lauf++;
  modus = 'suche';
  if (reiter === 'fertig') reiter = 'einwand';
  zeichne();
}

window.sg.bei('mini-gezeigt', beimZeigen);
window.sg.bei('aktualisiert', async () => {
  z = await ruf('zustand');
  // Solange getippt wird, bleibt der eigene Stand maßgeblich
  if (!timer && !Object.keys(wartend).length) g = z.gespraech;
  wendeAussehenAn(z.einstellungen);
  // Formulare nicht unter den Händen neu aufbauen
  if (reiter === 'einwand' && modus === 'detail') zeichne();
  else zeichneReiter();
});
beimZeigen();
