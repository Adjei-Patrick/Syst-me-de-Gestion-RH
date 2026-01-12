# Script de test de connexion
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  TEST DE CONNEXION - AGROCI RH" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "📋 COMPTES DISPONIBLES:`n" -ForegroundColor Yellow

Write-Host "1️⃣  ADMIN" -ForegroundColor Green
Write-Host "   Email: admin@agroci.com" -ForegroundColor White
Write-Host "   Mot de passe: admin123`n" -ForegroundColor White

Write-Host "2️⃣  EMPLOYE" -ForegroundColor Blue
Write-Host "   Email: employe@agroci.com" -ForegroundColor White
Write-Host "   Mot de passe: employe123`n" -ForegroundColor White

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LANCEMENT DU FRONTEND" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "✓ Backend doit être lancé (port 5000)" -ForegroundColor Gray
Write-Host "✓ Frontend va s'ouvrir sur http://localhost:3000`n" -ForegroundColor Gray

Write-Host "Appuyez sur CTRL+C pour arrêter`n" -ForegroundColor Yellow

# Vérifier si le backend est lancé
$backendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -Method GET -ErrorAction SilentlyContinue -TimeoutSec 2
    if ($response.StatusCode -eq 200) {
        $backendRunning = $true
        Write-Host "✅ Backend détecté sur le port 5000`n" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Backend non détecté!" -ForegroundColor Red
    Write-Host "   Lancez d'abord: cd backend && npm run dev`n" -ForegroundColor Yellow
}

if ($backendRunning) {
    Write-Host "Ouverture du navigateur...`n" -ForegroundColor Cyan
    Start-Process "http://localhost:3000"
}

# Lancer le frontend
cd frontend
npm run dev






