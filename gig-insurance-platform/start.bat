@echo off
echo ========================================
echo Gig Insurance Platform - Quick Start
echo ========================================
echo.

echo Step 1: Starting MongoDB...
start "MongoDB" mongod
timeout /t 3

echo Step 2: Starting Backend Server...
cd backend
start "Backend" cmd /k "npm start"
cd ..
timeout /t 5

echo Step 3: Starting AI Service...
cd ai-service
start "AI Service" cmd /k "python app.py"
cd ..
timeout /t 3

echo Step 4: Starting Frontend...
cd frontend
start "Frontend" cmd /k "npm start"
cd ..

echo.
echo ========================================
echo All services started!
echo ========================================
echo Backend: http://localhost:5000
echo AI Service: http://localhost:5001
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to exit...
pause
