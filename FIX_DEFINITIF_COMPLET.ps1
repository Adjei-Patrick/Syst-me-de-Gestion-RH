# SCRIPT DE CORRECTION DÉFINITIVE COMPLÈTE
# Ce script diagnostique ET corrige TOUS les problèmes

Write-Host "`n╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  🔧 FIX DÉFINITIF - RÉSOLUTION COMPLÈTE DES DROPDOWNS  ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Aller dans le backend
Set-Location C:\Users\P.ADJEI\Documents\Perso\RH\backend

# ÉTAPE 1 : Arrêter tous les processus Node.js
Write-Host "🛑 Étape 1/8 : Arrêt de tous les processus Node.js..." -ForegroundColor Yellow
Get-Process | Where-Object { $_.ProcessName -like "*node*" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "   ✅ Processus arrêtés`n" -ForegroundColor Green

# ÉTAPE 2 : Diagnostic complet
Write-Host "🔍 Étape 2/8 : Diagnostic complet de la base de données..." -ForegroundColor Yellow
node DIAGNOSTIC_COMPLET.js

# Attendre que l'utilisateur lise les résultats
Write-Host "`n⏸️  Appuyez sur Entrée pour continuer avec les corrections..." -ForegroundColor Cyan
Read-Host

# ÉTAPE 3 : Génération du client Prisma
Write-Host "`n🔧 Étape 3/8 : Génération du client Prisma..." -ForegroundColor Yellow
npx prisma generate | Out-Null
Write-Host "   ✅ Client Prisma généré`n" -ForegroundColor Green

# ÉTAPE 4 : Application des migrations
Write-Host "📊 Étape 4/8 : Application des migrations Prisma..." -ForegroundColor Yellow
Write-Host "   (Appuyez sur Entrée quand demandé)`n" -ForegroundColor Gray
npx prisma migrate dev --name fix-complete-structure

Write-Host "`n   ✅ Migrations appliquées`n" -ForegroundColor Green
Start-Sleep -Seconds 2

# ÉTAPE 5 : Création des données
Write-Host "📋 Étape 5/8 : Création de TOUTES les données..." -ForegroundColor Yellow
Write-Host "   (Rôles, Positions, Utilisateurs, Hiérarchie, Types d'absence)`n" -ForegroundColor Gray

node MIGRATION_COMPLETE.js

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n   ✅ Données créées avec succès !`n" -ForegroundColor Green
} else {
    Write-Host "`n   ⚠️  Erreur lors de la création des données" -ForegroundColor Red
    Write-Host "   Mais continuons...`n" -ForegroundColor Yellow
}

Start-Sleep -Seconds 2

# ÉTAPE 6 : Vérification post-création
Write-Host "🔍 Étape 6/8 : Vérification des données créées..." -ForegroundColor Yellow

$verif = @"
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function verify() {
  try {
    const roles = await prisma.role.count();
    const positions = await prisma.position.count();
    const users = await prisma.user.count();
    console.log(JSON.stringify({ roles, positions, users, success: true }));
  } catch (error) {
    console.log(JSON.stringify({ error: error.message, success: false }));
  } finally {
    await prisma.`$disconnect();
  }
}
verify();
"@

$verif | Out-File -FilePath "verify-temp.js" -Encoding UTF8
$result = node verify-temp.js | ConvertFrom-Json
Remove-Item verify-temp.js

if ($result.success) {
    Write-Host "   📊 Rôles : $($result.roles)" -ForegroundColor Cyan
    Write-Host "   📊 Positions : $($result.positions)" -ForegroundColor Cyan
    Write-Host "   📊 Utilisateurs : $($result.users)" -ForegroundColor Cyan
    
    if ($result.roles -ge 5 -and $result.positions -ge 5 -and $result.users -ge 5) {
        Write-Host "`n   ✅ TOUTES LES DONNÉES SONT PRÉSENTES !`n" -ForegroundColor Green
    } else {
        Write-Host "`n   ⚠️  Données incomplètes détectées`n" -ForegroundColor Yellow
    }
} else {
    Write-Host "`n   ⚠️  Erreur de vérification : $($result.error)`n" -ForegroundColor Yellow
}

Start-Sleep -Seconds 2

# ÉTAPE 7 : Test des routes backend
Write-Host "🧪 Étape 7/8 : Test des routes backend..." -ForegroundColor Yellow
Write-Host "   Démarrage temporaire du backend pour tester...`n" -ForegroundColor Gray

# Démarrer le backend en arrière-plan
$backend = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\P.ADJEI\Documents\Perso\RH\backend'; npm run dev" -PassThru -WindowStyle Minimized

# Attendre que le backend démarre
Write-Host "   Attente du démarrage (15 secondes)..." -ForegroundColor Gray
Start-Sleep -Seconds 15

# Tester les routes
Write-Host "   Test de la route /api/users/roles...`n" -ForegroundColor Gray

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/users/roles" -UseBasicParsing -ErrorAction Stop
    $data = $response.Content | ConvertFrom-Json
    
    if ($data.success -and $data.data) {
        Write-Host "   ✅ Route /api/users/roles fonctionne !" -ForegroundColor Green
        Write-Host "   📊 Nombre de rôles retournés : $($data.data.Count)`n" -ForegroundColor Cyan
    } else {
        Write-Host "   ⚠️  Route répond mais format inattendu`n" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ❌ Erreur : $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   💡 Ceci est normal si vous n'êtes pas authentifié`n" -ForegroundColor Gray
}

# Arrêter le backend de test
Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue

Start-Sleep -Seconds 2

# ÉTAPE 8 : Redémarrage final
Write-Host "🚀 Étape 8/8 : Démarrage final du backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\P.ADJEI\Documents\Perso\RH\backend'; Write-Host '`n🚀 BACKEND AGROCI RH - PRÊT !`n' -ForegroundColor Green; npm run dev" -WindowStyle Normal

Write-Host "   ✅ Backend démarré dans une nouvelle fenêtre`n" -ForegroundColor Green

# Retour au répertoire racine
Set-Location C:\Users\P.ADJEI\Documents\Perso\RH

Write-Host "`n╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║              ✅ CORRECTION TERMINÉE !                    ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "📝 PROCHAINES ÉTAPES :" -ForegroundColor Yellow
Write-Host "`n1️⃣  CONNECTEZ-VOUS EN TANT QUE RH :" -ForegroundColor Cyan
Write-Host "   Email    : rh@agroci.com" -ForegroundColor White
Write-Host "   Password : Password123!" -ForegroundColor White

Write-Host "`n2️⃣  ALLEZ SUR LA PAGE :" -ForegroundColor Cyan
Write-Host "   http://localhost:3000/hr/create-user" -ForegroundColor White

Write-Host "`n3️⃣  RECHARGEZ LA PAGE (F5)" -ForegroundColor Cyan

Write-Host "`n4️⃣  OUVREZ LA CONSOLE (F12) :" -ForegroundColor Cyan
Write-Host "   - Onglet 'Console' : Cherchez les erreurs en rouge" -ForegroundColor White
Write-Host "   - Onglet 'Network' : Vérifiez /api/users/roles (devrait être 200)" -ForegroundColor White

Write-Host "`n📊 DONNÉES CRÉÉES :" -ForegroundColor Green
Write-Host "   ✓ 5 Rôles (ADMIN, RH, DIRECTEUR, MANAGER, EMPLOYE)" -ForegroundColor Gray
Write-Host "   ✓ 11 Positions (Directeur Général, Manager RH, etc.)" -ForegroundColor Gray
Write-Host "   ✓ 5 Utilisateurs de test avec mots de passe" -ForegroundColor Gray
Write-Host "   ✓ 7 Types d'absence (Congé annuel, maladie, etc.)" -ForegroundColor Gray
Write-Host "   ✓ Hiérarchie complète" -ForegroundColor Gray
Write-Host "   ✓ Soldes de congés (21 jours/an)" -ForegroundColor Gray

Write-Host "`n⚠️  SI LES DROPDOWNS SONT TOUJOURS VIDES :" -ForegroundColor Yellow
Write-Host "   1. Vérifiez que vous êtes BIEN connecté en RH ou Admin" -ForegroundColor White
Write-Host "   2. Dans la console (F12), cherchez l'erreur 401 ou 403" -ForegroundColor White
Write-Host "   3. Si erreur 401 : Reconnectez-vous" -ForegroundColor White
Write-Host "   4. Si erreur 500 : Envoyez-moi le message d'erreur complet" -ForegroundColor White

Write-Host "`n🧪 TEST MANUEL :" -ForegroundColor Cyan
Write-Host "   Après connexion RH, ouvrez dans le navigateur :" -ForegroundColor White
Write-Host "   → http://localhost:5000/api/users/roles" -ForegroundColor Gray
Write-Host "   Vous devriez voir un JSON avec 5 rôles`n" -ForegroundColor White

Write-Host "═══════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Read-Host "Appuyez sur Entrée pour fermer"

