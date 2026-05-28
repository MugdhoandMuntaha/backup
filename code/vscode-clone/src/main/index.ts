import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import * as fs from 'fs/promises'
import * as os from 'os'
import * as pty from 'node-pty'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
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

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  // File system IPCs
  ipcMain.handle('read-dir', async (_, path: string) => {
    try {
      const entries = await fs.readdir(path, { withFileTypes: true })
      return entries.map(e => ({ name: e.name, isDirectory: e.isDirectory(), path: join(path, e.name) }))
    } catch (e: any) {
      return { error: e.message }
    }
  })
  
  ipcMain.handle('read-file', async (_, path: string) => {
    try {
      const content = await fs.readFile(path, 'utf-8')
      return { content }
    } catch (e: any) {
      return { error: e.message }
    }
  })

  ipcMain.handle('write-file', async (_, path: string, content: string) => {
    try {
      await fs.writeFile(path, content, 'utf-8')
      return { success: true }
    } catch (e: any) {
      return { error: e.message }
    }
  })

  ipcMain.handle('open-directory-dialog', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openDirectory']
    })
    if (canceled) {
      return null
    } else {
      return filePaths[0]
    }
  })

  ipcMain.handle('create-file', async (_, path: string) => {
    try {
      await fs.writeFile(path, '', 'utf-8')
      return { success: true }
    } catch (e: any) {
      return { error: e.message }
    }
  })

  ipcMain.handle('create-folder', async (_, path: string) => {
    try {
      await fs.mkdir(path)
      return { success: true }
    } catch (e: any) {
      return { error: e.message }
    }
  })

  // PTY IPCs
  let ptyProcess: pty.IPty | null = null;
  ipcMain.on('terminal-init', (event) => {
    if (ptyProcess) {
      ptyProcess.kill();
    }
    const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';
    try {
      ptyProcess = pty.spawn(shell, [], {
        name: 'xterm-color',
        cols: 80,
        rows: 30,
        cwd: process.env.HOME || process.env.USERPROFILE,
        env: process.env as Record<string, string>,
        useConpty: false
      });

      ptyProcess.onData((data) => {
        event.sender.send('terminal-data', data);
      });
    } catch (e: any) {
      event.sender.send('terminal-data', `\r\n[Error starting terminal: ${e.message}]\r\n`);
    }
  });

  ipcMain.on('terminal-write', (_, data: string) => {
    ptyProcess?.write(data);
  });

  ipcMain.on('terminal-resize', (_, cols: number, rows: number) => {
    ptyProcess?.resize(cols, rows);
  });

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

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
