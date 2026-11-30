@echo off
echo ========================================
echo Assignment Evaluation System - Startup
echo ========================================
echo.

echo Starting MongoDB (ensure it's installed and configured)...
echo.

echo [1/3] Starting Python ML Service...
start "ML Service" cmd /k "cd web_app\ml_service && python api.py"
timeout /t 3 /nobreak > nul

echo [2/3] Starting Node.js Backend...
start "Backend" cmd /k "cd web_app\backend && npm run dev"
timeout /t 3 /nobreak > nul

echo [3/3] Starting React Frontend...
start "Frontend" cmd /k "cd web_app\frontend && npm run dev"

echo.
echo ========================================
echo All services are starting...
echo ========================================
echo.
echo ML Service:  http://localhost:8000
echo Backend:     http://localhost:5000
echo Frontend:    http://localhost:5173
echo.
echo Press any key to close this window...
pause > nul
