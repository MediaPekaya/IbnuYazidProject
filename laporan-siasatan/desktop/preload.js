// Jambatan selamat antara app web dan PC: simpan fail terus ke folder "Data Sistem Siasatan".
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopApp', {
  isDesktop: true,
  // files: [{ name, kind: 'pdf' | 'word' | 'gambar', data: Uint8Array, sub?: string }]
  saveFiles: (files) => ipcRenderer.invoke('data:save', files),
  openFolder: (kind) => ipcRenderer.invoke('data:open', kind || ''),
  folderPath: () => ipcRenderer.invoke('data:path'),
});
