# Changelog — Aqua Dock

Todas as mudanças relevantes do Aqua Dock são registradas aqui, por versão.

## v1.2.2 — 2026-12-19

### Alterado

- Marcas de autoria no código-fonte e nos metadados do projeto:
  cabeçalhos de autoria nos arquivos principais, campo `author` no
  `package.json` e seção Autor no README (Ápio Carniello e Silva —
  Marion). Apenas comentários e metadados; nenhum comportamento do
  app foi alterado.

## v1.2.1 — 2026-12-17

### Corrigido

- Instalador e executável agora usam o ícone do AquaDock
  (`assets/icon.ico`): o build da v1.2.0 compilava a partir da tag
  anterior ao upload do ícone e saía com o ícone padrão do Electron.
- CI: electron-builder roda com `--publish never`; o anexo do instalador
  à release é feito pelo passo `gh release upload` (a tentativa de
  publicação automática sem `GH_TOKEN` derrubava o job).

## v1.2.0 — 2026-12-16

Correção do problema "abro o app e não consigo configurar nada": o painel
de configurações vivia dentro da janela da barra (160 px de altura) e
ficava cortado/inacessível.

### Adicionado

- **Janela de Configurações própria** (560×680, com abas): Aparência
  (tema, transparência, tamanho dos ícones, posição, monitor), Atalhos e
  ícones (lista editável, seletor de ícones SVG, imagem personalizada),
  Comportamento (topo, auto-hide, auto-start, iniciar oculto, atalho
  global) e Backup (exportar/importar/restaurar).
- Abrir as configurações pelo botão ⋮ da barra, pelo clique direito na
  barra, pelo menu da bandeja — e automaticamente na primeira execução.
- **Arrastar arquivos/pastas para a barra** cria atalhos automaticamente.
- **Barra com tamanho dinâmico**: a janela acompanha a quantidade e o
  tamanho dos ícones e a orientação (horizontal ou vertical nas laterais).

### Alterado

- O painel embutido na janela da barra foi removido; `index.html`/`app.js`
  agora cuidam só da barra, e `settings.html`/`settings.js` das
  configurações. Mudanças salvam na hora e a barra atualiza ao vivo
  (broadcast `config-updated`).

## v1.1.0 — 2026-12-16

Versão de completude e correções: os recursos previstos no código foram
ligados de ponta a ponta e os problemas encontrados na revisão foram
corrigidos.

### Adicionado

- **Bandeja do sistema (tray)**: ícone na bandeja com menu
  Mostrar/Ocultar, Configurações e Sair; clique no ícone alterna o dock.
  O app continua rodando ao fechar a janela; sair é pelo menu da bandeja.
- **Exportar/importar configurações**: botões no painel geram/baixam
  `aqua-dock-config.json` e restauram uma configuração salva (handlers
  `export-config`/`import-config` no processo principal, com validação).
- **Multi-monitor de verdade**: o seletor lista os monitores reais
  (`get-monitors` via `screen.getAllDisplays()`) e o dock é posicionado na
  área de trabalho do monitor escolhido, nas 4 posições.
- **Atalho global customizável funcionando**: gravar uma nova combinação no
  painel re-registra o atalho no sistema (com fallback para
  `Ctrl + Shift + D` se a combinação falhar).
- **Ícone personalizado ao adicionar atalho**: campo de arquivo no painel;
  o caminho é salvo e exibido no dock e na lista de atalhos.
- **Iniciar oculto**: opção no painel para o dock começar escondido
  (mostrar pelo atalho ou pela bandeja).
- **Abrir caminhos locais**: atalhos com caminho do Windows
  (`C:\...`, `\\servidor\...`) abrem de verdade via `shell.openPath`.
- Elementos que faltavam no `index.html`: seletor de monitor, campo de
  atalho, lista de atalhos com remoção, botões de backup e botão
  "Fechar painel".

### Corrigido

- Primeira execução sem `config.json` carregava configuração vazia
  (opacidade `NaN`, dock sem atalhos): agora os padrões são aplicados.
- Qualquer salvamento recriava a janela (o dock piscava/reabria ao mexer
  nos sliders): a janela só é recriada quando posição, monitor ou tamanho
  mudam de fato, e os sliders salvam com debounce de 300 ms.
- Fechar a janela encerrava o app mesmo durante a recriação da janela:
  recriação segura com flag de saída.
- `formatShortcut` só formatava o primeiro `+` e quebrava sem atalho
  definido.
- `saveConfig` quebrava se nenhum radio de posição/tema estivesse marcado
  (ex.: após importar configuração inválida): agora usa fallback.
- Caminhos de ícone personalizado com `\` quebravam a URL `file:///`:
  normalizados para `/`.
- Restaurar configurações padrão agora também restaura atalhos, atalho
  global e monitor.

## v1.0.0 — 2026-12-16

- Versão inicial: dock flutuante estilo macOS/Aqua em Electron, atalhos
  clicáveis e reordenáveis, ampliação no hover, painel de ajustes
  (transparência, posição, tamanho de ícones, temas, auto-hide) e
  inicialização automática com o Windows.
- Configurações avançadas: temas Aqua/Escuro/Colorido, posição nas 4
  bordas, persistência em `config.json` e instalador NSIS via
  electron-builder.
