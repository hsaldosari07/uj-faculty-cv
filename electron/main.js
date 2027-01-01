// Desktop shell (Windows / macOS / Linux) for the UJ Faculty CV Builder.
// Serves the web app from a private app:// scheme so fonts, images and canvas export behave exactly like the web build.
// Founder & developer: Husam Saad Al-Dosari · Version 1.0
const { app, BrowserWindow, protocol, net, shell, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { pathToFileURL } = require('url');
const CARRY = require('../web/js/carry.js');

const WEB_ROOT = path.join(__dirname, '..', 'web');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 380,
    minHeight: 600,
    backgroundColor: require('electron').nativeTheme.shouldUseDarkColors ? '#0C181E' : '#F2F5F7',
    title: 'منشئ السيرة الذاتية – جامعة جدة',
    icon: path.join(WEB_ROOT, 'assets', 'icon-512.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true, preload: path.join(__dirname, 'preload.js') },
  });
  win.loadURL('app://local/index.html');

  // open external links in the system browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
}

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(WEB_ROOT, decodeURIComponent(pathname)));
    if (!file.startsWith(WEB_ROOT)) return new Response('Forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });

  // Vector PDF: renders the print stylesheet (only #printArea is visible) straight to PDF.
  ipcMain.handle('save-pdf', async (e, fileName, cvData) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    const safe = String(fileName || 'CV.pdf').replace(/[\\/:*?"<>|]+/g, '');
    // UJCV_PDF_OUT (developer testing only) writes straight to a folder without the save dialog
    const { canceled, filePath } = process.env.UJCV_PDF_OUT
      ? { canceled: false, filePath: path.join(process.env.UJCV_PDF_OUT, safe) }
      : await dialog.showSaveDialog(win, {
        defaultPath: path.join(app.getPath('documents'), safe),
        filters: [{ name: 'PDF', extensions: ['pdf'] }],
      });
    if (canceled || !filePath) return false;
    const data = await e.sender.printToPDF({ printBackground: true, preferCSSPageSize: true, margins: { marginType: 'none' } });
    await fs.writeFile(filePath, cvData ? CARRY.embedPdf(new Uint8Array(data), String(cvData)) : data);
    return true;
  });

  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }]));
  } else {
    Menu.setApplicationMenu(null);
  }

  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
