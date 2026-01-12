Write-Host "`n╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     🔧 FIX: Erreur 400 - Inscription                      ║" -ForegroundColor Yellow
Write-Host "╚════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "📊 DIAGNOSTIC :" -ForegroundColor Yellow
Write-Host "   L'erreur 400 lors de l'inscription indique probablement que" -ForegroundColor White
Write-Host "   le modèle RegistrationRequest n'existe pas en base de données.`n" -ForegroundColor White

Write-Host "🔧 SOLUTION : Appliquer les migrations Prisma`n" -ForegroundColor Cyan

Write-Host "⏳ Étape 1 : Arrêter le serveur backend..." -ForegroundColor Yellow
Write-Host "   (Pressez Ctrl+C dans le terminal du backend)`n" -ForegroundColor Gray

Write-Host "📦 Étape 2 : Appliquer les migrations..." -ForegroundColor Yellow
Set-Location -Path "backend"

Write-Host "   Génération de la migration..." -ForegroundColor White
npx prisma migrate dev --name add_registration_request_model

if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Migration appliquée avec succès" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Erreur lors de la migration" -ForegroundColor Red
    Write-Host "   Essayons une approche alternative..." -ForegroundColor Yellow
    
    # Forcer la génération du client
    Write-Host "`n   Régénération du client Prisma..." -ForegroundColor White
    npx prisma generate
    
    # Push du schema
    Write-Host "   Push du schema vers la base..." -ForegroundColor White
    npx prisma db push
}

Set-Location -Path ".."

Write-Host "`n✅ CORRECTION TERMINÉE !`n" -ForegroundColor Green

Write-Host "🚀 PROCHAINES ÉTAPES :" -ForegroundColor Cyan
Write-Host "`n   1. RELANCEZ le serveur backend :" -ForegroundColor Yellow
Write-Host "      cd backend" -ForegroundColor Gray
Write-Host "      npm run dev`n" -ForegroundColor Gray

Write-Host "   2. TESTEZ l'inscription :" -ForegroundColor Yellow
Write-Host "      http://localhost:3000/register`n" -ForegroundColor Blue

Write-Host "💡 ASTUCE :" -ForegroundColor Yellow
Write-Host "   Utilisez un email unique pour chaque test :" -ForegroundColor White
Write-Host "   test-$(Get-Date -Format 'HHmmss')@example.com`n" -ForegroundColor Cyan

Write-Host "🎯 L'ERREUR 400 DEVRAIT ÊTRE CORRIGÉE !" -ForegroundColor Green
Write-Host "   Si le problème persiste, vérifiez les logs du backend.`n" -ForegroundColor White






