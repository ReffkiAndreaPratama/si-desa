@echo off
echo ============================================
echo   Sistem Informasi Desa - Starting...
echo ============================================
echo.
echo Starting Backend (Port 5000)...
start "SI Desa Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak > nul

echo Starting Frontend (Port 3000)...
start "SI Desa Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ============================================
echo   Application is starting...
echo ============================================
echo.
echo   Public Website : http://localhost:3000
echo   Admin Panel    : http://localhost:3000/admin
echo   API Server     : http://localhost:5000/api
echo.
echo   Login: admin / password
echo ============================================
