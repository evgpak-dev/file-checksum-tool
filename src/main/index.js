import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'node:path'
import path from 'node:path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import fs from 'node:fs'
import crypto from 'node:crypto'

ipcMain.handle('select-and-hash-file', async () => {
  try {
    // 1. Open file dialog
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile']
    })

    if (canceled || filePaths.length === 0) {
      return null // User cancelled the dialog
    }

    const filePath = filePaths[0]
    const fileName = path.basename(filePath)
    const stats = fs.statSync(filePath)
    const fileSize = stats.size

    // 2. Read and hashes the file
    const fileBuffer = await fs.promises.readFile(filePath)
    const hashSHA256 = crypto.createHash('sha256').update(fileBuffer).digest('hex')
    const hashMD5 = crypto.createHash('md5').update(fileBuffer).digest('hex')

    // Return the result back to renderer
    return { filePath, fileName, hashSHA256, hashMD5, fileSize }
  } catch (err) {
    console.error('Error in main process:', err)
    throw err
  }
})

function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
