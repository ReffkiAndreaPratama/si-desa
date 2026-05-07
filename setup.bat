@echo off
echo ============================================
echo   Sistem Informasi Desa - Setup Script
echo ============================================
echo.

echo [1/4] Installing backend dependencies...
cd backend
call npm install
cd ..

echo.
echo [2/4] Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo [3/4] Creating uploads directory...
if not exist "backend\public\uploads" mkdir "backend\public\uploads"

echo.
echo [4/4] Setup complete!
echo.
echo ============================================
echo   NEXT STEPS:
echo ============================================
echo.
echo 1. Setup MySQL database:
echo    - Open MySQL and run: backend\src\config\init.sql
echo    - Or: mysql -u root -p ^< backend\src\config\init.sql
echo.
echo 2. Configure database in backend\.env:
echo    - Set DB_HOST, DB_USER, DB_PASSWORD
echo.
echo 3. Start the application:
echo    - Run: start.bat
echo.
echo Default login: admin / password
echo ============================================
pause
