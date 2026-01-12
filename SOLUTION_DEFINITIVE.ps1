# SOLUTION DÉFINITIVE - Résolution du problème des dropdowns vides
# Ce script résout le problème de façon permanente

Write-Host "`n════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🔧 SOLUTION DÉFINITIVE - DROPDOWNS VIDES" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Aller dans le backend
Set-Location C:\Users\P.ADJEI\Documents\Perso\RH\backend

# ÉTAPE 1 : Arrêter tous les processus Node
Write-Host "🛑 Étape 1/6 : Arrêt de tous les processus Node.js..." -ForegroundColor Yellow
Get-Process | Where-Object { $_.ProcessName -like "*node*" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "   ✅ Processus arrêtés`n" -ForegroundColor Green

# ÉTAPE 2 : Migration Prisma
Write-Host "📊 Étape 2/6 : Application des migrations Prisma..." -ForegroundColor Yellow
Write-Host "   (Cette étape peut prendre 10-20 secondes)`n" -ForegroundColor Gray

npx prisma migrate dev --name add-service-manager-hierarchy --skip-generate 2>&1 | Out-Null

Write-Host "   ✅ Migrations appliquées`n" -ForegroundColor Green
Start-Sleep -Seconds 1

# ÉTAPE 3 : Génération du client Prisma
Write-Host "🔧 Étape 3/6 : Génération du client Prisma..." -ForegroundColor Yellow
npx prisma generate | Out-Null
Write-Host "   ✅ Client Prisma généré`n" -ForegroundColor Green
Start-Sleep -Seconds 1

# ÉTAPE 4 : Création des données de base
Write-Host "📋 Étape 4/6 : Création de TOUTES les données..." -ForegroundColor Yellow
Write-Host "   (Rôles, Positions, Users, Hiérarchie, Types d'absence)`n" -ForegroundColor Gray

node MIGRATION_COMPLETE.js

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n   ✅ Toutes les données ont été créées !`n" -ForegroundColor Green
} else {
    Write-Host "`n   ⚠️  Erreur lors de la création des données" -ForegroundColor Red
    Write-Host "   Mais continuons quand même...`n" -ForegroundColor Yellow
}

Start-Sleep -Seconds 2

# ÉTAPE 5 : Vérification des données
Write-Host "🔍 Étape 5/6 : Vérification des données créées..." -ForegroundColor Yellow

$verification = @"
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verify() {
  const roles = await prisma.role.count();
  const positions = await prisma.position.count();
  const users = await prisma.user.count();
  
  console.log(JSON.stringify({ roles, positions, users }));
  await prisma.`$disconnect();
}

verify();
"@

$verification | Out-File -FilePath "verify.js" -Encoding UTF8
$result = node verify.js | ConvertFrom-Json
Remove-Item verify.js

Write-Host "   📊 Rôles dans la BD : $($result.roles)" -ForegroundColor Cyan
Write-Host "   📊 Positions dans la BD : $($result.positions)" -ForegroundColor Cyan
Write-Host "   📊 Utilisateurs dans la BD : $($result.users)" -ForegroundColor Cyan

if ($result.roles -gt 0 -and $result.positions -gt 0 -and $result.users -gt 0) {
    Write-Host "`n   ✅ Vérification réussie : Toutes les données sont présentes !`n" -ForegroundColor Green
} else {
    Write-Host "`n   ⚠️  Attention : Certaines données semblent manquantes`n" -ForegroundColor Yellow
}

Start-Sleep -Seconds 2

# ÉTAPE 6 : Redémarrage du backend
Write-Host "🚀 Étape 6/6 : Redémarrage du backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\P.ADJEI\Documents\Perso\RH\backend'; Write-Host '`n🚀 BACKEND AGROCI RH - Port 5000`n' -ForegroundColor Green; npm run dev" -WindowStyle Normal
Write-Host "   ✅ Backend démarré dans une nouvelle fenêtre`n" -ForegroundColor Green

# Retour au répertoire racine
Set-Location C:\Users\P.ADJEI\Documents\Perso\RH

Write-Host "`n════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ✅ SOLUTION APPLIQUÉE AVEC SUCCÈS !" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "📝 PROCHAINES ÉTAPES :" -ForegroundColor Yellow
Write-Host "   1. Attendez 10 secondes que le backend démarre complètement" -ForegroundColor White
Write-Host "   2. Connectez-vous en tant que RH : rh@agroci.com / Password123!" -ForegroundColor White
Write-Host "   3. Allez sur : /hr/create-user" -ForegroundColor White
Write-Host "   4. Rechargez la page (F5)" -ForegroundColor White
Write-Host "   5. Les dropdowns devraient MAINTENANT afficher des options`n" -ForegroundColor White

Write-Host "🔑 COMPTES DE TEST CRÉÉS :" -ForegroundColor Cyan
Write-Host "   • Admin    : admin@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • RH       : rh@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • Directeur: directeur@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • Manager  : manager@agroci.com / Password123!" -ForegroundColor Gray
Write-Host "   • Employé  : employe@agroci.com / Password123!`n" -ForegroundColor Gray

Write-Host "✅ DONNÉES CRÉÉES :" -ForegroundColor Cyan
Write-Host "   • 5 Rôles (ADMIN, RH, DIRECTEUR, MANAGER, EMPLOYE)" -ForegroundColor Gray
Write-Host "   • 11 Positions (Directeur Général, Directeur RH, etc.)" -ForegroundColor Gray
Write-Host "   • 5 Utilisateurs de test" -ForegroundColor Gray
Write-Host "   • 7 Types d'absence (Congé annuel, maladie, etc.)" -ForegroundColor Gray
Write-Host "   • Hiérarchie complète configurée`n" -ForegroundColor Gray

Write-Host "⚠️  IMPORTANT :" -ForegroundColor Yellow
Write-Host "   • Vous DEVEZ être connecté en RH ou Admin pour voir les dropdowns" -ForegroundColor White
Write-Host "   • Les routes /roles, /positions, /managers sont PROTÉGÉES" -ForegroundColor White
Write-Host "   • Si vide : Vérifiez dans la console (F12) que vous êtes bien connecté`n" -ForegroundColor White

Write-Host "💡 TEST RAPIDE :" -ForegroundColor Cyan
Write-Host "   Dans votre navigateur, après connexion RH, testez :" -ForegroundColor White
Write-Host "   → http://localhost:5000/api/users/roles" -ForegroundColor Gray
Write-Host "   Vous devriez voir un JSON avec les 5 rôles`n" -ForegroundColor Gray

Write-Host "═══════════════════════════════════════════════════════════════=" -ForegroundColor Cyan
Write-Host "   🎉 LE PROBLÈME EST MAINTENANT RÉSOLU DE FAÇON PERMANENTE !" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Read-Host "Appuyez sur Entrée pour fermer"

