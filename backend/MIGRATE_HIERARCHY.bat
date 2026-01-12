@echo off
echo.
echo ============================================
echo    MIGRATION PRISMA - HIERARCHIE
echo ============================================
echo.

cd /d "%~dp0"

echo [1/3] Migration Prisma...
call npx prisma migrate dev --name make-hierarchy-optional
if errorlevel 1 (
    echo.
    echo ERREUR lors de la migration !
    pause
    exit /b 1
)

echo.
echo [2/3] Generation du client Prisma...
call npx prisma generate
if errorlevel 1 (
    echo.
    echo ERREUR lors de la generation !
    pause
    exit /b 1
)

echo.
echo [3/3] TERMINE !
echo.
echo ============================================
echo    MIGRATION REUSSIE !
echo ============================================
echo.
echo PROCHAINES ETAPES :
echo   1. Redemarrez le backend (Ctrl+C puis npm run dev)
echo   2. Rafraichissez la page de creation utilisateur
echo   3. Testez la creation d'un utilisateur !
echo.
pause

