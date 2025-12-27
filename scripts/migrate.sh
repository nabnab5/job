#!/bin/bash

# JobPredict - Migration Script
# Runs database migrations

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🔄 Running Database Migrations"
echo ""

# Check if containers are running
if ! docker-compose ps | grep -q "Up"; then
    echo -e "${YELLOW}⚠️  Containers are not running. Starting them...${NC}"
    docker-compose up -d
    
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
fi

# Run migrations
echo "🔄 Running migrations..."
docker-compose exec -T app npx knex migrate:latest

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Migrations completed successfully${NC}"
else
    echo ""
    echo -e "${RED}❌ Migrations failed${NC}"
    exit 1
fi

echo ""

