# ============================================
# SCRIPT DE CORRECTION - ERREUR HIÉRARCHIE
# ============================================

Write-Host "`n╔════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   🔧 CORRECTION ERREUR HIERARCHY.CREATE()   ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Étape 1 : Migration Prisma
Write-Host "📋 Étape 1/3 : Migration Prisma..." -ForegroundColor Yellow
cd backend
npx prisma migrate dev --name make-hierarchy-optional --skip-seed

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Erreur lors de la migration Prisma" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Migration Prisma terminée !`n" -ForegroundColor Green

# Étape 2 : Générer le client Prisma
Write-Host "📋 Étape 2/3 : Génération du client Prisma..." -ForegroundColor Yellow
npx prisma generate

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Erreur lors de la génération du client" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Client Prisma généré !`n" -ForegroundColor Green

# Étape 3 : Redémarrage du backend
Write-Host "📋 Étape 3/3 : Recherche du processus backend..." -ForegroundColor Yellow

# Trouver et tuer le processus Node.js sur le port 5000
$process = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -First 1

if ($process) {
    Write-Host "   🔍 Processus trouvé (PID: $process)" -ForegroundColor Cyan
    Stop-Process -Id $process -Force
    Write-Host "   ✅ Processus backend arrêté" -ForegroundColor Green
    Start-Sleep -Seconds 2
} else {
    Write-Host "   ℹ️  Aucun processus backend en cours" -ForegroundColor Gray
}

Write-Host "`n   🚀 Démarrage du backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host '`n🚀 BACKEND EN COURS...' -ForegroundColor Green; npm run dev" -WindowStyle Normal

Write-Host "   ✅ Backend redémarré en arrière-plan !`n" -ForegroundColor Green

# Résumé
Write-Host "`n╔════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║            ✅ CORRECTION TERMINÉE !          ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "📋 MODIFICATIONS APPLIQUÉES :" -ForegroundColor Yellow
Write-Host "   ✅ superieurDirectId     : String  → String?" -ForegroundColor White
Write-Host "   ✅ directeurDepartementId: String  → String?" -ForegroundColor White
Write-Host "   ✅ Logique de création améliorée" -ForegroundColor White
Write-Host "   ✅ Backend redémarré avec nouveau schéma`n" -ForegroundColor White

Write-Host "🎯 TESTEZ MAINTENANT :" -ForegroundColor Yellow
Write-Host "   1. Attendez 10 secondes (démarrage backend)" -ForegroundColor Cyan
Write-Host "   2. Allez sur http://localhost:3000/hr/create-user" -ForegroundColor Cyan
Write-Host "   3. Remplissez le formulaire et créez un utilisateur" -ForegroundColor Cyan
Write-Host "   4. ✅ Ça devrait fonctionner !`n" -ForegroundColor Cyan

cd ..

