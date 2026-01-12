Write-Host "`n╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     📧 INSTALLATION DE NODEMAILER POUR LES EMAILS           ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "🔧 Installation des packages npm..." -ForegroundColor Yellow

# Aller dans le répertoire backend
Set-Location -Path "backend"

# Installer nodemailer et ses types
npm install nodemailer @types/nodemailer

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Nodemailer installé avec succès !`n" -ForegroundColor Green
    
    Write-Host "📝 PROCHAINES ÉTAPES :" -ForegroundColor Cyan
    Write-Host "   1. Ouvrez le fichier backend/.env" -ForegroundColor White
    Write-Host "   2. Ajoutez les variables SMTP (voir backend/EMAIL_CONFIGURATION.md)" -ForegroundColor White
    Write-Host "   3. Exemple pour Gmail :" -ForegroundColor White
    Write-Host "`n      SMTP_HOST=smtp.gmail.com" -ForegroundColor Gray
    Write-Host "      SMTP_PORT=587" -ForegroundColor Gray
    Write-Host "      SMTP_USER=votre-email@gmail.com" -ForegroundColor Gray
    Write-Host "      SMTP_PASS=votre-mot-de-passe-application" -ForegroundColor Gray
    Write-Host "      SMTP_SECURE=false" -ForegroundColor Gray
    Write-Host "      SMTP_FROM_NAME=AGROCI RH" -ForegroundColor Gray
    Write-Host "      SMTP_FROM_EMAIL=rh@agroci.com`n" -ForegroundColor Gray
    
    Write-Host "⚠️  IMPORTANT pour Gmail :" -ForegroundColor Yellow
    Write-Host "   - Activez l'authentification à 2 facteurs" -ForegroundColor White
    Write-Host "   - Créez un mot de passe d'application :" -ForegroundColor White
    Write-Host "     https://myaccount.google.com/apppasswords`n" -ForegroundColor Blue
    
    Write-Host "🔍 Pour plus de détails, consultez :" -ForegroundColor Cyan
    Write-Host "   backend/EMAIL_CONFIGURATION.md`n" -ForegroundColor White
    
    Write-Host "💡 NOTE :" -ForegroundColor Yellow
    Write-Host "   Sans configuration SMTP, l'application fonctionne en MODE TEST" -ForegroundColor White
    Write-Host "   Les emails seront affichés dans la console du serveur.`n" -ForegroundColor White
} else {
    Write-Host "`n❌ Erreur lors de l'installation de nodemailer" -ForegroundColor Red
    Write-Host "   Vérifiez votre connexion internet et réessayez`n" -ForegroundColor White
}

# Retourner au répertoire racine
Set-Location -Path ".."

Write-Host "Appuyez sur une touche pour continuer..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")






