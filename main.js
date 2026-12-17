const { app, BrowserWindow, globalShortcut, shell, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let currentConfig = {};

function loadConfig() {
  try {
    const configPath = path.join(app.getPath('userData'), 'config.json');
    if (fs.existsSync(configPath)) {
      currentConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
  } catch (e) {
    console.error('Erro ao ler config:', e);
  }
  return currentConfig;
}

function saveConfig(config) {
  try {
    const configPath = path.join(app.getPath('userData'), 'config.json');
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    currentConfig = config;
  } catch (e) {
    console.error('Erro ao salvar config:', e);
  }
}

function createWindow() {
  const config = loadConfig();

  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workArea;

  const dockWidth = config.dockWidth || 900;
  const dockHeight = config.dockHeight || 160;
  const position = config.position || 'bottom';

  let x, y;
  if (position === 'bottom') {
    x = Math.floor((screenWidth - dockWidth) / 2);
    y = screenHeight - dockHeight - 40;
  } else if (position === 'top') {
    x = Math.floor((screenWidth - dockWidth) / 2);
    y = 40;
  } else if (position === 'left') {
    x = 40;
    y = Math.floor((screenHeight - dockHeight) / 2);
  } else if (position === 'right') {
    x = screenWidth - dockWidth - 40;
    y = Math.floor((screenHeight - dockHeight) / 2);
  }

  mainWindow = new BrowserWindow({
    width: dockWidth,
    height: dockHeight,
    x: x,
    y: y,
    alwaysOnTop: config.alwaysOnTop !== false,
    transparent: true,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    fullscreenable: false,
    ignoreMouseEvents: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile('index.html');

  const opacity = config.opacity !== undefined ? config.opacity / 100 : 0.85;
  mainWindow.setOpacity(opacity);

  globalShortcut.register('CommandOrControl+Shift+D', () => {
    if (mainWindow.isVisible()) mainWindow.hide();
    else mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('get-config', async () => {
  return loadConfig();
});

ipcMain.handle('set-config', async (event, config) => {
  saveConfig(config);

  if (mainWindow) {
    mainWindow.setAlwaysOnTop(config.alwaysOnTop !== false);
    if (config.opacity !== undefined) {
      mainWindow.setOpacity(config.opacity / 100);
    }
    if (config.position || config.dockWidth || config.dockHeight) {
      mainWindow.close();
      createWindow();
    }
  }

  app.setLoginItemSettings({
    openAtLogin: config.autoStart === true,
    path: process.execPath,
    args: ['--startup'],
  });

  return { success: true };
});

ipcMain.handle('reset-config', async () => {
  const defaults = {
    opacity: 85,
    position: 'bottom',
    alwaysOnTop: true,
    magnification: true,
    autoStart: false,
    autoHide: false,
    dockWidth: 900,
    dockHeight: 160,
    iconSize: 64,
    theme: 'aqua',
  };
  saveConfig(defaults);
  if (mainWindow) {
    mainWindow.close();
    createWindow();
  }
  return { success: true, config: defaults };
});
