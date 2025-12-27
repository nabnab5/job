#!/bin/bash

# JobPredict - Start Script
# Starts Docker containers and ensures migrations are up to date

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo "🚀 Starting JobPredict..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running!${NC}"
    exit 1
fi

# Start containers
echo "🚀 Starting containers..."
docker-compose up -d
echo -e "${GREEN}✅ Containers started${NC}"

# Wait for database
echo "⏳ Waiting for database..."
RETRIES=30
until docker-compose exec -T db mysqladmin ping -h localhost --silent > /dev/null 2>&1 || [ $RETRIES -eq 0 ]; do
    echo "   Waiting... ($RETRIES retries left)"
    RETRIES=$((RETRIES-1))
    sleep 2
done

if [ $RETRIES -eq 0 ]; then
    echo -e "${RED}❌ Database failed to start${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Database is ready${NC}"

# Check if migrations need to be run
echo "🔄 Checking migrations..."
docker-compose exec -T app npx knex migrate:status > /dev/null 2>&1
if [ $? -ne 0 ] || [ -z "$(docker-compose exec -T app npx knex migrate:status 2>/dev/null | grep 'Not yet run')" ]; then
    echo "   Running pending migrations..."
    docker-compose exec -T app npx knex migrate:latest
    echo -e "${GREEN}✅ Migrations up to date${NC}"
fi

echo ""
echo -e "${GREEN}✨ Application is running!${NC}"
echo "   • Frontend: http://localhost:3000"
echo "   • View logs: docker-compose logs -f app"
echo ""

