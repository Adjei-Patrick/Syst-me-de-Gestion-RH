# Installation AGROCI RH - Version Simplifiee
Write-Host "`n======================================" -ForegroundColor Green
Write-Host "  Installation AGROCI RH" -ForegroundColor Green
Write-Host "======================================`n" -ForegroundColor Green

$root = $PSScriptRoot

# 1. Frontend
Write-Host ">>> Installation Frontend..." -ForegroundColor Cyan
cd "$root\frontend"
npm install
npm install tailwindcss-animate
Write-Host "    OK Frontend`n" -ForegroundColor Green

# 2. Creer .env frontend
if (-not (Test-Path ".env")) {
    @"
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=AGROCI RH
VITE_LDAP_ENABLED=false
"@ | Out-File -FilePath ".env" -Encoding utf8
    Write-Host "    .env Frontend cree`n" -ForegroundColor Green
}

# 3. Copier logo
if (Test-Path "$root\AGROCI_LOGO.jpg") {
    if (-not (Test-Path "public")) { New-Item -ItemType Directory "public" | Out-Null }
    Copy-Item "$root\AGROCI_LOGO.jpg" "public\" -Force
    Write-Host "    Logo copie`n" -ForegroundColor Green
}

# 4. Backend - dossiers
Write-Host ">>> Configuration Backend..." -ForegroundColor Cyan
cd "$root\backend"
if (-not (Test-Path "uploads")) { New-Item -ItemType Directory "uploads" | Out-Null }
if (-not (Test-Path "logs")) { New-Item -ItemType Directory "logs" | Out-Null }
Write-Host "    Dossiers crees`n" -ForegroundColor Green

# 5. Configuration DB
Write-Host "`n>>> Configuration Base de Donnees <<<`n" -ForegroundColor Yellow
$dbUser = Read-Host "Utilisateur PostgreSQL (defaut: postgres)"
if (!$dbUser) { $dbUser = "postgres" }

$dbPass = Read-Host "Mot de passe PostgreSQL" -AsSecureString
$dbPassPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPass))

$dbName = Read-Host "Nom base de donnees (defaut: agroci_rh)"
if (!$dbName) { $dbName = "agroci_rh" }

$dbUrl = "postgresql://$dbUser`:$dbPassPlain@localhost:5432/$dbName?schema=public"

# 6. Creer .env backend
@"
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

DATABASE_URL="$dbUrl"

JWT_SECRET=agroci_jwt_secret_change_in_production_123456
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=agroci_refresh_secret_789
JWT_REFRESH_EXPIRES_IN=30d

LDAP_ENABLED=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=noreply@agroci.com
SMTP_PASSWORD=your_password
EMAIL_FROM=AGROCI RH noreply@agroci.com

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf

CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
SESSION_SECRET=agroci_session_secret
NOTIFICATION_EMAIL_DELAY_MS=5000
SOCKET_IO_ENABLED=true
LOG_LEVEL=info
LOG_FILE=./logs/app.log
BCRYPT_ROUNDS=10
PASSWORD_MIN_LENGTH=8
DEFAULT_ANNUAL_LEAVE_DAYS=21
VALIDATION_REMINDER_HOURS=48
MAX_LEAVE_DAYS_PER_REQUEST=30
"@ | Out-File -FilePath ".env" -Encoding utf8

Write-Host "`n    .env Backend cree" -ForegroundColor Green

# 7. Creer DB
Write-Host "`n>>> Creation base de donnees..." -ForegroundColor Cyan
$env:PGPASSWORD = $dbPassPlain
try {
    $null = psql -U $dbUser -lqt 2>$null | Select-String -Pattern "^\s*$dbName\s"
    if ($?) {
        Write-Host "    Base existe deja" -ForegroundColor Yellow
    }
} catch {
    createdb -U $dbUser $dbName 2>$null
    Write-Host "    Base creee" -ForegroundColor Green
}

# 8. Prisma
Write-Host "`n>>> Configuration Prisma..." -ForegroundColor Cyan
npx prisma generate
Write-Host "    Client Prisma genere" -ForegroundColor Green

npx prisma migrate dev --name init --skip-seed
Write-Host "    Migrations executees`n" -ForegroundColor Green

# Termine
Write-Host "`n======================================" -ForegroundColor Green
Write-Host "  INSTALLATION TERMINEE !" -ForegroundColor Green
Write-Host "======================================`n" -ForegroundColor Green

Write-Host "Demarrer le projet:" -ForegroundColor Cyan
Write-Host "  1. Terminal 1: cd backend; npm run dev" -ForegroundColor Yellow
Write-Host "  2. Terminal 2: cd frontend; npm run dev" -ForegroundColor Yellow
Write-Host "  3. Ouvrir: http://localhost:3000`n" -ForegroundColor Green

$start = Read-Host "Demarrer maintenant? (o/n)"
if ($start -eq "o") {
    Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$root\backend'; npm run dev"
    Start-Sleep 3
    Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$root\frontend'; npm run dev"
    Start-Sleep 5
    Start-Process "http://localhost:3000"
}

cd $root

