const { app, BrowserWindow, globalShortcut, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 160,
    alwaysOnTop: true,
    transparent: true,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    fullscreenable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  // Posiciona embaixo, centralizado
  const { screen } = require('electron');
  const primaryDisplay = screen.getPrimaryDisplay().workArea;
  mainWindow.setPosition(
    Math.floor((primaryDisplay.width - 900) / 2),
    primaryDisplay.height - 170
  );

  mainWindow.loadFile('index.html');

  // Atalho global: Ctrl+Shift+D mostra/esconde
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

// --- Inicialização automática com o Windows ---

// Ler configuração salva
ipcMain.handle('get-auto-start', async () => {
  try {
    const configPath = path.join(app.getPath('userData'), 'config.json');
    if (fs.existsSync(configPath)) {
      const data = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      return data.autoStart === true;
    }
  } catch (e) {
    console.error('Erro ao ler config:', e);
  }
  return false;
});

// Salvar configuração e aplicar auto-start
ipcMain.handle('set-auto-start', async (event, enabled) => {
  try {
    const configPath = path.join(app.getPath('userData'), 'config.json');
    let config = {};
    if (fs.existsSync(configPath)) {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
    config.autoStart = enabled === true;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

    // Aplica no Windows (registry run key)
    app.setLoginItemSettings({
      openAtLogin: enabled === true,
      path: process.execPath,
      args: ['--startup'],
    });

    return { success: true };
  } catch (e) {
    console.error('Erro ao salvar auto-start:', e);
    return { success: false, error: e.message };
  }
});
