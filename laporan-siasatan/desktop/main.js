// Sistem Laporan Siasatan (desktop). Memuat versi dalam talian supaya setiap kemas kini
// terus diterima tanpa butang kemas kini; guna salinan terbina bila luar talian.
const { app, BrowserWindow, shell, Notification, Menu } = require('electron');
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

// Folder simpanan: "Fail Laporan" di sebelah fail EXE (versi Portable) atau dalam folder
// pemasangan aplikasi (versi Setup). Jika tidak boleh ditulis, guna folder Muat Turun.
function outputDir() {
  const base = process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(app.getPath('exe'));
  const dir = path.join(base, 'Fail Laporan');
  try { fs.mkdirSync(dir, { recursive: true }); fs.accessSync(dir, fs.constants.W_OK); return dir; }
  catch { return app.getPath('downloads'); }
}

function create() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 360, minHeight: 500, show: false,
    title: 'Sistem Laporan Siasatan', backgroundColor: '#F4F1F1',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: true },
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
    const target = uniquePath(outputDir(), item.getFilename());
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
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
