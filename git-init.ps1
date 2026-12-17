# git-init.ps1
Write-Host "=== Aqua Dock - Inicializando Git ===" -ForegroundColor Cyan

# Verifica se está dentro da pasta aqua-dock
$currentFolder = Split-Path -Path (Get-Location).Path -Leaf
if ($currentFolder -ne "aqua-dock") {
    Write-Host "ERRO: Execute este script dentro da pasta aqua-dock" -ForegroundColor Red
    exit 1
}

# Cria .gitignore se não existir
if (-not (Test-Path ".gitignore")) {
    @"
node_modules/
dist/
.env
*.log
.DS_Store
Thumbs.db
"@ | Out-File -FilePath .gitignore -Encoding utf8
    Write-Host "Arquivo .gitignore criado." -ForegroundColor Green
}

# Inicializa git se necessário
if (-not (Test-Path ".git")) {
    git init
    Write-Host "Repositório git inicializado." -ForegroundColor Green
}

# Adiciona arquivos
git add .

# Commit inicial
$commitMsg = "feat: Aqua Dock inicial com inicialização automática no Windows"
git commit -m "$commitMsg" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "Commit realizado." -ForegroundColor Green
} else {
    Write-Host "Nada para commitar (já commitado?)." -ForegroundColor Yellow
}

# Pergunta a URL do repositório remoto
$repoUrl = Read-Host "Cole aqui a URL do seu repositório (ex: https://github.com/usuario/aqua-dock.git)"
if ($repoUrl) {
    git remote add origin $repoUrl 2>$null
    git branch -M main
    git push -u origin main
    if ($LASTEXITCODE -eq 0) {
        Write-Host "=== SUCESSO! Projeto subido para o Git ===" -ForegroundColor Green
    } else {
        Write-Host "ERRO ao fazer push. Verifique a URL e suas credenciais." -ForegroundColor Red
    }
} else {
    Write-Host "Nenhuma URL informada. Adicione o remote manualmente depois." -ForegroundColor Yellow
}
