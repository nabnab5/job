#!/bin/bash

# JobPredict - Setup Script
# This script sets up the entire project: Docker, migrations, and seeds

set -e  # Exit on error

echo "🚀 JobPredict Setup Script"
echo "=========================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    if [ -f .env.example ]; then
        echo "📋 Creating .env from .env.example..."
        cp .env.example .env
        echo -e "${GREEN}✅ .env file created${NC}"
        echo -e "${YELLOW}⚠️  Please edit .env file and update JWT_SECRET before continuing!${NC}"
        read -p "Press Enter after updating .env file..."
    else
        echo -e "${RED}❌ .env.example not found!${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ .env file exists${NC}"
fi

# Create upload directories if they don't exist
echo "📁 Creating upload directories..."
mkdir -p public/uploads/cvs
mkdir -p public/uploads/photos
echo -e "${GREEN}✅ Upload directories created${NC}"

# Check if Docker is running
echo "🐳 Checking Docker..."
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running!${NC}"
    echo "Please start Docker and try again."
    exit 1
fi
echo -e "${GREEN}✅ Docker is running${NC}"

# Build Docker images
echo ""
echo "🔨 Building Docker images..."
docker-compose build
echo -e "${GREEN}✅ Docker images built${NC}"

# Start containers
echo ""
echo "🚀 Starting Docker containers..."
docker-compose up -d
echo -e "${GREEN}✅ Containers started${NC}"

# Wait for database to be healthy
echo ""
echo "⏳ Waiting for database to be ready..."
RETRIES=30
until docker-compose exec -T db mysqladmin ping -h localhost --silent > /dev/null 2>&1 || [ $RETRIES -eq 0 ]; do
    echo "   Waiting... ($RETRIES retries left)"
    RETRIES=$((RETRIES-1))
    sleep 2
done

if [ $RETRIES -eq 0 ]; then
    echo -e "${RED}❌ Database failed to start${NC}"
    docker-compose logs db
    exit 1
fi

echo -e "${GREEN}✅ Database is ready${NC}"

# Run migrations
echo ""
echo "🔄 Running database migrations..."
docker-compose exec -T app npx knex migrate:latest
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Migrations completed${NC}"
else
    echo -e "${RED}❌ Migrations failed${NC}"
    exit 1
fi

# Ask about seeding
echo ""
read -p "Do you want to seed the database with admin user? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 Seeding database..."
    docker-compose exec -T app npx knex seed:run
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Database seeded${NC}"
        echo ""
        echo -e "${GREEN}Admin user created:${NC}"
        echo "   Email: admin@jobpredict.com"
        echo "   Password: admin123"
    else
        echo -e "${YELLOW}⚠️  Seeding failed or already done${NC}"
    fi
fi

# Show container status
echo ""
echo "📊 Container Status:"
docker-compose ps

echo ""
echo -e "${GREEN}✨ Setup completed successfully!${NC}"
echo ""
echo "📝 Next steps:"
echo "   • Application: http://localhost:3000"
echo "   • View logs: docker-compose logs -f app"
echo "   • Stop: docker-compose down"
echo "   • Reset: ./scripts/reset.sh"
echo ""

