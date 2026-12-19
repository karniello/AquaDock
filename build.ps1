# build.ps1
# AquaDock — dock estilo macOS/Aqua para Windows (Electron)
# Autor: Ápio Carniello e Silva
# Empresa: Marion
# Script de build local do instalador (.exe) no Windows.
Write-Host "=== Aqua Dock - Build do .exe ===" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERRO: Node.js não encontrado. Instale em https://nodejs.org" -ForegroundColor Red
    exit 1
}

Write-Host "Instalando dependências..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERRO ao instalar dependências." -ForegroundColor Red
    exit 1
}

Write-Host "Gerando executável (.exe) com electron-builder..." -ForegroundColor Yellow
npm run dist

if ($LASTEXITCODE -eq 0) {
    Write-Host "=== SUCESSO! ===" -ForegroundColor Green
    Write-Host "Seu instalador está em: dist/" -ForegroundColor Green
    Get-ChildItem -Path "dist" -Name
} else {
    Write-Host "ERRO ao gerar o executável." -ForegroundColor Red
    exit 1
}
