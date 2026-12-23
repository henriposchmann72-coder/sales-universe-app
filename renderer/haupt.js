// Hauptfenster: Sales-Baum zum Durchklicken, Eingang, Statistik, Einstellungen.

const flaeche = document.getElementById('flaeche');
const suchfeld = document.getElementById('suche');

let z = null;
let ansicht = 'baum';
let gewaehlt = null; // id der offenen Notiz
let gewaehltePhase = null; // Phase, deren Leitfaden gezeigt wird, wenn keine Notiz offen ist
let bearbeite = null; // { id, ordner, daten } solange der Editor offen ist
let suchTreffer = null; // null = keine Suche aktiv
let monat = null; // angezeigter Statistik-Monat, JJJJ-MM
let meldung = null;
let updateText = null; // Hinweis nach einem Update, bis er weggeklickt wird
let neuText = '';
let neuErgebnisse = [];
let neuLaeuft = false;

const einwand = (id) => z.einwaende.find((e) => e.id === id);
const imBaum = () => z.einwaende.filter((e) => e.ordner === 'Einwaende');
const imEingang = () => z.einwaende.filter((e) => e.ordner === 'Eingang');

function fehler(e) {
  meldung = { art: 'err', text: e.message || String(e) };
  zeichne();
}

function banner() {
  const liste = [];
  if (z.vaultFehler) liste.push(el('div', { class: 'banner err', text: 'Vault nicht erreichbar: ' + z.vaultFehler + ' Es wird der letzte Stand gezeigt.' }));
  if (z.kuerzelFehler) liste.push(el('div', { class: 'banner warn', text: z.kuerzelFehler }));
  if (z.protokollFehler) liste.push(el('div', { class: 'banner warn', text: 'Protokoll gerade nicht schreibbar. Einträge werden nachgetragen.' }));
  // Bleibt stehen, bis es weggeklickt wird, auch wenn die Ansicht neu zeichnet.
  if (z.updateHinweis) {
    updateText = z.updateHinweis;
    ruf('hinweisGesehen').catch(() => {});
  }
  if (updateText) liste.push(el('div', { class: 'banner ok mit-knopf' }, el('span', { text: updateText }), el('button', { class: 'still', text: 'Verstanden', onclick: () => ((updateText = null), zeichne()) })));
  if (meldung) liste.push(el('div', { class: 'banner ' + meldung.art, text: meldung.text }));
  meldung = null;
  return liste;
}

// Zusatz für die Statistik: Rückblicke und Lernpunkte des Monats.
function rueckblickKarten(s) {
  const r = s.rueckblicke;
  if (!r.anzahl && !s.uebungen.gesamt) return [];
  const anteil = (n) => (r.anzahl ? Math.round((n / r.anzahl) * 100) : 0);
  return [
    el(
      'div',
      { class: 'karte' },
      el('h3', { text: 'Dein Training in diesem Monat' }),
      el('div', { class: 'chips' }, el('span', { class: 'chip gold', text: r.anzahl === 1 ? '1 Rückblick' : `${r.anzahl} Rückblicke` }), r.abschluesse ? el('span', { class: 'chip ok', text: r.abschluesse === 1 ? '1 Abschluss' : `${r.abschluesse} Abschlüsse` }) : null, r.termine ? el('span', { class: 'chip', text: r.termine === 1 ? '1 Termin' : `${r.termine} Termine` }) : null, r.ketteSchnitt == null ? null : el('span', { class: 'chip', text: `Entscheidungskette im Schnitt ${String(r.ketteSchnitt).replace('.', ',')} von 7` }), ...Object.entries(r.typen).map(([typ, n]) => el('span', { class: 'chip', text: `${typ}: ${n}` })), s.uebungen.gesamt ? el('span', { class: 'chip', text: `Geübt: ${s.uebungen.gewusst} von ${s.uebungen.gesamt} gewusst` }) : null),
      r.anzahl ? null : el('p', { class: 'leise klein', text: 'Klicke nach einem Gespräch im kleinen Fenster auf „Rückblick“. Dann siehst du hier, was dir schon gelingt.' })
    ),
    r.anzahl
      ? el(
          'div',
          { class: 'karte' },
          el('h3', { text: 'Das gelingt dir schon' }),
          ...r.gewohnheiten.map((w) => el('div', { class: 'balken breit' }, el('span', { text: w.satz }), el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${anteil(w.anzahl)}%` })), el('span', { class: 'leise', text: `${w.anzahl}/${r.anzahl}` }))),
          r.lernpunkte.length ? el('div', { class: 'abschnitt' }, el('h3', { text: 'Das wolltest du besser machen' }), el('ul', { class: 'md' }, ...r.lernpunkte.map((l) => el('li', { text: l.text })))) : null
        )
      : null,
  ];
}

// ---------- Kopfleiste ----------

// Das Menü links hat wenige Punkte; was zusammengehört, steht als Reiter oben.
const GRUPPEN = {
  ueben: [['ueben', 'Lernpfad'], ['fokus', 'Fokus']],
  universum: [['universum', 'Universum']],
  wissen: [['playbook', 'Playbook'], ['netzwerk', 'Netzwerk'], ['typen', 'Kundentypen'], ['fragen', 'Fragen'], ['begriffe', 'Fachbegriffe'], ['vokabelheft', 'Vokabelheft'], ['frameworks', 'Frameworks'], ['prompts', 'Prompts']],
  baum: [['baum', 'Einwände'], ['eingang', 'Eingang'], ['neu', 'Neuer Einwand']],
  profil: [['profil', 'Übersicht'], ['statistik', 'Statistiken']],
  einstellungen: [['einstellungen', 'Optionen']],
  hilfe: [['hilfe', 'So geht’s']],
};
const gruppeVon = (a) => Object.keys(GRUPPEN).find((g) => GRUPPEN[g].some(([x]) => x === a)) || 'baum';
const zuletztInGruppe = {};

function zeichneLeiste() {
  wendeAussehenAn(z.einstellungen);
  const aus = z.einstellungen.ausgeblendet || [];
  if (aus.includes(ansicht)) ansicht = 'baum';
  const gruppe = gruppeVon(ansicht);
  zuletztInGruppe[gruppe] = ansicht;
  for (const b of document.querySelectorAll('.nav')) {
    const g = b.dataset.gruppe;
    b.hidden = (GRUPPEN[g] || []).every(([x]) => aus.includes(x));
    b.classList.toggle('aktiv', g === gruppe);
  }
  const reiter = (GRUPPEN[gruppe] || []).filter(([x]) => !aus.includes(x) && x !== 'neu');
  const leiste = document.getElementById('unterleiste');
  fuelle(
    leiste,
    reiter.length > 1
      ? reiter.map(([x, name]) =>
          el('button', { class: 'unterreiter' + (x === ansicht ? ' aktiv' : ''), onclick: () => ((ansicht = x), (bearbeite = null), zeichne(), (flaeche.scrollTop = 0)) }, name, x === 'eingang' && imEingang().length ? el('span', { class: 'zahl', text: String(imEingang().length) }) : null)
        )
      : null
  );
  leiste.hidden = reiter.length <= 1;
  const n = imEingang().length;
  document.getElementById('eingangZahl').textContent = n ? String(n) : '';
  document.getElementById('fuss').textContent = tx(`${imBaum().length} Einwände im Baum`);

}

// ---------- Sales Baum ----------

function baumSpalte() {
  const spalte = el('div', { class: 'spalte karte baum' });
  const blatt = (e) =>
    el(
      'button',
      { class: 'blatt' + (e.id === gewaehlt ? ' aktiv' : ''), onclick: () => waehle(e.id) },
      el('span', { class: 'punkt' + (e.fehler ? ' fehler' : e.status !== 'geprueft' ? ' entwurf' : ''), title: e.status === 'geprueft' ? 'Geprüft' : 'Noch nicht geprüft' }),
      el('span', { class: 'name', text: e.titel }),
      e.storytelling === 'muss' ? el('span', { class: 'buch', title: 'Hier brauchst du eine Geschichte', text: 'Geschichte' }) : null
    );

  if (suchTreffer) {
    spalte.append(el('div', { class: 'phase', text: `Suche: ${suchTreffer.length} Treffer` }));
    if (!suchTreffer.length) spalte.append(el('p', { class: 'leer', text: 'Nichts gefunden.' }));
    for (const t of suchTreffer) if (einwand(t.id)) spalte.append(blatt(einwand(t.id)));
    return spalte;
  }

  const alle = imBaum();
  if (!alle.length) spalte.append(el('p', { class: 'leer', text: 'Noch keine Einwände. Lege den ersten mit „Neuer Einwand“ an.' }));
  const phasen = [...z.phasen];
  for (const e of alle) if (e.phase && !phasen.includes(e.phase)) phasen.push(e.phase);
  if (alle.some((e) => !e.phase)) phasen.push('');
  for (const phase of phasen) {
    const inPhase = alle.filter((e) => (e.phase || '') === phase);
    if (!inPhase.length) continue;
    spalte.append(
      el(
        'button',
        { class: 'phase' + (gewaehltePhase === phase && !gewaehlt ? ' aktiv' : ''), title: 'Leitfaden für diese Phase zeigen', onclick: () => waehlePhase(phase) },
        el('span', { text: phase || 'Ohne Phase' }),
        el('span', { class: 'chip', text: inPhase.length })
      )
    );
    const kategorien = [...new Set(inPhase.map((e) => e.kategorie || ''))].sort((a, b) => a.localeCompare(b, 'de'));
    for (const kat of kategorien) {
      if (kat) spalte.append(el('div', { class: 'kategorie', text: kat }));
      for (const e of inPhase.filter((x) => (x.kategorie || '') === kat).sort((a, b) => a.titel.localeCompare(b.titel, 'de'))) spalte.append(blatt(e));
    }
  }
  return spalte;
}

function detailSpalte() {
  const spalte = el('div', { class: 'spalte' });
  if (bearbeite) return spalte.append(editor()), spalte;
  const e = gewaehlt ? einwand(gewaehlt) : null;
  if (!e) {
    const info = z.phasenInfo.find((p) => p.titel === gewaehltePhase);
    if (!info) return spalte.append(el('div', { class: 'karte leer', text: 'Wähle links eine Phase oder einen Einwand.' })), spalte;
    // Leitfaden einer Gesprächsphase
    const teile = Object.entries(info.abschnitte).filter(([, text]) => text);
    fuelle(
      spalte,
      el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('p', { class: 'leise klein', text: 'Gesprächsphase' }), el('h1', { text: info.titel }))),
      teile.length
        ? el('div', { class: 'stapel' }, ...teile.map(([name, text], i) => el('div', { class: 'karte' + (i === 0 || name === 'Storytelling' ? ' gold' : '') }, el('h3', { text: name === 'Storytelling' ? 'Geschichte erzählen?' : name }), md(text))))
        : el('div', { class: 'karte leer', text: 'Für diese Phase gibt es noch keinen Leitfaden.' })
    );
    return spalte;
  }

  const a = e.abschnitte;
  const karte = (name, klasse) => (a[name] ? el('div', { class: 'karte ' + (klasse || '') }, el('h3', { text: anzeige(name) }), md(a[name])) : null);
  const weitere = Object.keys(a).filter((k) => !z.abschnitte.includes(k) && a[k]);
  fuelle(spalte,
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: e.titel }), e.zitat ? el('p', { class: 'zitat', text: `Der Kunde sagt: „${e.zitat}“` }) : null),
      el(
        'div',
        { class: 'aktionen' },
        el('button', { class: 'haupt', text: 'Bearbeiten', disabled: Boolean(e.fehler), onclick: () => oeffneEditor(e) }),
        el('button', { class: 'gefahr', text: 'Löschen', onclick: () => loesche(e.id) })
      )
    ),
    e.fehler ? el('div', { class: 'banner err', text: tx(e.fehler) + tx('. Die App ändert diese Notiz nicht. Du findest die Datei über Optionen → „Ordner öffnen“.') }) : null,
    el(
      'div',
      { class: 'chips' },
      statusChip(e),
      storyChip(e, true),
      e.phase ? el('span', { class: 'chip', text: e.phase }) : null,
      e.kategorie ? el('span', { class: 'chip', text: e.kategorie }) : null,
      ...e.aliases.map((x) => el('span', { class: 'chip', text: '„' + x + '“' }))
    ),
    el(
      'div',
      { class: 'raster' },
      el('div', { class: 'stapel' }, karte('Ziel der Antwort', 'gold'), karte('Was dahinter steckt'), karte('Beispielantwort'), karte('Variationen'), karte('Ähnliche Einwände')),
      el('div', { class: 'stapel' }, karte('Geschichte', e.storytelling === 'muss' ? 'gold' : ''), karte('Kernargumente'), karte('Hinweis'), ...weitere.map((k) => karte(k)))
    )
  );
  return spalte;
}

function zeichneBaum() {
  fuelle(flaeche, ...banner(), el('div', { class: 'zwei' }, baumSpalte(), detailSpalte()));
}

function waehle(id) {
  gewaehlt = id;
  bearbeite = null;
  ansicht = 'baum';
  zeichne();
}

function waehlePhase(phase) {
  gewaehltePhase = phase;
  gewaehlt = null;
  bearbeite = null;
  zeichne();
}

// ---------- Editor ----------

function oeffneEditor(e, zielOrdner) {
  bearbeite = {
    id: e ? e.id : null,
    ordner: zielOrdner || (e ? e.ordner : 'Einwaende'),
    daten: e
      ? { titel: e.titel, zitat: e.zitat, aliases: [...e.aliases], phase: e.phase, kategorie: e.kategorie, kundentypen: [...e.kundentypen], status: e.status, storytelling: e.storytelling, abschnitte: { ...e.abschnitte } }
      : { titel: suchfeld.value.trim(), zitat: '', aliases: [], phase: z.phasen[0] || '', kategorie: '', kundentypen: [], status: 'entwurf', storytelling: '', abschnitte: {} },
  };
  ansicht = 'baum';
  zeichne();
}

function editor() {
  const d = bearbeite.daten;
  const feld = (name, schluessel) =>
    el('div', { class: 'voll' }, el('label', { text: name }), el('input', { type: 'text', value: d[schluessel] || '', oninput: (ev) => (d[schluessel] = ev.target.value) }));
  const phasen = [...new Set([...z.phasen, d.phase].filter(Boolean))];
  const kategorien = [...new Set(imBaum().map((e) => e.kategorie).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
  const namen = [...z.abschnitte, ...Object.keys(d.abschnitte).filter((k) => !z.abschnitte.includes(k))];
  const tipp = {
    'Ziel der Antwort': 'Was will der Kunde eigentlich, und wie hilfst du ihm dabei? Er ist der Held, du der Wegbegleiter.',
    'Was dahinter steckt': 'Warum sagt der Kunde das wirklich (Gewohnheit, Angst vor einem Fehler, Schutz vor Druck), und was hilft dann?',
    Kernargumente: 'Eine Zeile pro Punkt, z. B. 1. **Stichwort** – Erklärung',
    Beispielantwort: 'Wörtlich, so wie du es im Gespräch sagst. Am besten mit einer Frage am Ende.',
    Variationen: 'Eine Zeile pro Variante, z. B. - **Kurz:** Text',
    Geschichte: 'Ein echtes Kundenbeispiel: wer, welches Ziel, welches Hindernis, welcher Schritt, welches Ergebnis.',
    Hinweis: 'Worauf musst du aufpassen?',
    'Ähnliche Einwände': 'Was kommt oft als Nächstes? Eine Zeile pro Verweis, z. B. - [[Zu teuer]]',
  };

  return el(
    'div',
    { class: 'karte' },
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: bearbeite.id ? 'Einwand bearbeiten' : 'Neuer Einwand' })), el('div', { class: 'aktionen' }, el('button', { text: 'Abbrechen', onclick: () => ((bearbeite = null), zeichne()) }), el('button', { class: 'haupt', text: 'Speichern', onclick: speichere }))),
    el(
      'div',
      { class: 'formular' },
      feld('Titel', 'titel'),
      feld('So sagt es der Kunde (Zitat)', 'zitat'),
      el('div', null, el('label', { text: 'Phase' }), el('select', { onchange: (ev) => (d.phase = ev.target.value) }, el('option', { value: '', text: 'Ohne Phase' }), ...phasen.map((p) => el('option', { value: p, text: p, selected: p === d.phase })))),
      el('div', null, el('label', { text: 'Kategorie' }), el('input', { type: 'text', value: d.kategorie || '', list: 'kategorien', oninput: (ev) => (d.kategorie = ev.target.value) }), el('datalist', { id: 'kategorien' }, ...kategorien.map((k) => el('option', { value: k })))),
      el('div', { class: 'voll' }, el('label', { text: 'Andere Formulierungen (eine pro Zeile). Danach sucht das Mini-Fenster.' }), el('textarea', { value: d.aliases.join('\n'), oninput: (ev) => (d.aliases = ev.target.value.split('\n').map((x) => x.trim()).filter(Boolean)) })),
      el('div', null, el('label', { text: 'Status' }), el('select', { onchange: (ev) => (d.status = ev.target.value) }, ...Object.entries(STATUS).map(([wert, s]) => el('option', { value: wert, text: s.text, selected: wert === d.status })))),
      el(
        'div',
        null,
        el('label', { text: 'Hilft hier eine Geschichte?' }),
        el(
          'select',
          { onchange: (ev) => (d.storytelling = ev.target.value) },
          ...[['', 'Noch nicht festgelegt'], ['muss', 'Ja, unbedingt'], ['kann', 'Kann helfen'], ['nein', 'Nein, hier nicht']].map(([wert, text]) => el('option', { value: wert, text, selected: wert === (d.storytelling || '') }))
        )
      ),
      ...namen.map((name) => el('div', { class: 'voll' }, el('label', { text: anzeige(name) + (tipp[name] ? ' · ' + tx(tipp[name]) : '') }), el('textarea', { value: d.abschnitte[name] || '', rows: name === 'Kernargumente' || name === 'Beispielantwort' ? 5 : 3, oninput: (ev) => (d.abschnitte[name] = ev.target.value) })))
    )
  );
}

async function speichere() {
  try {
    const r = await ruf('speichern', bearbeite);
    bearbeite = null;
    gewaehlt = r.id;
    z = await ruf('zustand');
    ansicht = 'baum';
    zeichne();
  } catch (e) {
    fehler(e);
  }
}

async function loesche(id) {
  try {
    const r = await ruf('loeschen', id);
    if (r.ok && gewaehlt === id) gewaehlt = null;
    z = await ruf('zustand');
    zeichne();
  } catch (e) {
    fehler(e);
  }
}

// ---------- Neuer Einwand ----------
// Nur eintippen, was der Kunde gesagt hat. Den Rest schreibt die KI.

const ERGEBNIS = {
  laeuft: { text: 'Antwort wird geschrieben …', klasse: '' },
  wartet: { text: 'wartet', klasse: '' },
  neu: { text: 'Neu im Baum', klasse: 'ok' },
  vorhanden: { text: 'Gab es schon, Formulierung gemerkt', klasse: 'gold' },
  gemerkt: { text: 'Im Eingang gemerkt, ohne Antwort', klasse: 'warn' },
  fehler: { text: 'Fehler', klasse: 'err' },
};

function zeichneNeu() {
  const feld = el('textarea', {
    id: 'neuFeld',
    rows: 6,
    value: neuText,
    placeholder: 'Das ist uns zu teuer\nDafür haben wir gerade keine Zeit\nWir sind mit unserem jetzigen System zufrieden',
    'aria-label': 'Was der Kunde gesagt hat, ein Einwand pro Zeile',
    disabled: neuLaeuft,
    oninput: (ev) => (neuText = ev.target.value),
  });
  const ohneKi = !z.einstellungen.kiAn || !z.einstellungen.schluesselGesetzt;
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Neuer Einwand' }), el('p', { class: 'leise', text: 'Schreib einfach auf, was der Kunde gesagt hat. Die passende Antwort wird für dich geschrieben. Mehrere auf einmal: ein Einwand pro Zeile.' }))),
    ohneKi
      ? el(
          'div',
          { class: 'banner warn' },
          'Damit die Antworten automatisch geschrieben werden, fehlt noch der API-Schlüssel. Ohne ihn werden deine Einwände nur gemerkt. ',
          el('span', { class: 'link', role: 'link', tabindex: '0', text: 'Zu den Optionen', onclick: (ev) => (ev.stopPropagation(), (ansicht = 'einstellungen'), zeichne()) })
        )
      : null,
    el(
      'div',
      { class: 'karte stapel' },
      feld,
      el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: neuLaeuft ? 'Bitte warten …' : 'Antwort schreiben lassen', disabled: neuLaeuft, onclick: starteNeu }), el('span', { class: 'leise klein', text: 'Dauert pro Einwand ein paar Sekunden.' }))
    ),
    el('div', { id: 'neuListe', class: 'stapel' })
  );
  zeichneNeuListe();
  if (!neuLaeuft) feld.focus();
}

function zeichneNeuListe() {
  const ziel = document.getElementById('neuListe');
  if (!ziel) return;
  fuelle(
    ziel,
    ...neuErgebnisse.map((r) => {
      const s = ERGEBNIS[r.status];
      return el(
        'div',
        { class: 'zeile' + (r.id ? '' : ' ruhig'), onclick: r.id && r.status !== 'gemerkt' ? () => waehle(r.id) : null },
        el('span', { class: 'titel', text: r.titel ? `${r.titel}  ·  „${r.satz}“` : `„${r.satz}“` }),
        el('span', { class: 'chip ' + s.klasse, text: r.grund ? `${s.text}: ${r.grund}` : s.text }),
        r.id && r.status !== 'gemerkt' ? el('span', { class: 'klein leise', text: 'ansehen' }) : null
      );
    })
  );
}

// Arbeitet die Zeilen nacheinander ab, damit jede Antwort die vorherigen kennt
// und Doppelte erkannt werden.
async function starteNeu() {
  const saetze = [...new Set(neuText.split('\n').map((x) => x.trim()).filter(Boolean))];
  if (!saetze.length || neuLaeuft) return;
  neuLaeuft = true;
  neuErgebnisse = saetze.map((satz) => ({ satz, status: 'wartet' }));
  neuText = '';
  zeichne();
  for (const eintrag of neuErgebnisse) {
    eintrag.status = 'laeuft';
    zeichneNeuListe();
    try {
      const r = await ruf('erzeugeEinwand', { satz: eintrag.satz });
      if (r.vorhanden) Object.assign(eintrag, { status: 'vorhanden', id: r.vorhanden, titel: r.titel });
      else if (r.gemerkt) Object.assign(eintrag, { status: 'gemerkt', id: r.gemerkt, grund: r.grund });
      else Object.assign(eintrag, { status: 'neu', id: r.id, titel: r.titel });
    } catch (e) {
      Object.assign(eintrag, { status: 'fehler', grund: e.message });
    }
    zeichneNeuListe();
  }
  z = await ruf('zustand');
  neuLaeuft = false;
  zeichne();
}

// ---------- Eingang ----------

async function schreibeAntwort(e, knopf) {
  knopf.disabled = true;
  knopf.textContent = tx('Wird geschrieben …');
  try {
    const r = await ruf('erzeugeEinwand', { satz: e.titel, eingangId: e.id });
    z = await ruf('zustand');
    if (r.gemerkt) meldung = { art: 'warn', text: `Für „${e.titel}“ konnte keine Antwort geschrieben werden. ${r.grund}` };
    else if (r.vorhanden) meldung = { art: 'warn', text: `„${e.titel}“ gab es schon als „${r.titel}“. Die Formulierung ist gemerkt.` };
    else return waehle(r.id);
    zeichne();
  } catch (err) {
    fehler(err);
  }
}

function zeichneEingang() {
  const liste = imEingang();
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Eingang' }), el('p', { class: 'leise', text: 'Hier landet, was du im Gespräch getippt hast und was das Tool noch nicht kannte. Ein Klick, und die Antwort wird für dich geschrieben.' }))),
    liste.length
      ? el(
          'div',
          { class: 'stapel' },
          ...liste.map((e) => {
            const knopf = el('button', { class: 'haupt', text: 'Antwort schreiben lassen', disabled: Boolean(e.fehler) });
            knopf.addEventListener('click', () => schreibeAntwort(e, knopf));
            return el(
              'div',
              { class: 'karte' },
              el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h2', { text: `„${e.titel}“` })), el('div', { class: 'aktionen' }, knopf, el('button', { text: 'Selbst schreiben', disabled: Boolean(e.fehler), onclick: () => oeffneEditor(e, 'Einwaende') }), el('button', { class: 'gefahr', text: 'Löschen', onclick: () => loesche(e.id) }))),
              e.abschnitte.Beispielantwort ? el('div', null, el('p', { class: 'leise klein', text: 'Schneller Vorschlag aus dem Gespräch (ungeprüft):' }), md(e.abschnitte.Beispielantwort)) : null
            );
          })
        )
      : el('div', { class: 'karte leer', text: 'Der Eingang ist leer. Neue Einwände landen hier, sobald du im Gespräch etwas tippst, das das Tool noch nicht kennt.' })
  );
}

// ---------- Statistik ----------
// Immer ein Kalendermonat. Mit jedem neuen Monat beginnt die Zählung bei null,
// frühere Monate bleiben zum Nachschauen erhalten.

const monatJetzt = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const monatName = (m) => new Date(Number(m.slice(0, 4)), Number(m.slice(5)) - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });

async function zeichneStatistik() {
  if (!monat) monat = monatJetzt();
  let s;
  try {
    s = await ruf('statistik', { monat });
  } catch (e) {
    return fehler(e);
  }
  if (ansicht !== 'statistik') return;
  const monate = [...new Set([monatJetzt(), monat, ...s.monate])].sort().reverse();
  const stelle = monate.indexOf(monat);
  const gehe = (m) => ((monat = m), zeichne());
  const wahl = el('div', { class: 'aktionen' },
    el('button', { text: '‹', title: 'Früherer Monat', 'aria-label': 'Früherer Monat', disabled: stelle >= monate.length - 1, onclick: () => gehe(monate[stelle + 1]) }),
    el('select', { 'aria-label': 'Monat', onchange: (ev) => gehe(ev.target.value) }, ...monate.map((m) => el('option', { value: m, text: monatName(m), selected: m === monat }))),
    el('button', { text: '›', title: 'Späterer Monat', 'aria-label': 'Späterer Monat', disabled: stelle <= 0, onclick: () => gehe(monate[stelle - 1]) })
  );
  const vergleich = (jetzt, vorher) => (s.vormonat ? `Vormonat: ${vorher}` : null);
  const kachel = (name, wert, zusatz, davor) => el('div', { class: 'karte kachel' }, el('div', { class: 'leise klein', text: name }), el('div', { class: 'wert', text: wert }), el('div', { class: 'leise klein', text: zusatz }), davor ? el('div', { class: 'leise klein', text: davor }) : null);
  const max = Math.max(1, ...s.einwaende.map((e) => e.anzahl));
  const benutzt = s.antworten.reduce((summe, a) => summe + a.genutzt, 0);
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Statistiken · ' + monatName(monat) }), el('p', { class: 'leise', text: 'Jeden Monat beginnt die Zählung neu. Frühere Monate kannst du oben rechts nachschauen. Über deine Kunden wird nichts gespeichert.' })), wahl),
    s.unlesbar ? el('div', { class: 'banner warn', text: `${s.unlesbar} Protokollzeilen waren nicht lesbar und wurden übersprungen.` }) : null,
    el(
      'div',
      { class: 'kacheln' },
      kachel('Einwände gehört', s.einwandEreignisse, 'so oft hast du nachgeschlagen', vergleich(s.einwandEreignisse, s.vormonat && s.vormonat.einwandEreignisse)),
      kachel('Verschiedene Einwände', s.einwaende.length, `von ${imBaum().length} im Baum`, vergleich(s.einwaende.length, s.vormonat && s.vormonat.verschiedene)),
      kachel('Unbekannte', s.neu.length, 'kannte das Tool noch nicht', vergleich(s.neu.length, s.vormonat && s.vormonat.neu)),
      kachel('Antworten benutzt', benutzt, 'mit Zifferntaste markiert', vergleich(benutzt, s.vormonat && s.vormonat.benutzt))
    ),
    el(
      'div',
      { class: 'stapel' },
      ...rueckblickKarten(s),
      el(
        'div',
        { class: 'karte' },
        el('h3', { text: 'Das hast du in diesem Monat am häufigsten gehört' }),
        s.einwaende.length
          ? s.einwaende.slice(0, 15).map((e) =>
              el('div', { class: 'balken' }, el('span', { text: e.titel }), el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${Math.round((e.anzahl / max) * 100)}%` })), el('span', { class: 'leise', text: e.anzahl }))
            )
          : el('p', { class: 'leer', text: monat === monatJetzt() ? 'In diesem Monat noch keine Daten. Die Statistik füllt sich mit jedem Gespräch.' : 'In diesem Monat gab es keine Daten.' })
      ),
      el(
        'div',
        { class: 'karte' },
        el('h3', { text: 'Diese Antworten hast du benutzt' }),
        s.antworten.length
          ? el('table', null, el('tr', null, el('th', { text: 'Einwand' }), el('th', { text: 'Antwort' }), el('th', { text: 'Benutzt' })), ...s.antworten.slice(0, 20).map((a) => el('tr', null, el('td', { text: a.einwand }), el('td', { text: a.antwort }), el('td', { text: a.genutzt }))))
          : el('p', { class: 'leer', text: 'Drücke im Mini-Fenster die Ziffer vor einer Antwort, wenn du sie benutzt hast.' })
      )
    )
  );
}

// ---------- Optionen ----------

const AKZENTE = [['gold', 'Gold'], ['blau', 'Blau'], ['gruen', 'Grün'], ['violett', 'Violett'], ['rot', 'Koralle']];
const POSITIONEN = [['oben-rechts', 'Oben rechts'], ['oben-links', 'Oben links'], ['unten-rechts', 'Unten rechts'], ['unten-links', 'Unten links'], ['mitte', 'Mitte']];
// Was sich ausblenden lässt. Sales Baum und Optionen bleiben immer da.
const BEREICHE = [['ueben', 'Lernen'], ['fokus', 'Fokus'], ['universum', 'Universum'], ['playbook', 'Playbook'], ['netzwerk', 'Netzwerk'], ['typen', 'Kundentypen'], ['fragen', 'Fragen'], ['begriffe', 'Fachbegriffe'], ['vokabelheft', 'Vokabelheft'], ['frameworks', 'Frameworks'], ['prompts', 'Prompts'], ['eingang', 'Eingang'], ['profil', 'Profil'], ['statistik', 'Statistiken'], ['hilfe', 'So geht’s']];
const MINI_BEREICHE = [['fragen', 'Fragen'], ['wert', 'Wert'], ['typ', 'Typ']];
const RUECKSETZEN = [
  ['statistik', 'Statistik zurücksetzen', 'Löscht alle Zählungen aller Monate. Deine Einwände bleiben.'],
  ['eingang', 'Eingang leeren', 'Entfernt alle noch nicht ausgearbeiteten Einträge im Eingang.'],
  ['vorlagen', 'Fehlende Vorlagen wiederherstellen', 'Legt gelöschte Start-Einwände neu an. Bestehende Notizen bleiben unverändert.'],
  ['einstellungen', 'Optionen auf Standard', 'Setzt Aussehen, Tastenkürzel und Fensterposition zurück. Vault und API-Schlüssel bleiben.'],
  ['einwaende', 'Alle Einwände auf Anfang', 'Verschiebt alle Einwände und den Eingang in den Papierkorb und legt die Start-Einwände neu an.'],
];

// Obsidian verbinden: Sales Universe speichert dann in deinem Obsidian-Vault.
function obsidianKarte() {
  const k = el('div', { class: 'karte obsidiankarte' }, el('h3', { text: 'Obsidian' }), el('p', { class: 'leise klein', text: 'Suche nach Obsidian …' }));
  const verbinde = async (pfad, frei) => {
    try {
      const r = await ruf('obsidianVerbinden', { pfad, frei });
      if (!r.ok) return;
      z = await ruf('zustand');
      meldung = { art: 'ok', text: tx('Verbunden. Sales Universe speichert jetzt in: ') + r.ziel };
    } catch (err) {
      return fehler(err);
    }
    zeichne();
  };
  ruf('obsidianListe')
    .then((o) => {
      let wahl = o.vaults[0] ? o.vaults[0].pfad : '';
      fuelle(
        k,
        el('div', { class: 'vokabelkopf' }, el('h3', { text: 'Obsidian' }), o.verbunden ? el('span', { class: 'chip ok', text: tx('Verbunden mit ') + o.verbunden.name }) : el('span', { class: 'chip', text: 'Nicht verbunden' })),
        el('p', { class: 'leise', text: 'Sales Universe speichert alles als Markdown-Dateien. Verbunden mit Obsidian liegt dein Wissen in deinem Obsidian-Vault: Einwände, Playbook, Fachbegriffe, Vokabeln, Frameworks und dein Lernstand. Dort kannst du nachlesen, verlinken und eigene Notizen ergänzen.' }),
        o.verbunden
          ? el('div', { class: 'aktionen oben' }, el('button', { class: 'haupt', text: 'In Obsidian öffnen', onclick: () => ruf('obsidianOeffnen') }), el('span', { class: 'leise klein', text: o.ordner }))
          : o.vaults.length
            ? el(
                'div',
                { class: 'aktionen oben' },
                el('select', { 'aria-label': 'Obsidian-Vault', onchange: (ev) => (wahl = ev.target.value) }, ...o.vaults.map((v) => el('option', { value: v.pfad, text: v.name }))),
                el('button', { class: 'haupt', text: 'Verbinden', disabled: o.test, onclick: () => verbinde(wahl, false) }),
                el('button', { text: 'Anderen Vault wählen …', disabled: o.test, onclick: () => verbinde(null, true) })
              )
            : el('div', { class: 'aktionen oben' }, el('button', { text: 'Obsidian-Vault wählen …', disabled: o.test, onclick: () => verbinde(null, true) }), el('button', { class: 'still', text: 'Obsidian herunterladen', onclick: () => ruf('obsidianHolen') })),
        o.verbunden ? null : el('p', { class: 'leise klein', text: 'Beim Verbinden kommt ein Ordner „Sales Universe“ in den Vault, dein bisheriges Wissen wird hineinkopiert. Der alte Ordner bleibt als Sicherung. Obsidian selbst wird nicht verändert.' })
      );
    })
    .catch(() => k.remove());
  return k;
}

function zeichneEinstellungen() {
  const e = { ...z.einstellungen, sprache: z.sprache, vaultPfad: z.root, schluessel: undefined, ausgeblendet: [...(z.einstellungen.ausgeblendet || [])] };
  const sichtbar = (schluessel, name) => el('div', { class: 'wahl' }, el('label', null, el('input', { type: 'checkbox', checked: !e.ausgeblendet.includes(schluessel), onchange: (ev) => (e.ausgeblendet = ev.target.checked ? e.ausgeblendet.filter((k) => k !== schluessel) : [...e.ausgeblendet, schluessel]) }), name));
  const zeile = (name, knoten, hinweis) => el('div', null, el('label', { text: name }), knoten, hinweis ? el('p', { class: 'leise klein', text: hinweis }) : null);
  const text = (schluessel, attrs) => el('input', { type: 'text', value: e[schluessel] ?? '', oninput: (ev) => (e[schluessel] = ev.target.value), ...attrs });
  const haken = (schluessel, name) => el('div', { class: 'wahl' }, el('label', null, el('input', { type: 'checkbox', checked: Boolean(e[schluessel]), onchange: (ev) => (e[schluessel] = ev.target.checked) }), name));
  const auswahl = (schluessel, paare, zahl) =>
    el('select', { onchange: (ev) => (e[schluessel] = zahl ? Number(ev.target.value) : ev.target.value) }, ...paare.map(([wert, name]) => el('option', { value: wert, text: name, selected: String(wert) === String(e[schluessel]) })));
  const pfad = text('vaultPfad');
  const karte = (titel, ...inhalt) => el('div', { class: 'karte' }, el('h3', { text: titel }), el('div', { class: 'formular' }, ...inhalt));

  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Optionen' }), el('p', { class: 'leise', text: 'Hier passt du die App an dich an. Änderungen gelten nach „Speichern“.' })), el('button', { class: 'haupt', text: 'Speichern', onclick: sichere })),
    el(
      'div',
      { class: 'stapel' },
      karte(
        'Sprache / Language',
        zeile('Sprache der App', auswahl('sprache', [['de', 'Deutsch'], ['en', 'English']]), 'Englisch hat einen eigenen Ordner mit englischen Einwänden, Playbook und Quiz. Deine deutschen Inhalte und dein Fortschritt bleiben erhalten und sind nach dem Zurückschalten wieder da.')
      ),
      karte(
        'Bereiche ein- und ausblenden',
        el('div', { class: 'voll' }, el('p', { class: 'leise klein', text: 'Hake ab, was du nicht mehr brauchst, zum Beispiel das Playbook nach dem Training. Ausgeblendetes ist nicht gelöscht und kommt mit einem Haken sofort zurück.' })),
        el('div', null, el('label', { text: 'Großes Fenster' }), ...BEREICHE.map(([schluessel, name]) => sichtbar(schluessel, name))),
        el('div', null, el('label', { text: 'Kleines Fenster' }), ...MINI_BEREICHE.map(([schluessel, name]) => sichtbar('mini:' + schluessel, name)))
      ),
      karte(
        'Aussehen',
        zeile('Akzentfarbe', auswahl('akzent', AKZENTE), 'Farbe für Knöpfe, Markierungen und Hervorhebungen.'),
        zeile('Schriftgröße', auswahl('schrift', [['klein', 'Klein'], ['normal', 'Normal'], ['gross', 'Groß'], ['riesig', 'Sehr groß']]), 'Gilt für beide Fenster.')
      ),
      karte(
        'Mini-Fenster',
        zeile('Wo soll es erscheinen?', auswahl('miniPosition', POSITIONEN), 'Am besten dort, wo es dein Gespräch nicht verdeckt.'),
        zeile('Vorschläge ohne Tippen', auswahl('vorschlaege', [[0, 'Keine'], [5, '5'], [7, '7'], [10, '10']], true), 'So viele häufige Einwände stehen zum Anklicken bereit.'),
        zeile('Tastenkürzel zum Einblenden', text('kuerzel'), `Aktuell: ${kuerzelText(e.kuerzel, z.mac)}. Schreibweise: CommandOrControl = Strg, Shift = Umschalt, Space = Leertaste.`),
        zeile('Tastenkürzel „Alles ausblenden“', text('kuerzelAusblenden'), `Aktuell: ${kuerzelText(e.kuerzelAusblenden, z.mac)}. Für den Moment, in dem du deinen Bildschirm teilst.`),
        el('div', { class: 'voll' }, haken('freigabeSchutz', 'Fenster aus Bildschirmfreigaben ausblenden'), el('p', { class: 'leise klein', text: z.mac ? 'Auf dem Mac ist dieser Schutz nicht verlässlich. Teile nur einen Tab oder nutze das Kürzel „Alles ausblenden“.' : 'Prüfe es einmal in einem Test-Gespräch, bevor du dich darauf verlässt.' }))
      ),
      karte(
        'Dein Angebot',
        zeile('Preis pro Platz im Monat (€)', el('input', { type: 'number', min: '0', step: '1', value: e.preisProPlatz, oninput: (ev) => (e.preisProPlatz = Number(ev.target.value)) }), 'Damit rechnet der Reiter „Wert“ im kleinen Fenster.'),
        zeile('Mindestpreis im Monat (€)', el('input', { type: 'number', min: '0', step: '1', value: e.mindestpreis, oninput: (ev) => (e.mindestpreis = Number(ev.target.value)) }), 'Weniger wird nie berechnet, auch bei wenigen Plätzen.')
      ),
      karte(
        'Tagesziel und Erinnerung',
        zeile('Tagesziel', auswahl('tagesziel', (z.ziele || []).map(([xp, name]) => [xp, `${tx(name)} · ${xp} XP`]), true), 'Die Serie zählt einen Tag, sobald du so viele XP gesammelt hast.'),
        zeile('Tageslimit für Neues', auswahl('tageslimit', [[15, '15 Minuten'], [30, '30 Minuten'], [45, '45 Minuten'], [60, '60 Minuten'], [0, 'Kein Limit']], true), 'Danach ist für heute Schluss mit neuen Lektionen. Die Wiederholung und das Nachlesen gehen immer.'),
        el('div', null, el('label', { text: 'Töne' }), haken('toene', 'Töne beim Üben'), el('p', { class: 'leise klein', text: 'Ein kurzer Klang bei richtig, falsch und am Ende einer Lektion.' })),
        el('div', { class: 'voll' }, haken('erinnerungAn', 'Täglich ans Üben erinnern'), el('p', { class: 'leise klein', text: 'Eine Mitteilung zur gewählten Uhrzeit, aber nur, wenn du an dem Tag noch nicht geübt hast. Ein Klick öffnet direkt „Lernen“.' })),
        zeile('Uhrzeit', el('input', { type: 'time', value: e.erinnerungZeit || '18:00', oninput: (ev) => (e.erinnerungZeit = ev.target.value) }), 'Am besten eine Zeit, zu der du meistens ein paar Minuten Luft hast.'),
        el('div', null, el('label', { text: 'Probieren' }), el('button', { text: 'Erinnerung jetzt zeigen', onclick: () => ruf('erinnerungTesten').catch(fehler) }), el('p', { class: 'leise klein', text: z.mac ? 'Kommt nichts? Dann in den Systemeinstellungen unter Mitteilungen Sales Universe erlauben.' : 'Kommt nichts? Dann in den Windows-Einstellungen unter Benachrichtigungen Sales Universe erlauben.' })),
        z.mac ? el('div', { class: 'voll' }, haken('menueleiste', 'Serie und Stufe in der Menüleiste zeigen'), el('p', { class: 'leise klein', text: 'Oben rechts neben dem Sales Universe-Symbol, zum Beispiel „3 · Broker“.' })) : null
      ),
      karte(
        'Beim Start',
        el('div', { class: 'voll' }, haken('autostart', 'Sales Universe automatisch mit dem Computer starten'), el('p', { class: 'leise klein', text: 'Dann ist das Mini-Fenster immer sofort per Tastenkürzel da.' })),
        el('div', { class: 'voll' }, haken('startHaupt', 'Beim Start das große Fenster zeigen'), el('p', { class: 'leise klein', text: 'Ausgeschaltet startet die App unauffällig im Hintergrund. Du findest sie dann neben der Uhr.' }))
      ),
      karte(
        'Antworten schreiben lassen (KI)',
        el('div', { class: 'voll' }, haken('kiAn', 'KI einschalten'), el('p', { class: 'leise klein', text: 'Gesendet werden nur dein getippter Text, die Titel deiner Einwände und die Notiz Produkt.md.' + (z.produktVorhanden ? '' : ' Produkt.md fehlt noch.') })),
        zeile('Anthropic-API-Schlüssel', el('input', { type: 'password', placeholder: z.einstellungen.schluesselGesetzt ? 'Hinterlegt. Zum Ändern neu eingeben.' : 'sk-ant-…', autocomplete: 'off', oninput: (ev) => (e.schluessel = ev.target.value) }), 'Wird verschlüsselt auf diesem Gerät gespeichert, nie im Vault.'),
        zeile('Wartezeit im Gespräch (Millisekunden)', el('input', { type: 'number', min: '1000', max: '15000', step: '500', value: e.kiTimeoutMs, oninput: (ev) => (e.kiTimeoutMs = Number(ev.target.value)) }), 'Danach geht es ohne Vorschlag weiter.'),
        zeile('Modell (leer = Standard)', text('modell', { placeholder: 'Standard' }), 'Nur ändern, wenn du weißt, was du tust.')
      ),
      karte(
        'Speicherort',
        el('div', { class: 'voll' }, el('label', { text: 'Ordner mit deinen Einwänden (Vault)' }), el('div', { class: 'aktionen' }, pfad, el('button', { text: 'Wählen …', onclick: async () => { const p = await ruf('vaultWaehlen').catch(fehler); if (p) pfad.value = e.vaultPfad = p; } }), el('button', { text: 'Ordner öffnen', onclick: () => ruf('ordnerOeffnen') })), el('p', { class: 'leise klein', text: 'Hier liegen deine Einwände und alle Texte als Dateien. Ein leerer Ordner wird mit den Start-Einwänden gefüllt.' })),
        zeile('Name dieses Geräts', text('geraet'), 'Jedes Gerät zählt für sich, damit beim Abgleich nichts verloren geht.')
      ),
      obsidianKarte(),
      el(
        'div',
        { class: 'karte' },
        el('h3', { text: 'Wissen weitergeben' }),
        el('p', { class: 'leise klein', text: 'Speichert alle Einwände, das Playbook, Kundentypen, Fragen, Quiz und deine Prompts in einer Datei. Wer sie in seinem Sales Universe öffnet, hat sofort alles von dir. Deine Gespräche, Notizen und Statistiken bleiben bei dir.' }),
        el(
          'div',
          { class: 'ruecksetzen' },
          el('div', { class: 'platz' }, el('strong', { text: 'Alles in eine Datei speichern' }), el('p', { class: 'leise klein', text: 'Die Datei schickst du weiter, zum Beispiel per E-Mail oder Stick.' })),
          el('button', { class: 'haupt', text: 'Wissen exportieren', onclick: async () => {
            try {
              const r = await ruf('exportieren');
              if (r.ok) meldung = { art: 'ok', text: `Gespeichert: ${r.einwaende} Einwände und ${r.dateien - r.einwaende} weitere Notizen in ${r.datei}` };
              zeichne();
            } catch (err) { fehler(err); }
          } })
        ),
        el(
          'div',
          { class: 'ruecksetzen' },
          el('div', { class: 'platz' }, el('strong', { text: 'Datei von jemand anderem öffnen' }), el('p', { class: 'leise klein', text: 'Neues kommt dazu. Bei Notizen, die du schon in anderer Fassung hast, wirst du gefragt.' })),
          el('button', { text: 'Wissen importieren', onclick: async () => {
            try {
              const r = await ruf('importieren');
              if (r.ok) {
                z = await ruf('zustand');
                lernstand = null;
                meldung = { art: 'ok', text: `Importiert${r.von ? ' von ' + r.von : ''}: ${r.neu} neu, ${r.ersetzt} ersetzt, ${r.behalten} behalten, ${r.unveraendert} waren schon gleich.` };
              }
              zeichne();
            } catch (err) { fehler(err); }
          } })
        )
      ),
      el(
        'div',
        { class: 'karte' },
        el('h3', { text: 'Daten zurücksetzen' }),
        el('p', { class: 'leise klein', text: 'Vor jedem Schritt wirst du noch einmal gefragt. Entferntes landet im Papierkorb und lässt sich von dort zurückholen.' }),
        ...RUECKSETZEN.map(([was, name, hinweis]) =>
          el('div', { class: 'ruecksetzen' }, el('div', { class: 'platz' }, el('strong', { text: name }), el('p', { class: 'leise klein', text: hinweis })), el('button', { class: 'gefahr', text: name, onclick: () => setzeZurueck(was) }))
        )
      )
    )
  );

  async function sichere() {
    try {
      if (e.schluessel === undefined) delete e.schluessel;
      delete e.schluesselGesetzt;
      z = await ruf('einstellungenSpeichern', e);
      meldung = { art: 'ok', text: 'Gespeichert.' };
      zeichne();
    } catch (err) {
      fehler(err);
    }
  }
}

async function setzeZurueck(was) {
  try {
    const r = await ruf('zuruecksetzen', was);
    z = await ruf('zustand');
    if (r.ok) meldung = { art: 'ok', text: r.text };
    if (was === 'einwaende') gewaehlt = null;
    zeichne();
  } catch (err) {
    fehler(err);
  }
}


// ---------- Playbook ----------
// Das Sales-Wissen in Kapiteln. Gelesene Kapitel zählen zum Lernfortschritt.

let lernstand = null; // { einwand, wissen, typ, gelesen } aus dem Protokoll
let kapitelOffen = null;

async function ladeLernstand() {
  lernstand = await ruf('uebungStand').catch(() => ({ einwand: {}, wissen: {}, typ: {}, methode: {}, vokabel: {}, gelesen: [], tests: {} }));
  for (const b of ['methode', 'vokabel', 'tests']) lernstand[b] = lernstand[b] || {};
}

async function zeichnePlaybook() {
  if (!lernstand) await ladeLernstand();
  if (ansicht !== 'playbook') return;
  const alle = z.playbook;
  if (!alle.some((k) => k.id === kapitelOffen)) {
    const offen = alle.find((k) => !lernstand.gelesen.includes(k.titel));
    kapitelOffen = (offen || alle[0] || {}).id || null;
  }
  const k = alle.find((x) => x.id === kapitelOffen);
  const stelle = alle.indexOf(k);
  const links = el(
    'div',
    { class: 'spalte karte baum' },
    el('div', { class: 'phase' }, el('span', { text: 'Playbook' }), el('span', { class: 'chip', text: `${alle.filter((x) => lernstand.gelesen.includes(x.titel)).length} von ${alle.length} gelesen` })),
    alle.length
      ? alle.map((x, i) =>
          el('button', { class: 'blatt gespraech' + (x.id === kapitelOffen ? ' aktiv' : ''), onclick: () => ((kapitelOffen = x.id), zeichne()) }, el('span', { class: 'nr', text: lernstand.gelesen.includes(x.titel) ? '✓' : i + 1 }), el('span', { class: 'name', text: x.titel }))
        )
      : el('p', { class: 'leer', text: 'Kein Playbook gefunden. Stelle es unter Optionen mit „Fehlende Vorlagen wiederherstellen“ wieder her.' })
  );
  const rechts = el('div', { class: 'spalte', id: 'kapitel' });
  if (k) {
    const gelesen = lernstand.gelesen.includes(k.titel);
    const weiter = alle[stelle + 1];
    fuelle(
      rechts,
      el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('p', { class: 'leise klein', text: `Kapitel ${stelle + 1} von ${alle.length}` }), el('h1', { text: k.titel }), el('p', { class: 'leise', text: k.kurz }))),
      el('div', { class: 'stapel lesen' }, ...Object.entries(k.abschnitte).filter(([, text]) => text).map(([name, text], i) => el('div', { class: 'karte' + (i === 0 ? ' gold' : '') }, el('h3', { text: name }), md(text)))),
      el(
        'div',
        { class: 'aktionen unten' },
        el('button', {
          class: 'haupt',
          text: gelesen ? (weiter ? 'Weiter zum nächsten Kapitel' : 'Fertig') : weiter ? 'Gelesen, weiter' : 'Gelesen',
          onclick: async () => {
            if (!gelesen) {
              await ruf('gelesen', k.titel).catch(() => {});
              lernstand.gelesen.push(k.titel);
            }
            if (weiter) kapitelOffen = weiter.id;
            zeichne();
            const ziel = document.getElementById('kapitel');
            if (ziel) ziel.scrollTop = 0;
          },
        }),
        el('button', { text: 'Wissen dazu testen', onclick: () => starteLernen('wissen') })
      )
    );
  }
  fuelle(flaeche, ...banner(), el('div', { class: 'zwei' }, links, rechts));
}

// ---------- Üben ----------
// Trainings: Einwände beantworten, Wissen aus dem Playbook, Kundentypen
// erkennen, Startup-Vokabeln, Frameworks und der gemischte Test. Jeder Bereich
// hat drei Level. Was noch nicht sitzt, kommt öfter dran.
//
// Eine Karte wird beim Ziehen einmal fertig gebaut (Antworten, Reihenfolge,
// Zeitlimit) und in "lernen.k" gehalten. Neu zeichnen ändert daran nichts.

const ABFRAGE = window.SG_ABFRAGE;
let lernen = null; // { modus, rahmen, stapel, stufe, karte, k, offen, antwort, pruefung, feedback, umgedreht, runde, test }
let uhr = null; // Zeitlimit der offenen Karte

const LEVEL = [[1, 'Leicht'], [2, 'Mittel'], [3, 'Profi']];
const LEVEL_TEXT = {
  einwand: ['Mit Hinweis, worauf es bei der Antwort ankommt.', 'Antwort tippen, prüfen lassen und selbst einschätzen.', 'Kein Aufdecken ohne Tippen. Es zählt nur, was die Prüfung sagt: 6 von 7 Punkten.'],
  wissen: ['Drei Antworten zur Wahl.', 'Alle vier Antworten zur Wahl.', 'Alle vier Antworten und 20 Sekunden pro Frage.'],
  typ: ['Die Typen mit kurzer Beschreibung.', 'Nur die Namen der Typen.', 'Nur die Namen und 12 Sekunden pro Satz.'],
  vokabel: ['Karteikarten: Begriff lesen, umdrehen, selbst einschätzen.', 'Begriff lesen, die richtige von vier Erklärungen wählen.', 'Erklärung lesen, den Begriff selbst eintippen.'],
  methode: ['Drei Antworten, die falschen aus anderen Frameworks.', 'Vier Antworten aus demselben Framework.', 'Teile selbst eintippen, ohne Auswahl.'],
  test: ['10 Fragen, drei Antworten zur Wahl.', '15 Fragen aus allen Bereichen.', '25 Fragen, 20 Sekunden pro Frage, mit Tippfragen.'],
};
// Sekunden pro Frage auf Level 3
const ZEIT = { wissen: 20, typ: 12, test: 20, testTippen: 30 };

// Zieht die nächste Karte: nie geübt und zuletzt falsch kommen bevorzugt.
function zieheKarte(schluessel, stand, vorherige) {
  const moeglich = schluessel.filter((s) => s !== vorherige);
  if (!moeglich.length) return schluessel[0] || null;
  const gewicht = (s) => {
    const x = stand[s];
    if (!x) return 4;
    if (x.zuletzt === false) return 6;
    return Math.max(1, 3 - Math.min(2, x.gewusst - x.nicht));
  };
  let wurf = Math.random() * moeglich.reduce((a, s) => a + gewicht(s), 0);
  for (const s of moeglich) {
    wurf -= gewicht(s);
    if (wurf <= 0) return s;
  }
  return moeglich[0];
}

const mische = (liste) => liste.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

// Reihenfolge der Antworten festlegen; "anzahl" kürzt auf so viele Antworten,
// die richtige ist immer dabei.
function bereite(k, anzahl) {
  const falsch = mische(k.optionen.map((_, i) => i).filter((i) => i !== k.richtig)).slice(0, Math.max(1, (anzahl || k.optionen.length) - 1));
  return { ...k, folge: k.feste ? k.optionen.map((_, i) => i) : mische([k.richtig, ...falsch]), wahl: null };
}

// Drei falsche Antworten: zuerst aus "eigene", dann aus "fremde".
function ablenker(richtig, eigene, fremde, anzahl = 3) {
  const aus = [];
  for (const x of [...mische(eigene), ...mische(fremde)]) if (x !== richtig && !aus.includes(x) && aus.length < anzahl) aus.push(x);
  return aus;
}

const vorlage = (text, werte) => String(text || '').replace(/\{(\w)\}/g, (_, k) => (werte[k] == null ? '' : werte[k]));

// Karten für "Kundentyp erkennen": die typischen Sätze jedes Typs.
function typKarten() {
  const karten = [];
  for (const t of z.archetypen) {
    const saetze = String(t.abschnitte['Typische Sätze'] || '').split('\n').map((s) => s.replace(/^[-*]\s+/, '').replace(/^[„“"]|[“”"]$/g, '').trim()).filter(Boolean);
    for (const satz of saetze) karten.push({ satz, typ: t.titel });
  }
  return karten;
}

const uebKarten = () => imBaum().filter((e) => e.abschnitte.Beispielantwort);

function wissenKarten(stufe) {
  return z.quiz.map((q) => bereite({ id: q.frage, bereich: 'wissen', thema: q.frage, frage: q.frage, optionen: q.antworten, richtig: q.richtig, erklaerung: q.erklaerung }, stufe === 1 ? 3 : 4));
}

// Aus jedem Framework entstehen Karten: wofür ein Buchstabe steht, was ein
// Teil bedeutet, zu welchem Teil eine Kundenfrage gehört und was als Nächstes
// kommt. Leicht: drei Antworten, die falschen aus anderen Frameworks. Mittel:
// vier aus demselben Framework. Profi: Namen selbst eintippen.
function methodenKarten(name, stufe = 2) {
  const m = z.methoden;
  const r = m && m.rahmen.find((x) => x.name === name);
  if (!r) return [];
  const v = m.vorlagen;
  const namen = r.teile.map((t) => t.name);
  const bedeutungen = r.teile.map((t) => t.bedeutung);
  const fremdeNamen = m.rahmen.filter((x) => x !== r).flatMap((x) => x.teile.map((t) => t.name));
  const fremdeBedeutungen = m.rahmen.filter((x) => x !== r).flatMap((x) => x.teile.map((t) => t.bedeutung));
  const falsche = (richtig, eigene, fremde) => (stufe === 1 ? ablenker(richtig, fremde, eigene, 2) : ablenker(richtig, eigene, fremde));
  const karte = (id, frage, richtig, falsch, erklaerung, zitat, tippbar) => {
    const k = { id, bereich: 'methode', thema: id, frage, zitat, erklaerung };
    if (stufe === 3 && tippbar) return { ...k, tippen: true, loesung: richtig, label: 'Welcher Teil ist es? Tippe den Namen.', wahl: null, eingabe: '' };
    return bereite({ ...k, optionen: [richtig, ...falsch], richtig: 0 });
  };
  const karten = [];
  r.teile.forEach((t, i) => {
    const doppelt = r.teile.filter((u) => u.kuerzel === t.kuerzel).length > 1;
    const erklaerung = `**${t.name}:** ${t.bedeutung}`;
    karten.push(karte(`${r.name}|buchstabe|${i}`, vorlage(doppelt ? v.buchstabeStelle : v.buchstabe, { f: r.name, k: t.kuerzel, n: i + 1 }), t.name, falsche(t.name, namen, fremdeNamen), erklaerung, null, true));
    karten.push(karte(`${r.name}|bedeutung|${i}`, vorlage(v.bedeutung, { f: r.name, t: t.name }), t.bedeutung, falsche(t.bedeutung, bedeutungen, fremdeBedeutungen), erklaerung));
    if (t.frage) karten.push(karte(`${r.name}|frage|${i}`, vorlage(v.frage, { f: r.name }), t.name, falsche(t.name, namen, fremdeNamen), erklaerung, t.frage, true));
    if (i < r.teile.length - 1) {
      const naechster = r.teile[i + 1].name;
      karten.push(karte(`${r.name}|reihe|${i}`, vorlage(v.reihe, { f: r.name, t: t.name }), naechster, falsche(naechster, namen.filter((n) => n !== t.name), fremdeNamen), namen.join(' → '), null, true));
    }
  });
  // Quizfragen aus dem Dokument (eigene Frameworks)
  (r.quiz || []).forEach((q, i) => karten.push(bereite({ id: `${r.name}|quiz|${i}`, bereich: 'methode', thema: `${r.name}|quiz|${i}`, frage: q.frage, optionen: [q.richtig, ...q.falsch], richtig: 0, erklaerung: q.erklaerung }, stufe === 1 ? 3 : 4)));
  return karten;
}

const alleMethodenKarten = () => ((z.methoden || {}).rahmen || []).flatMap((r) => methodenKarten(r.name));

// ----- Vokabeln -----

const STAPEL_FACH = 'Meine Fachbegriffe';
const gebiete = () => [...new Set((z.vokabeln || []).map((v) => v.gebiet).filter(Boolean))].sort((a, b) => tx(a).localeCompare(tx(b)));

function vokabelListe(stapel) {
  if (stapel === STAPEL_FACH) return (z.begriffe || []).map((b) => ({ begriff: b.begriff, gebiet: STAPEL_FACH, erklaerung: b.erklaerung }));
  const alle = z.vokabeln || [];
  return stapel && stapel !== 'alle' ? alle.filter((v) => v.gebiet === stapel) : alle;
}

// Leicht: Karteikarte. Mittel: vier Erklärungen, die falschen bevorzugt aus
// demselben Gebiet, damit Raten nicht reicht. Profi: Begriff eintippen.
// Im Test gibt es keine Karteikarten, dort ist Leicht eine Auswahl aus drei.
function vokabelKarten(stapel, stufe, imTest) {
  const liste = vokabelListe(stapel);
  const vorrat = stapel === STAPEL_FACH ? liste : z.vokabeln || [];
  return liste.map((v) => {
    const k = { id: v.begriff, bereich: 'vokabel', thema: v.begriff, begriff: v.begriff, gebiet: v.gebiet, wahl: null };
    if (stufe === 1 && !imTest) return { ...k, karteikarte: true, erklaerung: v.erklaerung };
    if (stufe === 3) return { ...k, tippen: true, text: v.erklaerung, loesung: v.begriff, label: 'Welcher Begriff ist das?', eingabe: '' };
    const falsch = ablenker(v.erklaerung, vorrat.filter((x) => x.gebiet === v.gebiet).map((x) => x.erklaerung), vorrat.map((x) => x.erklaerung), stufe === 1 ? 2 : 3);
    // Zu jeder falschen Erklärung der Begriff, damit man auch aus dem Fehler lernt.
    const herkunft = [v.begriff, ...falsch.map((f) => (vorrat.find((x) => x.erklaerung === f) || {}).begriff || '')];
    return bereite({ ...k, frage: v.begriff, gross: true, optionen: [v.erklaerung, ...falsch], herkunft, richtig: 0 });
  });
}

function vokabelStatus(begriff) {
  const s = (lernstand.vokabel || {})[begriff];
  if (!s) return ['neu', 'Neu'];
  if (s.zuletzt === false) return ['warn', 'Üben'];
  if (s.stufe >= 3) return ['gold', 'Profi'];
  return ['ok', 'Sitzt'];
}

// ----- Level -----

function bereichsSchluessel(b) {
  if (b === 'einwand') return uebKarten().map((e) => e.titel);
  if (b === 'wissen') return z.quiz.map((q) => q.frage);
  if (b === 'typ') return typKarten().map((k) => k.satz);
  if (b === 'methode') return alleMethodenKarten().map((k) => k.id);
  if (b === 'vokabel') return (z.vokabeln || []).map((v) => v.begriff);
  return [];
}

function offenBis(b) {
  if (b === 'test') {
    const t = lernstand.tests || {};
    return (t[2] && t[2].prozent >= 80) || t[3] ? 3 : 2;
  }
  return ABFRAGE.offenBis(lernstand[b] || {}, bereichsSchluessel(b));
}

const levelVon = (b) => Math.min(((z.einstellungen.level || {})[b]) || 2, offenBis(b));

function sperrText(b) {
  if (b === 'test') return 'Profi wird frei, sobald du einen Test auf Mittel mit mindestens 80 % schaffst.';
  return `Profi wird frei, wenn die Hälfte auf Mittel sitzt. Noch ${ABFRAGE.fehltBis3(lernstand[b] || {}, bereichsSchluessel(b))} richtige Antworten.`;
}

async function setzeLevel(b, n, danach) {
  try {
    z = await ruf('einstellungenSpeichern', { level: { ...(z.einstellungen.level || {}), [b]: n } });
  } catch (err) {
    return fehler(err);
  }
  if (danach) danach();
  else zeichne();
}

// Drei Knöpfe Leicht, Mittel, Profi. "danach" startet eine laufende Übung neu.
function levelWahl(b, danach, mitText = true) {
  const offen = offenBis(b);
  const jetzt = levelVon(b);
  return el(
    'div',
    { class: 'levelwahl' },
    el(
      'div',
      { class: 'segment', role: 'group', 'aria-label': 'Level' },
      ...LEVEL.map(([n, name]) => el('button', { class: n === jetzt ? 'an' : '', 'aria-pressed': String(n === jetzt), disabled: n > offen, title: n > offen ? sperrText(b) : LEVEL_TEXT[b][n - 1], onclick: () => (n === jetzt ? null : setzeLevel(b, n, danach)) }, name, n > offen ? el('span', { class: 'schloss', 'aria-hidden': 'true' }) : null))
    ),
    mitText ? el('p', { class: 'leise klein', text: LEVEL_TEXT[b][jetzt - 1] }) : null,
    mitText && offen < 3 ? el('p', { class: 'leise klein sperre', text: sperrText(b) }) : null
  );
}

// ----- Ablauf -----

const neueRunde = () => ({ gewusst: 0, nicht: 0, serie: 0, beste: 0 });

// "wunsch": genau diese Karte ziehen (aus dem Universum), sonst wie gewohnt.
function naechste(vorherige, wunsch) {
  const l = lernen;
  const zieh = (ids, stand) => (wunsch && ids.includes(wunsch) ? wunsch : zieheKarte(ids, stand, vorherige));
  Object.assign(l, { offen: false, antwort: '', pruefung: null, feedback: null, feedbackLaeuft: false, umgedreht: false, k: null });
  if (l.modus === 'einwand') {
    l.karte = zieh(uebKarten().map((e) => e.id), Object.fromEntries(uebKarten().map((e) => [e.id, lernstand.einwand[e.titel]]).filter(([, s]) => s)));
    if (l.karte) l.k = { id: l.karte, bereich: 'einwand', wahl: null };
  } else if (l.modus === 'typ') {
    const karten = typKarten();
    l.karte = zieh(karten.map((k) => k.satz), lernstand.typ);
    const k = karten.find((x) => x.satz === l.karte);
    if (k) l.k = { id: k.satz, bereich: 'typ', thema: k.satz, satz: k.satz, typ: k.typ, wahl: null };
  } else {
    const netz = l.filter === 'netzwerk' ? new Set(netzwerkFragen()) : null;
    const karten = l.modus === 'wissen' ? wissenKarten(l.stufe).filter((k) => !netz || netz.has(k.id)) : l.modus === 'methode' ? methodenKarten(l.rahmen, l.stufe) : vokabelKarten(l.stapel, l.stufe);
    l.karte = zieh(karten.map((k) => k.id), lernstand[l.modus] || {});
    l.k = karten.find((k) => k.id === l.karte) || null;
  }
  if (l.k) starteUhr(l.k);
}

async function starteLernen(modus, rahmen, stapel) {
  if (!lernstand) await ladeLernstand();
  stoppeUhr();
  ansicht = 'ueben';
  const grund = modus && modus !== 'heft' ? sperre() : null;
  if (grund) {
    lernen = { modus: 'sperre', grund, runde: neueRunde() };
    zeichne();
    return;
  }
  lernen = { modus, rahmen, stapel: stapel || 'alle', stufe: modus && modus !== 'heft' ? levelVon(modus) : 2, runde: neueRunde() };
  if (modus === 'test') lernen.test = { fragen: testFragen(lernen.stufe), i: 0 };
  else if (modus && modus !== 'heft') naechste(null);
  zeichne();
  flaeche.scrollTop = 0;
}

// Den Übungsstand im Fenster nachführen, ohne das Protokoll neu zu lesen.
function merkeStand(bereich, schluessel, gewusst, stufe) {
  const b = (lernstand[bereich] = lernstand[bereich] || {});
  const s = (b[schluessel] = b[schluessel] || { gewusst: 0, nicht: 0, zuletzt: null, stufe: 0 });
  if (gewusst) s.gewusst++;
  else s.nicht++;
  s.zuletzt = gewusst;
  if (gewusst) s.stufe = Math.max(s.stufe || 0, stufe || 2);
}

// Eine Antwort zählen: ins Protokoll, in den Lernstand und in die Runde.
async function zaehle(k, ok, stufe) {
  const r = lernen.runde;
  ton(ok ? 'richtig' : 'falsch');
  if ((lernen.modus === 'lektion' || lernen.modus === 'wiederholung') && !ok) lektionFehler(k);
  r[ok ? 'gewusst' : 'nicht']++;
  r.serie = ok ? r.serie + 1 : 0;
  r.beste = Math.max(r.beste, r.serie);
  const schluessel = k.bereich === 'einwand' ? (einwand(k.id) || {}).titel : k.thema;
  merkeStand(k.bereich, schluessel, ok, stufe);
  // Lernzeit für das Tageslimit: von "Karte gezeigt" bis zur Antwort, gedeckelt.
  const sekunden = k.gezeigt ? Math.min(k.bereich === 'einwand' ? 300 : 120, Math.round((Date.now() - k.gezeigt) / 1000)) : 0;
  if (lernstand) {
    const tag = heuteTag();
    lernstand.tage = lernstand.tage || {};
    const h = (lernstand.tage[tag] = lernstand.tage[tag] || { sekunden: 0, karten: 0, neu: 0, richtig: 0, lektionen: 0, wiederholung: false });
    h.sekunden += sekunden;
    h.karten++;
  }
  try {
    await ruf('uebung', k.bereich === 'einwand' ? { id: k.id, bereich: 'einwand', gewusst: ok, stufe, sekunden } : { bereich: k.bereich, thema: k.thema, gewusst: ok, stufe, sekunden });
  } catch {
    // Weiter üben, auch wenn das Protokoll gerade nicht schreibbar ist.
  }
}

// ----- Zeitlimit (nur Level Profi) -----

function zeitFuer(k) {
  const l = lernen;
  if (!l || l.stufe !== 3 || !k || k.karteikarte) return 0;
  if (l.modus === 'test') return k.tippen ? ZEIT.testTippen : ZEIT.test;
  return k.tippen ? 0 : ZEIT[l.modus] || 0;
}

function stoppeUhr() {
  if (uhr) clearTimeout(uhr);
  uhr = null;
}

function starteUhr(k) {
  stoppeUhr();
  const s = zeitFuer(k);
  if (!s || k.wahl != null) return;
  k.dauer = s;
  k.frist = Date.now() + s * 1000;
  const l = lernen;
  uhr = setTimeout(async () => {
    uhr = null;
    if (lernen !== l || k.wahl != null) return;
    k.zeitum = true;
    k.wahl = k.tippen ? 'zeit' : k.optionen ? -1 : '';
    await zaehle(k, false, l.stufe);
    if (ansicht === 'ueben') zeichne();
  }, s * 1000);
}

// Der Balken läuft per CSS ab; neu zeichnen setzt ihn an die richtige Stelle.
function zeitBalken(k) {
  if (!k.frist || k.wahl != null) return null;
  const vorbei = Math.min(k.dauer, (Date.now() - (k.frist - k.dauer * 1000)) / 1000);
  return el('div', { class: 'zeit', 'aria-hidden': 'true' }, el('div', { class: 'zeitfuell', style: `animation-duration:${k.dauer}s;animation-delay:-${vorbei.toFixed(2)}s` }));
}

// ----- Bausteine der Karten -----

function standText(bereich, schluessel) {
  const s = (lernstand[bereich] || {})[schluessel];
  return s ? `bisher ${s.gewusst}× richtig, ${s.nicht}× falsch` : 'neu für dich';
}

function rueckmeldung(k, ok, ...inhalt) {
  return el('div', { class: 'karte rueck' + (ok ? ' gold' : ' daneben') }, el('h3', { text: k.zeitum ? 'Zeit abgelaufen' : ok ? 'Richtig' : 'Nicht ganz' }), ...inhalt);
}

async function waehleAntwort(k, i) {
  if (k.wahl != null) return;
  k.wahl = i;
  stoppeUhr();
  await zaehle(k, i === k.richtig, lernen.stufe);
  zeichne();
}

// Eine Frage mit Auswahl. Ziffern 1 bis 4 wählen, Enter geht weiter.
function mcKarte(k, unten) {
  if (!k.gezeigt) k.gezeigt = Date.now();
  const beantwortet = k.wahl != null;
  const ok = k.wahl === k.richtig;
  return el(
    'div',
    { class: 'karte lernkarte' },
    k.oben ? el('p', { class: 'leise klein', text: k.oben }) : null,
    zeitBalken(k),
    el('p', { class: k.gross ? 'begriffgross' : 'kundensatz', text: k.frage }),
    k.zitat ? el('p', { class: 'zitatfrage', text: `„${k.zitat}“` }) : null,
    el(
      'div',
      { class: 'stapel eng' },
      ...k.folge.map((i, n) =>
        el(
          'button',
          {
            class: 'antwortwahl' + (beantwortet && i === k.richtig ? ' richtig' : '') + (beantwortet && i === k.wahl && !ok ? ' falsch' : ''),
            disabled: beantwortet,
            onclick: () => waehleAntwort(k, i),
          },
          el('span', { class: 'taste', text: String(n + 1) }),
          el('span', { class: 'platz', text: k.optionen[i] })
        )
      )
    ),
    beantwortet ? rueckmeldung(k, ok, k.erklaerung ? md(k.erklaerung) : null, !ok && k.herkunft && k.herkunft[k.wahl] ? el('p', { class: 'leise' }, tx('Deine Wahl erklärt einen anderen Begriff: '), el('strong', { text: k.herkunft[k.wahl] })) : null, !k.erklaerung && ok ? el('p', { class: 'leise', text: 'Gut erkannt.' }) : null) : null,
    beantwortet ? unten : null
  );
}

async function pruefeEingabe(k) {
  if (k.wahl != null || !k.eingabe.trim()) return;
  const ok = ABFRAGE.passt(k.eingabe, k.loesung);
  k.wahl = ok ? 'richtig' : 'falsch';
  stoppeUhr();
  // Mit Tipp gelöst zählt wie Mittel.
  await zaehle(k, ok, k.hilfe ? Math.min(2, lernen.stufe) : lernen.stufe);
  zeichne();
}

async function gibAuf(k) {
  if (k.wahl != null) return;
  k.wahl = 'falsch';
  stoppeUhr();
  await zaehle(k, false, lernen.stufe);
  zeichne();
}

// Eine Frage zum Eintippen. Kleine Tippfehler zählen nicht.
function tippKarte(k, unten) {
  if (!k.gezeigt) k.gezeigt = Date.now();
  const beantwortet = k.wahl != null;
  const ok = k.wahl === 'richtig';
  return el(
    'div',
    { class: 'karte lernkarte' },
    k.oben ? el('p', { class: 'leise klein', text: k.oben }) : null,
    zeitBalken(k),
    k.frage ? el('p', { class: 'kundensatz', text: k.frage }) : null,
    k.zitat ? el('p', { class: 'zitatfrage', text: `„${k.zitat}“` }) : null,
    k.text ? el('p', { class: 'erklaertext', text: k.text }) : null,
    el(
      'div',
      { class: 'tippzeile' },
      el('label', { for: 'tippFeld', text: k.label || 'Deine Antwort' }),
      el(
        'div',
        { class: 'aktionen' },
        el('input', {
          id: 'tippFeld',
          type: 'text',
          autocomplete: 'off',
          spellcheck: 'false',
          value: k.eingabe,
          disabled: beantwortet,
          class: beantwortet ? (ok ? 'richtig' : 'falsch') : '',
          placeholder: k.hilfe ? tx('Fängt an mit: ') + k.loesung.slice(0, 2) + ' …' : 'Tippen, dann Enter',
          oninput: (ev) => (k.eingabe = ev.target.value),
          onkeydown: (ev) => (ev.key === 'Enter' ? (ev.preventDefault(), pruefeEingabe(k)) : null),
        }),
        beantwortet ? null : el('button', { class: 'haupt', text: 'Prüfen', onclick: () => pruefeEingabe(k) })
      )
    ),
    beantwortet
      ? null
      : el('div', { class: 'aktionen' }, k.hilfe ? null : el('button', { class: 'still', text: 'Tipp: Anfang zeigen', title: 'Dann zählt die Antwort wie auf Mittel.', onclick: () => ((k.hilfe = true), zeichne()) }), el('button', { class: 'still', text: 'Weiß ich nicht', onclick: () => gibAuf(k) })),
    beantwortet ? rueckmeldung(k, ok, el('p', null, tx('Gesucht war: '), el('strong', { text: k.loesung })), !ok && k.eingabe.trim() ? el('p', { class: 'leise klein', text: tx('Deine Eingabe: ') + k.eingabe.trim() }) : null, k.erklaerung ? md(k.erklaerung) : null) : null,
    beantwortet ? unten : null
  );
}

const weiterKnopf = (text, aktion) => el('button', { class: 'haupt', text, title: 'Enter', onclick: aktion });
const naechsteKarte = () => (naechste(lernen.karte), zeichne());

// ----- Lernpfad -----
// Wie bei Duolingo: ein Weg aus Einheiten und kurzen Lektionen. Eine Lektion
// hat zehn Fragen; was falsch war, kommt am Ende noch einmal. Ausgesperrt wird
// niemand: es gibt keine Leben, die ausgehen können.
// Die nächste Lektion wird frei, sobald die vorige geschafft ist. Geschafft
// zählt nur, was im Protokoll steht (Ereignis "lektion").

const LEKTION_FRAGEN = 10;

// Einheiten mit Lektionen. Die Inhalte kommen aus dem Vault und den Vorlagen,
// deshalb wird der Pfad jedes Mal aus dem aktuellen Stand gebaut.
function lernpfad() {
  const wissen = (n, titel) => (z.quiz.length > n * LEKTION_FRAGEN ? { id: `wissen-${n + 1}`, titel: titel ? tx(titel) : `Playbook ${n + 1}`, bereich: 'wissen', teil: n } : null);
  const rahmen = ((z.methoden || {}).rahmen || []).map((r) => r.name);
  const methode = (name) => (rahmen.includes(name) ? { id: `methode-${name}`, titel: name, bereich: 'methode', rahmen: name } : null);
  const alleGebiete = gebiete();
  const vergeben = new Set();
  const vokabel = (gebiet) => {
    if (!alleGebiete.includes(gebiet) || vergeben.has(gebiet)) return null;
    vergeben.add(gebiet);
    return { id: `vokabel-${gebiet}`, titel: tx('Vokabeln: ') + tx(gebiet), bereich: 'vokabel', gebiet };
  };
  // Einwände in der Reihenfolge des Gesprächs
  const mitEinwand = new Set(uebKarten().map((e) => e.phase).filter(Boolean));
  const phasen = [...(z.phasen || []).map((p) => (typeof p === 'string' ? p : p.name || p.titel)).filter((p) => mitEinwand.has(p)), ...[...mitEinwand].filter((p) => !(z.phasen || []).some((q) => (typeof q === 'string' ? q : q.name || q.titel) === p))];
  const einwandLektionen = phasen.map((p) => ({ id: `einwand-${p}`, titel: tx('Einwände: ') + tx(p), bereich: 'einwand', phase: p }));
  const einheiten = [
    { titel: 'Die Basics', text: 'Kundentypen erkennen und das Fundament aus dem Playbook.', lektionen: [{ id: 'typ-1', titel: 'Kundentypen', bereich: 'typ' }, wissen(0), vokabel('Gründung & Szene'), wissen(1)] },
    { titel: 'Verstehen, bevor du zeigst', text: 'Discovery mit SPICED, die Sprache des Marktes und die Typen im Detail.', lektionen: [methode('SPICED'), wissen(2), vokabel('Markt & Vertrieb'), { id: 'typ-2', titel: 'Kundentypen 2', bereich: 'typ' }] },
    { titel: 'Einwände meistern', text: 'Für jede Gesprächsphase die passende Antwort, ohne dich zu verteidigen.', lektionen: [...einwandLektionen, wissen(3)] },
    { titel: 'Qualifizieren', text: 'Mit BANT und MEDDIC herausfinden, ob ein Deal wirklich passt.', lektionen: [methode('BANT'), methode('MEDDIC'), ...rahmen.filter((n) => !['SPICED', 'MEDDIC', 'BANT'].includes(n)).map(methode), vokabel('Kennzahlen'), wissen(4)] },
    { titel: 'Die Startup-Welt', text: 'Finanzierung, Produkt und Werkzeuge: die Begriffe, die deine Kunden benutzen.', lektionen: [vokabel('Finanzierung'), vokabel('Produkt'), vokabel('Werkzeuge'), vokabel('Recht & Deals'), wissen(5)] },
  ];
  // Gebiete, die keiner Einheit fest zugeordnet sind (eigene im Vault), kommen in die letzte.
  for (const g of alleGebiete) if (!vergeben.has(g)) einheiten[4].lektionen.push(vokabel(g));
  einheiten.push(
    { titel: 'Netzwerk und Beziehungen', text: 'Kontakte knüpfen, halten und aus dem Netzwerk Kunden gewinnen, auf Events und auf LinkedIn.', lektionen: [wissen(6, 'Netzwerk und LinkedIn'), wissen(9, 'Netzwerk pflegen'), wissen(10, 'Netzwerken auf Events'), { id: 'typ-3', titel: tx('Kundentypen 3'), bereich: 'typ' }] },
    { titel: 'Auftreten und Psychologie', text: 'Wie du wirkst, wie Menschen entscheiden und was die Besten anders machen.', lektionen: [wissen(7, 'Auftreten und Psychologie'), wissen(8, 'Wie die Besten arbeiten')] }
  );
  for (let n = 11; z.quiz.length > n * LEKTION_FRAGEN; n++) einheiten[einheiten.length - 1].lektionen.push(wissen(n));
  einheiten.push({ titel: 'Die Prüfung', text: 'Alles gemischt. Wer hier durchkommt, ist bereit für echte Gespräche.', lektionen: [{ id: 'mix-1', titel: 'Gemischt 1', bereich: 'mix' }, { id: 'mix-2', titel: 'Gemischt 2', bereich: 'mix' }, { id: 'mix-3', titel: 'Abschlussprüfung', bereich: 'mix' }] });
  return einheiten.map((e) => ({ ...e, lektionen: e.lektionen.filter(Boolean) })).filter((e) => e.lektionen.length);
}

const pfadLektionen = () => lernpfad().flatMap((e) => e.lektionen);

// Bis wohin der Pfad offen ist: alle geschafften plus die erste offene.
function pfadStand() {
  const geschafft = new Set((aufstiegStand && aufstiegStand.lektionen) || []);
  const liste = pfadLektionen();
  const aktuell = liste.find((l) => !geschafft.has(l.id)) || null;
  return { geschafft, aktuell, liste };
}

// Zehn Karten, die schwachen zuerst (gleiche Gewichtung wie beim Üben).
function waehleKarten(karten, stand, n = LEKTION_FRAGEN) {
  const rest = [...karten];
  const aus = [];
  while (aus.length < n && rest.length) {
    const id = zieheKarte(rest.map((k) => k.id || k.thema), stand || {}, null);
    const i = rest.findIndex((k) => (k.id || k.thema) === id);
    aus.push(rest.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return aus;
}

function lektionFragen(lek) {
  const stufe = levelVon(lek.bereich === 'mix' ? 'test' : lek.bereich);
  const v = (z.methoden || {}).vorlagen || {};
  let karten = [];
  if (lek.bereich === 'wissen') karten = wissenKarten(stufe).slice(lek.teil * LEKTION_FRAGEN, (lek.teil + 1) * LEKTION_FRAGEN);
  else if (lek.bereich === 'methode') karten = waehleKarten(methodenKarten(lek.rahmen, stufe), lernstand.methode);
  else if (lek.bereich === 'vokabel') karten = waehleKarten(vokabelKarten(lek.gebiet, stufe, true), lernstand.vokabel);
  else if (lek.bereich === 'mix') karten = testFragen(stufe).slice(0, LEKTION_FRAGEN);
  else if (lek.bereich === 'typ') {
    const alle = typKarten().map((k) => {
      const t = z.archetypen.find((a) => a.titel === k.typ);
      return bereite({ id: k.satz, bereich: 'typ', thema: k.satz, frage: vorlage(v.typ, { s: k.satz }), optionen: z.archetypen.map((a) => (stufe === 1 ? `${a.titel}: ${a.kurz}` : a.titel)), richtig: z.archetypen.indexOf(t), erklaerung: t && t.frage ? vorlage(v.typErklaerung, { q: t.frage }) : '', feste: true });
    });
    karten = waehleKarten(alle, lernstand.typ);
  } else if (lek.bereich === 'einwand') {
    const alle = uebKarten();
    const hier = alle.filter((e) => e.phase === lek.phase);
    for (const e of hier) {
      const andere = mische(alle.filter((x) => x.id !== e.id && x.kategorie !== e.kategorie)).slice(0, 3).map((x) => x.abschnitte.Beispielantwort);
      if (andere.length === 3) karten.push(bereite({ bereich: 'einwand', id: e.id, thema: e.titel, frage: vorlage(v.einwand, { z: e.zitat || e.titel }), optionen: [e.abschnitte.Beispielantwort, ...andere], richtig: 0, erklaerung: e.abschnitte['Ziel der Antwort'] || '' }, stufe === 1 ? 3 : 4));
    }
    karten = waehleKarten(karten, Object.fromEntries(hier.map((e) => [e.id, lernstand.einwand[e.titel]]).filter(([, s]) => s)));
  }
  return mische(karten).map((q) => ({ ...q, wahl: null, eingabe: '', hilfe: false, zeitum: false, frist: null }));
}

// ----- Tageslimit und Wiederholung -----
// Neues gibt es höchstens so viele Minuten am Tag, wie unter Optionen
// eingestellt (Standard 30). Die Wiederholung von gestern und davor kommt
// zuerst; erst wenn sie durch ist, geht es mit Neuem weiter.

const heuteTag = () => tagText(new Date());
function tagText(d) {
  const zwei = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}
const heuteStand = () => ((lernstand && lernstand.tage) || {})[heuteTag()] || { sekunden: 0, karten: 0, neu: 0, lektionen: 0, wiederholung: false };
const minutenHeute = () => Math.floor(heuteStand().sekunden / 60);
const limitErreicht = () => Number(z.einstellungen.tageslimit) > 0 && minutenHeute() >= Number(z.einstellungen.tageslimit);

function faelligeKarten() {
  return ABFRAGE.faellig(lernstand.verlauf || {}, lernstand, heuteTag());
}
const wiederholungOffen = () => !heuteStand().wiederholung && faelligeKarten().length > 0;

// Was gerade nicht geht: erst die Wiederholung, oder für heute genug Neues.
function sperre() {
  if (wiederholungOffen()) return 'wiederholung';
  if (limitErreicht()) return 'limit';
  return null;
}

function sperrKarte(grund) {
  if (grund === 'wiederholung') {
    const n = faelligeKarten().length;
    return el(
      'div',
      { class: 'karte lernkarte feier' },
      el('div', { class: 'feierzeichen', 'aria-hidden': 'true' }, uhrZeichen()),
      el('h1', { text: 'Erst die Wiederholung' }),
      el('p', { class: 'leise', text: `${n} Karten von gestern und davor warten. Was du wiederholst, bleibt hängen. Danach geht es mit Neuem weiter.` }),
      el('div', { class: 'aktionen mitte' }, weiterKnopf('Wiederholung starten', starteWiederholung), el('button', { text: 'Zum Lernpfad', onclick: () => starteLernen(null) }))
    );
  }
  return el(
    'div',
    { class: 'karte lernkarte feier' },
    el('div', { class: 'feierzeichen', 'aria-hidden': 'true' }, uhrZeichen()),
    el('h1', { text: 'Für heute ist Schluss mit Neuem' }),
    el('p', { class: 'leise', text: `Du hast heute ${minutenHeute()} Minuten gelernt. Mehr bleibt meistens nicht hängen. Morgen wartet die Wiederholung, dann geht es weiter.` }),
    el('p', { class: 'leise klein', text: 'Nachlesen geht immer: Playbook, Kundentypen und das Vokabelheft unter „Wissen“. Das Limit stellst du unter Optionen ein.' }),
    el('div', { class: 'aktionen mitte' }, el('button', { text: 'Zum Lernpfad', onclick: () => starteLernen(null) }), el('button', { text: 'Vokabelheft', onclick: () => ((ansicht = 'vokabelheft'), zeichne()) }))
  );
}

// Eine Karte aus ihrem Schlüssel im Verlauf bauen (für die Wiederholung).
function karteAus(bereich, karte) {
  const v = (z.methoden || {}).vorlagen || {};
  if (bereich === 'wissen') return wissenKarten(2).find((k) => k.id === karte) || null;
  if (bereich === 'methode') {
    const rahmen = karte.split('|')[0];
    return methodenKarten(rahmen, 2).find((k) => k.id === karte) || null;
  }
  if (bereich === 'vokabel') {
    const istEigen = (z.begriffe || []).some((b) => b.begriff === karte) && !(z.vokabeln || []).some((x) => x.begriff === karte);
    return vokabelKarten(istEigen ? STAPEL_FACH : 'alle', 2, true).find((k) => k.id === karte) || null;
  }
  if (bereich === 'typ') {
    const k = typKarten().find((x) => x.satz === karte);
    if (!k) return null;
    const t = z.archetypen.find((a) => a.titel === k.typ);
    return bereite({ id: k.satz, bereich: 'typ', thema: k.satz, frage: vorlage(v.typ, { s: k.satz }), optionen: z.archetypen.map((a) => a.titel), richtig: z.archetypen.indexOf(t), erklaerung: t && t.frage ? vorlage(v.typErklaerung, { q: t.frage }) : '', feste: true });
  }
  if (bereich === 'einwand') {
    const alle = uebKarten();
    const e = alle.find((x) => x.titel === karte);
    if (!e) return null;
    const andere = mische(alle.filter((x) => x.id !== e.id && x.kategorie !== e.kategorie)).slice(0, 3).map((x) => x.abschnitte.Beispielantwort);
    if (andere.length < 3) return null;
    return bereite({ bereich: 'einwand', id: e.id, thema: e.titel, frage: vorlage(v.einwand, { z: e.zitat || e.titel }), optionen: [e.abschnitte.Beispielantwort, ...andere], richtig: 0, erklaerung: e.abschnitte['Ziel der Antwort'] || '' });
  }
  return null;
}

const frisch = (q) => ({ ...q, wahl: null, eingabe: '', hilfe: false, zeitum: false, frist: null, gezeigt: null });

async function starteWiederholung() {
  if (!lernstand) await ladeLernstand();
  stoppeUhr();
  ansicht = 'ueben';
  const fragen = mische(faelligeKarten().map((x) => karteAus(x.bereich, x.karte)).filter(Boolean)).map(frisch);
  const start = await ladeAufstieg();
  lernen = { modus: 'wiederholung', stufe: 2, runde: neueRunde(), test: { fragen, i: 0, fehler: 0, ergebnis: null, start, karten: fragen.length, beginn: Date.now() } };
  zeichne();
  flaeche.scrollTop = 0;
}

async function starteLektion(lek) {
  if (!lernstand) await ladeLernstand();
  stoppeUhr();
  ansicht = 'ueben';
  const grund = sperre();
  if (grund) {
    lernen = { modus: 'sperre', grund, runde: neueRunde() };
    zeichne();
    return;
  }
  const stufe = levelVon(lek.bereich === 'mix' ? 'test' : lek.bereich);
  // Stand vor der Lektion: daran misst die Feier XP, Tagesziel und Meilensteine.
  const start = await ladeAufstieg();
  lernen = { modus: 'lektion', lektion: lek, stufe, runde: neueRunde(), test: { fragen: lektionFragen(lek), i: 0, fehler: 0, ergebnis: null, start, beginn: Date.now() } };
  zeichne();
  flaeche.scrollTop = 0;
}

// Was falsch war, kommt am Ende noch einmal. In der Wiederholung so oft, bis es sitzt.
function lektionFehler(q) {
  const t = lernen.test;
  t.fehler++;
  if (lernen.modus === 'wiederholung' || !q.nochmal) t.fragen.push({ ...frisch(q), nochmal: true, folge: q.folge && !q.feste ? mische(q.folge) : q.folge });
}

async function beendeLektion() {
  const l = lernen;
  const t = l.test;
  if (t.ergebnis || t.melden) return;
  t.melden = true;
  stoppeUhr();
  const beantwortet = t.fragen.filter((q) => q.wahl != null);
  const richtig = beantwortet.filter(richtigBeantwortet).length;
  let r = null;
  try {
    r = l.modus === 'wiederholung' ? await ruf('wiederholung', { anzahl: t.karten, fehler: t.fehler }) : await ruf('lektion', { id: l.lektion.id, richtig, von: beantwortet.length, fehler: t.fehler, bestanden: true });
  } catch {
    // Ohne Protokoll gibt es keine Feier, aber auch keinen Absturz.
  }
  if (r) aufstiegStand = r.nachher;
  if (l.modus === 'wiederholung' && lernstand) {
    const k = heuteTag();
    lernstand.tage = lernstand.tage || {};
    lernstand.tage[k] = { ...heuteStand(), wiederholung: true };
  }
  t.ergebnis = { richtig, von: beantwortet.length, minuten: Math.max(1, Math.round((Date.now() - t.beginn) / 60000)), vorher: t.start || (r && r.vorher), nachher: r && r.nachher };
  ton('geschafft');
  if (lernen === l) {
    zeichne();
    flaeche.scrollTop = 0;
  }
}

function lektionWeiter() {
  const t = lernen.test;
  if (t.i + 1 >= t.fragen.length) {
    t.i = t.fragen.length;
    beendeLektion();
  } else weiterImTest();
}

function karteLektion() {
  const l = lernen;
  const t = l.test;
  if (t.ergebnis) return lektionErgebnis();
  if (!t.fragen.length) return el('div', { class: 'karte leer', text: l.modus === 'wiederholung' ? 'Heute gibt es nichts zu wiederholen.' : 'Für diese Lektion gibt es noch keine Inhalte.' });
  if (t.i >= t.fragen.length) {
    beendeLektion();
    return el('div', { class: 'karte leer', text: 'Einen Moment …' });
  }
  const q = t.fragen[t.i];
  q.oben = (q.nochmal ? tx('Noch einmal') + ' · ' : '') + tx(BEREICHSNAME[q.bereich] || '');
  if (!q.frist && q.wahl == null) starteUhr(q);
  const fertig = t.fragen.filter((f) => f.wahl != null && richtigBeantwortet(f)).length;
  const ziel = l.modus === 'wiederholung' ? t.karten : t.fragen.filter((f) => !f.nochmal).length;
  const unten = el('div', { class: 'aktionen' }, weiterKnopf('Weiter', lektionWeiter));
  return el(
    'div',
    { class: 'stapel' },
    el('div', { class: 'lektionskopf' }, el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${Math.min(100, Math.round((fertig / Math.max(1, ziel)) * 100))}%` })), el('span', { class: 'leise klein zaehler', text: `${Math.min(fertig, ziel)}/${ziel}` })),
    q.tippen ? tippKarte(q, unten) : mcKarte(q, unten)
  );
}

function lektionErgebnis() {
  const l = lernen;
  const e = l.test.ergebnis;
  const v = e.vorher;
  const n = e.nachher;
  const wdh = l.modus === 'wiederholung';
  // XP wie im Tagesziel-Ring (ohne den Bonus für den Tag selbst)
  const xp = v && n ? Math.max(0, n.heuteXP - (v.woche[v.woche.length - 1].tag === n.woche[n.woche.length - 1].tag ? v.heuteXP : 0)) : 0;
  const quote = e.von ? Math.round((e.richtig / e.von) * 100) : 0;
  const zielNeu = v && n && !v.zielHeute && n.zielHeute;
  const neuerSchutz = v && n && n.schutz > v.schutz;
  const meilenstein = v && n ? n.meilensteine.erreicht.find((m) => !v.meilensteine.erreicht.includes(m)) : null;
  const { aktuell } = pfadStand();
  const gesperrt = sperre();
  return el(
    'div',
    { class: 'karte lernkarte feier geschafft' },
    el('div', { class: 'feierzeichen', 'aria-hidden': 'true' }, flamme()),
    el('h1', { text: wdh ? 'Wiederholung geschafft!' : 'Lektion geschafft!' }),
    el('p', { class: 'leise', text: wdh ? 'Alles von gestern und davor sitzt wieder. Jetzt ist Platz für Neues.' : l.test.fehler === 0 ? 'Fehlerfrei. Das gibt 5 XP extra.' : 'Was falsch war, hast du am Ende noch einmal geübt.' }),
    el(
      'div',
      { class: 'feierwerte' },
      el('div', { class: 'feierwert gold' }, el('div', { class: 'klein', text: 'XP' }), el('div', { class: 'wert', text: `+${xp}` })),
      el('div', { class: 'feierwert' }, el('div', { class: 'klein', text: 'Treffer' }), el('div', { class: 'wert', text: `${quote} %` })),
      el('div', { class: 'feierwert' }, el('div', { class: 'klein', text: 'Dauer' }), el('div', { class: 'wert', text: `${e.minuten} min` }))
    ),
    zielNeu ? el('div', { class: 'feierhinweis' }, flamme(), el('div', null, el('strong', { text: 'Tagesziel erreicht!' }), el('div', { class: 'leise klein', text: n.serie === 1 ? 'Deine Serie startet: 1 Tag.' : `Deine Serie: ${n.serie} Tage in Folge.` }))) : null,
    !zielNeu && n && !n.zielHeute ? el('p', { class: 'leise klein', text: `Noch ${n.ziel - n.heuteXP} XP bis zu deinem Tagesziel.` }) : null,
    meilenstein ? el('div', { class: 'feierhinweis' }, el('strong', { text: `Meilenstein: ${meilenstein} Tage in Folge` })) : null,
    neuerSchutz ? el('div', { class: 'feierhinweis' }, schild(), el('div', null, el('strong', { text: 'Serien-Schutz verdient' }), el('div', { class: 'leise klein', text: 'Verpasst du einen Tag, rettet er deine Serie.' }))) : null,
    gesperrt === 'limit' ? el('p', { class: 'leise klein', text: `Du hast heute ${minutenHeute()} Minuten gelernt. Für heute reicht es mit Neuem, morgen geht es weiter.` }) : null,
    el(
      'div',
      { class: 'aktionen mitte' },
      !gesperrt && aktuell ? weiterKnopf(tx('Nächste Lektion: ') + aktuell.titel, () => starteLektion(aktuell)) : null,
      el('button', { class: gesperrt || !aktuell ? 'haupt' : '', text: 'Zum Lernpfad', onclick: () => starteLernen(null) })
    )
  );
}

// ----- Kleine Zeichen: Herz, Flamme, Schild -----

function herz(voll) {
  return svg('svg', { viewBox: '0 0 24 24', class: 'herz' + (voll ? '' : ' ohne'), 'aria-hidden': 'true' }, svg('path', { d: 'M12 20.5c-.4 0-.8-.1-1.1-.4C6.2 16 3 13.1 3 9.4 3 6.6 5.2 4.5 7.9 4.5c1.6 0 3.1.8 4.1 2 1-1.2 2.5-2 4.1-2 2.7 0 4.9 2.1 4.9 4.9 0 3.7-3.2 6.6-7.9 10.7-.3.3-.7.4-1.1.4z' }));
}

function flamme(aus) {
  return svg('svg', { viewBox: '0 0 24 24', class: 'flamme' + (aus ? ' aus' : ''), 'aria-hidden': 'true' }, svg('path', { d: 'M12.5 2.5c.4 3.1-1.2 4.9-2.8 6.6C8.1 10.8 6.5 12.6 6.5 15.2c0 3.3 2.5 6.3 5.6 6.3s5.9-2.6 5.9-6.2c0-2.3-1-3.9-2-5.1.1 1.6-.5 2.9-1.6 3.4.4-3.5-.6-7.6-1.9-11.1z' }), svg('path', { class: 'kern', d: 'M12.2 13.3c-1.5 1.5-2.4 2.6-2.4 3.9 0 1.5 1.1 2.6 2.4 2.6 1.4 0 2.4-1.1 2.4-2.5 0-1.5-1-2.8-2.4-4z' }));
}

function uhrZeichen() {
  return svg('svg', { viewBox: '0 0 24 24', class: 'uhrzeichen', 'aria-hidden': 'true' }, svg('circle', { cx: 12, cy: 12, r: 9 }), svg('path', { d: 'M12 7v5l3.5 2' }));
}

function schild(leer) {
  return svg('svg', { viewBox: '0 0 24 24', class: 'schild' + (leer ? ' ohne' : ''), 'aria-hidden': 'true' }, svg('path', { d: 'M12 2.8 4.5 5.6v5.8c0 4.6 3.1 8.3 7.5 9.8 4.4-1.5 7.5-5.2 7.5-9.8V5.6z' }));
}

// ----- Töne -----
// Kurze, leise Klänge aus dem Browser selbst, abschaltbar unter Optionen.
let klang = null;
function ton(art) {
  if (!z.einstellungen.toene) return;
  try {
    klang = klang || new AudioContext();
    const folgen = { richtig: [[660, 0], [880, 0.08]], falsch: [[240, 0], [190, 0.11]], geschafft: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]] };
    const jetzt = klang.currentTime;
    for (const [hz, ab] of folgen[art] || []) {
      const o = klang.createOscillator();
      const g = klang.createGain();
      o.type = art === 'falsch' ? 'triangle' : 'sine';
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, jetzt + ab);
      g.gain.exponentialRampToValueAtTime(0.09, jetzt + ab + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, jetzt + ab + 0.22);
      o.connect(g).connect(klang.destination);
      o.start(jetzt + ab);
      o.stop(jetzt + ab + 0.25);
    }
  } catch {
    // Kein Ton, kein Problem.
  }
}

// ----- Dein Tag: Serie, Tagesziel, Schutz, Woche -----

let aufstiegStand = null; // Ergebnis von ruf('aufstieg'), für Pfad und Tageskarte
let zielWahlOffen = false;

async function ladeAufstieg() {
  try {
    aufstiegStand = await ruf('aufstieg');
  } catch {
    aufstiegStand = null;
  }
  return aufstiegStand;
}

async function setzeTagesziel(xp) {
  try {
    z = await ruf('einstellungenSpeichern', { tagesziel: xp });
  } catch (err) {
    return fehler(err);
  }
  zielWahlOffen = false;
  await new Promise((r) => setTimeout(r, 120));
  await ladeAufstieg();
  zeichne();
}

function zielRing(xp, ziel) {
  const anteil = Math.max(0, Math.min(1, ziel ? xp / ziel : 0));
  const u = 2 * Math.PI * 26;
  return svg(
    'svg',
    { viewBox: '0 0 64 64', class: 'zielring' + (anteil >= 1 ? ' voll' : ''), 'aria-hidden': 'true' },
    svg('circle', { cx: 32, cy: 32, r: 26, class: 'spurring' }),
    svg('circle', { cx: 32, cy: 32, r: 26, class: 'fuellring', 'stroke-dasharray': `${(u * anteil).toFixed(1)} ${u.toFixed(1)}`, transform: 'rotate(-90 32 32)' })
  );
}

function wiederholungKarte() {
  const faellig = faelligeKarten();
  if (!faellig.length) return null;
  if (heuteStand().wiederholung) return el('div', { class: 'karte abstand wdhkarte erledigt' }, uhrZeichen(), el('div', { class: 'platz' }, el('strong', { text: 'Wiederholung für heute erledigt' }), el('div', { class: 'leise klein', text: 'Morgen kommen die Karten von heute dazu.' })));
  return el(
    'div',
    { class: 'karte gold abstand wdhkarte' },
    uhrZeichen(),
    el('div', { class: 'platz' }, el('strong', { text: `Deine Wiederholung: ${faellig.length} Karten` }), el('div', { class: 'leise klein', text: 'Von gestern und vor 3, 7, 14 und 30 Tagen. Erst wenn sie durch ist, geht es mit Neuem weiter.' })),
    el('button', { class: 'haupt', text: 'Wiederholung starten', onclick: starteWiederholung })
  );
}

function tagesKarte(a) {
  const tage = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const ziele = z.ziele || [];
  const heuteTag = a.woche[a.woche.length - 1].tag;
  const limit = Number(z.einstellungen.tageslimit) || 0;
  const minuten = minutenHeute();
  return el(
    'div',
    { class: 'karte tageskarte abstand' },
    el(
      'div',
      { class: 'tageskopf' },
      el('strong', { text: new Date().toLocaleDateString(SPRACHE === 'en' ? 'en-GB' : 'de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) }),
      limit
        ? el('div', { class: 'lernzeit', title: tx('Neues gibt es bis zum Tageslimit, Wiederholen geht immer.') }, el('span', { class: 'leise klein', text: `Heute gelernt: ${minuten} von ${limit} min` }), el('div', { class: 'spur' }, el('div', { class: 'fuell' + (minuten >= limit ? ' voll' : ''), style: `width:${Math.min(100, Math.round((minuten / limit) * 100))}%` })))
        : el('span', { class: 'leise klein', text: `Heute gelernt: ${minuten} min` })
    ),
    el(
      'div',
      { class: 'tagesreihe' },
      el('div', { class: 'tagesblock' }, flamme(!a.serie), el('div', null, el('div', { class: 'grosszahl', text: String(a.serie) }), el('div', { class: 'leise klein', text: a.serie === 1 ? 'Tag in Folge' : 'Tage in Folge' }))),
      el('div', { class: 'tagesblock' }, el('div', { class: 'ringhalter' }, zielRing(a.heuteXP, a.ziel), el('span', { class: 'ringzahl', text: String(a.heuteXP) })), el('div', null, el('div', { class: 'tageswert', text: a.zielHeute ? 'Tagesziel erreicht' : `${a.heuteXP} von ${a.ziel} XP` }), el('button', { class: 'verweis klein still', text: 'Ziel ändern', onclick: () => ((zielWahlOffen = !zielWahlOffen), zeichne()) }))),
      el('div', { class: 'tagesblock' }, el('div', { class: 'schilde' }, ...Array.from({ length: 2 }, (_, i) => schild(i >= a.schutz))), el('div', null, el('div', { class: 'tageswert', text: 'Serien-Schutz' }), el('div', { class: 'leise klein', text: a.schutz ? `${a.schutz} von 2 bereit` : 'Alle 7 Tage am Stück einer' }))),
      el(
        'div',
        { class: 'woche', 'aria-label': 'Die letzten sieben Tage' },
        ...a.woche.map((w) => el('div', { class: 'wochentag' + (w.ziel ? ' an' : '') + (w.tag === heuteTag ? ' heute' : '') + (a.gerettet.includes(w.tag) ? ' gerettet' : ''), title: `${w.xp} XP` }, el('span', { class: 'punktkreis' }, w.ziel ? flamme() : null), el('span', { class: 'klein', text: tage[new Date(w.tag + 'T12:00').getDay()] })))
      )
    ),
    zielWahlOffen
      ? el(
          'div',
          { class: 'zielwahl' },
          el('p', { class: 'leise klein', text: 'Wie viel willst du am Tag schaffen? Die Serie zählt einen Tag, sobald das Ziel erreicht ist. Eine Lektion bringt etwa 100 bis 130 XP.' }),
          el('div', { class: 'zielknoepfe' }, ...ziele.map(([xp, name, text]) => el('button', { class: 'zielknopf' + (xp === a.ziel ? ' an' : ''), onclick: () => setzeTagesziel(xp) }, el('strong', { text: name }), el('span', { text: `${xp} XP` }), el('span', { class: 'leise klein', text }))))
        )
      : null,
    a.meilensteine.naechster && a.serie ? el('p', { class: 'leise klein meilenzeile', text: `Nächster Meilenstein: ${a.meilensteine.naechster} Tage. Dein Rekord: ${a.rekord}.` }) : null
  );
}

// Der Pfad: Knoten im Zickzack, Einheit für Einheit.
function pfadKarte() {
  const { geschafft, aktuell } = pfadStand();
  const einheiten = lernpfad();
  const versatz = [0, 56, 84, 56, 0, -56, -84, -56];
  let nr = 0;
  return el(
    'div',
    { class: 'pfad' },
    ...einheiten.map((e, ei) => {
      const fertig = e.lektionen.filter((x) => geschafft.has(x.id)).length;
      const offen = e.lektionen.some((x) => aktuell && x.id === aktuell.id) || fertig > 0;
      return el(
        'section',
        { class: 'einheit' + (offen ? '' : ' zu') },
        el('div', { class: 'einheitskopf' }, el('div', { class: 'platz' }, el('div', { class: 'leise klein', text: tx(`Einheit ${ei + 1}`) + ' · ' + tx(`${fertig} von ${e.lektionen.length}`) }), el('h2', { text: e.titel }), el('p', { class: 'leise', text: e.text }))),
        el(
          'div',
          { class: 'knoten' },
          ...e.lektionen.map((x) => {
            const zustand = geschafft.has(x.id) ? 'fertig' : aktuell && x.id === aktuell.id ? 'jetzt' : 'zu';
            const dx = versatz[nr++ % versatz.length];
            return el(
              'div',
              { class: 'knotenplatz', style: `transform:translateX(${dx}px)` },
              zustand === 'jetzt' ? el('div', { class: 'sprechblase', text: geschafft.size ? 'Weiter' : 'Start' }) : null,
              el('button', { class: 'knopfrund ' + zustand, disabled: zustand === 'zu', title: zustand === 'zu' ? tx('Erst die Lektion davor schaffen') : x.titel, 'aria-label': x.titel, onclick: () => starteLektion(x) }, zustand === 'fertig' ? el('span', { class: 'haken' }) : zustand === 'zu' ? el('span', { class: 'schloss gross' }) : el('span', { class: 'knopfstern' })),
              el('div', { class: 'knotenname', text: x.titel })
            );
          })
        )
      );
    })
  );
}

// ----- Fortschritt und Übersicht -----

function fortschritt() {
  const sitzt = (stand, schluessel) => schluessel.filter((s) => stand[s] && stand[s].zuletzt === true).length;
  const teile = [
    ['Playbook gelesen', z.playbook.filter((k) => lernstand.gelesen.includes(k.titel)).length, z.playbook.length],
    ['Einwände sitzen', sitzt(lernstand.einwand, uebKarten().map((e) => e.titel)), uebKarten().length],
    ['Wissen sitzt', sitzt(lernstand.wissen, z.quiz.map((q) => q.frage)), z.quiz.length],
    ['Kundentypen erkannt', sitzt(lernstand.typ, typKarten().map((k) => k.satz)), typKarten().length],
    ['Vokabeln sitzen', sitzt(lernstand.vokabel || {}, (z.vokabeln || []).map((v) => v.begriff)), (z.vokabeln || []).length],
    ['Frameworks sitzen', sitzt(lernstand.methode || {}, alleMethodenKarten().map((k) => k.id)), alleMethodenKarten().length],
  ];
  const anteile = teile.filter(([, , von]) => von).map(([, hat, von]) => hat / von);
  const gesamt = anteile.length ? Math.round((anteile.reduce((a, b) => a + b, 0) / anteile.length) * 100) : 0;
  const stufe = gesamt >= 80 ? 'Profi' : gesamt >= 50 ? 'Fortgeschritten' : gesamt >= 20 ? 'Auf dem Weg' : 'Einsteiger';
  return { teile, gesamt, stufe };
}

const NAMEN = { einwand: 'Einwände beantworten', wissen: 'Wissen testen', typ: 'Kundentyp erkennen', vokabel: 'Vokabeln', test: 'Gemischter Test', heft: 'Vokabelheft' };

async function zeichneUeben() {
  if (!lernstand) await ladeLernstand();
  if (!lernen) lernen = { modus: null, runde: neueRunde() };
  if (ansicht !== 'ueben') return;
  if (!lernen.modus) {
    await ladeLernstand();
    await ladeAufstieg();
    if (ansicht !== 'ueben' || lernen.modus) return;
    return zeichneUebenStart();
  }
  const l = lernen;
  if (l.modus === 'heft') return zeichneHeft();
  if (l.modus === 'sperre') return fuelle(flaeche, ...banner(), sperrKarte(l.grund));
  if (l.modus === 'lektion' || l.modus === 'wiederholung') {
    fuelle(
      flaeche,
      ...banner(),
      el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('p', { class: 'leise klein' }, el('span', { class: 'verweis', role: 'link', tabindex: '0', text: l.test.ergebnis ? '‹ Zum Lernpfad' : l.modus === 'wiederholung' ? '‹ Wiederholung abbrechen' : '‹ Lektion abbrechen', onclick: () => starteLernen(null) })), el('h1', { text: l.modus === 'wiederholung' ? 'Wiederholung' : l.lektion.titel })), l.modus === 'wiederholung' ? el('span', { class: 'chip', text: DATUM(heuteTag()) }) : el('span', { class: 'chip', text: tx('Level: ') + tx((LEVEL.find(([n]) => n === l.stufe) || [0, ''])[1]) })),
      karteLektion()
    );
    const feld = document.getElementById('tippFeld');
    if (feld && !feld.disabled) feld.focus();
    const welche = 'lektion|' + l.test.i + '|' + Boolean(l.test.ergebnis);
    if (welche !== zuletztGezeigt) {
      zuletztGezeigt = welche;
      const neu = flaeche.querySelector('.lernkarte');
      if (neu) neu.classList.add('einblenden');
    }
    return;
  }
  const b = l.modus;
  const neu = () => starteLernen(l.modus, l.rahmen, l.stapel);
  const r = l.runde;
  const kopf = el(
    'div',
    { class: 'kopf' },
    el('div', { class: 'platz' }, el('p', { class: 'leise klein' }, el('span', { class: 'verweis', role: 'link', tabindex: '0', text: '‹ Zur Übersicht', onclick: () => starteLernen(null) })), el('h1', { text: b === 'methode' ? l.rahmen : l.filter === 'netzwerk' ? 'Netzwerk üben' : NAMEN[b] })),
    el('div', { class: 'kopfrechts' }, levelWahl(b, neu, false), el('div', { class: 'chips' }, el('span', { class: 'chip ok', text: `Gewusst: ${r.gewusst}` }), el('span', { class: 'chip warn', text: `Noch nicht: ${r.nicht}` }), r.serie >= 3 ? el('span', { class: 'chip gold', text: `${r.serie} in Folge` }) : null))
  );
  const stapelWahl = b === 'vokabel' ? stapelLeiste(l.stapel, (s) => starteLernen('vokabel', null, s)) : null;
  // Eine Karte mit Zeitlimit, die beim Verlassen von "Üben" liegen blieb, läuft neu an.
  if (l.k && l.k.wahl == null && !uhr && l.k.frist) starteUhr(l.k);
  const karte = b === 'einwand' ? karteEinwand() : b === 'typ' ? karteTyp() : b === 'test' ? karteTest() : b === 'vokabel' ? karteVokabel() : karteFrage();
  fuelle(flaeche, ...banner(), kopf, stapelWahl, karte || el('div', { class: 'karte leer', text: 'Dafür gibt es noch keine Inhalte.' }));
  const feld = document.getElementById('antwortFeld') || document.getElementById('tippFeld');
  if (feld && !feld.disabled && !l.offen) feld.focus();
  const welche = b + '|' + (b === 'test' ? l.test.i : l.karte);
  if (welche !== zuletztGezeigt) {
    zuletztGezeigt = welche;
    const neu = flaeche.querySelector('.lernkarte');
    if (neu) neu.classList.add('einblenden');
  }
}
let zuletztGezeigt = null;

// Aus den Rückblicken: was du dir vorgenommen hast und was zuletzt am
// häufigsten gefehlt hat, jeweils mit Tipp und dem passenden Kapitel.
function fokusKarte() {
  const f = z.fokus;
  if (!f || (!f.vorsatz && !f.schwach.length)) return null;
  return el(
    'div',
    { class: 'karte gold abstand' },
    el('h3', { text: 'Dein Fokus aus den letzten Gesprächen' }),
    f.vorsatz ? el('p', null, el('strong', { text: 'Dein Vorsatz: ' }), f.vorsatz.text) : null,
    ...f.schwach.map((w) => {
      const k = z.playbook.find((p) => p.titel === w.kapitel || p.titel === tx(w.kapitel));
      return el(
        'div',
        { class: 'abschnitt' },
        el('div', null, el('strong', { text: w.satz }), el('span', { class: 'leise', text: ` · gelang in ${w.gelungen} von ${w.von} Rückblicken` })),
        el('p', { class: 'leise', text: w.tipp }),
        k ? el('div', { class: 'aktionen oben' }, el('button', { text: tx('Kapitel lesen: ') + k.titel, onclick: () => ((kapitelOffen = k.id), (ansicht = 'playbook'), zeichne()) })) : null
      );
    }),
    f.schwach.length ? null : el('p', { class: 'leise klein', text: 'In deinen letzten Rückblicken ist dir fast alles gelungen. Bleib dran.' })
  );
}

// Die Figur: Stufe, Punkte und was als Nächstes kommt. Wird nachgeladen, weil
// der Stand aus dem Protokoll gerechnet wird.
function aufstiegKarte() {
  const karte = el('div', { class: 'karte abstand' });
  ruf('aufstieg')
    .then((a) => {
      const t = a.teile;
      fuelle(
        karte,
        el(
          'div',
          { class: 'aufstieg' },
          figur(a.stufe.nr),
          el(
            'div',
            { class: 'platz' },
            el('div', { class: 'leise klein', text: `Stufe ${a.stufe.nr} von ${a.stufe.von} · ${a.punkte} XP` }),
            el('h2', { text: a.stufe.titel }),
            el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${a.anteil}%` })),
            el('p', { class: 'leise', text: a.naechste ? `Noch ${a.naechste.fehlt} XP bis „${a.naechste.titel}“. ${a.naechste.text}` : 'Höchste Stufe erreicht. Jetzt geht es nur noch darum, dranzubleiben.' }),
            el(
              'div',
              { class: 'chips' },
              t.lektionen ? el('span', { class: 'chip gold', text: t.lektionen === 1 ? '1 Lektion geschafft' : `${t.lektionen} Lektionen geschafft` }) : null,
              el('span', { class: 'chip', text: `${t.uebungen} Übungen, ${t.gewusst} gewusst` }),
              el('span', { class: 'chip', text: `${t.kapitel} Kapitel gelesen` }),
              el('span', { class: 'chip', text: t.rueckblicke === 1 ? '1 Rückblick' : `${t.rueckblicke} Rückblicke` }),
              t.abschluesse ? el('span', { class: 'chip ok', text: t.abschluesse === 1 ? '1 Abschluss' : `${t.abschluesse} Abschlüsse` }) : null,
              t.termine ? el('span', { class: 'chip', text: t.termine === 1 ? '1 Termin' : `${t.termine} Termine` }) : null
            )
          )
        ),
        el('div', { class: 'laufbahn' }, ...z.stufen.map(([, titel], i) => el('div', { class: 'stufe' + (i + 1 > a.stufe.nr ? ' offen' : i + 1 === a.stufe.nr ? ' jetzt' : '') }, figur(i + 1, 'klein'), el('div', { text: titel })))),
        el('p', { class: 'leise klein', text: 'XP gibt es nur für Echtes: jede Übung (mehr, wenn du es wusstest, und noch mehr auf Profi), jede geschaffte Lektion, jedes gelesene Kapitel, jeder Rückblick mit dem, was dir gelungen ist, Abschlüsse und Termine, und jeder Tag, an dem du etwas tust.' })
      );
    })
    .catch(() => karte.remove());
  return karte;
}

function zeichneUebenStart() {
  const f = fortschritt();
  const ungelesen = z.playbook.find((k) => !lernstand.gelesen.includes(k.titel));
  const fokus = null;
  const modus = (schluessel, titel, text, knopf, ...extra) =>
    el('div', { class: 'karte lernmodus' }, el('h2', { text: titel }), el('p', { class: 'leise', text }), levelWahl(schluessel), ...extra, el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: knopf, onclick: () => starteLernen(schluessel) }), schluessel === 'vokabel' ? el('button', { text: 'Vokabelheft', onclick: () => starteLernen('heft') }) : null));
  const vokabeln = z.vokabeln || [];
  const zaehler = { neu: 0, warn: 0, ok: 0, gold: 0 };
  for (const v of vokabeln) zaehler[vokabelStatus(v.begriff)[0]]++;
  const best = lernstand.tests || {};
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Lernen' }), el('p', { class: 'leise', text: 'Jeden Tag ein Stück. Folge dem Pfad, erreiche dein Tagesziel und halte deine Serie.' })), el('span', { class: 'chip gold', text: `Dein Stand: ${f.stufe} · ${f.gesamt} %` })),
    aufstiegStand ? tagesKarte(aufstiegStand) : null,
    wiederholungKarte(),
    el('h2', { class: 'abschnittstitel', text: 'Dein Lernpfad' }),
    pfadKarte(),
    ungelesen
      ? el('div', { class: 'karte abstand' + (fokus ? '' : ' gold') }, el('h3', { text: 'Dein nächster Schritt' }), el('p', null, 'Lies im Playbook das Kapitel ', el('strong', { text: ungelesen.titel }), '. ', el('span', { class: 'leise', text: ungelesen.kurz })), el('div', { class: 'aktionen oben' }, el('button', { text: 'Kapitel lesen', onclick: () => ((kapitelOffen = ungelesen.id), (ansicht = 'playbook'), zeichne()) })))
      : null,
    el('h2', { class: 'abschnittstitel', text: 'Freies Training' }),
    el('p', { class: 'leise abstandunten', text: 'Gezielt einen Bereich üben, mit eigenem Level. Zählt genauso für XP und Serie.' }),
    el('div', { class: 'kacheln' }, ...f.teile.map(([name, hat, von]) => el('div', { class: 'karte kachel' }, el('div', { class: 'leise klein', text: name }), el('div', { class: 'wert', text: `${hat}/${von}` }), el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${von ? Math.round((hat / von) * 100) : 0}%` }))))),
    el(
      'div',
      { class: 'raster gleich abstand' },
      modus('einwand', 'Einwände beantworten', 'Der Kunde sagt etwas, du tippst deine Antwort. Du siehst sofort, was gut war und was fehlt.', 'Einwände üben'),
      modus('wissen', 'Wissen testen', `${z.quiz.length} Fragen zum Playbook: Was tust du in welcher Situation, und warum?`, 'Quiz starten'),
      modus('typ', 'Kundentyp erkennen', 'Du liest einen typischen Satz und erkennst, welcher Typ so spricht.', 'Typen üben'),
      modus(
        'vokabel',
        'Vokabeln',
        `${vokabeln.length} Begriffe aus der Startup-Welt, von A/B Testing bis Zapier. Lernen wie mit Karteikarten.`,
        'Vokabeln lernen',
        el('div', { class: 'chips eng' }, el('span', { class: 'chip', text: `Neu: ${zaehler.neu}` }), el('span', { class: 'chip warn', text: `Üben: ${zaehler.warn}` }), el('span', { class: 'chip ok', text: `Sitzt: ${zaehler.ok}` }), el('span', { class: 'chip gold', text: `Profi: ${zaehler.gold}` }))
      )
    ),
    el(
      'div',
      { class: 'karte gold lernmodus abstand' },
      el('h2', { text: 'Gemischter Test' }),
      el('p', { class: 'leise', text: 'Fragen aus allen Bereichen, durchgemischt: Wissen, Einwände, Kundentypen, Vokabeln und Frameworks. Am Ende siehst du, wo du stehst.' }),
      levelWahl('test'),
      Object.keys(best).length ? el('div', { class: 'chips eng' }, ...LEVEL.filter(([n]) => best[n]).map(([n, name]) => el('span', { class: 'chip gold', text: `Bestwert ${tx(name)}: ${best[n].prozent} %` }))) : null,
      el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: 'Test starten', onclick: () => starteLernen('test') }))
    ),
    (z.methoden || {}).rahmen && z.methoden.rahmen.length ? el('div', { class: 'titelzeile' }, el('h2', { class: 'abschnittstitel', text: 'Frameworks' }), levelWahl('methode', null, false)) : null,
    el(
      'div',
      { class: 'raster drei' },
      ...((z.methoden || {}).rahmen || []).map((r) => {
        const karten = methodenKarten(r.name);
        const sitzt = karten.filter((k) => (lernstand.methode || {})[k.id] && lernstand.methode[k.id].zuletzt === true).length;
        return el(
          'div',
          { class: 'karte lernmodus' },
          el('h2', { text: r.name }),
          el('p', { class: 'leise', text: r.kurz }),
          el('p', { class: 'leise klein', text: r.teile.map((t) => t.name).join(' · ') }),
          el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${karten.length ? Math.round((sitzt / karten.length) * 100) : 0}%` })),
          el('p', { class: 'leise klein', text: `${sitzt} von ${karten.length} sitzen` }),
          el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: `${r.name} üben`, onclick: () => starteLernen('methode', r.name) }))
        );
      })
    )
  );
}

// ----- Einwand: eigene Antwort tippen, auswerten, vergleichen -----

function karteEinwand() {
  const l = lernen;
  if (l.k && !l.k.gezeigt) l.k.gezeigt = Date.now();
  const e = l.karte ? einwand(l.karte) : null;
  if (!e) return null;
  const s = lernstand.einwand[e.titel];
  const a = e.abschnitte;
  const kopf = [el('p', { class: 'leise klein', text: [e.phase, e.kategorie].filter(Boolean).join(' · ') + tx(s ? ` · bisher ${s.gewusst}× gewusst, ${s.nicht}× nicht` : ' · neu für dich') }), el('p', { class: 'kundensatz', text: `„${e.zitat || e.titel}“` })];
  if (!l.offen) {
    return el(
      'div',
      { class: 'karte lernkarte' },
      ...kopf,
      l.stufe === 1
        ? el('div', { class: 'hinweis' }, a['Ziel der Antwort'] ? el('p', null, el('strong', { text: 'Worum es geht: ' }), a['Ziel der Antwort']) : null, el('p', { class: 'leise klein', text: 'Merke: erst anerkennen, dann offen nachfragen, mit einer Frage enden. Nicht verteidigen.' }))
        : null,
      el('label', { for: 'antwortFeld', text: 'Was antwortest du? Schreib es so, wie du es sagen würdest.' }),
      el('textarea', { id: 'antwortFeld', rows: 4, value: l.antwort, placeholder: 'Tipp: erst anerkennen, dann nachfragen.', oninput: (ev) => (l.antwort = ev.target.value), onkeydown: (ev) => ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter' ? pruefeAntwort() : null) }),
      el(
        'div',
        { class: 'aktionen' },
        el('button', { class: 'haupt', text: 'Antwort prüfen', title: 'Strg+Enter', onclick: pruefeAntwort }),
        l.stufe === 3 ? null : el('button', { text: 'Ohne Tippen aufdecken', onclick: () => ((l.offen = true), zeichne()) }),
        el('button', { class: 'still', text: 'Überspringen', onclick: () => (naechste(l.karte), zeichne()) })
      )
    );
  }
  const p = l.pruefung;
  const vorschlag = p ? p.erreicht >= 5 : null;
  const gewertet = l.stufe === 3 && l.k.wahl != null;
  return el(
    'div',
    { class: 'karte lernkarte' },
    ...kopf,
    p
      ? el(
          'div',
          { class: 'karte' },
          el('h3', { text: `Deine Antwort: ${p.urteil} (${p.erreicht} von ${p.gesamt})` }),
          el('p', { class: 'eigene' }, `„${l.antwort.trim()}“`),
          ...p.punkte.map((x) => el('div', { class: 'pruefpunkt ' + (x.ok ? 'gut' : 'fehlt') }, el('span', { class: 'zeichen', text: x.ok ? '✓' : '✗' }), el('div', null, el('strong', { text: x.titel }), el('div', { class: 'klein leise', text: x.ok ? x.gut : x.tipp })))),
          l.feedback
            ? el('div', { class: 'abschnitt' }, el('h3', { text: 'Rückmeldung von der KI' }), l.feedback.aus ? el('p', { class: 'leise', text: l.feedback.aus }) : [el('p', null, el('strong', { text: 'Gut: ' }), l.feedback.gut), el('p', null, el('strong', { text: 'Besser: ' }), l.feedback.besser), el('p', null, el('strong', { text: 'So könnte es klingen: ' }), `„${l.feedback.fassung}“`)])
            : el('div', { class: 'aktionen oben' }, el('button', { text: l.feedbackLaeuft ? 'KI liest deine Antwort …' : 'Ausführliche Rückmeldung von der KI', disabled: l.feedbackLaeuft || !z.einstellungen.schluesselGesetzt, onclick: holeFeedback }), z.einstellungen.schluesselGesetzt ? null : el('span', { class: 'leise klein', text: 'Dafür braucht es einen API-Schlüssel (Optionen).' }))
        )
      : null,
    a['Ziel der Antwort'] ? el('p', { class: 'worum' }, el('strong', { text: 'Worum es geht: ' }), a['Ziel der Antwort']) : null,
    el('div', { class: 'karte gold' }, el('h3', { text: 'So steht es im Sales Baum' }), el('div', { class: 'antwort' }, zeileZuKnoten(a.Beispielantwort))),
    el('div', { class: 'chips' }, storyChip(e, true)),
    gewertet
      ? [
          el('p', { class: l.k.wahl ? 'gutgemacht' : 'leise', text: l.k.wahl ? 'Auf Profi gewertet: sitzt.' : 'Auf Profi gewertet: noch nicht. Ab 6 von 7 Punkten zählt die Antwort.' }),
          el('div', { class: 'aktionen' }, weiterKnopf('Nächster Einwand', naechsteKarte), el('button', { class: 'still', text: 'Ganzen Einwand ansehen', onclick: () => waehle(e.id) })),
        ]
      : [
          el('p', { class: 'leise', text: p ? 'Hättest du es im Gespräch so hinbekommen?' : 'Hättest du es sinngemäß so gesagt?' }),
          el('div', { class: 'aktionen' }, el('button', { class: vorschlag === false ? '' : 'haupt', text: 'Wusste ich', onclick: () => weiter(true) }), el('button', { class: vorschlag === false ? 'haupt' : '', text: 'Noch nicht', onclick: () => weiter(false) }), el('button', { class: 'still', text: 'Ganzen Einwand ansehen', onclick: () => waehle(e.id) })),
        ]
  );
}

async function pruefeAntwort() {
  const l = lernen;
  if (!l.antwort.trim() || l.offen) return;
  try {
    l.pruefung = await ruf('antwortPruefen', { antwort: l.antwort });
  } catch (err) {
    return fehler(err);
  }
  l.offen = true;
  // Auf Profi entscheidet die Prüfung, nicht das eigene Gefühl.
  if (l.stufe === 3 && l.k && l.k.wahl == null) {
    l.k.wahl = l.pruefung.erreicht >= 6;
    await zaehle(l.k, l.k.wahl, 3);
  }
  zeichne();
}

async function holeFeedback() {
  const l = lernen;
  const karte = l.karte;
  l.feedbackLaeuft = true;
  zeichne();
  let r;
  try {
    r = await ruf('antwortFeedback', { id: karte, antwort: l.antwort });
  } catch (err) {
    r = { aus: err.message };
  }
  if (lernen !== l || l.karte !== karte) return;
  l.feedbackLaeuft = false;
  l.feedback = r;
  zeichne();
}

async function weiter(gewusst) {
  const l = lernen;
  if (!l.k || l.k.wahl != null) return;
  l.k.wahl = gewusst;
  await zaehle(l.k, gewusst, l.stufe);
  naechste(l.karte);
  zeichne();
}

// ----- Wissen und Frameworks: Auswahl oder Eintippen -----

function oeffneKapitel(anfang) {
  const k = z.playbook.find((x) => x.titel.startsWith(anfang));
  if (k) kapitelOffen = k.id;
  ansicht = 'playbook';
  zeichne();
}

function karteFrage() {
  const l = lernen;
  const k = l.k;
  if (!k) return null;
  if (l.modus !== 'vokabel') k.oben = standText(l.modus, k.thema);
  const nachlesen =
    l.modus === 'vokabel'
      ? el('button', { class: 'still', text: 'Im Vokabelheft nachlesen', onclick: () => starteLernen('heft', null, l.stapel) })
      : el('button', { class: 'still', text: 'Im Playbook nachlesen', onclick: () => (l.modus === 'methode' ? oeffneKapitel(l.rahmen) : ((ansicht = 'playbook'), zeichne())) });
  const unten = el('div', { class: 'aktionen' }, weiterKnopf('Nächste Frage', naechsteKarte), nachlesen);
  return k.tippen ? tippKarte(k, unten) : mcKarte(k, unten);
}

// ----- Kundentyp erkennen -----

async function waehleTyp(k, titel) {
  if (k.wahl != null) return;
  k.wahl = titel;
  stoppeUhr();
  await zaehle(k, titel === k.typ, lernen.stufe);
  zeichne();
}

function karteTyp() {
  const l = lernen;
  const k = l.k;
  if (!k) return null;
  if (!k.gezeigt) k.gezeigt = Date.now();
  const beantwortet = k.wahl != null;
  const ok = k.wahl === k.typ;
  const richtig = z.archetypen.find((t) => t.titel === k.typ);
  return el(
    'div',
    { class: 'karte lernkarte' },
    el('p', { class: 'leise klein', text: standText('typ', k.thema) }),
    zeitBalken(k),
    el('p', { class: 'kundensatz', text: `„${k.satz}“` }),
    el('p', { class: 'leise', text: 'Welcher Typ spricht so?' }),
    el(
      'div',
      { class: 'typen' },
      ...z.archetypen.map((t, n) =>
        el(
          'button',
          {
            class: 'typ farbe-' + (l.stufe === 1 ? t.farbe || 'neutral' : 'neutral') + (beantwortet && t.titel === k.typ ? ' richtig' : '') + (beantwortet && t.titel === k.wahl && !ok ? ' falsch' : ''),
            disabled: beantwortet,
            onclick: () => waehleTyp(k, t.titel),
          },
          el('span', { class: 'typname' }, el('span', { class: 'taste', text: String(n + 1) }), el('strong', { text: t.titel })),
          l.stufe === 1 ? el('span', { class: 'klein', text: t.kurz }) : null
        )
      )
    ),
    beantwortet && richtig
      ? el('div', { class: 'karte rueck' + (ok ? ' gold' : ' daneben') }, el('h3', { text: tx(k.zeitum ? 'Zeit abgelaufen. Es war: ' : ok ? 'Richtig: ' : 'Es war: ') + richtig.titel }), el('p', null, 'Seine Frage im Kopf: ', el('strong', { text: `„${richtig.frage}“` })), el('div', { class: 'abschnitt' }, el('h3', { text: 'So sprichst du mit ihm' }), md(richtig.abschnitte['So sprichst du mit ihm'] || '')))
      : null,
    beantwortet ? el('div', { class: 'aktionen' }, weiterKnopf('Nächster Satz', naechsteKarte)) : null
  );
}

// ----- Vokabeln -----

function stapelLeiste(aktiv, wechsel) {
  const stapel = [['alle', 'Alle Begriffe'], ...gebiete().map((g) => [g, g]), ...((z.begriffe || []).length ? [[STAPEL_FACH, STAPEL_FACH]] : [])];
  return el('div', { class: 'stapelwahl', role: 'group', 'aria-label': 'Stapel' }, ...stapel.map(([wert, name]) => el('button', { class: 'chip wahlchip' + (wert === aktiv ? ' an' : ''), 'aria-pressed': String(wert === aktiv), text: name, onclick: () => (wert === aktiv ? null : wechsel(wert)) })));
}

async function bewerteKarte(k, ok) {
  if (k.wahl != null) return;
  k.wahl = ok;
  await zaehle(k, ok, 1);
  naechste(lernen.karte);
  zeichne();
}

const dreheUm = () => ((lernen.umgedreht = true), zeichne());

function karteVokabel() {
  const l = lernen;
  const k = l.k;
  if (!k) return null;
  if (!k.gezeigt) k.gezeigt = Date.now();
  k.oben = [k.gebiet, standText('vokabel', k.thema)].filter(Boolean).map(tx).join(' · ');
  if (!k.karteikarte) return karteFrage();
  return el(
    'div',
    { class: 'karte lernkarte' },
    el('p', { class: 'leise klein', text: k.oben }),
    el(
      'div',
      { class: 'karteikarte' + (l.umgedreht ? ' umgedreht' : ''), role: 'button', tabindex: '0', 'aria-label': 'Karte umdrehen', onclick: l.umgedreht ? null : dreheUm },
      el('div', { class: 'begriffgross', text: k.begriff }),
      l.umgedreht ? el('p', { class: 'erklaertext', text: k.erklaerung }) : el('p', { class: 'leise klein', text: 'Erst selbst überlegen, was es bedeutet. Dann umdrehen.' })
    ),
    l.umgedreht
      ? el('div', { class: 'aktionen' }, el('button', { class: 'haupt', onclick: () => bewerteKarte(k, true) }, el('span', { class: 'taste', text: '1' }), tx('Wusste ich')), el('button', { onclick: () => bewerteKarte(k, false) }, el('span', { class: 'taste', text: '2' }), tx('Noch nicht')))
      : el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: 'Umdrehen', title: 'Leertaste', onclick: dreheUm }), el('button', { class: 'still', text: 'Überspringen', onclick: naechsteKarte }))
  );
}

// Das Vokabelheft: alle Begriffe zum Nachlesen, mit Suche und eigenem Stand.
function zeichneHeft() {
  const l = lernen;
  const liste = el('div', { class: 'stapel' });
  const zeige = (filter) => {
    const f = ABFRAGE.normal(filter);
    const treffer = vokabelListe(l.stapel).filter((v) => !f || ABFRAGE.normal(v.begriff + ' ' + v.erklaerung).includes(f));
    const gruppen = [...new Set(treffer.map((v) => v.gebiet))].sort((a, b) => tx(a).localeCompare(tx(b)));
    fuelle(
      liste,
      treffer.length
        ? gruppen.map((g) =>
            el(
              'section',
              { class: 'heftgruppe' },
              el('h2', { class: 'trenner', text: g || 'Ohne Gebiet' }),
              el(
                'div',
                { class: 'heftliste' },
                ...treffer.filter((v) => v.gebiet === g).map((v) => {
                  const [art, name] = vokabelStatus(v.begriff);
                  return el('div', { class: 'vokabel' }, el('div', { class: 'vokabelkopf' }, el('strong', { text: v.begriff }), el('span', { class: 'chip ' + (art === 'neu' ? '' : art), text: name })), el('p', { class: 'leise', text: v.erklaerung }));
                })
              )
            )
          )
        : el('div', { class: 'karte leer', text: 'Kein Begriff passt zu deiner Suche.' })
    );
  };
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, ansicht === 'vokabelheft' ? null : el('p', { class: 'leise klein' }, el('span', { class: 'verweis', role: 'link', tabindex: '0', text: '‹ Zur Übersicht', onclick: () => starteLernen(null) })), el('h1', { text: 'Vokabelheft' }), el('p', { class: 'leise', text: 'Alle Begriffe zum Nachlesen. Die Liste folgt dem Startup-Glossar von munich-startup.de, die Erklärungen sind in eigenen Worten. Ändern kannst du sie in der Notiz „Startup-Vokabeln“ im Vault.' })),
      el('button', { class: 'haupt', text: 'Diesen Stapel lernen', onclick: () => starteLernen('vokabel', null, l.stapel) })
    ),
    stapelLeiste(l.stapel, (s) => (ansicht === 'vokabelheft' ? ((lernen = { modus: 'heft', stapel: s, runde: neueRunde() }), zeichne()) : starteLernen('heft', null, s))),
    el('input', { type: 'text', class: 'abstand', placeholder: 'Begriff oder Erklärung suchen …', 'aria-label': 'Vokabeln durchsuchen', oninput: (ev) => zeige(ev.target.value) }),
    liste
  );
  zeige('');
}

// ----- Gemischter Test -----
// Fragen aus allen Bereichen, durchgemischt. Jede Antwort zählt wie eine
// Übung (Punkte, Lernstand); am Ende gibt es das Ergebnis je Bereich.

const TEST_ANTEIL = {
  1: { wissen: 3, einwand: 2, typ: 2, methode: 2, vokabel: 1 },
  2: { wissen: 4, einwand: 3, typ: 3, methode: 3, vokabel: 2 },
  3: { wissen: 6, einwand: 4, typ: 4, methode: 5, vokabel: 6 },
};
const BEREICHSNAME = { wissen: 'Wissen', einwand: 'Einwände', typ: 'Kundentypen', methode: 'Frameworks', vokabel: 'Vokabeln' };

function testFragen(stufe) {
  const v = (z.methoden || {}).vorlagen || {};
  const pools = { wissen: wissenKarten(stufe), einwand: [], typ: [], methode: [], vokabel: vokabelKarten('alle', stufe, true) };
  const karten = uebKarten();
  for (const e of karten) {
    // Die falschen Antworten stammen aus anderen Kategorien, damit die richtige eindeutig ist.
    const andere = mische(karten.filter((x) => x.id !== e.id && x.kategorie !== e.kategorie)).slice(0, 3).map((x) => x.abschnitte.Beispielantwort);
    if (andere.length === 3) pools.einwand.push(bereite({ bereich: 'einwand', id: e.id, thema: e.titel, frage: vorlage(v.einwand, { z: e.zitat || e.titel }), optionen: [e.abschnitte.Beispielantwort, ...andere], richtig: 0, erklaerung: e.abschnitte['Ziel der Antwort'] || '' }, stufe === 1 ? 3 : 4));
  }
  for (const k of typKarten()) {
    const t = z.archetypen.find((a) => a.titel === k.typ);
    pools.typ.push(bereite({ bereich: 'typ', thema: k.satz, frage: vorlage(v.typ, { s: k.satz }), optionen: z.archetypen.map((a) => a.titel), richtig: z.archetypen.indexOf(t), erklaerung: t && t.frage ? vorlage(v.typErklaerung, { q: t.frage }) : '', feste: true }));
  }
  for (const r of (z.methoden || {}).rahmen || []) pools.methode.push(...methodenKarten(r.name, stufe));
  const anteil = TEST_ANTEIL[stufe] || TEST_ANTEIL[2];
  const laenge = Object.values(anteil).reduce((a, b) => a + b, 0);
  const auswahl = [];
  for (const [b, n] of Object.entries(anteil)) auswahl.push(...mische(pools[b]).slice(0, n));
  const rest = mische(Object.values(pools).flat().filter((q) => !auswahl.includes(q)));
  while (auswahl.length < laenge && rest.length) auswahl.push(rest.pop());
  return mische(auswahl).map((q) => ({ ...q, wahl: null, eingabe: '', hilfe: false, zeitum: false, frist: null }));
}

function weiterImTest() {
  const t = lernen.test;
  if (t.i >= t.fragen.length) return;
  t.i++;
  if (t.i >= t.fragen.length) meldeTest();
  zeichne();
  flaeche.scrollTop = 0;
}

function karteTest() {
  const l = lernen;
  const t = l.test;
  if (!t.fragen.length) return null;
  if (t.i >= t.fragen.length) return testErgebnis();
  const q = t.fragen[t.i];
  q.oben = tx(`Frage ${t.i + 1} von ${t.fragen.length}`) + ' · ' + tx(BEREICHSNAME[q.bereich]);
  if (!q.frist && q.wahl == null) starteUhr(q);
  else if (q.frist && q.wahl == null && !uhr) starteUhr(q);
  const unten = el('div', { class: 'aktionen' }, weiterKnopf(t.i + 1 < t.fragen.length ? 'Nächste Frage' : 'Ergebnis ansehen', weiterImTest));
  return el('div', { class: 'stapel' }, el('div', { class: 'testspur', 'aria-hidden': 'true' }, ...t.fragen.map((f, i) => el('span', { class: i === t.i ? 'jetzt' : f.wahl == null ? '' : richtigBeantwortet(f) ? 'gut' : 'schlecht' }))), q.tippen ? tippKarte(q, unten) : mcKarte(q, unten));
}

const richtigBeantwortet = (q) => (q.tippen ? q.wahl === 'richtig' : q.wahl === q.richtig);

// Bestwert je Level ins Protokoll; Wiederholungen der falschen Fragen zählen nicht.
function meldeTest() {
  const t = lernen.test;
  if (t.wiederholung || t.gemeldet) return;
  t.gemeldet = true;
  const richtig = t.fragen.filter(richtigBeantwortet).length;
  const prozent = Math.round((richtig / t.fragen.length) * 100);
  const alt = (lernstand.tests || {})[lernen.stufe];
  t.bestwert = !alt || prozent > alt.prozent;
  if (t.bestwert) (lernstand.tests = lernstand.tests || {})[lernen.stufe] = { richtig, von: t.fragen.length, prozent };
  ruf('testErgebnis', { stufe: lernen.stufe, richtig, von: t.fragen.length }).catch(() => {});
}

function wiederholeFalsche(falsch) {
  stoppeUhr();
  const stufe = lernen.stufe;
  lernen = { modus: 'test', stufe, runde: neueRunde(), test: { fragen: mische(falsch).map((q) => ({ ...q, folge: q.folge && !q.feste ? mische(q.folge) : q.folge, wahl: null, eingabe: '', hilfe: false, zeitum: false, frist: null })), i: 0, wiederholung: true } };
  zeichne();
  flaeche.scrollTop = 0;
}

function testErgebnis() {
  const l = lernen;
  const t = l.test;
  const richtig = t.fragen.filter(richtigBeantwortet).length;
  const prozent = Math.round((richtig / t.fragen.length) * 100);
  const bereiche = Object.keys(BEREICHSNAME).map((b) => [b, t.fragen.filter((q) => q.bereich === b)]).filter(([, x]) => x.length);
  const falsch = t.fragen.filter((q) => !richtigBeantwortet(q));
  const urteil = prozent >= 90 ? 'Stark. Das sitzt.' : prozent >= 70 ? 'Gut. Ein paar Punkte noch festigen.' : prozent >= 50 ? 'Auf dem Weg. Übe die schwächsten Bereiche gezielt.' : 'Noch nicht sicher. Fang mit dem schwächsten Bereich an.';
  const level = (LEVEL.find(([n]) => n === l.stufe) || [0, ''])[1];
  return el(
    'div',
    { class: 'stapel' },
    el(
      'div',
      { class: 'karte gold' },
      el('h2', { text: `${richtig} von ${t.fragen.length} richtig (${prozent} %)` }),
      el('p', { class: 'leise', text: urteil }),
      el('div', { class: 'chips eng oben' }, el('span', { class: 'chip', text: `Level: ${tx(level)}` }), el('span', { class: 'chip', text: `Beste Serie: ${l.runde.beste}` }), t.wiederholung ? el('span', { class: 'chip', text: 'Wiederholung der falschen Fragen' }) : t.bestwert ? el('span', { class: 'chip gold', text: 'Neuer Bestwert' }) : null),
      !t.wiederholung && l.stufe === 2 && prozent >= 80 && offenBis('test') === 3 ? el('p', { class: 'gutgemacht', text: 'Damit ist der Test auf Profi frei.' }) : null
    ),
    el(
      'div',
      { class: 'karte' },
      el('h3', { text: 'Nach Bereichen' }),
      ...bereiche.map(([b, x]) => {
        const r = x.filter(richtigBeantwortet).length;
        return el('div', { class: 'balken breit' }, el('span', { text: BEREICHSNAME[b] }), el('div', { class: 'spur' }, el('div', { class: 'fuell', style: `width:${Math.round((r / x.length) * 100)}%` })), el('span', { class: 'leise', text: `${r}/${x.length}` }));
      })
    ),
    falsch.length
      ? el(
          'div',
          { class: 'karte' },
          el('h3', { text: 'Das hattest du falsch' }),
          ...falsch.map((q) => el('div', { class: 'abschnitt' }, el('p', null, el('strong', { text: q.frage || q.text })), q.zitat ? el('p', { class: 'leise', text: `„${q.zitat}“` }) : null, el('p', { class: 'leise', text: tx('Richtig ist: ') + (q.tippen ? q.loesung : q.optionen[q.richtig]) })))
        )
      : null,
    el('div', { class: 'aktionen' }, falsch.length ? el('button', { class: 'haupt', text: 'Falsche nochmal üben', onclick: () => wiederholeFalsche(falsch) }) : null, el('button', { class: falsch.length ? '' : 'haupt', text: 'Neuer Test', onclick: () => starteLernen('test') }), el('button', { class: 'still', text: 'Zur Übersicht', onclick: () => starteLernen(null) }))
  );
}

// ----- Tastatur -----
// Ziffern wählen eine Antwort, Enter geht weiter, die Leertaste dreht eine
// Karteikarte um. In Eingabefeldern bleibt alles beim Alten.
document.addEventListener('keydown', (ev) => {
  if (ansicht === 'universum' && ev.key === 'Escape' && (uniStern || uniGalaxie)) {
    if (uniStern) uniStern = null;
    else uniGalaxie = null;
    return zeichne();
  }
  if (ansicht !== 'ueben' || !lernen || !lernen.modus || lernen.modus === 'heft') return;
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
  const ziel = ev.target;
  if (ziel && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ziel.tagName)) return;
  // Auf einem Knopf lösen Enter und Leertaste schon den Knopf selbst aus.
  if (ziel && ziel.tagName === 'BUTTON' && (ev.key === 'Enter' || ev.key === ' ')) return;
  const l = lernen;
  if (l.modus === 'sperre') return;
  const k = ['test', 'lektion', 'wiederholung'].includes(l.modus) ? (l.test.ergebnis ? null : l.test.fragen[l.test.i]) : l.k;
  if (!k) return;
  const zahl = /^[1-9]$/.test(ev.key) ? Number(ev.key) : 0;
  if (k.karteikarte) {
    if (!l.umgedreht && (ev.key === ' ' || ev.key === 'Enter')) {
      ev.preventDefault();
      dreheUm();
    } else if (l.umgedreht && (zahl === 1 || zahl === 2)) bewerteKarte(k, zahl === 1);
    return;
  }
  if (k.wahl == null) {
    if (!zahl || k.tippen) return;
    if (k.bereich === 'typ' && !k.optionen) {
      const t = z.archetypen[zahl - 1];
      if (t) waehleTyp(k, t.titel);
    } else if (k.folge && k.folge[zahl - 1] != null) waehleAntwort(k, k.folge[zahl - 1]);
    return;
  }
  if (ev.key === 'Enter' || ev.key === 'ArrowRight') {
    ev.preventDefault();
    if (l.modus === 'test') weiterImTest();
    else if (l.modus === 'lektion' || l.modus === 'wiederholung') lektionWeiter();
    else if (l.modus !== 'einwand' || l.stufe === 3) naechsteKarte();
  }
});

// ---------- Gespräche ----------

// ---------- Profil ----------
// Dein Stand auf einen Blick: Serie, XP, das Sales-Universum (jede Karte, die
// sitzt, ist ein Stern), Woche für Woche und Tag für Tag mit Datum, dazu die
// Figur und dein Fokus aus den Rückblicken. Alles aus dem Protokoll.

function universum() {
  const u = ABFRAGE.sterne(lernstand, heuteTag(), null, netzwerkFragen());
  const kinder = u.punkte.map((p) => svg('circle', { cx: p.x, cy: p.y, r: p.r, class: 'stern ' + p.b + (p.an ? '' : ' dunkel') + (p.neu ? ' neu' : '') }));
  for (const g of u.galaxien) kinder.push(svg('text', { x: g.x, y: 322, class: 'galaxiename', 'text-anchor': 'middle' }, tx(g.name) + ' · ' + g.anzahl));
  return { sterne: u.anzahl, neu: u.neu, bild: svg('svg', { viewBox: '0 0 1060 340', class: 'universum', role: 'img', 'aria-label': tx('Dein Sales-Universum') }, ...kinder) };
}

const DATUM = (tag, mitTag = true) => {
  const d = new Date(tag + 'T12:00');
  return d.toLocaleDateString(SPRACHE === 'en' ? 'en-GB' : 'de-DE', mitTag ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'numeric' });
};

// Die letzten acht Wochen, jeweils Montag bis Sonntag.
function wochen() {
  const heute = new Date(heuteTag() + 'T12:00');
  const montag = ABFRAGE.tagMinus(heuteTag(), (heute.getDay() + 6) % 7);
  const xp = (aufstiegStand && aufstiegStand.xpTage) || {};
  const tage = lernstand.tage || {};
  const aus = [];
  for (let w = 7; w >= 0; w--) {
    const start = ABFRAGE.tagMinus(montag, w * 7);
    const summe = { start, ende: ABFRAGE.tagMinus(start, -6), xp: 0, lektionen: 0, neu: 0, minuten: 0 };
    for (let i = 0; i < 7; i++) {
      const t = ABFRAGE.tagMinus(start, -i);
      summe.xp += xp[t] || 0;
      const s = tage[t];
      if (s) {
        summe.lektionen += s.lektionen;
        summe.neu += s.neu;
        summe.minuten += Math.round(s.sekunden / 60);
      }
    }
    aus.push(summe);
  }
  return aus;
}

async function zeichneProfil() {
  await ladeLernstand();
  await ladeAufstieg();
  if (ansicht !== 'profil') return;
  const a = aufstiegStand;
  const u = universum();
  const w = wochen();
  const max = Math.max(1, ...w.map((x) => x.xp));
  const tage = Object.keys(lernstand.tage || {})
    .concat(Object.keys((a && a.xpTage) || {}))
    .filter((t, i, l) => l.indexOf(t) === i)
    .sort()
    .reverse()
    .slice(0, 14);
  const kachel = (name, wert, extra) => el('div', { class: 'karte kachel' }, el('div', { class: 'leise klein', text: name }), el('div', { class: 'wert', text: String(wert) }), extra ? el('div', { class: 'leise klein', text: extra }) : null);
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Dein Profil' }), el('p', { class: 'leise', text: 'Dein Sales-Universum wächst mit jeder Karte, die sitzt. Hier siehst du Woche für Woche, was du geschafft hast.' }))),
    a
      ? el(
          'div',
          { class: 'kacheln' },
          kachel('Serie', a.serie, `Rekord: ${a.rekord}`),
          kachel('XP gesamt', a.punkte, a.stufe.titel),
          kachel('Lektionen', a.teile.lektionen),
          kachel('Sterne', u.sterne, u.neu ? `+${u.neu} diese Woche` : null),
          kachel('Heute', `${minutenHeute()} min`, `${heuteStand().karten} Karten`)
        )
      : null,
    el(
      'div',
      { class: 'karte abstand universumkarte' },
      el('div', { class: 'titelzeile eng' }, el('h3', { text: 'Dein Sales-Universum' }), el('span', { class: 'leise klein', text: `${u.sterne} Sterne` + (u.neu ? tx(` · +${u.neu} neu in den letzten 7 Tagen`) : '') })),
      u.sterne || ABFRAGE.GALAXIEN.some(([b]) => Object.keys(lernstand[b] || {}).length) ? el('button', { class: 'universumlink', title: tx('Universum öffnen'), onclick: () => ((ansicht = 'universum'), (uniGalaxie = null), (uniStern = null), zeichne()) }, u.bild) : el('p', { class: 'leise', text: 'Noch leer. Jede Karte, die du richtig beantwortest, wird hier ein Stern.' }),
      el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: 'Universum erkunden', onclick: () => ((ansicht = 'universum'), (uniGalaxie = null), (uniStern = null), zeichne()) })),
      el('p', { class: 'leise klein', text: 'Helle Sterne sitzen, je größer, desto höher das Level. Dunkle Punkte hast du schon geübt, aber noch nicht sicher. Neue Sterne der letzten Woche funkeln.' })
    ),
    el(
      'div',
      { class: 'karte abstand' },
      el('h3', { text: 'Woche für Woche' }),
      el(
        'div',
        { class: 'wochen' },
        ...w.map((x) =>
          el(
            'div',
            { class: 'woche-spalte' + (x.start === w[w.length - 1].start ? ' jetzt' : ''), title: tx(`${x.lektionen} Lektionen, ${x.neu} neue Karten, ${x.minuten} Minuten`) },
            el('div', { class: 'wochenwert', text: x.xp ? String(x.xp) : '' }),
            el('div', { class: 'wochenbalken', style: `height:${Math.max(2, Math.round((x.xp / max) * 120))}px` }),
            el('div', { class: 'leise klein', text: DATUM(x.start, false) })
          )
        )
      ),
      el('p', { class: 'leise klein', text: 'XP je Woche, Montag bis Sonntag. Fahr mit der Maus über eine Woche für Lektionen, neue Karten und Lernzeit.' })
    ),
    tage.length
      ? el(
          'div',
          { class: 'karte abstand' },
          el('h3', { text: 'Tag für Tag' }),
          ...tage.map((t) => {
            const s = (lernstand.tage || {})[t] || { sekunden: 0, karten: 0, neu: 0, lektionen: 0, wiederholung: false };
            const xp = ((a && a.xpTage) || {})[t] || 0;
            const ziel = a && a.woche.find((x) => x.tag === t);
            return el(
              'div',
              { class: 'tageszeile' },
              el('span', { class: 'tagesdatum', text: t === heuteTag() ? tx('Heute') : DATUM(t) }),
              el('span', { class: 'tageschips' }, el('span', { class: 'chip' + (ziel && ziel.ziel ? ' gold' : ''), text: `${xp} XP` }), s.lektionen ? el('span', { class: 'chip', text: s.lektionen === 1 ? '1 Lektion' : `${s.lektionen} Lektionen` }) : null, s.karten ? el('span', { class: 'chip', text: `${s.karten} Karten, ${s.neu} neu` }) : null, s.sekunden ? el('span', { class: 'chip', text: `${Math.max(1, Math.round(s.sekunden / 60))} min` }) : null, s.wiederholung ? el('span', { class: 'chip ok', text: 'Wiederholung erledigt' }) : null)
            );
          })
        )
      : null,
    el('h2', { class: 'abschnittstitel', text: 'Dein Aufstieg' }),
    aufstiegKarte(),
    fokusKarte()
  );
}

// ---------- Universum ----------
// Dein Sales-Universum zum Erkunden: fünf Galaxien, eine je Bereich. Jede
// Karte ist ein Punkt: hell, wenn sie sitzt, gedämpft, wenn sie wackelt, als
// Umriss, wenn sie noch unentdeckt ist. Klick auf eine Galaxie zoomt hinein,
// Klick auf einen Stern zeigt die Karte und lässt sie direkt üben.

const BEREICH_NAME = { wissen: 'Wissen', netzwerk: 'Netzwerk', einwand: 'Einwände', typ: 'Kundentypen', methode: 'Frameworks', vokabel: 'Vokabeln' };
let uniGalaxie = null; // Bereich, in den gezoomt ist
let uniStern = null; // ausgewählter Stern { b, s }

// Alle Karten je Bereich, auch die noch nie geübten.
function alleSchluessel() {
  const aus = {};
  for (const b of Object.keys(BEREICH_NAME)) aus[b] = b === 'netzwerk' ? netzwerkFragen() : bereichsSchluessel(b);
  return aus;
}

// Lesbarer Name einer Karte für Tooltip und Details.
function kartenName(b, s) {
  if (b === 'methode') {
    const [rahmen, art, nr] = s.split('|');
    const r = ((z.methoden || {}).rahmen || []).find((x) => x.name === rahmen);
    const teil = r && r.teile[Number(nr)];
    const arten = { buchstabe: 'Buchstabe', bedeutung: 'Bedeutung', frage: 'Passende Frage', reihe: 'Was kommt danach' };
    return `${rahmen}: ${teil ? teil.name : ''} · ${tx(arten[art] || art)}`;
  }
  return s;
}

function sternStatus(p) {
  if (!p.geuebt) return ['unentdeckt', 'Noch unentdeckt'];
  if (!p.an) return ['wackelt', 'Wackelt noch'];
  return ['sitzt', p.stufe >= 3 ? 'Sitzt auf Profi' : 'Sitzt'];
}

// Den Ausschnitt weich wechseln (ohne Bewegung, wenn das System das wünscht).
function zoomeAuf(bild, ziel) {
  const von = (bild.getAttribute('viewBox') || '0 0 1060 340').split(' ').map(Number);
  const ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ruhig) return bild.setAttribute('viewBox', ziel.join(' '));
  const start = performance.now();
  const dauer = 450;
  const schritt = (jetzt) => {
    const t = Math.min(1, (jetzt - start) / dauer);
    const e = 1 - Math.pow(1 - t, 3);
    bild.setAttribute('viewBox', von.map((v, i) => (v + (ziel[i] - v) * e).toFixed(1)).join(' '));
    if (t < 1) requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

const GESAMT_BLICK = [0, 0, 1060, 340];
// Gleiches Seitenverhältnis wie die Fläche (etwa 2,5 zu 1), damit nichts springt.
const galaxieBlick = (g) => [g.x - 275, g.y - 112, 550, 220];

async function zeichneUniversum() {
  await ladeLernstand();
  if (ansicht !== 'universum') return;
  const u = ABFRAGE.sterne(lernstand, heuteTag(), alleSchluessel(), netzwerkFragen());
  const galaxie = uniGalaxie ? u.galaxien.find((g) => g.b === uniGalaxie) : null;
  const tip = el('div', { class: 'sterntip', hidden: true });
  const halter = el('div', { class: 'unihalter' + (galaxie ? ' gezoomt' : '') });

  const kreise = u.punkte.map((p) => {
    const [art] = sternStatus(p);
    const k = svg('circle', { cx: p.x, cy: p.y, r: p.an ? p.r : p.geuebt ? 1.3 : 1.2, class: `stern ${p.b} ${art}` + (p.neu ? ' neu' : '') + (uniStern && uniStern.b === p.b && uniStern.s === p.s ? ' gewaehlt' : '') + (galaxie && galaxie.b !== p.b ? ' fern' : ''), tabindex: galaxie && galaxie.b === p.b ? '0' : '-1' });
    const zeige = () => {
      const r = k.getBoundingClientRect();
      const h = halter.getBoundingClientRect();
      fuelle(tip, el('strong', { text: kartenName(p.b, p.s) }), el('span', { class: 'leise klein', text: tx(BEREICH_NAME[p.b]) + ' · ' + tx(sternStatus(p)[1]) }));
      tip.hidden = false;
      tip.style.left = `${Math.min(h.width - 260, Math.max(0, r.left - h.left - 120))}px`;
      tip.style.top = `${r.top - h.top + 18}px`;
    };
    k.addEventListener('mouseenter', zeige);
    k.addEventListener('focus', zeige);
    k.addEventListener('mouseleave', () => (tip.hidden = true));
    k.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (!galaxie || galaxie.b !== p.b) {
        uniGalaxie = p.b;
        uniStern = null;
      } else uniStern = { b: p.b, s: p.s };
      zeichne();
    });
    k.addEventListener('keydown', (ev) => (ev.key === 'Enter' ? k.dispatchEvent(new MouseEvent('click')) : null));
    return k;
  });

  // Galaxie-Flächen: großer, unsichtbarer Kreis zum Anklicken, dazu der Name
  const flaechen = u.galaxien.map((g) =>
    svg(
      'g',
      { class: 'galaxie' + (galaxie && galaxie.b === g.b ? ' aktiv' : '') + (galaxie && galaxie.b !== g.b ? ' fern' : ''), tabindex: '0', role: 'button', 'aria-label': tx(BEREICH_NAME[g.b]) },
      svg('ellipse', { cx: g.x, cy: g.y, rx: 100, ry: 92, class: 'galaxiefeld' }),
      svg('text', { x: g.x, y: g.y + 112, class: 'galaxiename', 'text-anchor': 'middle' }, tx(BEREICH_NAME[g.b])),
      svg('text', { x: g.x, y: g.y + 126, class: 'galaxiezahl', 'text-anchor': 'middle' }, `${g.anzahl} / ${g.gesamt}`)
    )
  );
  flaechen.forEach((f, i) => {
    const g = u.galaxien[i];
    const oeffne = () => {
      uniGalaxie = g.b;
      uniStern = null;
      zeichne();
    };
    f.addEventListener('click', (ev) => (ev.stopPropagation(), oeffne()));
    f.addEventListener('keydown', (ev) => (ev.key === 'Enter' || ev.key === ' ' ? (ev.preventDefault(), oeffne()) : null));
  });

  const ziel = galaxie ? galaxieBlick(galaxie) : GESAMT_BLICK;
  const vorher = zeichneUniversum.zuletzt || ziel.join(' ');
  zeichneUniversum.zuletzt = ziel.join(' ');
  const bild = svg('svg', { viewBox: vorher, class: 'universum gross', role: 'img', 'aria-label': tx('Dein Sales-Universum') }, svg('g', { class: 'hintergrund' }, ...sternenstaub()), ...flaechen, ...kreise);
  bild.addEventListener('click', () => {
    if (uniStern) uniStern = null;
    else if (uniGalaxie) uniGalaxie = null;
    else return;
    zeichne();
  });
  fuelle(halter, bild, tip, galaxie ? el('button', { class: 'unizurueck', text: '‹ Ganzes Universum', onclick: (ev) => (ev.stopPropagation(), (uniGalaxie = null), (uniStern = null), zeichne()) }) : null);


  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: galaxie ? tx('Galaxie: ') + tx(BEREICH_NAME[galaxie.b]) : 'Dein Sales-Universum' }), el('p', { class: 'leise', text: galaxie ? 'Fahr über einen Stern, um die Karte zu sehen. Klick ihn an für Details und um ihn zu üben.' : 'Jede Karte ist ein Stern. Klick auf eine Galaxie, um hineinzufliegen.' })),
      el('div', { class: 'chips' }, el('span', { class: 'chip gold', text: `${u.anzahl} Sterne` }), u.neu ? el('span', { class: 'chip ok', text: `+${u.neu} diese Woche` }) : null)
    ),
    el('div', { class: 'karte universumkarte' }, halter, el('div', { class: 'legende' }, el('span', { class: 'leg sitzt', text: 'Sitzt' }), el('span', { class: 'leg wackelt', text: 'Wackelt noch' }), el('span', { class: 'leg unentdeckt', text: 'Noch unentdeckt' }), el('span', { class: 'leg neu', text: 'Neu diese Woche' }))),
    galaxie ? galaxieKarte(galaxie, u) : galaxienUebersicht(u)
  );
  if (vorher !== ziel.join(' ')) zoomeAuf(bild, ziel);
}

// Ein wenig Sternenstaub im Hintergrund, fest verteilt.
function sternenstaub() {
  const aus = [];
  for (let i = 0; i < 70; i++) {
    const a = ((i * 7919) % 1060);
    const b = ((i * 104729) % 340);
    aus.push(svg('circle', { cx: a, cy: b, r: i % 5 === 0 ? 0.9 : 0.5, class: 'staub' }));
  }
  return aus;
}

function galaxienUebersicht(u) {
  return el(
    'div',
    { class: 'galaxienreihe' },
    ...u.galaxien.map((g) =>
      el(
        'button',
        { class: 'galaxieknopf', onclick: () => ((uniGalaxie = g.b), (uniStern = null), zeichne()) },
        el('span', { class: 'leise klein', text: BEREICH_NAME[g.b] }),
        el('strong', { text: `${g.anzahl} / ${g.gesamt}` }),
        el('span', { class: 'spur' }, el('span', { class: 'fuell', style: `width:${g.gesamt ? Math.round((g.anzahl / g.gesamt) * 100) : 0}%` })),
        el('span', { class: 'leise klein', text: g.wackelt === 1 ? '1 wackelt' : g.wackelt ? `${g.wackelt} wackeln` : g.gesamt - g.geuebt ? `${g.gesamt - g.geuebt} unentdeckt` : 'Alles entdeckt' })
      )
    )
  );
}

// Was in einer Galaxie passiert: Fortschritt, wackelige Karten, gewählter Stern.
function galaxieKarte(g, u) {
  const hier = u.punkte.filter((p) => p.b === g.b);
  const wackeln = hier.filter((p) => p.geuebt && !p.an);
  const gewaehlt = uniStern && uniStern.b === g.b ? hier.find((p) => p.s === uniStern.s) : null;
  const anteil = g.gesamt ? Math.round((g.anzahl / g.gesamt) * 100) : 0;
  return el(
    'div',
    { class: 'raster gleich' },
    gewaehlt ? sternDetails(gewaehlt) : el('div', { class: 'karte' }, el('h3', { text: 'Ein Stern ausgewählt?' }), el('p', { class: 'leise', text: 'Klick auf einen Stern in der Galaxie. Dann siehst du die Karte, wie oft du sie wusstest, und kannst sie sofort üben.' })),
    el(
      'div',
      { class: 'karte' },
      el('h3', { text: tx(BEREICH_NAME[g.b]) + ' · ' + anteil + ' %' }),
      el('div', { class: 'spur dick' }, el('div', { class: 'fuell', style: `width:${anteil}%` })),
      el('p', { class: 'leise klein abstandoben', text: `${g.anzahl} sitzen, ${g.wackelt} wackeln, ${g.gesamt - g.geuebt} noch unentdeckt.` }),
      wackeln.length ? el('h3', { class: 'abstandoben', text: 'Wackeln noch' }) : null,
      ...wackeln.slice(0, 5).map((p) => el('button', { class: 'wackelzeile', onclick: () => ((uniStern = { b: p.b, s: p.s }), zeichne()) }, el('span', { class: 'platz', text: kartenName(p.b, p.s) }), el('span', { class: 'leise klein', text: 'ansehen ›' }))),
      el('div', { class: 'aktionen oben' }, el('button', { class: 'haupt', text: 'Diesen Bereich üben', onclick: () => uebeBereich(g.b) }))
    )
  );
}

function sternDetails(p) {
  const quelle = p.b === 'netzwerk' ? 'wissen' : p.b;
  const s = (lernstand[quelle] || {})[p.s];
  const erst = (lernstand.erst || {})[quelle + '|' + p.s];
  const [art, status] = sternStatus(p);
  return el(
    'div',
    { class: 'karte gold sterndetail' },
    el('div', { class: 'leise klein', text: tx(BEREICH_NAME[p.b]) }),
    el('h2', { text: kartenName(p.b, p.s) }),
    el('div', { class: 'chips eng' }, el('span', { class: 'chip ' + (art === 'sitzt' ? 'ok' : art === 'wackelt' ? 'warn' : ''), text: status }), s ? el('span', { class: 'chip', text: `${s.gewusst}× gewusst, ${s.nicht}× nicht` }) : null, s && s.stufe ? el('span', { class: 'chip', text: tx('Level: ') + tx(['', 'Leicht', 'Mittel', 'Profi'][s.stufe]) }) : null, erst ? el('span', { class: 'chip', text: tx('Entdeckt: ') + DATUM(erst) }) : null),
    el('div', { class: 'aktionen oben' }, el('button', { class: 'haupt', text: 'Diese Karte üben', onclick: () => uebeKarte(p.b, p.s) }), p.b === 'einwand' && uebKarten().find((e) => e.titel === p.s) ? el('button', { text: 'Einwand ansehen', onclick: () => waehle(uebKarten().find((e) => e.titel === p.s).id) }) : null)
  );
}

function uebeBereich(b) {
  if (b === 'netzwerk') return starteNetzwerk();
  if (b === 'methode') {
    const r = ((z.methoden || {}).rahmen || [])[0];
    return starteLernen('methode', r && r.name);
  }
  return starteLernen(b);
}

// Genau diese Karte als erste Frage im freien Training.
async function uebeKarte(b, s) {
  if (b === 'netzwerk') return starteNetzwerk(s);
  const rahmen = b === 'methode' ? s.split('|')[0] : undefined;
  const wunsch = b === 'einwand' ? (uebKarten().find((e) => e.titel === s) || {}).id : s;
  await starteLernen(b, rahmen, b === 'vokabel' && !(z.vokabeln || []).some((v) => v.begriff === s) ? STAPEL_FACH : undefined);
  if (lernen && lernen.modus === b && wunsch) {
    naechste(null, wunsch);
    zeichne();
  }
}

// ---------- Frameworks verwalten ----------
// Die Standard-Frameworks (SPICED, MEDDIC, BANT) und eigene: anlegen,
// bearbeiten, löschen, aus einem Text per KI ausfüllen lassen und üben.

let fwEntwurf = null; // { datei, name, kurz, teile: [{ kuerzel, name, bedeutung, frage }] }
let fwKiText = '';
let fwKiLaeuft = false;
let fwKiMeldung = '';

const leererTeil = () => ({ kuerzel: '', name: '', bedeutung: '', frage: '' });

function neuesFramework() {
  fwEntwurf = { datei: null, name: '', kurz: '', teile: [leererTeil(), leererTeil(), leererTeil()], quiz: [] };
  fwKiMeldung = '';
  zeichne();
}

async function frameworkSpeichern() {
  const fw = { ...fwEntwurf, teile: fwEntwurf.teile.filter((t) => t.name.trim() || t.bedeutung.trim()) };
  try {
    await ruf('frameworkSpeichern', fw);
    z = await ruf('zustand');
  } catch (err) {
    return fehler(err);
  }
  fwEntwurf = null;
  meldung = { art: 'ok', text: tx('Gespeichert: ') + fw.name };
  zeichne();
}

async function frameworkLoeschen(r) {
  try {
    const x = await ruf('frameworkLoeschen', r.datei);
    if (!x.ok) return;
    z = await ruf('zustand');
  } catch (err) {
    return fehler(err);
  }
  zeichne();
}

async function frameworkAusDatei() {
  fwKiLaeuft = true;
  fwKiMeldung = tx('Die KI liest das Dokument. Bei einem langen PDF kann das bis zu zwei Minuten dauern …');
  zeichne();
  let r;
  try {
    r = await ruf('frameworkAusDatei');
  } catch (err) {
    r = { aus: err.message };
  }
  fwKiLaeuft = false;
  if (r.abgebrochen) fwKiMeldung = '';
  else if (r.aus) fwKiMeldung = r.aus;
  else {
    fwEntwurf = { datei: fwEntwurf ? fwEntwurf.datei : null, name: r.name || '', kurz: r.kurz || '', teile: (r.teile || []).map((t) => ({ ...leererTeil(), ...t })), quiz: r.quiz || [] };
    fwKiMeldung = tx(`Aus „${r.datei}“ ausgefüllt: ${(r.teile || []).length} Teile und ${(r.quiz || []).length} Quizfragen. Bitte prüfen, dann speichern.`);
  }
  zeichne();
}

async function frameworkAusText() {
  if (!fwKiText.trim()) return;
  fwKiLaeuft = true;
  fwKiMeldung = '';
  zeichne();
  let r;
  try {
    r = await ruf('frameworkAusText', { text: fwKiText });
  } catch (err) {
    r = { aus: err.message };
  }
  fwKiLaeuft = false;
  if (r.aus) fwKiMeldung = r.aus;
  else {
    fwEntwurf = { datei: fwEntwurf ? fwEntwurf.datei : null, name: r.name || '', kurz: r.kurz || '', teile: (r.teile || []).map((t) => ({ ...leererTeil(), ...t })), quiz: r.quiz || [] };
    fwKiMeldung = 'Ausgefüllt. Bitte prüfen und anpassen, dann speichern.';
  }
  zeichne();
}

function frameworkEditor() {
  const e = fwEntwurf;
  const feld = (wert, setze, platzhalter, extra = {}) => el('input', { type: 'text', value: wert, placeholder: platzhalter, oninput: (ev) => setze(ev.target.value), ...extra });
  const hatSchluessel = z.einstellungen.schluesselGesetzt && z.einstellungen.kiAn !== false;
  return el(
    'div',
    { class: 'karte gold abstand fweditor' },
    el('h3', { text: e.datei ? 'Framework bearbeiten' : 'Eigenes Framework anlegen' }),
    el(
      'div',
      { class: 'karte fwki' },
      el('strong', { text: 'Dokument hochladen oder Text einfügen' }),
      el('p', { class: 'leise klein', text: 'Lad das PDF eures Frameworks hoch, zum Beispiel aus dem Sales-Handbuch deiner Firma, oder füg den Text ein. Die KI macht daraus Teile, Bedeutungen, Beispielfragen und bis zu 10 Quizfragen zum Lernen. Dafür braucht es deinen API-Schlüssel (Optionen). Das Dokument geht dabei an die KI von Anthropic: lass vertrauliche Kundendaten weg.' }),
      el('div', { class: 'aktionen' }, el('button', { class: 'haupt', text: fwKiLaeuft ? 'KI liest …' : 'PDF oder Textdatei hochladen …', disabled: fwKiLaeuft || !hatSchluessel, onclick: frameworkAusDatei })),
      el('textarea', { rows: 4, value: fwKiText, placeholder: 'Zum Beispiel: Wir qualifizieren nach CHAMP: Challenges, Authority, Money, Prioritization …', oninput: (ev) => (fwKiText = ev.target.value) }),
      el('div', { class: 'aktionen' }, el('button', { text: fwKiLaeuft ? 'KI liest den Text …' : 'Text mit KI umwandeln', disabled: fwKiLaeuft || !hatSchluessel, onclick: frameworkAusText }), hatSchluessel ? null : el('span', { class: 'leise klein', text: 'Dafür braucht es einen API-Schlüssel (Optionen).' })),
      fwKiMeldung ? el('p', { class: 'leise klein', text: fwKiMeldung }) : null
    ),
    el('div', { class: 'formular' }, el('div', null, el('label', { text: 'Name' }), feld(e.name, (v) => (e.name = v), 'z. B. CHAMP')), el('div', null, el('label', { text: 'Kurz erklärt' }), feld(e.kurz, (v) => (e.kurz = v), 'Wofür das Framework da ist, in einem Satz'))),
    el('h3', { class: 'abstandoben', text: 'Teile, in der richtigen Reihenfolge' }),
    el(
      'div',
      { class: 'fwteile' },
      el('div', { class: 'fwteil kopfzeile' }, ...['Kürzel', 'Name', 'Bedeutung', 'Beispielfrage an den Kunden', ''].map((t) => el('span', { class: 'leise klein', text: t }))),
      ...e.teile.map((t, i) =>
        el(
          'div',
          { class: 'fwteil' },
          feld(t.kuerzel, (v) => (t.kuerzel = v), 'C', { maxlength: '6' }),
          feld(t.name, (v) => (t.name = v), 'Challenges'),
          feld(t.bedeutung, (v) => (t.bedeutung = v), 'Was drückt den Kunden?'),
          feld(t.frage, (v) => (t.frage = v), 'Was hält Sie gerade am meisten auf?'),
          el('button', { class: 'still', text: '✕', title: 'Teil entfernen', 'aria-label': 'Teil entfernen', onclick: () => (e.teile.splice(i, 1), zeichne()) })
        )
      )
    ),
    (e.quiz || []).length
      ? el(
          'div',
          { class: 'fwquiz' },
          el('h3', { class: 'abstandoben', text: tx('Quizfragen aus dem Dokument: ') + e.quiz.length }),
          ...e.quiz.map((q, i) => el('div', { class: 'wackelzeile' }, el('span', { class: 'platz' }, el('strong', { text: q.frage }), el('span', { class: 'leise klein', text: ' · ' + q.richtig })), el('button', { class: 'still', text: '✕', title: 'Frage entfernen', 'aria-label': 'Frage entfernen', onclick: () => (e.quiz.splice(i, 1), zeichne()) })))
        )
      : null,
    el(
      'div',
      { class: 'aktionen oben' },
      e.teile.length < 12 ? el('button', { text: '+ Teil', onclick: () => (e.teile.push(leererTeil()), zeichne()) }) : null,
      el('span', { class: 'platz' }),
      el('button', { class: 'still', text: 'Abbrechen', onclick: () => ((fwEntwurf = null), zeichne()) }),
      el('button', { class: 'haupt', text: 'Speichern', onclick: frameworkSpeichern })
    ),
    el('p', { class: 'leise klein', text: 'Fehlt das Kürzel, nimmt die App den Anfangsbuchstaben. Ohne Beispielfrage gibt es für diesen Teil keine Karte „Zu welchem Teil gehört diese Frage?“.' })
  );
}

function zeichneFrameworks() {
  const rahmen = (z.methoden || {}).rahmen || [];
  const standardAn = z.einstellungen.standardFrameworks !== false;
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: 'Frameworks' }), el('p', { class: 'leise', text: 'SPICED, MEDDIC und BANT sind ein guter Start. Hat deine Firma ein eigenes Framework, leg es hier an. Es wird genauso geübt, im freien Training, im Test und im Universum.' })),
      fwEntwurf ? null : el('button', { class: 'haupt', text: '+ Eigenes Framework', onclick: neuesFramework })
    ),
    fwEntwurf ? frameworkEditor() : null,
    el(
      'div',
      { class: 'wahl abstandunten' },
      el('label', null, el('input', { type: 'checkbox', checked: standardAn, onchange: async (ev) => { try { z = await ruf('einstellungenSpeichern', { standardFrameworks: ev.target.checked }); } catch (err) { return fehler(err); } zeichne(); } }), 'Standard-Frameworks (SPICED, MEDDIC, BANT) zeigen')
    ),
    rahmen.length
      ? el(
          'div',
          { class: 'raster gleich' },
          ...rahmen.map((r) =>
            el(
              'div',
              { class: 'karte fwkarte' },
              el('div', { class: 'vokabelkopf' }, el('h2', { text: r.name }), el('span', { class: 'chip' + (r.eigen ? ' gold' : ''), text: r.eigen ? 'Eigenes' : 'Standard' })),
              r.kurz ? el('p', { class: 'leise', text: r.kurz }) : null,
              el('div', { class: 'chips eng' }, ...r.teile.map((t) => el('span', { class: 'chip', text: `${t.kuerzel} · ${t.name}` })), (r.quiz || []).length ? el('span', { class: 'chip gold', text: `${r.quiz.length} Quizfragen` }) : null),
              el(
                'div',
                { class: 'aktionen oben' },
                el('button', { class: 'haupt', text: 'Üben', onclick: () => starteLernen('methode', r.name) }),
                r.eigen ? el('button', { text: 'Bearbeiten', onclick: () => ((fwEntwurf = { datei: r.datei, name: r.name, kurz: r.kurz || '', teile: r.teile.map((t) => ({ ...t })), quiz: (r.quiz || []).map((q) => ({ ...q, falsch: [...q.falsch] })) }), (fwKiMeldung = ''), zeichne(), (flaeche.scrollTop = 0)) }) : null,
                r.eigen ? el('button', { class: 'still gefahr', text: 'Löschen', onclick: () => frameworkLoeschen(r) }) : null
              )
            )
          )
        )
      : el('div', { class: 'karte leer', text: 'Keine Frameworks sichtbar. Leg ein eigenes an oder blende die Standard-Frameworks wieder ein.' })
  );
}

// ---------- Netzwerk ----------
// Netzwerk aufbauen, pflegen und nutzen: der Ablauf nach einem Event, ein
// Rhythmus für die Kontaktpflege, Nachrichten-Vorlagen zum Kopieren, die
// passenden Kapitel und ein eigenes Training.

const netzwerkFragen = () => ((z.netzwerk || {}).fragen || []).filter((f) => z.quiz.some((q) => q.frage === f));
let kopierteVorlage = null;

async function starteNetzwerk(wunsch) {
  await starteLernen('wissen');
  if (lernen && lernen.modus === 'wissen') {
    lernen.filter = 'netzwerk';
    naechste(null, wunsch);
    zeichne();
  }
}

async function zeichneNetzwerk() {
  await ladeLernstand();
  if (ansicht !== 'netzwerk') return;
  const n = z.netzwerk || { fragen: [], kapitel: [], vorlagen: [] };
  const fragen = netzwerkFragen();
  const sitzt = fragen.filter((f) => (lernstand.wissen[f] || {}).zuletzt === true).length;
  const kapitel = n.kapitel.map((t) => z.playbook.find((k) => k.titel === t)).filter(Boolean);
  const schritt = (wann, was, text) => el('div', { class: 'zeitpunkt' }, el('div', { class: 'zeitmarke' }), el('div', null, el('div', { class: 'leise klein', text: wann }), el('strong', { text: was }), el('p', { class: 'leise', text })));
  const kreis = (name, oft, wer) => el('div', { class: 'karte kreis' }, el('div', { class: 'leise klein', text: name }), el('div', { class: 'wert', text: oft }), el('p', { class: 'leise klein', text: wer }));
  const kopiere = async (i, text) => {
    try {
      await ruf('kopieren', text);
    } catch (err) {
      return fehler(err);
    }
    kopierteVorlage = i;
    zeichne();
  };
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: 'Netzwerk' }), el('p', { class: 'leise', text: 'Die besten Gespräche entstehen selten kalt. Hier lernst du, wie du Kontakte knüpfst, pflegst und daraus Kunden gewinnst, ohne aufdringlich zu sein.' })),
      el('div', { class: 'kopfrechts' }, el('span', { class: 'chip gold', text: `${sitzt} von ${fragen.length} Fragen sitzen` }), el('button', { class: 'haupt', text: 'Netzwerk üben', onclick: () => starteNetzwerk() }))
    ),
    el(
      'div',
      { class: 'karte abstand' },
      el('h3', { text: 'Nach einem Event: der Ablauf' }),
      el(
        'div',
        { class: 'zeitleiste' },
        schritt('Am selben Tag, kurz danach', 'Kurze, persönliche Nachricht', 'Schön, dich kennengelernt zu haben, viel Spaß noch. Kein Angebot, keine Unterlagen.'),
        schritt('Am nächsten Tag', 'Ans Gespräch anknüpfen', 'Ein Detail aus eurem Gespräch und der Vorschlag für 20 Minuten Austausch.'),
        schritt('Nach dem Call', 'Danken und liefern', 'Das schicken, was du versprochen hast: einen Artikel, einen Kontakt, eine Idee.'),
        schritt('Danach in Abständen', 'Im Kopf bleiben', 'Mit echten Anlässen: Glückwünsche, passende Artikel, Einladungen. Nicht jede Nachricht braucht ein Ziel.')
      )
    ),
    el('h2', { class: 'abschnittstitel', text: 'Wo du Kontakte findest' }),
    el('div', { class: 'raster gleich abstand' }, kreis('Vor Ort', 'Region', 'Wirtschaftsverbände, Unternehmertreffen, Stammtische. Gut, wenn deine Kunden in der Nähe sind.'), kreis('Branche', 'Verbände', 'Fach- und Branchenverbände deiner Zielkunden. Ideal im B2B-Vertrieb.'), kreis('Events', 'Messen', 'Messen, Kongresse, Branchen-Events, oft mit eigenen Zeiten zum Netzwerken.'), kreis('Online', 'LinkedIn & Co.', 'Profil, persönliche Nachrichten, Fachgruppen und Foren. Keine Massen-Kaltakquise.')),
    el('h2', { class: 'abschnittstitel', text: 'Kontakte pflegen: dein Rhythmus' }),
    el('div', { class: 'raster drei abstand' }, kreis('Engster Kreis', 'monatlich', 'Mit wem du gerade zusammenarbeitest oder wer dir viel bedeutet.'), kreis('Wichtiger Kreis', 'quartalsweise', 'Kunden, Partner, gute Bekannte aus der Branche.'), kreis('Weiter Kreis', '1 bis 2 Mal im Jahr', 'Alle anderen, am besten zu einem Anlass.')),
    el('p', { class: 'leise klein abstandunten', text: 'Leg dir Erinnerungen im Kalender oder CRM an. Notiere nur Berufliches, das dir dein Kontakt selbst erzählt hat. Sales Universe speichert keine Kontakte.' }),
    el(
      'div',
      { class: 'karte abstand' },
      el('h3', { text: 'Typische Fehler' }),
      el('div', { class: 'fehlerliste' }, ...[['Zu passiv', 'Warten, bis andere dich ansprechen.'], ['Nur sammeln', 'Visitenkarten statt Beziehungen.'], ['Zu viel reden', 'Faustregel: 70 % zuhören, 20 % Fragen beantworten, 10 % über dich.'], ['Nur an sich denken', 'Netzwerke leben von Gegenseitigkeit.'], ['Nicht pflegen', 'Ein Kontakt ohne Nachfassen verpufft.']].map(([a, b]) => el('div', null, el('strong', { text: a }), el('p', { class: 'leise klein', text: b }))))
    ),
    el('h2', { class: 'abschnittstitel', text: 'Nachrichten-Vorlagen' }),
    el('p', { class: 'leise abstandunten', text: 'Zum Kopieren und Anpassen. Ersetze die Stellen in geschweiften Klammern, und schreib immer ein Detail aus eurem Gespräch dazu.' }),
    el(
      'div',
      { class: 'vorlagen' },
      ...n.vorlagen.map(([titel, wann, text], i) =>
        el(
          'div',
          { class: 'karte vorlage' },
          el('div', { class: 'vorlagekopf' }, el('div', { class: 'platz' }, el('strong', { text: titel }), el('div', { class: 'leise klein', text: wann })), el('button', { class: kopierteVorlage === i ? 'still' : '', text: kopierteVorlage === i ? 'Kopiert' : 'Kopieren', onclick: () => kopiere(i, text) })),
          el('p', { class: 'vorlagetext', text })
        )
      )
    ),
    kapitel.length ? el('h2', { class: 'abschnittstitel', text: 'Zum Nachlesen' }) : null,
    kapitel.length ? el('div', { class: 'aktionen' }, ...kapitel.map((k) => el('button', { text: k.titel, onclick: () => ((kapitelOffen = k.id), (ansicht = 'playbook'), zeichne()) }))) : null
  );
}

// ---------- Prompts ----------
// Eigene Prompts für ChatGPT und andere KI-Chats: anlegen, kopieren, fertig.

let promptEntwurf = null; // { id, titel, text } solange das Formular offen ist
let kopiert = null; // id des zuletzt kopierten Prompts

function zeichnePrompts() {
  const alle = z.prompts || [];
  const formular = promptEntwurf
    ? el(
        'div',
        { class: 'karte gold abstand' },
        el('h3', { text: promptEntwurf.id ? 'Prompt bearbeiten' : 'Neuer Prompt' }),
        el('label', { for: 'promptTitel', text: 'Name' }),
        el('input', { id: 'promptTitel', type: 'text', value: promptEntwurf.titel, placeholder: 'z. B. Gespräch auswerten', oninput: (ev) => (promptEntwurf.titel = ev.target.value) }),
        el('label', { for: 'promptText', text: 'Prompt' }),
        el('textarea', { id: 'promptText', rows: 10, value: promptEntwurf.text, placeholder: 'Schreib oder füge hier den Prompt ein, so wie du ihn in ChatGPT eingeben würdest.', oninput: (ev) => (promptEntwurf.text = ev.target.value) }),
        el(
          'div',
          { class: 'aktionen oben' },
          el('button', {
            class: 'haupt',
            text: 'Speichern',
            onclick: async () => {
              try {
                await ruf('promptSpeichern', promptEntwurf);
                promptEntwurf = null;
                z = await ruf('zustand');
                meldung = { art: 'ok', text: 'Prompt gespeichert.' };
              } catch (e) {
                meldung = { art: 'err', text: e.message };
              }
              zeichne();
            },
          }),
          el('button', { class: 'still', text: 'Abbrechen', onclick: () => ((promptEntwurf = null), zeichne()) })
        )
      )
    : null;
  const karte = (p) =>
    el(
      'div',
      { class: 'karte prompt' },
      el(
        'div',
        { class: 'kopf' },
        el('div', { class: 'platz' }, el('h2', { text: p.titel })),
        el('button', {
          class: 'haupt',
          text: kopiert === p.id ? 'Kopiert ✓' : 'Kopieren',
          title: 'In die Zwischenablage kopieren, dann in ChatGPT einfügen',
          onclick: async (ev) => {
            try {
              await ruf('kopieren', p.text);
              kopiert = p.id;
              ev.target.textContent = tx('Kopiert ✓');
              setTimeout(() => {
                if (kopiert === p.id) kopiert = null;
                if (ev.target.isConnected) ev.target.textContent = tx('Kopieren');
              }, 2000);
            } catch (e) {
              fehler(e);
            }
          },
        }),
        el('button', { class: 'still', text: 'Bearbeiten', onclick: () => ((promptEntwurf = { id: p.id, titel: p.titel, text: p.text }), zeichne(), (flaeche.scrollTop = 0)) }),
        el('button', {
          class: 'still gefahr',
          text: 'Löschen',
          onclick: async () => {
            try {
              const r = await ruf('promptLoeschen', p.id);
              if (!r.ok) return;
              z = await ruf('zustand');
              zeichne();
            } catch (e) {
              fehler(e);
            }
          },
        })
      ),
      el('pre', { class: 'prompttext', text: p.text })
    );
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: 'Prompts' }), el('p', { class: 'leise', text: 'Deine eigenen Prompts für ChatGPT, zum Beispiel für Verkaufsanalysen. Lege sie einmal an, kopiere sie mit einem Klick und füge sie im Chat ein.' })),
      promptEntwurf ? null : el('button', { class: 'haupt', text: '+ Neuer Prompt', onclick: () => ((promptEntwurf = { id: null, titel: '', text: '' }), zeichne()) })
    ),
    formular,
    alle.length ? el('div', { class: 'stapel' }, ...alle.map(karte)) : promptEntwurf ? null : el('div', { class: 'karte leer', text: 'Noch keine Prompts. Klicke oben rechts auf „+ Neuer Prompt“.' }),
    alle.length ? el('p', { class: 'leise klein', text: 'Achte darauf, was du in ChatGPT einfügst: keine Namen oder vertraulichen Daten von Kunden. Die Prompts liegen im Vault im Ordner „Prompts“ und kommen beim Export mit.' }) : null
  );
  if (promptEntwurf && !promptEntwurf.id && !promptEntwurf.titel && !promptEntwurf.text) document.getElementById('promptTitel').focus();
}

// ---------- Fachbegriffe ----------
// Das eigene Glossar: Begriffe mit Erklärung anlegen, ändern, löschen, suchen.

let begriffEntwurf = null; // { alt, begriff, erklaerung } solange das Formular offen ist
let begriffFilter = '';

function zeichneBegriffe() {
  const alle = z.begriffe || [];
  const formular = begriffEntwurf
    ? el(
        'div',
        { class: 'karte gold abstand' },
        el('h3', { text: begriffEntwurf.alt ? 'Begriff bearbeiten' : 'Neuer Begriff' }),
        el('label', { for: 'begriffName', text: 'Begriff' }),
        el('input', { id: 'begriffName', type: 'text', value: begriffEntwurf.begriff, placeholder: 'z. B. Churn', oninput: (ev) => (begriffEntwurf.begriff = ev.target.value) }),
        el('label', { for: 'begriffText', text: 'Erklärung' }),
        el('textarea', { id: 'begriffText', rows: 4, value: begriffEntwurf.erklaerung, placeholder: 'So, dass du es einem Kollegen in einem Satz erklären könntest.', oninput: (ev) => (begriffEntwurf.erklaerung = ev.target.value) }),
        el(
          'div',
          { class: 'aktionen oben' },
          el('button', {
            class: 'haupt',
            text: 'Speichern',
            onclick: async () => {
              try {
                await ruf('begriffSpeichern', begriffEntwurf);
                begriffEntwurf = null;
                z = await ruf('zustand');
                meldung = { art: 'ok', text: 'Begriff gespeichert.' };
              } catch (e) {
                meldung = { art: 'err', text: e.message };
              }
              zeichne();
            },
          }),
          el('button', { class: 'still', text: 'Abbrechen', onclick: () => ((begriffEntwurf = null), zeichne()) })
        )
      )
    : null;
  const liste = el('div', { class: 'stapel' });
  const zeichneListe = () => {
    const f = begriffFilter.trim().toLowerCase();
    const sicht = f ? alle.filter((b) => (b.begriff + ' ' + b.erklaerung).toLowerCase().includes(f)) : alle;
    fuelle(
      liste,
      ...sicht.map((b) =>
        el(
          'div',
          { class: 'karte begriff' },
          el(
            'div',
            { class: 'kopf' },
            el('div', { class: 'platz' }, el('h2', { text: b.begriff })),
            el('button', { class: 'still', text: 'Bearbeiten', onclick: () => ((begriffEntwurf = { alt: b.begriff, begriff: b.begriff, erklaerung: b.erklaerung }), zeichne(), (flaeche.scrollTop = 0)) }),
            el('button', {
              class: 'still gefahr',
              text: 'Löschen',
              onclick: async () => {
                try {
                  const r = await ruf('begriffLoeschen', b.begriff);
                  if (!r.ok) return;
                  z = await ruf('zustand');
                  zeichne();
                } catch (e) {
                  fehler(e);
                }
              },
            })
          ),
          el('p', { class: 'erklaerung', text: b.erklaerung })
        )
      ),
      sicht.length ? null : el('div', { class: 'karte leer', text: alle.length ? 'Kein Begriff passt zu deiner Suche.' : 'Noch keine Begriffe. Klicke oben rechts auf „+ Neuer Begriff“.' })
    );
  };
  zeichneListe();
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: 'Fachbegriffe' }), el('p', { class: 'leise', text: 'Dein eigenes Glossar: alle Begriffe, die in deinem Bereich fallen, kurz erklärt. Im kleinen Fenster findest du sie über die Suche.' })),
      begriffEntwurf ? null : el('button', { class: 'haupt', text: '+ Neuer Begriff', onclick: () => ((begriffEntwurf = { alt: '', begriff: '', erklaerung: '' }), zeichne()) })
    ),
    formular,
    alle.length > 5 ? el('input', { type: 'text', class: 'abstand', value: begriffFilter, placeholder: 'Begriff suchen …', 'aria-label': 'Begriff suchen', oninput: (ev) => ((begriffFilter = ev.target.value), zeichneListe()) }) : null,
    liste
  );
  if (begriffEntwurf && !begriffEntwurf.alt && !begriffEntwurf.begriff) document.getElementById('begriffName').focus();
}

// ---------- Fragen bearbeiten ----------
// Die Fragen für das kleine Fenster: Themen anlegen, umbenennen, sortieren,
// und pro Thema die Fragen, eine pro Zeile.

let fragenEntwurf = null; // [{ bereich, text }] solange etwas geändert, aber nicht gespeichert ist

function zeichneFragenSeite() {
  const geaendert = Boolean(fragenEntwurf);
  const liste = fragenEntwurf || z.fragen.map((b) => ({ bereich: b.bereich, text: b.fragen.join('\n') }));
  const aendere = (f) => {
    if (!fragenEntwurf) fragenEntwurf = liste;
    f(fragenEntwurf);
  };
  const tausche = (i, j) => aendere((l) => ([l[i], l[j]] = [l[j], l[i]]));
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: 'Fragen' }), el('p', { class: 'leise', text: 'Hier passt du die Fragen an, die im kleinen Fenster unter „Fragen“ stehen. Ein Thema ist eine Überschrift zum Ausklappen, darunter steht eine Frage pro Zeile.' })),
      geaendert ? el('button', { class: 'still', text: 'Verwerfen', onclick: () => ((fragenEntwurf = null), zeichne()) }) : null,
      el('button', {
        class: 'haupt',
        text: 'Speichern',
        disabled: !geaendert,
        onclick: async () => {
          try {
            const r = await ruf('fragenSpeichern', fragenEntwurf.map((b) => ({ bereich: b.bereich, fragen: b.text.split('\n') })));
            fragenEntwurf = null;
            z = await ruf('zustand');
            meldung = { art: 'ok', text: `Gespeichert: ${r.bereiche} Themen.` };
          } catch (e) {
            meldung = { art: 'err', text: e.message };
          }
          zeichne();
        },
      })
    ),
    el(
      'div',
      { class: 'stapel' },
      ...liste.map((b, i) =>
        el(
          'div',
          { class: 'karte fragenthema' },
          el(
            'div',
            { class: 'kopf' },
            el('input', { type: 'text', class: 'platz', value: b.bereich, placeholder: 'Name des Themas, z. B. Budget', 'aria-label': 'Name des Themas', oninput: (ev) => (aendere((l) => (l[i].bereich = ev.target.value)), markiereGeaendert()) }),
            el('button', { class: 'still', text: '↑', title: 'Nach oben', disabled: i === 0, onclick: () => (tausche(i, i - 1), zeichne()) }),
            el('button', { class: 'still', text: '↓', title: 'Nach unten', disabled: i === liste.length - 1, onclick: () => (tausche(i, i + 1), zeichne()) }),
            el('button', { class: 'still gefahr', text: 'Thema löschen', onclick: () => (aendere((l) => l.splice(i, 1)), zeichne()) })
          ),
          el('textarea', { rows: Math.max(3, b.text.split('\n').length + 1), value: b.text, placeholder: 'Eine Frage pro Zeile', 'aria-label': 'Fragen, eine pro Zeile', oninput: (ev) => (aendere((l) => (l[i].text = ev.target.value)), markiereGeaendert()) })
        )
      ),
      el('button', { text: '+ Thema hinzufügen', onclick: () => (aendere((l) => l.push({ bereich: '', text: '' })), zeichne(), (flaeche.scrollTop = flaeche.scrollHeight)) }),
      el('p', { class: 'leise klein', text: 'Themen ohne Namen oder ohne Fragen werden beim Speichern weggelassen.' })
    )
  );
}

// Beim Tippen wird nicht neu gezeichnet, damit der Cursor bleibt; der
// Speichern-Knopf wird nur freigeschaltet.
function markiereGeaendert() {
  const knopf = [...flaeche.querySelectorAll('.kopf button.haupt')][0];
  if (knopf) knopf.disabled = false;
}

// ---------- Kundentypen ----------

function zeichneTypen() {
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'Kundentypen' }), el('p', { class: 'leise', text: 'Menschen kommunizieren und entscheiden unterschiedlich. Die vier Typen helfen dir, Tempo und Ton anzupassen. Sie sind keine Schubladen, viele Menschen sind Mischtypen, und sie dienen nie dazu, jemanden zu manipulieren. Im kleinen Fenster wählst du den Typ unter „Typ“ und bekommst sofort die passenden Hinweise.' }))),
    z.archetypen.length
      ? el(
          'div',
          { class: 'raster gleich' },
          ...z.archetypen.map((t) =>
            el(
              'div',
              { class: 'karte typkarte farbe-' + (t.farbe || 'neutral') },
              el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h2', { text: t.titel }), el('p', { class: 'leise', text: t.kurz }), t.frage ? el('p', null, 'Seine Frage im Kopf: ', el('strong', { text: `„${t.frage}“` })) : null)),
              ...Object.entries(t.abschnitte).filter(([, text]) => text).map(([name, text]) => el('div', { class: 'abschnitt' }, el('h3', { text: name }), md(text)))
            )
          )
        )
      : el('div', { class: 'karte leer', text: 'Keine Kundentypen gefunden. Stelle sie unter Optionen → „Fehlende Vorlagen wiederherstellen“ wieder her.' })
  );
}


// ---------- So geht's ----------

function zeichneHilfe() {
  const kuerzel = kuerzelText(z.einstellungen.kuerzel, z.mac);
  const ausblenden = kuerzelText(z.einstellungen.kuerzelAusblenden, z.mac);
  const schritt = (nr, titel, ...text) => el('div', { class: 'karte schritt' }, el('span', { class: 'nr', text: nr }), el('div', null, el('h2', { text: titel }), ...text.map((t) => el('p', { class: 'leise' }, zeileZuKnoten(t)))));
  const begriff = (wort, text) => el('tr', null, el('td', null, el('strong', { text: wort })), el('td', { class: 'leise', text }));
  fuelle(
    flaeche,
    ...banner(),
    el('div', { class: 'kopf' }, el('div', { class: 'platz' }, el('h1', { text: 'So geht’s' }), el('p', { class: 'leise', text: 'Sales Universe sagt dir im Gespräch, was du antworten kannst, wenn der Kunde zögert oder Nein sagt. Du brauchst dafür kein Vorwissen.' })), el('button', { class: 'haupt', text: 'Zum Sales Baum', onclick: () => ((ansicht = 'baum'), zeichne()) })),
    el(
      'div',
      { class: 'stapel' },
      schritt(0, 'Wenn du neu bist', 'Geh unter **Lernen** den Lernpfad entlang, Lektion für Lektion. Jeden Tag beginnt es mit der **Wiederholung** von gestern, danach kommt Neues bis zu deinem Tageslimit.', 'Nachlesen kannst du alles unter **Wissen**. Unter **Profil** siehst du dein Sales-Universum wachsen, Woche für Woche.'),
      schritt(1, 'Vor dem Gespräch', `Drücke **${kuerzel}**. Ein kleines Fenster erscheint über deinem Gespräch.`, 'Mit **Esc** verschwindet es wieder. Mehr musst du nicht einrichten.'),
      schritt(2, 'Der Kunde wendet etwas ein', 'Tippe in Stichworten, was er sagt, zum Beispiel **zu teuer**, und drücke Enter. Oder klicke einen der Vorschläge an.', 'Ganz oben steht, was du sagen kannst. Lies es nicht ab, sondern sag es in deinen Worten.'),
      schritt(3, 'Etwas Neues kommt', 'Kennt das Tool den Einwand nicht, drücke trotzdem Enter. Es merkt ihn sich, und du findest ihn danach unter **Eingang**.', 'So wächst dein Baum mit jedem Gespräch.'),
      schritt(4, 'Fragen, Wert und Kundentyp', 'Im kleinen Fenster gibt es vier Reiter. Unter **Fragen** stehen die Fragen, mit denen du den Kunden verstehst. Unter **Wert** hakst du ab, was für ihn schon klar ist, und rechnest mit seinen Zahlen. Unter **Typ** bekommst du Hinweise, wie du mit ihm sprichst.', 'Nach dem Gespräch klickst du auf **Rückblick**: Was ist dir gelungen, was machst du besser? Über den Kunden speichert die App nichts.'),
      schritt(5, 'Nach dem Gespräch', 'Öffne den **Eingang** und klicke bei jedem neuen Eintrag auf **Antwort schreiben lassen**. Oder gib über **Neuer Einwand** gleich mehrere Sätze ein, die Kunden gesagt haben.', `Wenn du deinen Bildschirm teilst: **${ausblenden}** blendet alles sofort aus.`),
      el(
        'div',
        { class: 'raster' },
        el(
          'div',
          { class: 'karte gold' },
          el('h3', { text: 'Der Kunde ist der Held' }),
          md('In jedem Gespräch gibt es eine Hauptfigur, und das bist nicht du. Der Kunde hat ein Ziel und etwas, das ihn aufhält. Du bist der Wegbegleiter, der ihm hilft.\n\n- Sprich über **sein** Ziel, nicht über dein Produkt.\n- Erkenne an, was er schon geschafft hat.\n- Sag „damit können Sie …“ statt „unser System kann …“.\n- Er entscheidet. Du machst den nächsten Schritt klein und sicher.')
        ),
        el(
          'div',
          { class: 'karte gold' },
          el('h3', { text: 'Wann du eine Geschichte erzählst' }),
          md('Bei jedem Einwand steht, ob eine Geschichte hilft:\n\n- **Geschichte erzählen** – der Kunde hat Angst, Zweifel oder eine schlechte Erfahrung. Argumente prallen ab, ein echtes Beispiel nicht.\n- **Geschichte möglich** – sie macht die Antwort stärker, es geht aber auch ohne.\n- **Keine Geschichte** – der Kunde will einen Fakt, einen Termin oder seine Ruhe.\n\nErzähle nur echte Beispiele von echten Kunden.')
        )
      ),
      el(
        'div',
        { class: 'karte' },
        el('h3', { text: 'Die Begriffe' }),
        el(
          'table',
          null,
          begriff('Einwand', 'Ein Grund, den der Kunde nennt, warum er gerade nicht will. Zum Beispiel „zu teuer“.'),
          begriff('Sales Baum', 'Alle Einwände, geordnet nach dem Ablauf eines Gesprächs. Klick auf eine Phase zeigt, was dort zu tun ist.'),
          begriff('Phase', 'Ein Abschnitt im Gespräch: Einstieg, Bedarf ermitteln, Angebot, Entscheidung.'),
          begriff('Eingang', 'Neue Einwände, die du im Gespräch notiert hast und noch ausarbeiten musst.'),
          begriff('Vorlage', 'Eine Antwort, die noch niemand geprüft hat, auch jede von der KI. Sprich sie mit deinem Mentor durch und stelle sie dann auf „Geprüft“.'),
          begriff('Rückblick', 'Zwei Minuten nach dem Gespräch: sieben Punkte abhaken und einen Satz notieren, was du besser machen willst. Die Statistik zeigt, wie du dich entwickelst.'),
          begriff('Kundentyp', 'Wie ein Mensch im Gespräch auftritt: Rot (Macher), Gelb (Visionär), Grün (Beziehungsmensch) oder Blau (Analyst). Danach richtest du Tempo und Ton.'),
          begriff('Playbook', 'Das Sales-Wissen in kurzen Kapiteln, dazu die Methoden SPICED, MEDDIC und BANT. Fang hier an, wenn du neu bist.'),
          begriff('Lernpfad', 'Kurze Lektionen mit je zehn Fragen, Einheit für Einheit: von den Basics über Einwände und Qualifizierung bis zu Netzwerk und Psychologie.'),
          begriff('Wiederholung', 'Jeden Tag zuerst: die Karten von gestern und von vor 3, 7, 14 und 30 Tagen. Was falsch war, kommt so lange wieder, bis es sitzt.'),
          begriff('Tagesziel und Serie', 'Jede Übung bringt XP. Erreichst du dein Tagesziel, wächst deine Serie um einen Tag. Für sieben Tage am Stück gibt es einen Serien-Schutz.'),
          begriff('Freies Training', 'Einen Bereich gezielt üben, mit drei Level: Einwände, Wissen, Kundentypen, Vokabeln, Frameworks und der gemischte Test.'),
          begriff('Fit', 'Passt der Kunde zu uns, und passt unsere Lösung zu ihm? Beides prüfst du im Gespräch.'),
          begriff('Neuer Einwand', 'Du schreibst nur auf, was der Kunde gesagt hat. Die Antwort wird für dich geschrieben.')
        )
      )
    )
  );
  if (!z.einstellungen.eingefuehrt) ruf('einstellungenSpeichern', { eingefuehrt: true }).then((neu) => (z = neu)).catch(() => {});
}

// ---------- Fokus ----------
// Der Tag in Blöcken: planen, starten, Countdown, am Ende kurze Pause. Der
// laufende Block lebt im Hauptprozess; hier wird er nur angezeigt.

let fokusDaten = null; // { plan, aktiv, naechster, heuteMinuten, dauern }
let fokusTakt = null;
let fokusNeu = { titel: '', minuten: 60, zeit: '' };

const FOKUS_VORSCHLAEGE = [
  ['Akquise: neue Kontakte', 60],
  ['Follow-ups schreiben', 30],
  ['Termine vorbereiten', 25],
  ['Netzwerk pflegen', 25],
  ['Lernen in Sales Universe', 25],
];

async function ladeFokus() {
  try {
    fokusDaten = await ruf('fokusStand');
  } catch (err) {
    fehler(err);
  }
}

async function speichereFokusPlan(bloecke) {
  try {
    fokusDaten = await ruf('fokusPlanSpeichern', bloecke);
  } catch (err) {
    return fehler(err);
  }
  zeichne();
}

async function fokusAktion(name, daten) {
  try {
    fokusDaten = await ruf(name, daten);
  } catch (err) {
    return fehler(err);
  }
  zeichne();
}

const mmss = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Der große Ring: füllt sich, während die Zeit läuft.
function fokusRing(a) {
  const u = 2 * Math.PI * 88;
  const kreis = svg('circle', { cx: 100, cy: 100, r: 88, class: 'fokusfuell', 'stroke-dasharray': `0 ${u.toFixed(1)}`, transform: 'rotate(-90 100 100)' });
  const zeit = el('div', { class: 'fokuszeit', text: mmss(a.ende - Date.now()) });
  const aktualisiere = () => {
    const anteil = Math.min(1, Math.max(0, (Date.now() - a.start) / (a.ende - a.start)));
    kreis.setAttribute('stroke-dasharray', `${(u * anteil).toFixed(1)} ${u.toFixed(1)}`);
    zeit.textContent = mmss(a.ende - Date.now());
    if (Date.now() >= a.ende) {
      clearInterval(fokusTakt);
      fokusTakt = null;
      setTimeout(async () => {
        await ladeFokus();
        if (ansicht === 'fokus') zeichne();
      }, 1500);
    }
  };
  clearInterval(fokusTakt);
  fokusTakt = setInterval(() => (ansicht === 'fokus' ? aktualisiere() : (clearInterval(fokusTakt), (fokusTakt = null))), 1000);
  aktualisiere();
  return el('div', { class: 'fokusring' }, svg('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true' }, svg('circle', { cx: 100, cy: 100, r: 88, class: 'fokusspur' }), kreis), el('div', { class: 'fokusmitte' }, zeit, el('div', { class: 'leise klein', text: 'noch' })));
}

async function zeichneFokus() {
  await ladeFokus();
  if (ansicht !== 'fokus' || !fokusDaten) return;
  const d = fokusDaten;
  const a = d.aktiv;
  const bloecke = d.plan.bloecke;
  const sortiert = [...bloecke].sort((x, y) => (x.zeit && y.zeit ? x.zeit.localeCompare(y.zeit) : x.zeit ? -1 : y.zeit ? 1 : 0));
  const geplant = bloecke.reduce((s, b) => s + b.minuten, 0);
  const hinzufuegen = (titel, minuten, zeit) => speichereFokusPlan([...bloecke, { titel, minuten, zeit }]);
  fuelle(
    flaeche,
    ...banner(),
    el(
      'div',
      { class: 'kopf' },
      el('div', { class: 'platz' }, el('h1', { text: 'Fokus' }), el('p', { class: 'leise', text: 'Plane deinen Tag in Blöcken. Ein Block, eine Aufgabe: Handy weg, Mails zu, nur das eine. Danach fünf bis zehn Minuten Pause.' })),
      el('div', { class: 'chips' }, el('span', { class: 'chip gold', text: `Heute fokussiert: ${d.heuteMinuten} min` }), geplant ? el('span', { class: 'chip', text: `Geplant: ${geplant} min` }) : null)
    ),
    a
      ? el(
          'div',
          { class: 'karte gold abstand fokusaktiv' },
          fokusRing(a),
          el('div', { class: 'platz' }, el('div', { class: 'leise klein', text: 'Gerade im Fokus' }), el('h2', { text: a.titel }), el('p', { class: 'leise', text: `${a.minuten} min, bis ${new Date(a.ende).toLocaleTimeString(SPRACHE === 'en' ? 'en-GB' : 'de-DE', { hour: '2-digit', minute: '2-digit' })}` }), el('div', { class: 'aktionen oben' }, el('button', { class: 'haupt', text: 'Fertig', onclick: () => fokusAktion('fokusStopp', { fertig: true }) }), el('button', { class: 'still', text: 'Abbrechen', onclick: () => fokusAktion('fokusStopp', { fertig: false }) })))
        )
      : d.naechster
        ? el('div', { class: 'karte gold abstand fokusnaechster' }, el('div', { class: 'platz' }, el('div', { class: 'leise klein', text: 'Als Nächstes' }), el('h2', { text: d.naechster.titel }), el('p', { class: 'leise', text: (d.naechster.zeit ? tx('um') + ' ' + d.naechster.zeit + ' · ' : '') + `${d.naechster.minuten} min` })), el('button', { class: 'haupt', text: 'Jetzt starten', onclick: () => fokusAktion('fokusStart', { id: d.naechster.id }) }))
        : null,
    el(
      'div',
      { class: 'karte abstand' },
      el('h3', { text: 'Dein Plan für heute' }),
      sortiert.length
        ? el(
            'div',
            { class: 'fokusplan' },
            ...sortiert.map((b) =>
              el(
                'div',
                { class: 'fokusblock' + (b.erledigt ? ' erledigt' : '') + (a && a.blockId === b.id ? ' laeuft' : '') },
                el('span', { class: 'fokusuhr', text: b.zeit || '–' }),
                el('span', { class: 'platz' }, el('strong', { text: b.titel }), el('span', { class: 'leise klein', text: ` · ${b.minuten} min` })),
                b.erledigt ? el('span', { class: 'chip ok', text: 'Erledigt' }) : a && a.blockId === b.id ? el('span', { class: 'chip gold', text: 'Läuft' }) : el('button', { text: 'Starten', onclick: () => fokusAktion('fokusStart', { id: b.id }) }),
                el('button', { class: 'still', text: '✕', title: 'Block entfernen', 'aria-label': 'Block entfernen', onclick: () => speichereFokusPlan(bloecke.filter((x) => x.id !== b.id)) })
              )
            )
          )
        : el('p', { class: 'leise', text: 'Noch nichts geplant. Leg unten deinen ersten Block an oder nimm einen Vorschlag.' }),
      el(
        'div',
        { class: 'fokusneu' },
        el('input', { type: 'text', placeholder: 'Was machst du in diesem Block?', value: fokusNeu.titel, 'aria-label': 'Aufgabe', oninput: (ev) => (fokusNeu.titel = ev.target.value), onkeydown: (ev) => (ev.key === 'Enter' && fokusNeu.titel.trim() ? (hinzufuegen(fokusNeu.titel, fokusNeu.minuten, fokusNeu.zeit), (fokusNeu = { titel: '', minuten: fokusNeu.minuten, zeit: '' })) : null) }),
        el('select', { 'aria-label': 'Länge des Blocks', onchange: (ev) => (fokusNeu.minuten = Number(ev.target.value)) }, ...d.dauern.map((m) => el('option', { value: m, text: `${m} min`, selected: m === fokusNeu.minuten }))),
        el('input', { type: 'time', value: fokusNeu.zeit, 'aria-label': 'Uhrzeit (optional)', title: 'Uhrzeit (optional)', oninput: (ev) => (fokusNeu.zeit = ev.target.value) }),
        el('button', { class: 'haupt', text: 'Hinzufügen', onclick: () => (fokusNeu.titel.trim() ? (hinzufuegen(fokusNeu.titel, fokusNeu.minuten, fokusNeu.zeit), (fokusNeu = { titel: '', minuten: fokusNeu.minuten, zeit: '' })) : null) })
      ),
      el('div', { class: 'chips eng oben' }, el('span', { class: 'leise klein', text: 'Vorschläge:' }), ...FOKUS_VORSCHLAEGE.map(([t, m]) => el('button', { class: 'chip wahlchip', text: `${tx(t)} · ${m} min`, onclick: () => hinzufuegen(tx(t), m, '') })))
    ),
    el(
      'div',
      { class: 'karte' },
      el('h3', { text: 'So klappt Fokus' }),
      el('div', { class: 'fehlerliste' }, ...[['Eine Aufgabe', 'Nur das, was im Block steht. Alles andere kommt auf einen Zettel für später.'], ['Störungen aus', 'Handy weg, Mails und Chats zu, Tür zu, wenn es geht.'], ['Feste Zeiten', 'Akquise und Follow-ups bekommen jeden Tag ihren festen Platz im Kalender.'], ['Pausen einplanen', 'Nach jedem Block fünf bis zehn Minuten weg vom Bildschirm.'], ['Ehrlich auswerten', 'Hat der Plan gepasst? Morgen lieber realistischer als zu voll.']].map(([t, x]) => el('div', null, el('strong', { text: t }), el('p', { class: 'leise klein', text: x }))))
    )
  );
}

// ---------- Rahmen ----------

function zeichne() {
  zeichneLeiste();
  if (ansicht === 'hilfe') zeichneHilfe();
  else if (ansicht === 'playbook') zeichnePlaybook();
  else if (ansicht === 'ueben') zeichneUeben();
  else if (ansicht === 'typen') zeichneTypen();
  else if (ansicht === 'prompts') zeichnePrompts();
  else if (ansicht === 'begriffe') zeichneBegriffe();
  else if (ansicht === 'fragen') zeichneFragenSeite();
  else if (ansicht === 'neu') zeichneNeu();
  else if (ansicht === 'eingang') zeichneEingang();
  else if (ansicht === 'statistik') zeichneStatistik();
  else if (ansicht === 'profil') zeichneProfil();
  else if (ansicht === 'universum') zeichneUniversum();
  else if (ansicht === 'netzwerk') zeichneNetzwerk();
  else if (ansicht === 'frameworks') zeichneFrameworks();
  else if (ansicht === 'fokus') zeichneFokus();
  else if (ansicht === 'vokabelheft') {
    if (!lernen || lernen.modus !== 'heft') lernen = { modus: 'heft', stapel: 'alle', runde: neueRunde() };
    if (lernstand) zeichneHeft();
    else ladeLernstand().then(() => ansicht === 'vokabelheft' && zeichneHeft());
  }
  else if (ansicht === 'einstellungen') zeichneEinstellungen();
  else zeichneBaum();
}

for (const b of document.querySelectorAll('.nav')) {
  b.addEventListener('click', () => {
    const g = b.dataset.gruppe;
    const aus = (z && z.einstellungen.ausgeblendet) || [];
    const erster = (GRUPPEN[g] || []).find(([x]) => !aus.includes(x) && x !== 'neu');
    ansicht = zuletztInGruppe[g] && !aus.includes(zuletztInGruppe[g]) ? zuletztInGruppe[g] : erster ? erster[0] : 'baum';
    // Lernen zeigt den Pfad; nur eine laufende Lektion oder Übung bleibt offen.
    if (g === 'ueben' && (!lernen || !lernen.modus || ['heft', 'sperre'].includes(lernen.modus) || (lernen.test && lernen.test.ergebnis))) lernen = null;
    bearbeite = null;
    zeichne();
  });
}

document.getElementById('neu').addEventListener('click', () => {
  ansicht = 'neu';
  bearbeite = null;
  if (!neuLaeuft) neuErgebnisse = [];
  zeichne();
});

// Verweise wie "Kommt oft danach" führen direkt zum nächsten Einwand.
document.addEventListener('click', (e) => {
  const verweis = e.target.closest('.link');
  if (!verweis || !z) return;
  const ziel = z.einwaende.find((x) => x.titel === verweis.dataset.ziel);
  if (ziel) waehle(ziel.id);
});

let suchLauf = 0;
suchfeld.addEventListener('input', async () => {
  const text = suchfeld.value.trim();
  const meiner = ++suchLauf;
  const r = text ? await ruf('suche', text).catch(() => []) : null;
  if (meiner !== suchLauf) return;
  suchTreffer = r;
  if (ansicht !== 'baum') ansicht = 'baum';
  if (!bearbeite) zeichne();
});

window.sg.bei('aktualisiert', async () => {
  z = await ruf('zustand');
  // Offene Formulare nicht unter den Händen neu aufbauen
  if (bearbeite || (ansicht === 'prompts' && promptEntwurf) || (ansicht === 'begriffe' && begriffEntwurf) || (ansicht === 'fragen' && fragenEntwurf) || (ansicht === 'frameworks' && fwEntwurf) || (ansicht === 'fokus' && fokusNeu.titel) || ['einstellungen', 'neu', 'ueben'].includes(ansicht)) return zeichneLeiste();
  zeichne();
});
window.sg.bei('zeige-ansicht', (name) => {
  // Aus dem Mac-Widget: direkt in die Wiederholung
  if (name === 'wiederholung') return starteWiederholung();
  ansicht = name;
  zeichne();
});

(async () => {
  z = await ruf('zustand');
  // Beim ersten Start die Einführung, danach der Leitfaden der ersten Phase
  gewaehltePhase = z.phasen[0] || null;
  if (!z.einstellungen.eingefuehrt) ansicht = 'hilfe';
  zeichne();
})();
