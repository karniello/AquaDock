/*
 * AquaDock — dock estilo macOS/Aqua para Windows (Electron)
 * Autor: Ápio Carniello e Silva
 * Empresa: Marion
 * Renderer da barra do dock: ícones, magnificação e interações.
 */
const { ipcRenderer, shell } = require('electron');

const dock = document.getElementById('dock');
const handle = document.getElementById('handle');

let config = { opacity: 85, position: 'bottom', theme: 'aqua', iconSize: 64, magnification: true, apps: [] };
let apps = [];

const iconSVG = {
  browser: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`,
  folder: `<svg viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>`,
  chat: `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 14c-1.1 0-2 .9-2 2v1c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1c0-1.1-.9-2-2-2z"/></svg>`,
  music: `<svg viewBox="0 0 24 24"><path d="M12 1c-3.9 0-7 3.1-7 7h3v6c0 .6.4 1 1 1s1-.4 1-1V9c0-1.7 1.3-3.1 3-3.1s3 1.4 3 3.1v4c0 .6.4 1 1 1s1-.4 1-1V8c0-3.9-3.1-7-7-7z"/></svg>`,
  photos: `<svg viewBox="0 0 24 24"><path d="M4 2h16c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V6h8l6 6V16c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2zm10 4c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4zm2 14c0 1.1.9 2 2 2s2-.9 2-2v-2h-4z"/></svg>`,
  settings: `<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.33.06-.66.06-1s-.02-.67-.06-1L16.7 6c-.39-.55-.92-1-1.58-1.31-.2-.1-.42-.17-.65-.17-.13 0-.25.02-.36.05l-2.31-2.31c-.47-.47-1.12-.77-1.83-.77-.26 0-.52.05-.78.14-.54-.19-1.14-.29-1.77-.29-.63 0-1.23.1-1.8.29-.26-.09-.52-.14-.78-.14-.66 0-1.35.3-1.83.77l-2.31 2.31c-.11-.04-.23-.05-.36-.05-.23 0-.45.07-.65.17-.66.31-1.19.76-1.58 1.31l-2.36 2.36c-.04.33-.06.67-.06 1s.02.66.06 1l2.36 2.36c-.19.24-.3.52-.3.83s.11.58.3.83l-2.36 2.36c-.47.47-.77 1.12-.77 1.83 0 .26.05.52.14.78-.19.54-.29 1.14-.29 1.77 0 .63.1 1.23.29 1.8.09.26.14.52.14.78 0 .66.3 1.35.77 1.83l2.36-2.36c.04.04.05.08.08.11s.07.04.11.08c.02.01.03.02.05.02.63 0 1.23-.1 1.8-.29.26.09.52.14.78.14s.52-.05.78-.14c.57.19 1.17.29 1.8.29s1.23-.1 1.8-.29c.26-.09.52-.14.78-.14s.52-.05.78-.14c.66-.31 1.19-.76 1.58-1.31l2.36-2.36c.04-.32.06-.65.06-.98s-.02-.66-.06-1zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm6.58-8.42c-.39.39-1.02.39-1.41 0L12 10.59l-1.17 1.17c-.39.39-1.02.39-1.41 0s-.39-1.02 0-1.41L10.59 9 9.42 7.83c-.39-.39-.39-1.02 0-1.41s1.02-.39 1.41 0L12 7.41l1.17-1.17c.39-.39 1.02-.39 1.41 0s.39 1.02 0 1.41L13.41 9l1.17 1.17c.39.39.39 1.02 0 1.41z"/></svg>`,
};

function applyConfig() {
  document.body.className = '';
  document.body.classList.add(`dock-${config.position || 'bottom'}`);
  if (config.theme) document.body.classList.add(`${config.theme}-theme`);
  if (config.autoHide) document.body.classList.add('dock-autohide');
  dock.style.opacity = (config.opacity !== undefined ? config.opacity : 85) / 100;
  document.documentElement.style.setProperty('--icon-size', (config.iconSize || 64) + 'px');
  document.documentElement.style.setProperty('--magnification', config.magnification !== false ? '1.35' : '1');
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
    el.draggable = true;

    let iconHtml;
    if (app.customIcon) {
      iconHtml = `<img src="file:///${app.customIcon.replace(/\\/g, '/')}" onerror="this.style.display='none';this.parentElement.innerHTML='${iconSVG.folder.replace(/'/g, "\\'")}'" />`;
    } else {
      iconHtml = iconSVG[app.icon] || iconSVG.folder;
    }
    el.innerHTML = `
      <div class="icon-wrapper">${iconHtml}</div>
      <span style="font-size:${Math.max(10, Math.round(size / 10))}px;">${app.name}</span>`;

    el.onclick = () => launch(app);
    el.ondragstart = (e) => e.dataTransfer.setData('index', index);
    el.ondragover = (e) => e.preventDefault();
    el.ondrop = (e) => {
      e.preventDefault();
      const from = e.dataTransfer.getData('index');
      if (from !== '' && Number(from) !== index) {
        const moved = apps.splice(Number(from), 1)[0];
        apps.splice(index, 0, moved);
        saveApps();
        renderDock();
      }
    };
    dock.appendChild(el);
  });
}

function launch(app) {
  if (app.url === '.') {
    alert(`Abrindo: ${app.name}\n(Caminho local simulado — edite o destino nas Configurações)`);
    return;
  }
  try {
    if (/^[a-zA-Z]:[\\/]/.test(app.url) || app.url.startsWith('\\\\')) {
      shell.openPath(app.url).then((err) => { if (err) alert('Não foi possível abrir: ' + app.name); });
    } else {
      shell.openExternal(app.url);
    }
  } catch (e) {
    alert('Não foi possível abrir: ' + app.name);
  }
}

async function saveApps() {
  try {
    await ipcRenderer.invoke('set-config', { ...config, apps });
  } catch (e) {
    console.error('Erro ao salvar atalhos:', e);
  }
}

async function loadConfig() {
  try {
    config = await ipcRenderer.invoke('get-config');
  } catch (e) {
    console.error('Erro ao carregar config:', e);
  }
  apps = config.apps || [];
  applyConfig();
  renderDock();
}

// Configurações em janela própria (o painel antigo ficava cortado na janela da barra)
handle.addEventListener('click', () => ipcRenderer.invoke('open-settings'));
dock.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  ipcRenderer.invoke('open-settings');
});

// Arrastar arquivos/pastas para a barra cria atalhos
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  const files = [...(e.dataTransfer.files || [])];
  if (files.length === 0) return;
  files.forEach((file) => {
    const name = file.name.replace(/\.[^.]+$/, '');
    apps.push({ name, url: file.path, icon: 'folder', customIcon: null });
  });
  saveApps();
  renderDock();
});

ipcRenderer.on('config-updated', (event, cfg) => {
  config = cfg;
  apps = cfg.apps || [];
  applyConfig();
  renderDock();
});

loadConfig();
