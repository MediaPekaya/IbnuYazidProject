// Sistem Laporan Siasatan (desktop). Memuat versi dalam talian supaya setiap kemas kini
// terus diterima tanpa butang kemas kini; guna salinan terbina bila luar talian.
const { app, BrowserWindow, shell, Notification, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const LIVE_URL = 'https://mediapekaya.github.io/IbnuYazidProject/laporan-siasatan/';
const LOCAL = path.join(__dirname, 'web', 'index.html');

if (!app.requestSingleInstanceLock()) app.quit();
let win;

function uniquePath(dir, name) {
  const ext = path.extname(name), base = path.basename(name, ext);
  let p = path.join(dir, name), i = 1;
  while (fs.existsSync(p)) p = path.join(dir, `${base} (${i++})${ext}`);
  return p;
}

// Folder data: Documents\Data Sistem Siasatan, dengan subfolder PDF, Word dan Gambar.
// Dicipta oleh pemasang (Setup) dan dicipta semula setiap kali aplikasi dibuka (termasuk Portable).
const DATA_NAME = 'Data Sistem Siasatan';
const SUBS = { pdf: 'PDF', word: 'Word', gambar: 'Gambar' };
function dataRoot() {
  for (const base of [app.getPath('documents'), app.getPath('home'), app.getPath('downloads')]) {
    try {
      const dir = path.join(base, DATA_NAME);
      fs.mkdirSync(dir, { recursive: true }); fs.accessSync(dir, fs.constants.W_OK);
      for (const s of Object.values(SUBS)) fs.mkdirSync(path.join(dir, s), { recursive: true });
      return dir;
    } catch {}
  }
  return app.getPath('downloads');
}
function kindDir(kind, sub) {
  let dir = path.join(dataRoot(), SUBS[kind] || '');
  if (sub) dir = path.join(dir, String(sub).replace(/[<>:"/\\|?*\x00-\x1F]+/g, '_').slice(0, 80));
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
const kindOf = (name) => (/\.pdf$/i.test(name) ? 'pdf' : /\.docx?$/i.test(name) ? 'word' : /\.(png|jpe?g|webp|gif)$/i.test(name) ? 'gambar' : '');

// Hanya halaman aplikasi sendiri (dalam talian atau salinan terbina) boleh menulis fail.
const trusted = (e) => { const u = (e.senderFrame && e.senderFrame.url) || ''; return u.startsWith(LIVE_URL) || u.startsWith('file:'); };
ipcMain.handle('data:path', () => dataRoot());
ipcMain.handle('data:open', (e, kind) => !trusted(e) ? '' : shell.openPath(kind && SUBS[kind] ? kindDir(kind) : dataRoot()));
ipcMain.handle('data:save', (e, files) => {
  if (!trusted(e)) throw new Error('Tidak dibenarkan');
  const saved = [];
  for (const f of files || []) {
    const name = path.basename(String(f.name || 'fail')).replace(/[<>:"/\\|?*\x00-\x1F]+/g, '_');
    const kind = SUBS[f.kind] ? f.kind : kindOf(name);
    const target = f.overwrite ? path.join(kindDir(kind, f.sub), name) : uniquePath(kindDir(kind, f.sub), name);
    fs.writeFileSync(target, Buffer.from(f.data));
    saved.push(target);
  }
  return { root: dataRoot(), saved };
});

function create() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 360, minHeight: 500, show: false,
    title: 'Sistem Laporan Siasatan', backgroundColor: '#F4F1F1',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: true, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());

  let usedFallback = false;
  win.webContents.on('did-fail-load', (_e, code, _d, url, isMain) => {
    if (isMain && !usedFallback && url.startsWith('http')) { usedFallback = true; win.loadFile(LOCAL); }
  });
  win.loadURL(LIVE_URL + '?app=desktop');

  // Simpan PDF dan Word terus ke folder aplikasi pada PC pengguna sendiri, tanpa kotak dialog
  win.webContents.session.on('will-download', (_e, item) => {
    const target = uniquePath(kindDir(kindOf(item.getFilename())), item.getFilename());
    item.setSavePath(target);
    item.once('done', (_ev, state) => {
      if (state === 'completed' && Notification.isSupported()) {
        const n = new Notification({ title: 'Fail disimpan', body: path.basename(target) + ' disimpan dalam ' + path.dirname(target) });
        n.on('click', () => shell.showItemInFolder(target)); n.show();
      }
    });
  });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (_e, input) => {
    if (input.type === 'keyDown' && (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r'))) win.webContents.reloadIgnoringCache();
    if (input.type === 'keyDown' && input.key === 'F11') win.setFullScreen(!win.isFullScreen());
  });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { try { dataRoot(); } catch {} create(); });
app.on('window-all-closed', () => app.quit());
