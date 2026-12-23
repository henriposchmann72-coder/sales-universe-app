// Fokus-Planer: der Tag in Blöcken („Akquise 60 min um 9:00“). Ein Block,
// eine Aufgabe. Der Plan gilt für einen Tag und liegt in den Einstellungen,
// nicht im Vault: er gehört dir, nicht dem Wissen. Ins Protokoll kommt nur,
// wie lange du fokussiert warst, nicht woran.

const DAUERN = [15, 25, 45, 60, 90];
const MAX_BLOECKE = 12;

const zwei = (n) => String(n).padStart(2, '0');
const tagVon = (d) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;

// Ein Block in Form bringen: Titel kurz, Dauer 5 bis 180 Minuten, Uhrzeit HH:MM oder leer.
function block(b, i = 0) {
  const titel = String((b && b.titel) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const minuten = Math.max(5, Math.min(180, Math.round(Number(b && b.minuten) || 25)));
  const zeit = /^([01]?\d|2[0-3]):[0-5]\d$/.test(String((b && b.zeit) || '')) ? String(b.zeit).padStart(5, '0') : '';
  const id = /^[a-z0-9]{1,12}$/.test(String((b && b.id) || '')) ? b.id : `b${Date.now().toString(36)}${i}`;
  return titel ? { id, titel, minuten, zeit, erledigt: Boolean(b && b.erledigt) } : null;
}

// Der Plan von heute. Ein Plan von gestern zählt nicht mehr.
function heute(plan, jetzt = new Date()) {
  const tag = tagVon(jetzt);
  if (!plan || plan.tag !== tag || !Array.isArray(plan.bloecke)) return { tag, bloecke: [] };
  return { tag, bloecke: plan.bloecke.map(block).filter(Boolean).slice(0, MAX_BLOECKE) };
}

// Blöcke mit Uhrzeit zuerst, in zeitlicher Reihenfolge, danach die ohne.
function sortiert(bloecke) {
  return [...bloecke].sort((a, b) => (a.zeit && b.zeit ? a.zeit.localeCompare(b.zeit) : a.zeit ? -1 : b.zeit ? 1 : 0));
}

// Der nächste offene Block: der erste mit Uhrzeit ab jetzt, sonst der erste offene.
function naechster(plan, jetzt = new Date()) {
  const offen = sortiert(plan.bloecke).filter((b) => !b.erledigt);
  const uhr = `${zwei(jetzt.getHours())}:${zwei(jetzt.getMinutes())}`;
  return offen.find((b) => b.zeit && b.zeit >= uhr) || offen.find((b) => !b.zeit) || offen[0] || null;
}

// Minuten Fokus je Tag aus dem Protokoll (Ereignis "fokus").
function minutenJeTag(ereignisse) {
  const aus = {};
  for (const e of ereignisse) {
    if (e.art !== 'fokus') continue;
    const t = new Date(e.t);
    if (Number.isNaN(t.getTime())) continue;
    const k = tagVon(t);
    aus[k] = (aus[k] || 0) + Math.max(0, Math.min(240, Math.round(Number(e.minuten) || 0)));
  }
  return aus;
}

module.exports = { DAUERN, MAX_BLOECKE, block, heute, sortiert, naechster, minutenJeTag, tagVon };
