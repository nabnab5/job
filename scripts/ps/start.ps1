# JobPredict - Start Script (PowerShell)
# Starts Docker containers and ensures migrations are up to date

Write-Host "🚀 Starting JobPredict..." -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Write-Host "❌ Docker is not running!" -ForegroundColor Red
    exit 1
}

# Start containers
Write-Host "🚀 Starting containers..." -ForegroundColor Cyan
docker-compose up -d
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Containers started" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to start containers" -ForegroundColor Red
    exit 1
}

# Wait for database
Write-Host "⏳ Waiting for database..." -ForegroundColor Cyan
$retries = 30
$ready = $false

while ($retries -gt 0 -and -not $ready) {
    try {
        docker-compose exec -T db mysqladmin ping -h localhost --silent 2>$null
        if ($LASTEXITCODE -eq 0) {
            $ready = $true
        }
    } catch {
        # Continue waiting
    }
    
    if (-not $ready) {
        Write-Host "   Waiting... ($retries retries left)"
        $retries--
        Start-Sleep -Seconds 2
    }
}

if (-not $ready) {
    Write-Host "❌ Database failed to start" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Database is ready" -ForegroundColor Green

# Check and run migrations
Write-Host "🔄 Checking migrations..." -ForegroundColor Cyan
docker-compose exec -T app npx knex migrate:latest
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migrations up to date" -ForegroundColor Green
}

Write-Host ""
Write-Host "✨ Application is running!" -ForegroundColor Green
Write-Host "   • Frontend: http://localhost:3000"
Write-Host "   • View logs: docker-compose logs -f app"
Write-Host ""

