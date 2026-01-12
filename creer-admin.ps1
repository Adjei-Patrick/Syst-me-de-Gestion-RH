# Script pour créer un compte Admin automatiquement
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  Création Compte Admin AGROCI RH" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

cd backend

# Vérifier que le backend tourne
$backendRunning = Test-NetConnection -ComputerName localhost -Port 5000 -InformationLevel Quiet -WarningAction SilentlyContinue

if (-not $backendRunning) {
    Write-Host "⚠️  Le backend ne tourne pas!" -ForegroundColor Yellow
    Write-Host "   Démarrez-le d'abord: cd backend; npm run dev`n" -ForegroundColor Cyan
    exit 1
}

# Créer le compte via l'API
Write-Host "Création du compte admin..." -ForegroundColor Cyan

$body = @{
    matricule = "ADM001"
    email = "admin@agroci.com"
    password = "admin123"
    nom = "Admin"
    prenoms = "Super"
    genre = "HOMME"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
                                  -Method POST `
                                  -Body $body `
                                  -ContentType "application/json"
    
    Write-Host "✓ Utilisateur créé!" -ForegroundColor Green
    
    # Attendre un peu
    Start-Sleep -Seconds 2
    
    # Ouvrir Prisma Studio pour ajouter le rôle
    Write-Host "`nOuverture de Prisma Studio..." -ForegroundColor Cyan
    Write-Host "→ Ajoutez le rôle ADMIN à l'utilisateur créé`n" -ForegroundColor Yellow
    
    Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$PSScriptRoot\backend'; npx prisma studio"
    
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "  ÉTAPES SUIVANTES" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    
    Write-Host "1. Dans Prisma Studio (qui vient de s'ouvrir):" -ForegroundColor White
    Write-Host "   - Cliquez sur 'UserRole'" -ForegroundColor Gray
    Write-Host "   - Add record" -ForegroundColor Gray
    Write-Host "   - userId: sélectionnez admin@agroci.com" -ForegroundColor Gray
    Write-Host "   - roleId: sélectionnez ADMIN" -ForegroundColor Gray
    Write-Host "   - estActif: cochez true" -ForegroundColor Gray
    Write-Host "   - Save`n" -ForegroundColor Gray
    
    Write-Host "2. Connexion:" -ForegroundColor White
    Write-Host "   Email: admin@agroci.com" -ForegroundColor Cyan
    Write-Host "   Mot de passe: admin123`n" -ForegroundColor Cyan
    
} catch {
    Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Message -match "409") {
        Write-Host "`n💡 Ce compte existe déjà!" -ForegroundColor Yellow
        Write-Host "   Utilisez: admin@agroci.com / admin123" -ForegroundColor Cyan
    }
}

cd ..







