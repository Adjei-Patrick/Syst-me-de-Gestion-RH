# ====================================================================
# Script d'Installation Automatique - Système AGROCI RH
# ====================================================================

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Installation AGROCI RH System" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

$ErrorActionPreference = "Stop"
$projectRoot = $PSScriptRoot

# ====================================================================
# Fonction pour afficher les étapes
# ====================================================================
function Write-Step {
    param($message)
    Write-Host "`n>>> $message" -ForegroundColor Cyan
}

function Write-Success {
    param($message)
    Write-Host "    ✓ $message" -ForegroundColor Green
}

function Write-Error {
    param($message)
    Write-Host "    ✗ $message" -ForegroundColor Red
}

function Write-Warning {
    param($message)
    Write-Host "    ⚠ $message" -ForegroundColor Yellow
}

# ====================================================================
# Vérifications préalables
# ====================================================================
Write-Step "Vérification des prérequis..."

# Vérifier Node.js
try {
    $nodeVersion = node --version
    Write-Success "Node.js installé : $nodeVersion"
} catch {
    Write-Error "Node.js n'est pas installé. Installez-le depuis https://nodejs.org/"
    exit 1
}

# Vérifier npm
try {
    $npmVersion = npm --version
    Write-Success "npm installé : $npmVersion"
} catch {
    Write-Error "npm n'est pas installé"
    exit 1
}

# Vérifier PostgreSQL
try {
    $pgVersion = psql --version
    Write-Success "PostgreSQL installé : $pgVersion"
} catch {
    Write-Warning "PostgreSQL non détecté. Assurez-vous qu'il est installé et démarré."
    Write-Host "      Télécharger depuis: https://www.postgresql.org/download/" -ForegroundColor Yellow
    $continue = Read-Host "      Continuer quand même? (o/n)"
    if ($continue -ne "o") {
        exit 1
    }
}

# ====================================================================
# 1. Installation Frontend
# ====================================================================
Write-Step "Installation des dépendances Frontend..."

cd "$projectRoot\frontend"

if (Test-Path "node_modules") {
    Write-Warning "node_modules existe déjà, réinstallation..."
    Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
}

try {
    npm install
    Write-Success "Dépendances frontend installées"
} catch {
    Write-Error "Erreur lors de l'installation du frontend"
    exit 1
}

# Installer tailwindcss-animate
try {
    npm install tailwindcss-animate
    Write-Success "tailwindcss-animate installé"
} catch {
    Write-Warning "Erreur avec tailwindcss-animate (peut-être déjà installé)"
}

# ====================================================================
# 2. Créer le fichier .env Frontend
# ====================================================================
Write-Step "Configuration du fichier .env Frontend..."

if (-not (Test-Path ".env.example")) {
    Write-Warning ".env.example n'existe pas, création..."
    $frontendEnvExample = @"
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=AGROCI RH
VITE_LDAP_ENABLED=false
"@
    Set-Content -Path ".env.example" -Value $frontendEnvExample
}

if (Test-Path ".env") {
    Write-Warning "Le fichier .env existe déjà"
    $overwrite = Read-Host "      Voulez-vous le remplacer? (o/n)"
    if ($overwrite -eq "o") {
        Copy-Item ".env.example" ".env" -Force
        Write-Success "Fichier .env Frontend créé"
    } else {
        Write-Success "Fichier .env Frontend conservé"
    }
} else {
    Copy-Item ".env.example" ".env"
    Write-Success "Fichier .env Frontend créé"
}

# ====================================================================
# 3. Copier le logo
# ====================================================================
Write-Step "Copie du logo AGROCI..."

if (-not (Test-Path "public")) {
    New-Item -ItemType Directory -Path "public" | Out-Null
}

if (Test-Path "$projectRoot\AGROCI_LOGO.jpg") {
    Copy-Item "$projectRoot\AGROCI_LOGO.jpg" "public\" -Force
    Write-Success "Logo copié dans frontend/public/"
} else {
    Write-Warning "Logo AGROCI_LOGO.jpg non trouvé à la racine"
}

# ====================================================================
# 4. Configuration Backend
# ====================================================================
Write-Step "Configuration Backend..."

cd "$projectRoot\backend"

# Créer les dossiers nécessaires
if (-not (Test-Path "uploads")) {
    New-Item -ItemType Directory -Path "uploads" | Out-Null
    Write-Success "Dossier uploads/ créé"
} else {
    Write-Success "Dossier uploads/ existe déjà"
}

if (-not (Test-Path "logs")) {
    New-Item -ItemType Directory -Path "logs" | Out-Null
    Write-Success "Dossier logs/ créé"
} else {
    Write-Success "Dossier logs/ existe déjà"
}

# ====================================================================
# 5. Créer le fichier .env Backend
# ====================================================================
Write-Step "Configuration du fichier .env Backend..."

if (-not (Test-Path ".env.example")) {
    Write-Warning ".env.example n'existe pas, création..."
    $backendEnvExample = @"
# Application
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
DATABASE_URL="postgresql://postgres:admin@230103#@localhost:5432/rh_agroci?schema=public"

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_token_secret
JWT_REFRESH_EXPIRES_IN=30d

# LDAP Configuration (Active Directory)
LDAP_ENABLED=false
LDAP_URL=ldap://your-ad-server.agroci.local:389
LDAP_BIND_DN=CN=ServiceAccount,OU=Service Accounts,DC=agroci,DC=local
LDAP_BIND_PASSWORD=your_ldap_bind_password
LDAP_SEARCH_BASE=OU=Employees,DC=agroci,DC=local
LDAP_SEARCH_FILTER=(sAMAccountName={{username}})
LDAP_USERNAME_FIELD=sAMAccountName
LDAP_EMAIL_FIELD=mail

# Email Configuration (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@agroci.com
SMTP_PASSWORD=your_smtp_password
EMAIL_FROM=AGROCI RH <noreply@agroci.com>

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Session
SESSION_SECRET=your_session_secret_key

# Notifications
NOTIFICATION_EMAIL_DELAY_MS=5000
SOCKET_IO_ENABLED=true

# Logging
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# Security
BCRYPT_ROUNDS=10
PASSWORD_MIN_LENGTH=8

# Business Rules
DEFAULT_ANNUAL_LEAVE_DAYS=21
VALIDATION_REMINDER_HOURS=48
MAX_LEAVE_DAYS_PER_REQUEST=30
"@
    Set-Content -Path ".env.example" -Value $backendEnvExample
}

if (Test-Path ".env") {
    Write-Warning "Le fichier .env Backend existe déjà"
    $overwrite = Read-Host "      Voulez-vous le remplacer? (o/n)"
    if ($overwrite -eq "o") {
        Copy-Item ".env.example" ".env" -Force
        Write-Success "Fichier .env Backend créé"
    } else {
        Write-Success "Fichier .env Backend conservé"
    }
} else {
    Copy-Item ".env.example" ".env"
    Write-Success "Fichier .env Backend créé"
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  CONFIGURATION BASE DE DONNÉES" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

# ====================================================================
# 6. Configuration de la base de données
# ====================================================================
Write-Step "Configuration de la base de données PostgreSQL..."

Write-Host "      Informations nécessaires pour PostgreSQL:" -ForegroundColor Cyan
$dbUser = Read-Host "      Nom d'utilisateur PostgreSQL (défaut: postgres)"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "postgres" }

$dbPassword = Read-Host "      Mot de passe PostgreSQL" -AsSecureString
$dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword)
)

$dbHost = Read-Host "      Hôte PostgreSQL (défaut: localhost)"
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }

$dbPort = Read-Host "      Port PostgreSQL (défaut: 5432)"
if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = "5432" }

$dbName = Read-Host "      Nom de la base de données (défaut: agroci_rh)"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "agroci_rh" }

# Construire la DATABASE_URL
$databaseUrl = "postgresql://${dbUser}:${dbPasswordPlain}@${dbHost}:${dbPort}/${dbName}?schema=public"

# Mettre à jour le fichier .env
$envContent = Get-Content ".env" -Raw
$envContent = $envContent -replace 'DATABASE_URL=".*"', "DATABASE_URL=`"$databaseUrl`""
Set-Content -Path ".env" -Value $envContent

Write-Success "DATABASE_URL configurée"

# Créer la base de données
Write-Step "Création de la base de données..."

$env:PGPASSWORD = $dbPasswordPlain
$createDbCommand = "psql -U $dbUser -h $dbHost -p $dbPort -tc `"SELECT 1 FROM pg_database WHERE datname = '$dbName'`" | findstr /C:`"1`""

try {
    $dbExists = Invoke-Expression $createDbCommand
    if ($dbExists) {
        Write-Warning "La base de données '$dbName' existe déjà"
    } else {
        psql -U $dbUser -h $dbHost -p $dbPort -c "CREATE DATABASE $dbName;"
        Write-Success "Base de données '$dbName' créée"
    }
} catch {
    Write-Warning "Impossible de vérifier/créer la base de données automatiquement"
    Write-Host "      Exécutez manuellement: createdb $dbName" -ForegroundColor Yellow
    $continue = Read-Host "      Base de données créée manuellement? (o/n)"
    if ($continue -ne "o") {
        Write-Error "Installation annulée"
        exit 1
    }
}

# ====================================================================
# 7. Prisma Setup
# ====================================================================
Write-Step "Configuration de Prisma..."

try {
    Write-Host "      Génération du client Prisma..." -ForegroundColor Gray
    npx prisma generate
    Write-Success "Client Prisma généré"
} catch {
    Write-Error "Erreur lors de la génération du client Prisma"
    exit 1
}

Write-Step "Création des tables de la base de données..."

try {
    Write-Host "      Exécution des migrations Prisma..." -ForegroundColor Gray
    npx prisma migrate dev --name init --skip-seed
    Write-Success "Migrations Prisma exécutées"
} catch {
    Write-Error "Erreur lors des migrations Prisma"
    Write-Host "      Vérifiez que PostgreSQL est démarré et que les identifiants sont corrects" -ForegroundColor Yellow
    exit 1
}

# ====================================================================
# 8. Configuration Email (Optionnel)
# ====================================================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  CONFIGURATION EMAIL (Optionnel)" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

$configEmail = Read-Host "Voulez-vous configurer l'envoi d'emails maintenant? (o/n)"

if ($configEmail -eq "o") {
    Write-Step "Configuration des emails..."
    
    $smtpHost = Read-Host "      Hôte SMTP (ex: smtp.gmail.com)"
    $smtpPort = Read-Host "      Port SMTP (défaut: 587)"
    if ([string]::IsNullOrWhiteSpace($smtpPort)) { $smtpPort = "587" }
    
    $smtpUser = Read-Host "      Email SMTP"
    $smtpPassword = Read-Host "      Mot de passe SMTP (mot de passe d'application pour Gmail)"
    
    # Mettre à jour le .env
    $envContent = Get-Content ".env" -Raw
    $envContent = $envContent -replace 'SMTP_HOST=.*', "SMTP_HOST=$smtpHost"
    $envContent = $envContent -replace 'SMTP_PORT=.*', "SMTP_PORT=$smtpPort"
    $envContent = $envContent -replace 'SMTP_USER=.*', "SMTP_USER=$smtpUser"
    $envContent = $envContent -replace 'SMTP_PASSWORD=.*', "SMTP_PASSWORD=$smtpPassword"
    $envContent = $envContent -replace 'EMAIL_FROM=.*', "EMAIL_FROM=AGROCI RH <$smtpUser>"
    Set-Content -Path ".env" -Value $envContent
    
    Write-Success "Configuration email enregistrée"
} else {
    Write-Warning "Configuration email ignorée (vous pouvez la faire plus tard dans backend/.env)"
}

# ====================================================================
# Installation terminée
# ====================================================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✓ INSTALLATION TERMINÉE" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "📋 Prochaines étapes:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Éditez les fichiers de configuration si nécessaire:" -ForegroundColor White
Write-Host "   - backend\.env (JWT secrets, email, etc.)" -ForegroundColor Gray
Write-Host "   - frontend\.env" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Démarrer le backend (Terminal 1):" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Yellow
Write-Host "   npm run dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Démarrer le frontend (Terminal 2):" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Yellow
Write-Host "   npm run dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "4. Accéder à l'application:" -ForegroundColor White
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "   Backend:  http://localhost:5000" -ForegroundColor Green
Write-Host "   API Doc:  http://localhost:5000/api/health" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Documentation disponible:" -ForegroundColor Cyan
Write-Host "   - README.md" -ForegroundColor Gray
Write-Host "   - GUIDE_INSTALLATION.md" -ForegroundColor Gray
Write-Host "   - PROJET_COMPLET.md" -ForegroundColor Gray
Write-Host "   - docs/MCD_MLD.md" -ForegroundColor Gray
Write-Host ""
Write-Host "🎉 Bon développement avec AGROCI RH!" -ForegroundColor Green
Write-Host ""

# Proposer de démarrer les serveurs
$startNow = Read-Host "Voulez-vous démarrer les serveurs maintenant? (o/n)"

if ($startNow -eq "o") {
    Write-Host ""
    Write-Host "Démarrage des serveurs..." -ForegroundColor Cyan
    Write-Host "CTRL+C pour arrêter" -ForegroundColor Yellow
    Write-Host ""
    
    # Démarrer le backend en arrière-plan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\backend'; npm run dev"
    Start-Sleep -Seconds 3
    
    # Démarrer le frontend
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\frontend'; npm run dev"
    
    Write-Host ""
    Write-Host "✓ Serveurs démarrés dans de nouvelles fenêtres" -ForegroundColor Green
    Write-Host "  Attendez quelques secondes puis ouvrez http://localhost:3000" -ForegroundColor Cyan
    Write-Host ""
}

cd $projectRoot

