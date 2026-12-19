# Aqua Dock

Dock estilo macOS/Aqua para Windows com inicialização automática.

O **Aqua Dock** é um aplicativo de desktop feito em Electron que coloca uma
barra de atalhos flutuante — no estilo do Dock do macOS, com visual "Aqua"
translúcido e efeito de vidro — na tela do Windows. Com um clique você abre
seus sites e aplicativos favoritos; com um atalho global, mostra ou esconde
o dock quando quiser. Todas as preferências (atalhos, tema, posição,
transparência etc.) ficam salvas e são reaplicadas a cada abertura.

## Funcionalidades

- **Dock flutuante e translúcido**: janela sem bordas, transparente, fora
  da barra de tarefas, com efeito de vidro (`backdrop-filter: blur`).
- **Posição configurável**: embaixo, em cima, à esquerda ou à direita da
  tela.
- **Temas visuais**: Aqua (clarinho), Escuro e Colorido.
- **Transparência ajustável**: controle deslizante de 10% a 100%.
- **Tamanho dos ícones ajustável**: de 32 px a 128 px.
- **Ampliação no hover**: os ícones crescem ao passar o mouse, imitando o
  comportamento clássico do Dock do macOS (pode ser desligada).
- **Sempre no topo** e **ocultar automaticamente** (o dock some e reaparece
  ao passar o mouse) configuráveis.
- **Atalho global**: `Ctrl + Shift + D` mostra/esconde o dock de qualquer
  lugar do Windows.
- **Atalhos personalizáveis**: adicione nome + URL/caminho pelo painel,
  reordene arrastando os ícones e restaure o conjunto padrão quando quiser.
  Atalhos padrão: Google, Arquivos, Mensagens (Google Messages), Música
  (Apple Music), Fotos e Ajustes, com ícones SVG embutidos.
- **Tudo persistente**: atalhos e configurações são salvos em `config.json`
  na pasta de dados do aplicativo e recarregados ao abrir.
- **Inicialização automática**: opção "Iniciar com o Windows" no painel; a
  preferência é aplicada pelo item de login do Windows.
- **Restaurar padrões**: botões separados para restaurar os atalhos padrão
  e as configurações padrão.
- **Instalador para Windows**: gera instalador NSIS (`.exe`) para x64 e
  ia32, com escolha da pasta de instalação e atalhos na área de trabalho e
  no menu Iniciar.

## Configurações

As preferências ficam em `config.json`, na pasta de dados do usuário do
aplicativo (a pasta `userData` do Electron). Valores padrão:

| Configuração | Padrão | Descrição |
| --- | --- | --- |
| `opacity` | `85` | Transparência da janela do dock (10–100) |
| `position` | `"bottom"` | `bottom`, `top`, `left` ou `right` |
| `theme` | `"aqua"` | `aqua`, `dark` ou `colorful` |
| `iconSize` | `64` | Tamanho dos ícones em px (32–128) |
| `alwaysOnTop` | `true` | Manter o dock sempre no topo |
| `magnification` | `true` | Ampliar ícones no hover |
| `autoStart` | `false` | Iniciar automaticamente com o Windows |
| `autoHide` | `false` | Ocultar o dock até passar o mouse |
| `dockWidth` / `dockHeight` | `900` / `160` | Tamanho da janela do dock |
| `apps` | conjunto padrão | Lista de atalhos do dock |

Mudanças de transparência e "sempre no topo" são aplicadas na hora;
mudanças de posição ou tamanho recriam a janela na nova configuração.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| [Electron](https://www.electronjs.org/) 31 | Aplicativo de desktop (processo principal e janela) |
| HTML5, CSS3 e JavaScript | Interface do dock e do painel de ajustes |
| [electron-builder](https://www.electron.build/) 25 + NSIS | Empacotamento e instalador `.exe` |
| PowerShell | Scripts de build (`build.ps1`) e de publicação no Git (`git-init.ps1`) |
| Node.js / npm | Gerenciamento de dependências e scripts |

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

Atalho: `Ctrl + Shift + D` mostra/esconde o dock.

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

> **Observação:** a configuração de build no `package.json` espera um ícone
> O ícone do instalador fica em `assets/icon.ico` (16–256 px), com o
> `assets/icon.png` (1024 px) como fonte editável.

## Como usar

1. **Abrir um atalho**: clique no ícone desejado no dock. Atalhos com URL
   abrem no navegador padrão.
2. **Mostrar/esconder o dock**: pressione `Ctrl + Shift + D` em qualquer
   lugar do Windows.
3. **Reordenar atalhos**: arraste um ícone e solte sobre a posição desejada
   (a nova ordem fica salva).
4. **Abrir o painel de ajustes**: clique no ícone `⋮` no topo do dock.
5. **Personalizar**: ajuste transparência, posição, tema, tamanho dos
   ícones e as opções de comportamento; tudo é salvo automaticamente.
6. **Adicionar um atalho**: no painel, preencha **Nome do app** e **URL ou
   caminho** e clique em **Adicionar**.
7. **Restaurar padrões**: use **Restaurar atalhos padrão** ou **Restaurar
   configurações padrão** no painel.

### Inicialização automática

Abra as Configurações (botão ⋮ da barra, clique direito na barra ou menu
da bandeja), aba Comportamento, e marque "Iniciar com o Windows".
A escolha fica salva e o Aqua Dock passa a abrir junto com o Windows; para
desativar, desmarque a mesma opção.

## Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm start` | Executa o Aqua Dock em modo de desenvolvimento (`electron .`) |
| `npm run pack` | Gera a pasta do aplicativo empacotado, sem instalador |
| `npm run dist` | Gera o instalador `.exe` (NSIS) na pasta `dist/` |
| `./build.ps1` | Atalho completo de build: verifica o Node.js, instala dependências e gera o instalador |
| `.\git-init.ps1` | Inicializa o Git local e publica o projeto (ver abaixo) |

## Estrutura do projeto

```
AquaDock/
├── main.js            # Processo principal do Electron: janela do dock,
│                      # atalho global, configurações e auto-start (IPC)
├── app.js             # Lógica da interface: ícones, clique, arrastar e
│                      # soltar, painel de ajustes e atalhos personalizados
├── index.html         # Estrutura da página do dock e do painel
├── style.css          # Visual Aqua, temas, posições e ampliação no hover
├── package.json       # Metadados, scripts e configuração do electron-builder
├── package-lock.json  # Versões exatas das dependências
├── build.ps1          # Script PowerShell para gerar o instalador .exe
├── git-init.ps1       # Script PowerShell para inicializar e subir o Git
├── .gitignore         # Arquivos ignorados pelo Git (node_modules, dist…)
└── README.md          # Este arquivo
```

### Como funciona por dentro

- **`main.js`** lê e salva o `config.json`, cria a janela do dock
  (transparente, sem moldura, oculta da barra de tarefas) na posição e no
  tamanho configurados, registra o atalho global `Ctrl + Shift + D` e
  responde às chamadas IPC `get-config`, `set-config` e `reset-config`,
  aplicando transparência, "sempre no topo" e o item de login do Windows.
- **`app.js`** desenha os ícones (SVGs embutidos, com suporte a ícone
  personalizado por arquivo), abre as URLs com `shell.openExternal`,
  permite reordenar por arrastar e soltar e controla o painel de ajustes,
  salvando cada mudança via IPC.
- **`style.css`** define o visual: fundo translúcido com desfoque, cantos
  arredondados, sombras suaves, os três temas, as quatro posições e a
  ampliação dos ícones no hover.

## Subir para o Git

```powershell
.\git-init.ps1
```

O script deve ser executado dentro da pasta do projeto: ele cria o
`.gitignore` se necessário, inicializa o repositório, faz o commit inicial,
pede a URL do repositório remoto e envia o código para a branch `main`.

## Versões

O histórico de versões fica no [CHANGELOG.md](CHANGELOG.md). Versão atual:
**v1.2.2** — marcas de autoria no código e nos metadados (sem mudança de
comportamento), sobre a v1.2.1: janela de Configurações própria com abas
(aparência, atalhos e ícones, comportamento, backup), barra com tamanho
dinâmico e arrastar arquivos para criar atalhos.

## Observações

- Os atalhos padrão "Arquivos", "Fotos" e "Ajustes" usam caminho local
  simulado (`url: '.'`) e exibem um aviso ao clicar; troque-os por caminhos
  reais pelo painel ou direto na lista `apps` em `app.js`. Caminhos do
  Windows (`C:\...`) e URLs abrem de verdade.
- Ícones personalizados são carregados de arquivos locais (`file:///`); ao
  exportar a configuração para outra máquina, os caminhos dos ícones
  precisam existir lá também.
- O renderer usa `nodeIntegration: true` e `contextIsolation: false`
  (necessário para o `ipcRenderer`/`shell` atuais). Para um app distribuído
  a terceiros, considere migrar para `contextBridge` com preload.

## Autor

Ápio Carniello e Silva — Marion
