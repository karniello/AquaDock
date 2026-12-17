const { ipcRenderer, shell } = require('electron');

const dock = document.getElementById('dock');
const panel = document.getElementById('panel');
const handle = document.getElementById('handle');
const closePanelBtn = document.getElementById('closePanel');
const closePanelBtn2 = document.getElementById('closePanel2');

const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// Elementos Aparência
const opacityInput = document.getElementById('opacity');
const opacityValue = document.getElementById('opacity-value');
const iconSizeInput = document.getElementById('iconSize');
const iconSizeValue = document.getElementById('iconSize-value');
const monitorSelect = document.getElementById('monitorSelect');

// Elementos Comportamento
const toggleAlwaysOnTop = document.getElementById('toggleAlwaysOnTop');
const toggleMagnification = document.getElementById('toggleMagnification');
const toggleAutoStart = document.getElementById('toggleAutoStart');
const toggleAutoHide = document.getElementById('toggleAutoHide');
const toggleStartHidden = document.getElementById('toggleStartHidden');

// Elementos Atalhos
const shortcutInput = document.getElementById('shortcutInput');
const changeShortcutBtn = document.getElementById('changeShortcut');

// Elementos Apps
const appsList = document.getElementById('appsList');
const newAppName = document.getElementById('newAppName');
const newAppUrl = document.getElementById('newAppUrl');
const addAppBtn = document.getElementById('addApp');
const resetAppsBtn = document.getElementById('resetApps');

// Elementos Backup
const exportConfigBtn = document.getElementById('exportConfig');
const importConfigBtn = document.getElementById('importConfig');
const importFile = document.getElementById('importFile');
const resetConfigBtn = document.getElementById('resetConfig');

let apps = [];
let config = {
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
  apps: [],
};

let isListeningShortcut = false;

const iconSVG = {
  browser: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`,
  folder: `<svg viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>`,
  chat: `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 14c-1.1 0-2 .9-2 2v1c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1c0-1.1-.9-2-2-2z"/></svg>`,
  music: `<svg viewBox="0 0 24 24"><path d="M12 1c-3.9 0-7 3.1-7 7h3v6c0 .6.4 1 1 1s1-.4 1-1V9c0-1.7 1.3-3.1 3-3.1s3 1.4 3 3.1v4c0 .6.4 1 1 1s1-.4 1-1V8c0-3.9-3.1-7-7-7z"/></svg>`,
  photos: `<svg viewBox="0 0 24 24"><path d="M4 2h16c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V6h8l6 6V16c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2zm10 4c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4zm2 14c0 1.1.9 2 2 2s2-.9 2-2v-2h-4z"/></svg>`,
  settings: `<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.33.06-.66.06-1s-.02-.67-.06-1L16.7 6c-.39-.55-.92-1-1.58-1.31-.2-.1-.42-.17-.65-.17-.13 0-.25.02-.36.05l-2.31-2.31c-.47-.47-1.12-.77-1.83-.77-.26 0-.52.05-.78.14-.54-.19-1.14-.29-1.77-.29-.63 0-1.23.1-1.8.29-.26-.09-.52-.14-.78-.14-.66 0-1.35.3-1.83.77l-2.31 2.31c-.11-.04-.23-.05-.36-.05-.23 0-.45.07-.65.17-.66.31-1.19.76-1.58 1.31l-2.36 2.36c-.04.33-.06.67-.06 1s.02.66.06 1l2.36 2.36c-.19.24-.3.52-.3.83s.11.58.3.83l-2.36 2.36c-.47.47-.77 1.12-.77 1.83 0 .26.05.52.14.78-.19.54-.29 1.14-.29 1.77 0 .63.1 1.23.29 1.8.09.26.14.52.14.78 0 .66.3 1.35.77 1.83l2.36-2.36c.04.04.05.08.08.11s.07.04.11.08c.02.01.03.02.05.02.63 0 1.23-.1 1.8-.29.26.09.52.14.78.14s.52-.05.78-.14c.57.19 1.17.29 1.8.29s1.23-.1 1.8-.29c.26-.09.52-.14.78-.14s.52-.05.78-.14c.66-.31 1.19-.76 1.58-1.31l2.36-2.36c.04-.32.06-.65.06-.98s-.02-.66-.06-1zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm6.58-8.42c-.39.39-1.02.39-1.41 0L12 10.59l-1.17 1.17c-.39.39-1.02.39-1.41 0s-.39-1.02 0-1.41L10.59 9 9.42 7.83c-.39-.39-.39-1.02 0-1.41s1.02-.39 1.41 0L12 7.41l1.17-1.17c.39-.39 1.02-.39 1.41 0s.39 1.02 0 1.41L13.41 9l1.17 1.17c.39.39.39 1.02 0 1.41z"/></svg>`,
};

// Tabs
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-tab');
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${target}`).classList.add('active');
  });
});

async function loadConfig() {
  try {
    config = await ipcRenderer.invoke('get-config');
  } catch (e) {
    console.error('Erro ao carregar config:', e);
  }
  apps = config.apps || [];
  applyConfig();
  renderDock();
  renderAppsList();
  populateMonitors();
}

function applyConfig() {
  document.body.className = '';
  document.body.classList.add(`dock-${config.position}`);
  if (config.theme) document.body.classList.add(`${config.theme}-theme`);
  if (config.autoHide) document.body.classList.add('dock-autohide');

  const opacity = config.opacity / 100;
  dock.style.opacity = opacity;
  if (opacityInput) opacityInput.value = config.opacity;
  if (opacityValue) opacityValue.textContent = config.opacity + '%';

  const size = config.iconSize || 64;
  document.documentElement.style.setProperty('--icon-size', size + 'px');
  if (iconSizeInput) iconSizeInput.value = size;
  if (iconSizeValue) iconSizeValue.textContent = size + 'px';

  if (toggleAlwaysOnTop) toggleAlwaysOnTop.checked = config.alwaysOnTop !== false;
  if (toggleMagnification) toggleMagnification.checked = config.magnification !== false;
  if (toggleAutoStart) toggleAutoStart.checked = config.autoStart === true;
  if (toggleAutoHide) toggleAutoHide.checked = config.autoHide === true;
  if (toggleStartHidden) toggleStartHidden.checked = config.startHidden === true;

  if (shortcutInput) shortcutInput.value = formatShortcut(config.shortcut);

  document.querySelectorAll('input[name="position"]').forEach(r => {
    r.checked = r.value === config.position;
  });
  document.querySelectorAll('input[name="theme"]').forEach(r => {
    r.checked = r.value === config.theme;
  });
}

function formatShortcut(shortcut) {
  if (!shortcut) return 'Ctrl + Shift + D';
  return shortcut
    .replace(/CommandOrControl/g, 'Ctrl')
    .replace(/Command/g, 'Cmd')
    .replace(/Control/g, 'Ctrl')
    .replace(/\+/g, ' + ');
}

function renderDock() {
  dock.innerHTML = '';
  const size = config.iconSize || 64;

  apps.forEach((app, index) => {
    const el = document.createElement('div');
    el.className = 'dock-item' + (app.customIcon ? ' custom-icon' : '');
    el.title = app.name;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.borderRadius = Math.round(size / 4) + 'px';

    let iconHtml = '';
    if (app.customIcon) {
      iconHtml = `<img src="file:///${app.customIcon.replace(/\\/g, '/')}" onerror="this.style.display='none';this.parentElement.innerHTML='${iconSVG.folder}'" />`;
    } else {
      iconHtml = iconSVG[app.icon] || iconSVG.folder;
    }

    el.innerHTML = `
      <div class="icon-wrapper">${iconHtml}</div>
      <span style="font-size:${Math.max(10, Math.round(size / 10))}px;">${app.name}</span>
    `;

    el.onclick = () => launch(app);
    el.ondragstart = (e) => {
      e.dataTransfer.setData('index', index);
    };
    el.ondragover = (e) => e.preventDefault();
    el.ondrop = (e) => {
      const from = e.dataTransfer.getData('index');
      const to = index;
      if (from !== to) {
        const moved = apps.splice(from, 1)[0];
        apps.splice(to, 0, moved);
        saveConfig();
        renderDock();
        renderAppsList();
      }
    };
    dock.appendChild(el);
  });
}

function renderAppsList() {
  appsList.innerHTML = '';
  apps.forEach((app, index) => {
    const el = document.createElement('div');
    el.className = 'app-item';
    el.innerHTML = `
      <div class="app-icon">
        ${app.customIcon ? `<img src="file:///${app.customIcon.replace(/\\/g, '/')}" onerror="this.style.display='none'" />` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#ddd">${iconSVG.folder}</div>`}
      </div>
      <div class="app-name">${app.name}</div>
      <button class="app-remove" onclick="removeApp(${index})">×</button>
    `;
    appsList.appendChild(el);
  });
}

async function populateMonitors() {
  if (!monitorSelect) return;
  let monitors = [];
  try {
    monitors = await ipcRenderer.invoke('get-monitors');
  } catch (e) {
    console.error('Erro ao listar monitores:', e);
  }
  if (!Array.isArray(monitors) || monitors.length === 0) {
    monitors = [{ index: 0, label: 'Monitor 1' }];
  }
  monitorSelect.innerHTML = '';
  monitors.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.index;
    opt.textContent = m.label;
    if (m.index === config.monitorIndex) opt.selected = true;
    monitorSelect.appendChild(opt);
  });
}

function launch(app) {
  if (app.url === '.') {
    alert(`Abrindo: ${app.name}\n(Caminho local simulado)`);
    return;
  }
  try {
    if (/^[a-zA-Z]:[\\/]/.test(app.url) || app.url.startsWith('\\\\')) {
      // Caminho local do Windows (arquivo, pasta ou executável)
      shell.openPath(app.url).then((err) => {
        if (err) alert('Não foi possível abrir: ' + app.name);
      });
    } else if (typeof shell !== 'undefined') {
      shell.openExternal(app.url);
    } else {
      window.open(app.url, '_blank');
    }
  } catch (e) {
    alert('Não foi possível abrir: ' + app.name);
  }
}

async function saveConfig() {
  const checkedValue = (name, fallback) => {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : fallback;
  };
  const newConfig = {
    opacity: parseInt(opacityInput.value),
    position: checkedValue('position', config.position || 'bottom'),
    theme: checkedValue('theme', config.theme || 'aqua'),
    alwaysOnTop: toggleAlwaysOnTop.checked,
    magnification: toggleMagnification.checked,
    autoStart: toggleAutoStart.checked,
    autoHide: toggleAutoHide.checked,
    startHidden: toggleStartHidden.checked,
    dockWidth: config.dockWidth,
    dockHeight: config.dockHeight,
    iconSize: parseInt(iconSizeInput.value),
    shortcut: config.shortcut,
    monitorIndex: parseInt(monitorSelect ? monitorSelect.value : 0),
    apps: apps,
  };

  try {
    await ipcRenderer.invoke('set-config', newConfig);
    Object.assign(config, newConfig);
    applyConfig();
    renderDock();
    renderAppsList();
  } catch (e) {
    console.error('Erro ao salvar config:', e);
    alert('Erro ao salvar configurações.');
  }
}

async function resetConfigDefaults() {
  if (!confirm('Restaurar todas as configurações para o padrão?')) return;
  try {
    const result = await ipcRenderer.invoke('reset-config');
    if (result.success) {
      config = result.config;
      apps = config.apps || [];
      applyConfig();
      renderDock();
      renderAppsList();
    }
  } catch (e) {
    console.error(e);
  }
}

// Event listeners gerais
let saveTimer = null;
function saveConfigDebounced() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveConfig, 300);
}

opacityInput.addEventListener('input', (e) => {
  opacityValue.textContent = e.target.value + '%';
  dock.style.opacity = e.target.value / 100;
  config.opacity = parseInt(e.target.value);
  saveConfigDebounced();
});

iconSizeInput.addEventListener('input', (e) => {
  iconSizeValue.textContent = e.target.value + 'px';
  const size = parseInt(e.target.value);
  config.iconSize = size;
  document.documentElement.style.setProperty('--icon-size', size + 'px');
  renderDock();
  saveConfigDebounced();
});

toggleAlwaysOnTop.addEventListener('change', saveConfig);
toggleMagnification.addEventListener('change', saveConfig);
toggleAutoStart.addEventListener('change', saveConfig);
toggleAutoHide.addEventListener('change', saveConfig);
toggleStartHidden.addEventListener('change', saveConfig);

document.querySelectorAll('input[name="position"]').forEach(r => {
  r.addEventListener('change', saveConfig);
});
document.querySelectorAll('input[name="theme"]').forEach(r => {
  r.addEventListener('change', saveConfig);
});
if (monitorSelect) {
  monitorSelect.addEventListener('change', saveConfig);
}

// Atalho customizado
changeShortcutBtn.addEventListener('click', () => {
  isListeningShortcut = true;
  shortcutInput.value = 'Pressione as teclas...';
  shortcutInput.classList.add('listening');
});

window.addEventListener('keydown', (e) => {
  if (!isListeningShortcut) return;
  e.preventDefault();
  const keys = [];
  if (e.ctrlKey || e.metaKey) keys.push('Control');
  if (e.altKey) keys.push('Alt');
  if (e.shiftKey) keys.push('Shift');
  const key = e.key.toLowerCase();
  if (!['control','alt','shift','meta'].includes(key)) keys.push(key.charAt(0).toUpperCase() + key.slice(1));
  if (keys.length > 0) {
    const shortcut = keys.join('+');
    config.shortcut = shortcut;
    shortcutInput.value = formatShortcut(shortcut);
    isListeningShortcut = false;
    shortcutInput.classList.remove('listening');
    saveConfig();
  }
});

// Apps
addAppBtn.onclick = async () => {
  const name = newAppName.value.trim();
  const url = newAppUrl.value.trim();
  if (!name || !url) {
    alert('Preencha nome e URL/caminho.');
    return;
  }
  const iconInput = document.getElementById('newAppIcon');
  const iconFile = iconInput && iconInput.files && iconInput.files[0];
  apps.push({ name, url, icon: 'folder', customIcon: iconFile ? iconFile.path : null });
  newAppName.value = '';
  newAppUrl.value = '';
  if (iconInput) iconInput.value = '';
  saveConfig();
  renderDock();
  renderAppsList();
};

window.removeApp = async (index) => {
  apps.splice(index, 1);
  saveConfig();
  renderDock();
  renderAppsList();
};

resetAppsBtn.onclick = () => {
  apps = [
    { name: 'Google', url: 'https://google.com', icon: 'browser', customIcon: null },
    { name: 'Arquivos', url: '.', icon: 'folder', customIcon: null },
    { name: 'Mensagens', url: 'https://messages.google.com', icon: 'chat', customIcon: null },
    { name: 'Música', url: 'https://music.apple.com', icon: 'music', customIcon: null },
    { name: 'Fotos', url: '.', icon: 'photos', customIcon: null },
    { name: 'Ajustes', url: '.', icon: 'settings', customIcon: null },
  ];
  saveConfig();
  renderDock();
  renderAppsList();
};

// Backup
exportConfigBtn.onclick = async () => {
  try {
    const configData = await ipcRenderer.invoke('export-config');
    const blob = new Blob([JSON.stringify(configData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aqua-dock-config.json';
    a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    alert('Erro ao exportar configurações.');
  }
};

importConfigBtn.onclick = () => importFile.click();

importFile.onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    try {
      const configData = JSON.parse(ev.target.result);
      const result = await ipcRenderer.invoke('import-config', configData);
      if (result.success) {
        await loadConfig();
        alert('Configurações importadas com sucesso!');
      } else {
        alert('Erro ao importar: ' + (result.error || 'desconhecido'));
      }
    } catch (err) {
      alert('Arquivo JSON inválido.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
};

resetConfigBtn.onclick = resetConfigDefaults;

closePanelBtn.onclick = () => panel.classList.add('hidden');
closePanelBtn2.onclick = () => panel.classList.add('hidden');

handle.addEventListener('click', async () => {
  await loadConfig();
  panel.classList.toggle('hidden');
});

ipcRenderer.on('open-panel', async () => {
  await loadConfig();
  panel.classList.remove('hidden');
});

loadConfig();
