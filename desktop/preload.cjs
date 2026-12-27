// The only things the page can ask the app to do. app/core/device.ts describes them.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  version: ipcRenderer.sendSync('version'),
  keep: (text) => { ipcRenderer.sendSync('keep', text) },
  kept: () => ipcRenderer.sendSync('kept'),
  ...(process.platform === 'win32' && { addVoice: () => ipcRenderer.send('add-voice') }),
  updates: {
    watch: (tell) => { ipcRenderer.on('update', (_, state) => tell(state)); ipcRenderer.send('update-watch') },
    check: () => ipcRenderer.send('update-check'),
    install: () => ipcRenderer.send('update-install'),
  },
})
