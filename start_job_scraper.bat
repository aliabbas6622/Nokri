@echo off
:: Kill any existing process on port 8000
echo Checking for existing processes on port 8000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8000') do (
    echo Found process ID: %%a
    taskkill /PID %%a /F
    echo Killed process %%a
)

:: Start the job scraper service
echo Starting job scraper service on port 8000...
cd /d "%~dp0services\job-scraper"
uvicorn main:app --host 0.0.0.0 --port 8000 --reload