// Übersetzung für den Hauptprozess (Dialoge, Tray). Das Wörterbuch teilen
// sich Hauptprozess und Fenster: renderer/i18n-en.js.
const en = require('../renderer/i18n-en.js');

function t(sprache, text) {
  if (sprache !== 'en' || typeof text !== 'string') return text;
  return en.uebersetze(text);
}

module.exports = { t };
