/*
 * AquaDock — dock estilo macOS/Aqua para Windows (Electron)
 * Autor: Ápio Carniello e Silva
 * Empresa: Marion
 * Renderer da janela de Configurações: abas, atalhos e backup.
 */
const { ipcRenderer } = require('electron');

const $ = (id) => document.getElementById(id);
const statusEl = $('status');

let config = {};
let apps = [];
let editingIndex = -1;
let selectedIcon = 'folder';
let isListeningShortcut = false;

const iconSVG = {
  browser: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`,
  folder: `<svg viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>`,
  chat: `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 14c-1.1 0-2 .9-2 2v1c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1c0-1.1-.9-2-2-2z"/></svg>`,
  music: `<svg viewBox="0 0 24 24"><path d="M12 1c-3.9 0-7 3.1-7 7h3v6c0 .6.4 1 1 1s1-.4 1-1V9c0-1.7 1.3-3.1 3-3.1s3 1.4 3 3.1v4c0 .6.4 1 1 1s1-.4 1-1V8c0-3.9-3.1-7-7-7z"/></svg>`,
  photos: `<svg viewBox="0 0 24 24"><path d="M4 2h16c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V6h8l6 6V16c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2zm10 4c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4zm2 14c0 1.1.9 2 2 2s2-.9 2-2v-2h-4z"/></svg>`,
  settings: `<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.33.06-.66.06-1s-.02-.67-.06-1L16.7 6c-.39-.55-.92-1-1.58-1.31-.2-.1-.42-.17-.65-.17-.13 0-.25.02-.36.05l-2.31-2.31c-.47-.47-1.12-.77-1.83-.77-.26 0-.52.05-.78.14-.54-.19-1.14-.29-1.77-.29-.63 0-1.23.1-1.8.29-.26-.09-.52-.14-.78-.14-.66 0-1.35.3-1.83.77l-2.31 2.31c-.11-.04-.23-.05-.36-.05-.23 0-.45.07-.65.17-.66.31-1.19.76-1.58 1.31l-2.36 2.36c-.04.33-.06.67-.06 1s.02.66.06 1l2.36 2.36c-.19.24-.3.52-.3.83s.11.58.3.83l-2.36 2.36c-.47.47-.77 1.12-.77 1.83 0 .26.05.52.14.78-.19.54-.29 1.14-.29 1.77 0 .63.1 1.23.29 1.8.09.26.14.52.14.78 0 .66.3 1.35.77 1.83l2.36-2.36c.04.04.05.08.08.11s.07.04.11.08c.02.01.03.02.05.02.63 0 1.23-.1 1.8-.29.26.09.52.14.78.14s.52-.05.78-.14c.57.19 1.17.29 1.8.29s1.23-.1 1.8-.29c.26-.09.52-.14.78-.14s.52-.05.78-.14c.66-.31 1.19-.76 1.58-1.31l2.36-2.36c.04-.32.06-.65.06-.98s-.02-.66-.06-1zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm6.58-8.42c-.39.39-1.02.39-1.41 0L12 10.59l-1.17 1.17c-.39.39-1.02.39-1.41 0s-.39-1.02 0-1.41L10.59 9 9.42 7.83c-.39-.39-.39-1.02 0-1.41s1.02-.39 1.41 0L12 7.41l1.17-1.17c.39-.39 1.02-.39 1.41 0s.39 1.02 0 1.41L13.41 9l1.17 1.17c.39.39.39 1.02 0 1.41z"/></svg>`,
};

function setStatus(msg) {
  statusEl.textContent = msg;
  clearTimeout(setStatus._t);
  setStatus._t = setTimeout(() => { statusEl.textContent = ''; }, 2500);
}

function formatShortcut(shortcut) {
  if (!shortcut) return 'Ctrl + Shift + D';
  return shortcut
    .replace(/CommandOrControl/g, 'Ctrl')
    .replace(/Command/g, 'Cmd')
    .replace(/Control/g, 'Ctrl')
    .replace(/\+/g, ' + ');
}

// --- Abas ---
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    tab.classList.add('active');
    $('tab-' + tab.getAttribute('data-tab')).classList.add('active');
  });
});

// --- Seletor de ícones ---
function renderIconPicker() {
  const picker = $('iconPicker');
  picker.innerHTML = '';
  Object.keys(iconSVG).forEach((key) => {
    const el = document.createElement('div');
    el.className = 'icon-choice' + (key === selectedIcon ? ' selected' : '');
    el.title = key;
    el.innerHTML = iconSVG[key];
    el.onclick = () => { selectedIcon = key; renderIconPicker(); };
    picker.appendChild(el);
  });
}

// --- Lista de atalhos ---
function iconHtml(app) {
  if (app.customIcon) {
    return `<img src="file:///${app.customIcon.replace(/\\/g, '/')}" onerror="this.outerHTML='${iconSVG.folder.replace(/'/g, "\\'")}'" />`;
  }
  return iconSVG[app.icon] || iconSVG.folder;
}

function renderAppsList() {
  const list = $('appsList');
  list.innerHTML = '';
  apps.forEach((app, index) => {
    const el = document.createElement('div');
    el.className = 'app-item' + (index === editingIndex ? ' editing' : '');
    el.innerHTML = `
      <div class="app-icon">${iconHtml(app)}</div>
      <div class="app-meta">
        <div class="app-name">${app.name}</div>
        <div class="app-url">${app.url}</div>
      </div>
      <button class="app-remove" title="Remover">×</button>`;
    el.querySelector('.app-remove').onclick = (e) => {
      e.stopPropagation();
      apps.splice(index, 1);
      if (editingIndex === index) cancelEdit();
      saveConfig();
      renderAppsList();
    };
    el.onclick = () => startEdit(index);
    list.appendChild(el);
  });
}

function startEdit(index) {
  editingIndex = index;
  const app = apps[index];
  $('newAppName').value = app.name;
  $('newAppUrl').value = app.url;
  selectedIcon = app.icon || 'folder';
  $('newAppIcon').value = '';
  $('formTitle').textContent = 'Editar atalho';
  $('addApp').textContent = 'Salvar alterações';
  $('cancelEdit').classList.remove('hidden');
  renderIconPicker();
  renderAppsList();
}

function cancelEdit() {
  editingIndex = -1;
  $('newAppName').value = '';
  $('newAppUrl').value = '';
  $('newAppIcon').value = '';
  selectedIcon = 'folder';
  $('formTitle').textContent = 'Adicionar atalho';
  $('addApp').textContent = 'Adicionar à barra';
  $('cancelEdit').classList.add('hidden');
  renderIconPicker();
  renderAppsList();
}

$('cancelEdit').onclick = cancelEdit;

$('addApp').onclick = () => {
  const name = $('newAppName').value.trim();
  const url = $('newAppUrl').value.trim();
  if (!name || !url) {
    alert('Preencha nome e URL/caminho.');
    return;
  }
  const iconFile = $('newAppIcon').files && $('newAppIcon').files[0];
  const entry = {
    name,
    url,
    icon: selectedIcon,
    customIcon: iconFile ? iconFile.path : (editingIndex >= 0 ? apps[editingIndex].customIcon : null),
  };
  if (editingIndex >= 0) apps[editingIndex] = entry;
  else apps.push(entry);
  cancelEdit();
  saveConfig();
  setStatus('Atalho salvo.');
};

$('resetApps').onclick = () => {
  if (!confirm('Restaurar os atalhos padrão? Os atalhos atuais serão substituídos.')) return;
  apps = [
    { name: 'Google', url: 'https://google.com', icon: 'browser', customIcon: null },
    { name: 'Arquivos', url: '.', icon: 'folder', customIcon: null },
    { name: 'Mensagens', url: 'https://messages.google.com', icon: 'chat', customIcon: null },
    { name: 'Música', url: 'https://music.apple.com', icon: 'music', customIcon: null },
    { name: 'Fotos', url: '.', icon: 'photos', customIcon: null },
    { name: 'Ajustes', url: '.', icon: 'settings', customIcon: null },
  ];
  cancelEdit();
  saveConfig();
};

// --- Configuração ---
function applyToForm() {
  $('opacity').value = config.opacity;
  $('opacity-value').textContent = config.opacity + '%';
  $('iconSize').value = config.iconSize || 64;
  $('iconSize-value').textContent = (config.iconSize || 64) + 'px';
  $('toggleMagnification').checked = config.magnification !== false;
  $('toggleAlwaysOnTop').checked = config.alwaysOnTop !== false;
  $('toggleAutoHide').checked = config.autoHide === true;
  $('toggleAutoStart').checked = config.autoStart === true;
  $('toggleStartHidden').checked = config.startHidden === true;
  $('shortcutInput').value = formatShortcut(config.shortcut);
  document.querySelectorAll('input[name="position"]').forEach((r) => { r.checked = r.value === config.position; });
  document.querySelectorAll('input[name="theme"]').forEach((r) => { r.checked = r.value === config.theme; });
}

const checkedValue = (name, fallback) => {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : fallback;
};

let saveTimer = null;
function saveConfigDebounced() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveConfig, 300);
}

async function saveConfig() {
  const newConfig = {
    ...config,
    opacity: parseInt($('opacity').value),
    iconSize: parseInt($('iconSize').value),
    magnification: $('toggleMagnification').checked,
    alwaysOnTop: $('toggleAlwaysOnTop').checked,
    autoHide: $('toggleAutoHide').checked,
    autoStart: $('toggleAutoStart').checked,
    startHidden: $('toggleStartHidden').checked,
    position: checkedValue('position', config.position || 'bottom'),
    theme: checkedValue('theme', config.theme || 'aqua'),
    monitorIndex: parseInt($('monitorSelect').value || 0),
    apps,
  };
  try {
    await ipcRenderer.invoke('set-config', newConfig);
    config = newConfig;
    setStatus('Configurações salvas.');
  } catch (e) {
    console.error(e);
    alert('Erro ao salvar configurações.');
  }
}

async function populateMonitors() {
  let monitors = [];
  try { monitors = await ipcRenderer.invoke('get-monitors'); } catch (e) { console.error(e); }
  if (!Array.isArray(monitors) || monitors.length === 0) monitors = [{ index: 0, label: 'Monitor 1' }];
  const sel = $('monitorSelect');
  sel.innerHTML = '';
  monitors.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.index;
    opt.textContent = m.label;
    if (m.index === config.monitorIndex) opt.selected = true;
    sel.appendChild(opt);
  });
}

// --- Atalho global ---
$('changeShortcut').onclick = () => {
  isListeningShortcut = true;
  $('shortcutInput').value = 'Pressione as teclas...';
  $('shortcutInput').classList.add('listening');
};

window.addEventListener('keydown', (e) => {
  if (!isListeningShortcut) return;
  e.preventDefault();
  const keys = [];
  if (e.ctrlKey || e.metaKey) keys.push('Control');
  if (e.altKey) keys.push('Alt');
  if (e.shiftKey) keys.push('Shift');
  const key = e.key.toLowerCase();
  if (!['control', 'alt', 'shift', 'meta'].includes(key)) keys.push(key.charAt(0).toUpperCase() + key.slice(1));
  if (keys.length > 0) {
    config.shortcut = keys.join('+');
    $('shortcutInput').value = formatShortcut(config.shortcut);
    isListeningShortcut = false;
    $('shortcutInput').classList.remove('listening');
    saveConfig();
  }
});

// --- Backup ---
$('exportConfig').onclick = async () => {
  try {
    const data = await ipcRenderer.invoke('export-config');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aqua-dock-config.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Configurações exportadas.');
  } catch (e) {
    alert('Erro ao exportar configurações.');
  }
};

$('importConfig').onclick = () => $('importFile').click();

$('importFile').onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      const result = await ipcRenderer.invoke('import-config', data);
      if (result.success) {
        await loadConfig();
        setStatus('Configurações importadas.');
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

$('resetConfig').onclick = async () => {
  if (!confirm('Restaurar todas as configurações para o padrão?')) return;
  const result = await ipcRenderer.invoke('reset-config');
  if (result.success) {
    await loadConfig();
    setStatus('Configurações restauradas.');
  }
};

$('closeSettings').onclick = () => window.close();

// --- Eventos de formulário ---
$('opacity').addEventListener('input', (e) => {
  $('opacity-value').textContent = e.target.value + '%';
  saveConfigDebounced();
});
$('iconSize').addEventListener('input', (e) => {
  $('iconSize-value').textContent = e.target.value + 'px';
  saveConfigDebounced();
});
['toggleMagnification', 'toggleAlwaysOnTop', 'toggleAutoHide', 'toggleAutoStart', 'toggleStartHidden'].forEach((id) => {
  $(id).addEventListener('change', saveConfig);
});
document.querySelectorAll('input[name="position"]').forEach((r) => r.addEventListener('change', saveConfig));
document.querySelectorAll('input[name="theme"]').forEach((r) => r.addEventListener('change', saveConfig));
$('monitorSelect').addEventListener('change', saveConfig);

async function loadConfig() {
  try {
    config = await ipcRenderer.invoke('get-config');
  } catch (e) {
    console.error('Erro ao carregar config:', e);
  }
  apps = config.apps || [];
  applyToForm();
  renderIconPicker();
  renderAppsList();
  await populateMonitors();
}

loadConfig();
