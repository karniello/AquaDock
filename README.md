# Aqua Dock

Dock estilo macOS/Aqua para Windows com inicialização automática.

O **Aqua Dock** é um aplicativo de desktop feito em Electron que coloca uma
barra de atalhos flutuante — no estilo do Dock do macOS, com visual "Aqua"
translúcido e efeito de vidro — na parte inferior da tela do Windows. Com um
clique você abre seus sites e aplicativos favoritos; com um atalho global,
mostra ou esconde o dock quando quiser.

## Funcionalidades

- **Dock flutuante e translúcido**: janela sem bordas, transparente, sempre
  no topo e fora da barra de tarefas, posicionada centralizada na parte
  inferior da tela principal, com efeito de vidro (`backdrop-filter: blur`).
- **Ampliação de ícones no hover**: ao passar o mouse, o ícone cresce e se
  eleva, imitando o comportamento clássico do Dock do macOS.
- **Atalhos padrão**: Google, Arquivos, Mensagens (Google Messages), Música
  (Apple Music), Fotos e Ajustes, com ícones SVG próprios.
- **Abrir com um clique**: atalhos com URL são abertos no navegador padrão
  do sistema.
- **Reordenar arrastando**: arraste um ícone sobre outro para mudar a ordem
  dos atalhos no dock.
- **Atalho global**: `Ctrl + Shift + D` mostra/esconde o dock de qualquer
  lugar do Windows.
- **Painel de ajustes** (ícone `⋮` no topo do dock):
  - adicionar atalhos personalizados (nome + URL ou caminho);
  - restaurar os atalhos padrão;
  - ligar/desligar a ampliação dos ícones no hover;
  - ativar a **inicialização automática com o Windows**.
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
> em `assets/icon.ico`. Se a pasta `assets/` não existir no seu clone, crie-a
> e coloque o ícone antes de gerar o instalador.

## Como usar

1. **Abrir um atalho**: clique no ícone desejado no dock. Atalhos com URL
   abrem no navegador padrão.
2. **Mostrar/esconder o dock**: pressione `Ctrl + Shift + D` em qualquer
   lugar do Windows.
3. **Reordenar atalhos**: arraste um ícone e solte sobre a posição desejada.
4. **Abrir o painel de ajustes**: clique no ícone `⋮` no topo do dock.
5. **Adicionar um atalho**: no painel, preencha **Nome do app** e **URL ou
   caminho** e clique em **Adicionar**.
6. **Restaurar o padrão**: no painel, clique em **Restaurar padrão** para
   voltar aos seis atalhos originais.

### Inicialização automática

Abra o painel (ícone ⋮) e marque "Iniciar automaticamente com o Windows".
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
│                      # atalho global e inicialização automática (IPC)
├── app.js             # Lógica da interface: ícones, clique, arrastar e
│                      # soltar, painel de ajustes e atalhos personalizados
├── index.html         # Estrutura da página do dock e do painel
├── style.css          # Visual Aqua: vidro translúcido, hover e painel
├── package.json       # Metadados, scripts e configuração do electron-builder
├── package-lock.json  # Versões exatas das dependências
├── build.ps1          # Script PowerShell para gerar o instalador .exe
├── git-init.ps1       # Script PowerShell para inicializar e subir o Git
├── .gitignore         # Arquivos ignorados pelo Git (node_modules, dist…)
└── README.md          # Este arquivo
```

### Como funciona por dentro

- **`main.js`** cria a janela do dock (900 × 160 px, transparente, sem
  moldura, sempre no topo e oculta da barra de tarefas), centraliza na
  parte inferior da área útil da tela principal, registra o atalho global
  `Ctrl + Shift + D` e responde às chamadas de inicialização automática
  (`get-auto-start` / `set-auto-start`), salvando a preferência em
  `config.json` na pasta de dados do usuário do aplicativo.
- **`app.js`** desenha os ícones (SVGs embutidos), abre as URLs com
  `shell.openExternal`, permite reordenar por arrastar e soltar e controla
  o painel de ajustes, incluindo adicionar atalhos e ligar/desligar a
  inicialização automática via IPC.
- **`style.css`** define o visual: fundo branco translúcido com desfoque,
  cantos arredondados, sombras suaves e a ampliação dos ícones no hover.

## Subir para o Git

```powershell
.\git-init.ps1
```

O script deve ser executado dentro da pasta do projeto: ele cria o
`.gitignore` se necessário, inicializa o repositório, faz o commit inicial,
pede a URL do repositório remoto e envia o código para a branch `main`.

## Observações e limitações atuais

- Os atalhos padrão **Arquivos**, **Fotos** e **Ajustes** usam o caminho
  simulado `.` e, por enquanto, apenas exibem um aviso ao clicar. Para
  abrir algo de verdade, adicione atalhos com URLs pelo painel.
- Atalhos adicionados pelo painel usam o ícone de pasta e a lista de
  atalhos **não é salva entre sessões** — ao fechar e reabrir, o dock volta
  aos atalhos padrão. A única preferência persistente hoje é a
  inicialização automática.
- A janela do dock tem tamanho fixo (900 × 160 px) e é posicionada na tela
  principal.

## Licença

Projeto pessoal, ainda sem licença definida neste repositório.
