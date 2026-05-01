@echo off
:: Kill any existing process on port 8002
echo Checking for existing processes on port 8002...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8002') do (
    echo Found process ID: %%a
    taskkill /PID %%a /F
    echo Killed process %%a
)

:: Start the review scraper service
echo Starting review scraper service on port 8002...
cd /d "%~dp0services\review-scraper"
uvicorn main:app --host 0.0.0.0 --port 8002