# Aqua Dock

Dock estilo macOS/Aqua para Windows com inicialização automática.

O **Aqua Dock** é um aplicativo de desktop feito em Electron que coloca uma
barra de atalhos flutuante — no estilo do Dock do macOS, com visual "Aqua"
translúcido e efeito de vidro — na tela do Windows. Com um clique você abre
seus sites e aplicativos favoritos; com um atalho global, mostra ou esconde
o dock quando quiser. Todas as preferências são salvas e reaplicadas a cada
abertura.

## Funcionalidades

- **Dock flutuante e translúcido**: janela sem bordas, transparente, sempre
  no topo (opcional) e fora da barra de tarefas, com efeito de vidro
  (`backdrop-filter: blur`).
- **Posição configurável**: embaixo, em cima, à esquerda ou à direita da
  tela.
- **Multi-monitor**: escolha em qual monitor o dock aparece.
- **Ampliação de ícones no hover**: ao passar o mouse, o ícone cresce e se
  eleva, imitando o comportamento clássico do Dock do macOS (pode ser
  desligada).
- **Aparência ajustável**: transparência do dock, tamanho dos ícones e três
  temas visuais — Aqua (clarinho), Escuro e Colorido.
- **Atalho global customizável**: por padrão `Ctrl + Shift + D` mostra/esconde
  o dock; grave outra combinação pelo painel.
- **Atalhos personalizáveis**: adicione nome + URL/caminho, com ícone
  personalizado opcional; reordene arrastando os ícones; restaure o conjunto
  padrão quando quiser.
- **Atalhos padrão**: Google, Arquivos, Mensagens (Google Messages), Música
  (Apple Music), Fotos e Ajustes, com ícones SVG próprios.
- **Exportar/importar configurações**: salve sua configuração em arquivo e
  restaure em outra máquina ou instalação.
- **Inicialização automática persistente**: a preferência fica salva em
  `config.json` na pasta de dados do aplicativo e é aplicada no Windows
  pelo item de login do sistema.
- **Instalador para Windows**: gera instalador NSIS (`.exe`) para x64 e
  ia32, com escolha da pasta de instalação e atalhos na área de trabalho e
  no menu Iniciar.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| [Electron](https://www.electronjs.org/) 31 | Aplicativo de desktop (processo principal e janela) |
| HTML5, CSS3 e JavaScript | Interface do dock e do painel |
| [electron-builder](https://www.electron.build/) 25 + NSIS | Empacotamento e instalador `.exe` |
| PowerShell | Scripts de build (`build.ps1`) e de publicação no Git (`git-init.ps1`) |
| Node.js / npm | Gerenciamento de dependências e scripts |

## Estrutura do projeto

```
AquaDock/
├── main.js          # Processo principal: janela, posição/multi-monitor, atalho global, config e auto-start (IPC)
├── app.js           # Renderer: dock, painel de ajustes, ícones, export/import
├── index.html       # Interface (dock + painel de configurações)
├── style.css        # Visual Aqua, temas e ampliação no hover
├── package.json     # Scripts e configuração do electron-builder
├── build.ps1        # Gera o instalador .exe (PowerShell)
├── git-init.ps1     # Inicializa o Git e sobe o projeto para o GitHub
└── .gitignore
```

## Requisitos

- **Windows** (o dock usa recursos do Windows, como o item de login para a
  inicialização automática, e o instalador é NSIS).
- **Node.js** com npm — apenas para executar em modo de desenvolvimento ou
  gerar o instalador. Baixe em https://nodejs.org.

## Executar em modo desenvolvimento

Clone o repositório e instale as dependências:

```powershell
git clone https://github.com/karniello/AquaDock.git
cd AquaDock
npm install
npm start
```

Atalho padrão: `Ctrl + Shift + D` mostra/esconde o dock (customizável no
painel).

## Gerar instalador .exe

```powershell
./build.ps1
```

O script verifica se o Node.js está instalado, roda `npm install` e gera o
instalador com o electron-builder. O instalador será gerado na pasta `dist/`.

Se preferir, também é possível gerar direto pelo npm:

```powershell
npm run dist
```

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
- Ícones personalizados são carregados de arquivos locais (`file:///`); ao
  exportar a configuração para outra máquina, os caminhos dos ícones
  precisam existir lá também.
- O renderer usa `nodeIntegration: true` e `contextIsolation: false`
  (necessário para o `ipcRenderer`/`shell` atuais). Para um app distribuído
  a terceiros, considere migrar para `contextBridge` com preload.
