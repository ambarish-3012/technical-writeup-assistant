@echo off
REM Technical Write-up Assistant - Local Launcher (Windows)

setlocal enabledelayedexpansion

echo.
echo ========================================
echo  Technical Write-up Assistant Launcher
echo ========================================
echo.

REM Check if .env exists
if not exist ".env" (
    echo [WARNING] .env file not found!
    echo Creating .env from template...
    copy .env.example .env
    echo.
    echo Please edit .env and add your ANTHROPIC_API_KEY
    echo Then run this script again.
    pause
    exit /b 1
)

REM Check if ANTHROPIC_API_KEY is set
findstr /M "ANTHROPIC_API_KEY=sk-" .env >nul
if errorlevel 1 (
    echo [WARNING] ANTHROPIC_API_KEY not configured in .env
    echo Please add your API key to .env and run again.
    pause
    exit /b 1
)

echo [OK] Configuration found
echo.

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

REM Activate venv and install backend dependencies
call venv\Scripts\activate.bat
echo Installing backend dependencies...
pip install -q -r requirements.txt

echo [OK] Backend dependencies installed
echo.

REM Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
call npm install -q
cd ..

echo [OK] Frontend dependencies installed
echo.

echo ========================================
echo [OK] All dependencies ready!
echo ========================================
echo.
echo NEXT STEPS - Run in separate terminals:
echo.
echo Terminal 1 - Backend:
echo   venv\Scripts\activate.bat
echo   python -m uvicorn backend.main:app --reload
echo.
echo Terminal 2 - Frontend:
echo   cd frontend
echo   npm run dev
echo.
echo Then open your browser: http://localhost:3000
echo.
echo Health check: curl http://localhost:8000/api/health
echo.
pause
