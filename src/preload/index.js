import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Add 'return' so renderer can await the result!
  selectAndHashFile: function () {
    return ipcRenderer.invoke('select-and-hash-file')
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.api = api
}
