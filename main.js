const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const userDataDir = path.join(__dirname, 'user-data');
if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}
app.setPath('userData', userDataDir);
app.commandLine.appendSwitch('disk-cache-dir', path.join(userDataDir, 'Cache'));
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    icon: path.join(__dirname, 'assets', 'logo.png'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  // Uncomment during development if you want DevTools
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Handle squirrel events (important for Windows installer)
if (require('electron-squirrel-startup')) {
  app.quit();
}