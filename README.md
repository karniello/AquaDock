# Aqua Dock

Dock estilo macOS/Aqua para Windows, feito com Electron: uma barra flutuante
transparente e sempre no topo, centralizada na parte inferior da tela, com
atalhos clicáveis, ampliação de ícones no hover e inicialização automática
opcional com o Windows.

## Funcionalidades

- **Janela flutuante**: transparente, sem moldura, sempre no topo e fora da
  barra de tarefas, posicionada no centro inferior da tela.
- **Atalho global**: `Ctrl + Shift + D` mostra/esconde o dock de qualquer lugar.
- **Ampliação no hover**: os ícones crescem ao passar o mouse (efeito
  *magnification*), com opção de ligar/desligar no painel.
- **Atalhos personalizáveis**: adicione nome + URL/caminho pelo painel
  (ícone ⋮), reordene arrastando os ícones e restaure o conjunto padrão
  quando quiser.
- **Inicialização automática**: opção "Iniciar automaticamente com o Windows"
  no painel; a preferência é salva em `config.json` na pasta de dados do app
  e aplicada via registro de login do Windows.
- **Ícones SVG embutidos**: navegador, pasta, chat, música, fotos e ajustes,
  sem depender de arquivos externos.

## Tecnologias

- [Electron](https://www.electronjs.org/) 31 (processo principal + renderer)
- HTML, CSS e JavaScript puro (sem framework)
- [electron-builder](https://www.electron.build/) 25 com instalador NSIS
  (x64 e ia32)

## Estrutura do projeto

```
AquaDock/
├── main.js          # Processo principal: janela, atalho global e auto-start (IPC)
├── app.js           # Renderer: renderização do dock, painel, arrastar/soltar
├── index.html       # Estrutura da interface (dock + painel de ajustes)
├── style.css        # Visual Aqua: transparência, blur e ampliação no hover
├── package.json     # Scripts e configuração do electron-builder
├── build.ps1        # Gera o instalador .exe (PowerShell)
├── git-init.ps1     # Inicializa o Git e sobe o projeto para o GitHub
└── .gitignore
```

## Executar em modo desenvolvimento

Pré-requisito: [Node.js](https://nodejs.org/) instalado.

```powershell
npm install
npm start
```

Atalho: `Ctrl + Shift + D` mostra/esconde o dock.

## Gerar instalador .exe

```powershell
./build.ps1
```

O instalador será gerado na pasta `dist/`. Também é possível usar
`npm run dist` diretamente.

> **Atenção:** o `package.json` referencia o ícone `assets/icon.ico`, mas a
> pasta `assets/` ainda não está no repositório. Adicione um `icon.ico`
> válido nessa pasta antes de gerar o instalador, ou remova a chave `icon`
> da configuração `build.win`.

## Inicialização automática

Abra o painel (ícone ⋮) e marque "Iniciar automaticamente com o Windows".
A escolha fica salva e é reaplicada a cada abertura do app.

## Subir para o Git

```powershell
.\git-init.ps1
```

## Observações

- Os atalhos padrão "Arquivos", "Fotos" e "Ajustes" usam caminho local
  simulado (`url: '.'`) e exibem um aviso ao clicar; troque-os por caminhos
  reais pelo painel ou direto na lista `apps` em `app.js`.
- Os atalhos adicionados pelo painel vivem em memória: ao fechar o app,
  volta o conjunto padrão.
- O renderer usa `nodeIntegration: true` e `contextIsolation: false`
  (necessário para o `ipcRenderer`/`shell` atuais). Para um app distribuído
  a terceiros, considere migrar para `contextBridge` com preload.
