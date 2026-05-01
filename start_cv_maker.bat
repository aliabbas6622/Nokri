@echo off
:: Kill any existing process on port 8001
echo Checking for existing processes on port 8001...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8001') do (
    echo Found process ID: %%a
    taskkill /PID %%a /F
    echo Killed process %%a
)

:: Start the CV maker service
echo Starting CV maker service on port 8001...
cd /d "%~dp0services\cv-maker"
uvicorn main:app --host 0.0.0.0 --port 8001