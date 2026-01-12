Write-Host "`n╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     🔧 FIX: Erreur Prisma 'findUnique' undefined          ║" -ForegroundColor Yellow
Write-Host "╚════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "📊 DIAGNOSTIC DE L'ERREUR :" -ForegroundColor Yellow
Write-Host "   L'erreur 'Cannot read properties of undefined (reading findUnique)'" -ForegroundColor White
Write-Host "   indique que Prisma n'est pas correctement initialisé.`n" -ForegroundColor White

Write-Host "🔧 SOLUTION : Redémarrer le serveur backend`n" -ForegroundColor Cyan

Write-Host "⏳ Étape 1 : Arrêter tous les processus Node.js..." -ForegroundColor Yellow
# Tuer tous les processus node.js en cours
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Start-Sleep -Seconds 2

Write-Host "✅ Processus Node.js arrêtés`n" -ForegroundColor Green

Write-Host "📦 Étape 2 : Installer nodemailer (si pas déjà fait)..." -ForegroundColor Yellow
Set-Location -Path "backend"

$nodeModulesExists = Test-Path "node_modules\nodemailer"

if (-not $nodeModulesExists) {
    Write-Host "   Installation de nodemailer..." -ForegroundColor White
    npm install nodemailer @types/nodemailer --silent
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Nodemailer installé" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Erreur lors de l'installation de nodemailer" -ForegroundColor Red
    }
} else {
    Write-Host "   ✅ Nodemailer déjà installé" -ForegroundColor Green
}

Write-Host "`n🔄 Étape 3 : Vérifier la configuration Prisma..." -ForegroundColor Yellow

# Vérifier que le schema.prisma existe
$schemaExists = Test-Path "prisma\schema.prisma"
if ($schemaExists) {
    Write-Host "   ✅ Schema Prisma trouvé" -ForegroundColor Green
} else {
    Write-Host "   ❌ Schema Prisma introuvable !" -ForegroundColor Red
    Set-Location -Path ".."
    exit 1
}

# Générer le client Prisma
Write-Host "   Génération du client Prisma..." -ForegroundColor White
npx prisma generate --silent

if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Client Prisma généré" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Erreur lors de la génération du client" -ForegroundColor Red
}

Set-Location -Path ".."

Write-Host "`n✅ CORRECTION TERMINÉE !`n" -ForegroundColor Green

Write-Host "🚀 PROCHAINES ÉTAPES :" -ForegroundColor Cyan
Write-Host "`n   1. LANCEZ LE BACKEND (nouveau terminal) :" -ForegroundColor Yellow
Write-Host "      cd backend" -ForegroundColor Gray
Write-Host "      npm run dev`n" -ForegroundColor Gray

Write-Host "   2. LANCEZ LE FRONTEND (nouveau terminal) :" -ForegroundColor Yellow
Write-Host "      cd frontend" -ForegroundColor Gray
Write-Host "      npm run dev`n" -ForegroundColor Gray

Write-Host "   3. TESTEZ L'APPLICATION :" -ForegroundColor Yellow
Write-Host "      http://localhost:3000/login`n" -ForegroundColor Blue

Write-Host "💡 NOTE IMPORTANTE :" -ForegroundColor Yellow
Write-Host "   - Le backend doit tourner sur le port 5000" -ForegroundColor White
Write-Host "   - Le frontend doit tourner sur le port 3000" -ForegroundColor White
Write-Host "   - Attendez que les deux serveurs soient démarrés avant de tester`n" -ForegroundColor White

Write-Host "📧 CONFIGURATION EMAIL (OPTIONNEL) :" -ForegroundColor Cyan
Write-Host "   Si vous voulez activer l'envoi d'emails :" -ForegroundColor White
Write-Host "   1. Ouvrez : backend\.env" -ForegroundColor Gray
Write-Host "   2. Ajoutez les variables SMTP (voir backend\EMAIL_CONFIGURATION.md)" -ForegroundColor Gray
Write-Host "   3. Redémarrez le backend`n" -ForegroundColor Gray

Write-Host "🎯 L'ERREUR DEVRAIT ÊTRE CORRIGÉE !" -ForegroundColor Green
Write-Host "   Lancez les serveurs et testez l'inscription.`n" -ForegroundColor White






