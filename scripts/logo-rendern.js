// Erzeugt renderer/icon.png (512 x 512) aus renderer/logo.svg.
// Aufruf: npx electron scripts/logo-rendern.js
const fs = require('fs');
const path = require('path');
const { app, BrowserWindow } = require('electron');

const quelle = path.join(__dirname, '..', 'renderer', 'logo.svg');
const ziel = path.join(__dirname, '..', 'renderer', 'icon.png');

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const fenster = new BrowserWindow({ width: 512, height: 512, show: false, frame: false, transparent: true, useContentSize: true, webPreferences: { offscreen: true } });
  const svg = fs.readFileSync(quelle, 'utf8');
  const seite = `<html><body style="margin:0;background:transparent;overflow:hidden">${svg.replace('<svg ', '<svg width="512" height="512" ')}</body></html>`;
  await fenster.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(seite));
  await new Promise((ok) => setTimeout(ok, 300));
  const bild = (await fenster.webContents.capturePage()).resize({ width: 512, height: 512, quality: 'best' });
  fs.writeFileSync(ziel, bild.toPNG());
  console.log('geschrieben:', ziel, bild.getSize());
  app.quit();
});
