// Exposes a tiny, safe bridge for desktop-only features.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  /** Saves the pages currently in #printArea as a vector PDF (selectable text); `data` is stored inside so the file can be uploaded again. */
  savePDF: (fileName, data) => ipcRenderer.invoke('save-pdf', fileName, data),
});
