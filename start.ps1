# ====================================================================
# Script de Démarrage Rapide - Système AGROCI RH
# ====================================================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Démarrage AGROCI RH System" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

$projectRoot = $PSScriptRoot

# Vérifier que l'installation est faite
Write-Host "Vérification de l'installation..." -ForegroundColor Cyan

$checks = @{
    "backend/node_modules" = Test-Path "$projectRoot\backend\node_modules"
    "frontend/node_modules" = Test-Path "$projectRoot\frontend\node_modules"
    "backend/.env" = Test-Path "$projectRoot\backend\.env"
    "frontend/.env" = Test-Path "$projectRoot\frontend\.env"
}

$allOk = $true
foreach ($check in $checks.GetEnumerator()) {
    if ($check.Value) {
        Write-Host "  ✓ $($check.Key)" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $($check.Key) MANQUE" -ForegroundColor Red
        $allOk = $false
    }
}

if (-not $allOk) {
    Write-Host ""
    Write-Host "⚠️  Installation incomplète. Exécutez d'abord:" -ForegroundColor Yellow
    Write-Host "   .\setup.ps1" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "✓ Installation OK" -ForegroundColor Green
Write-Host ""
Write-Host "Démarrage des serveurs..." -ForegroundColor Cyan
Write-Host "  (CTRL+C dans chaque fenêtre pour arrêter)" -ForegroundColor Gray
Write-Host ""

# Démarrer le backend
Write-Host "1. Démarrage du Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'BACKEND AGROCI RH' -ForegroundColor Green; cd '$projectRoot\backend'; npm run dev"

Start-Sleep -Seconds 3

# Démarrer le frontend
Write-Host "2. Démarrage du Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'FRONTEND AGROCI RH' -ForegroundColor Green; cd '$projectRoot\frontend'; npm run dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✓ Serveurs démarrés!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Attendez quelques secondes pour l'initialisation..." -ForegroundColor Cyan
Write-Host ""
Write-Host "📱 Accès à l'application:" -ForegroundColor White
Write-Host "   Frontend: " -NoNewline -ForegroundColor Gray
Write-Host "http://localhost:3000" -ForegroundColor Green
Write-Host "   Backend:  " -NoNewline -ForegroundColor Gray
Write-Host "http://localhost:5000" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Les serveurs tournent dans les fenêtres séparées" -ForegroundColor Cyan
Write-Host "   Fermez les fenêtres pour arrêter les serveurs" -ForegroundColor Gray
Write-Host ""
Write-Host "🎉 Bon développement!" -ForegroundColor Green
Write-Host ""

# Ouvrir le navigateur après 5 secondes
Start-Sleep -Seconds 5
Start-Process "http://localhost:3000"

