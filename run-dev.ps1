# Nokri Unified Launcher
Write-Host "Starting Nokri Services..." -ForegroundColor Cyan

# 1. Start Next.js Web App
Write-Host "[1/3] Starting Web App..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd apps/web; npm run dev"

# 2. Start CV Maker Service
Write-Host "[2/3] Starting CV Maker..." -ForegroundColor Green
if (Test-Path "services/cv-maker/.venv") {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/cv-maker; .\.venv\Scripts\activate; python main.py"
} else {
    Write-Warning "CV Maker virtual environment not found!"
}

# 3. Start Job Scraper Service
Write-Host "[3/3] Starting Job Scraper..." -ForegroundColor Yellow
if (Test-Path "services/job-scraper/.venv") {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/job-scraper; .\.venv\Scripts\activate; python main.py"
} else {
    Write-Warning "Job Scraper virtual environment not found! Running with system python..."
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/job-scraper; python main.py"
}

Write-Host "All services have been launched in separate windows." -ForegroundColor Cyan
