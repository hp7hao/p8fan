import { app, BrowserWindow } from 'electron'
import serve from 'electron-serve'

// More reliable way to detect development environment
const isDev = !app.isPackaged

// Initialize electron-serve before app is ready
let loadURL
if (!isDev) {
  loadURL = serve({ directory: 'builder/dist' })
}

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    fullscreen: true,
    frame: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    }
  })

  // Remove menu bar
  win.setMenu(null)

  if (isDev) {
    win.loadURL('http://localhost:5173')  
  } else {
    loadURL(win)
  }
}

app.whenReady().then(() => {
  createWindow()
})