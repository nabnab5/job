# JobPredict - Setup Script (PowerShell)
# This script sets up the entire project: Docker, migrations, and seeds

Write-Host "🚀 JobPredict Setup Script" -ForegroundColor Cyan
Write-Host "==========================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-Not (Test-Path .env)) {
    Write-Host "⚠️  .env file not found" -ForegroundColor Yellow
    if (Test-Path .env.example) {
        Write-Host "📋 Creating .env from .env.example..." -ForegroundColor Cyan
        Copy-Item .env.example .env
        Write-Host "✅ .env file created" -ForegroundColor Green
        Write-Host "⚠️  Please edit .env file and update JWT_SECRET before continuing!" -ForegroundColor Yellow
        Read-Host "Press Enter after updating .env file"
    } else {
        Write-Host "❌ .env.example not found!" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ .env file exists" -ForegroundColor Green
}

# Create upload directories
Write-Host "📁 Creating upload directories..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path "public/uploads/cvs" | Out-Null
New-Item -ItemType Directory -Force -Path "public/uploads/photos" | Out-Null
Write-Host "✅ Upload directories created" -ForegroundColor Green

# Check if Docker is running
Write-Host "🐳 Checking Docker..." -ForegroundColor Cyan
try {
    docker info | Out-Null
    Write-Host "✅ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker and try again."
    exit 1
}

# Build Docker images
Write-Host ""
Write-Host "🔨 Building Docker images..." -ForegroundColor Cyan
docker-compose build
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Docker images built" -ForegroundColor Green
} else {
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}

# Start containers
Write-Host ""
Write-Host "🚀 Starting Docker containers..." -ForegroundColor Cyan
docker-compose up -d
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Containers started" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to start containers" -ForegroundColor Red
    exit 1
}

# Wait for database
Write-Host ""
Write-Host "⏳ Waiting for database to be ready..." -ForegroundColor Cyan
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
    docker-compose logs db
    exit 1
}

Write-Host "✅ Database is ready" -ForegroundColor Green

# Run migrations
Write-Host ""
Write-Host "🔄 Running database migrations..." -ForegroundColor Cyan
docker-compose exec -T app npx knex migrate:latest
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migrations completed" -ForegroundColor Green
} else {
    Write-Host "❌ Migrations failed" -ForegroundColor Red
    exit 1
}

# Ask about seeding
Write-Host ""
$seed = Read-Host "Do you want to seed the database with admin user? (y/n)"
if ($seed -eq "y" -or $seed -eq "Y") {
    Write-Host "🌱 Seeding database..." -ForegroundColor Cyan
    docker-compose exec -T app npx knex seed:run
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database seeded" -ForegroundColor Green
        Write-Host ""
        Write-Host "Admin user created:" -ForegroundColor Green
        Write-Host "   Email: admin@jobpredict.com"
        Write-Host "   Password: admin123"
    } else {
        Write-Host "⚠️  Seeding failed or already done" -ForegroundColor Yellow
    }
}

# Show container status
Write-Host ""
Write-Host "📊 Container Status:" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "✨ Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:"
Write-Host "   • Application: http://localhost:3000"
Write-Host "   • View logs: docker-compose logs -f app"
Write-Host "   • Stop: docker-compose down"
Write-Host ""

