# Script pour réparer les dropdowns vides
# Exécutez ce script depuis le répertoire racine du projet

Write-Host "`n════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🔧 RÉPARATION DES DROPDOWNS VIDES" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Aller dans le backend
Set-Location backend

# Étape 1 : Créer/Mettre à jour les données de base
Write-Host "📊 Étape 1/2 : Création des données de base (rôles, positions, users)..." -ForegroundColor Yellow
Write-Host "   Cette opération peut prendre 10-20 secondes...`n" -ForegroundColor Gray

node seed-complete.js

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n   ✅ Données créées avec succès !`n" -ForegroundColor Green
} else {
    Write-Host "`n   ⚠️  Une erreur s'est produite. Vérifiez les logs ci-dessus.`n" -ForegroundColor Red
    Read-Host "Appuyez sur Entrée pour continuer quand même"
}

Start-Sleep -Seconds 2

# Étape 2 : Redémarrer le backend
Write-Host "🔄 Étape 2/2 : Redémarrage du backend..." -ForegroundColor Yellow

# Arrêter les processus Node existants
Get-Process | Where-Object { $_.ProcessName -like "*node*" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Démarrer le backend dans une nouvelle fenêtre
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'Backend AGROCI RH' -ForegroundColor Green; npm run dev" -WindowStyle Normal

Write-Host "   ✅ Backend redémarré`n" -ForegroundColor Green

# Retour au répertoire racine
Set-Location ..

Write-Host "`n════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ✅ RÉPARATION TERMINÉE !" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "📝 Prochaines étapes :" -ForegroundColor Yellow
Write-Host "   1. Attendez 5-10 secondes que le backend démarre" -ForegroundColor White
Write-Host "   2. Allez sur : http://localhost:3000/hr/create-user" -ForegroundColor White
Write-Host "   3. Rechargez la page (F5)" -ForegroundColor White
Write-Host "   4. Les dropdowns devraient maintenant afficher des options`n" -ForegroundColor White

Write-Host "💡 Comptes de test créés :" -ForegroundColor Cyan
Write-Host "   • Admin : admin@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • RH : rh@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • Manager : manager@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • Directeur : directeur@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • Employé : employe@agroci.com / Password123!`n" -ForegroundColor Gray

Write-Host "⚠️  Si les dropdowns sont toujours vides :" -ForegroundColor Yellow
Write-Host "   • Vérifiez que vous êtes connecté en tant que RH ou Admin" -ForegroundColor White
Write-Host "   • Ouvrez la console du navigateur (F12) et cherchez les erreurs" -ForegroundColor White
Write-Host "   • Envoyez-moi les erreurs affichées en rouge`n" -ForegroundColor White

Read-Host "Appuyez sur Entrée pour fermer"

