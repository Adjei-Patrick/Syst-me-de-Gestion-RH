# Script de redémarrage complet du projet AGROCI RH
# À exécuter depuis le répertoire racine du projet

Write-Host "`n════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🔄 REDÉMARRAGE COMPLET - AGROCI RH" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Étape 1 : Arrêter tous les processus Node.js
Write-Host "🛑 Étape 1/5 : Arrêt de tous les processus Node.js..." -ForegroundColor Yellow
Get-Process | Where-Object { $_.ProcessName -like "*node*" } | Stop-Process -Force -ErrorAction SilentlyContinue
Write-Host "   ✅ Terminé`n" -ForegroundColor Green
Start-Sleep -Seconds 2

# Étape 2 : Migration Prisma
Write-Host "📊 Étape 2/5 : Migration Prisma..." -ForegroundColor Yellow
Set-Location backend
npx prisma migrate dev --name add-service-manager-hierarchy
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Migration réussie`n" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Migration ignorée ou déjà appliquée`n" -ForegroundColor Yellow
}
Start-Sleep -Seconds 2

# Étape 3 : Génération du client Prisma
Write-Host "🔧 Étape 3/5 : Génération du client Prisma..." -ForegroundColor Yellow
npx prisma generate
Write-Host "   ✅ Client généré`n" -ForegroundColor Green
Start-Sleep -Seconds 2

# Étape 4 : Démarrage du backend
Write-Host "🚀 Étape 4/5 : Démarrage du backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev" -WindowStyle Normal
Write-Host "   ✅ Backend démarré dans une nouvelle fenêtre`n" -ForegroundColor Green
Start-Sleep -Seconds 5

# Étape 5 : Démarrage du frontend
Write-Host "🚀 Étape 5/5 : Démarrage du frontend..." -ForegroundColor Yellow
Set-Location ..\frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev" -WindowStyle Normal
Write-Host "   ✅ Frontend démarré dans une nouvelle fenêtre`n" -ForegroundColor Green

# Retour au répertoire racine
Set-Location ..

Write-Host "`n════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ✅ REDÉMARRAGE TERMINÉ !" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "📝 Prochaines étapes :" -ForegroundColor Yellow
Write-Host "   1. Attendez 10-15 secondes que les serveurs démarrent" -ForegroundColor White
Write-Host "   2. Backend : http://localhost:5000" -ForegroundColor White
Write-Host "   3. Frontend : http://localhost:3000" -ForegroundColor White
Write-Host "   4. Rechargez la page /hr/create-user`n" -ForegroundColor White

Write-Host "⚠️  Si les dropdowns sont toujours vides :" -ForegroundColor Yellow
Write-Host "   • Ouvrez la console du navigateur (F12)" -ForegroundColor White
Write-Host "   • Vérifiez les erreurs dans les fenêtres backend/frontend`n" -ForegroundColor White

Read-Host "Appuyez sur Entrée pour fermer"

