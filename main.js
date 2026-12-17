const { app, BrowserWindow, globalShortcut, shell, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let tray = null;
let currentConfig = {};
let registeredShortcut = null;

const DEFAULT_APPS = [
  { name: 'Google', url: 'https://google.com', icon: 'browser', customIcon: null },
  { name: 'Arquivos', url: '.', icon: 'folder', customIcon: null },
  { name: 'Mensagens', url: 'https://messages.google.com', icon: 'chat', customIcon: null },
  { name: 'Música', url: 'https://music.apple.com', icon: 'music', customIcon: null },
  { name: 'Fotos', url: '.', icon: 'photos', customIcon: null },
  { name: 'Ajustes', url: '.', icon: 'settings', customIcon: null },
];

const DEFAULT_CONFIG = {
  opacity: 85,
  position: 'bottom',
  alwaysOnTop: true,
  magnification: true,
  autoStart: false,
  autoHide: false,
  startHidden: false,
  dockWidth: 900,
  dockHeight: 160,
  iconSize: 64,
  theme: 'aqua',
  shortcut: 'CommandOrControl+Shift+D',
  monitorIndex: 0,
  apps: DEFAULT_APPS,
};

function toggleWindow() {
  if (!mainWindow) return;
  if (mainWindow.isVisible()) mainWindow.hide();
  else mainWindow.show();
}

function registerShortcut(accelerator) {
  const target = accelerator || DEFAULT_CONFIG.shortcut;
  if (registeredShortcut) {
    globalShortcut.unregister(registeredShortcut);
    registeredShortcut = null;
  }
  try {
    if (globalShortcut.register(target, toggleWindow)) {
      registeredShortcut = target;
      return true;
    }
  } catch (e) {
    console.error('Erro ao registrar atalho:', e);
  }
  // Fallback para o atalho padrão se o customizado falhar
  if (target !== DEFAULT_CONFIG.shortcut) return registerShortcut(DEFAULT_CONFIG.shortcut);
  return false;
}

function createTray() {
  if (tray) return;
  // Ícone simples gerado em memória (círculo azul), sem depender de arquivo externo
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAO0lEQVR4nGNgoAXwXfz/PzZMkWaiDCGkGa8hxGrGagipmjEMGTWACgZQHI1USUjEGoJXMyFDiNJMKgAA0+XJGHPsybQAAAAASUVORK5CYII='
  );
  tray = new Tray(icon);
  tray.setToolTip('Aqua Dock');
  const menu = Menu.buildFromTemplate([
    { label: 'Mostrar/Ocultar dock', click: toggleWindow },
    {
      label: 'Configurações',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.webContents.send('open-panel');
        }
      },
    },
    { type: 'separator' },
    { label: 'Sair', click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
  tray.on('click', toggleWindow);
}

function loadConfig() {
  try {
    const configPath = path.join(app.getPath('userData'), 'config.json');
    if (fs.existsSync(configPath)) {
      currentConfig = { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(configPath, 'utf8')) };
    } else {
      currentConfig = { ...DEFAULT_CONFIG };
    }
  } catch (e) {
    console.error('Erro ao ler config:', e);
    currentConfig = { ...DEFAULT_CONFIG };
  }
  if (!Array.isArray(currentConfig.apps) || currentConfig.apps.length === 0) {
    currentConfig.apps = DEFAULT_APPS;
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

  const displays = screen.getAllDisplays();
  const display = displays[config.monitorIndex] || screen.getPrimaryDisplay();
  const { x: areaX, y: areaY, width: screenWidth, height: screenHeight } = display.workArea;

  const dockWidth = config.dockWidth || 900;
  const dockHeight = config.dockHeight || 160;
  const position = config.position || 'bottom';

  let x, y;
  if (position === 'bottom') {
    x = areaX + Math.floor((screenWidth - dockWidth) / 2);
    y = areaY + screenHeight - dockHeight - 40;
  } else if (position === 'top') {
    x = areaX + Math.floor((screenWidth - dockWidth) / 2);
    y = areaY + 40;
  } else if (position === 'left') {
    x = areaX + 40;
    y = areaY + Math.floor((screenHeight - dockHeight) / 2);
  } else if (position === 'right') {
    x = areaX + screenWidth - dockWidth - 40;
    y = areaY + Math.floor((screenHeight - dockHeight) / 2);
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

  if (config.startHidden) mainWindow.hide();

  registerShortcut(config.shortcut);
  createTray();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

let recreatingWindow = false;
let isQuitting = false;

function recreateWindow() {
  if (!mainWindow) { createWindow(); return; }
  recreatingWindow = true;
  const old = mainWindow;
  mainWindow = null;
  old.close();
  createWindow();
  recreatingWindow = false;
}

app.on('before-quit', () => { isQuitting = true; });

app.on('window-all-closed', () => {
  // Com a bandeja ativa o app continua rodando; sair só pelo menu da bandeja
  if (isQuitting && !recreatingWindow && process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('get-config', async () => {
  return loadConfig();
});

ipcMain.handle('set-config', async (event, config) => {
  const previous = { ...currentConfig };
  saveConfig(config);
  if (config.shortcut && config.shortcut !== previous.shortcut) {
    registerShortcut(config.shortcut);
  }

  if (mainWindow) {
    mainWindow.setAlwaysOnTop(config.alwaysOnTop !== false);
    if (config.opacity !== undefined) {
      mainWindow.setOpacity(config.opacity / 100);
    }
    const structuralChange =
      config.position !== previous.position ||
      config.monitorIndex !== previous.monitorIndex ||
      config.dockWidth !== previous.dockWidth ||
      config.dockHeight !== previous.dockHeight;
    if (structuralChange) {
      recreateWindow();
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
  saveConfig({ ...DEFAULT_CONFIG });
  registerShortcut(DEFAULT_CONFIG.shortcut);
  if (mainWindow) {
    mainWindow.close();
    createWindow();
  }
  return { success: true, config: DEFAULT_CONFIG };
});

ipcMain.handle('get-monitors', async () => {
  const primary = screen.getPrimaryDisplay();
  return screen.getAllDisplays().map((d, index) => ({
    index,
    label: `Monitor ${index + 1} (${d.workArea.width}x${d.workArea.height})${d.id === primary.id ? ' — principal' : ''}`,
    width: d.workArea.width,
    height: d.workArea.height,
    primary: d.id === primary.id,
  }));
});

ipcMain.handle('export-config', async () => {
  return loadConfig();
});

ipcMain.handle('import-config', async (event, configData) => {
  try {
    if (!configData || typeof configData !== 'object' || Array.isArray(configData)) {
      return { success: false, error: 'Arquivo de configuração inválido.' };
    }
    const merged = { ...DEFAULT_CONFIG, ...configData };
    if (!Array.isArray(merged.apps)) merged.apps = DEFAULT_APPS;
    saveConfig(merged);
    registerShortcut(merged.shortcut);
    app.setLoginItemSettings({
      openAtLogin: merged.autoStart === true,
      path: process.execPath,
      args: ['--startup'],
    });
    recreateWindow();
    return { success: true };
  } catch (e) {
    console.error('Erro ao importar config:', e);
    return { success: false, error: e.message };
  }
});
