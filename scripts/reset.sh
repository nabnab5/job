#!/bin/bash

# JobPredict - Reset Script
# Stops containers, removes volumes, and resets the project

set -e

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${RED}⚠️  WARNING: This will delete all data!${NC}"
echo ""
read -p "Are you sure you want to reset the project? (yes/no) " -r
echo ""

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "Reset cancelled."
    exit 0
fi

echo "🔄 Resetting JobPredict..."
echo ""

# Stop and remove containers and volumes
echo "🗑️  Removing containers and volumes..."
docker-compose down -v

# Remove uploads (optional)
read -p "Do you want to delete uploaded files? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🗑️  Removing uploads..."
    rm -rf public/uploads/cvs/*
    rm -rf public/uploads/photos/*
    echo -e "${GREEN}✅ Uploads deleted${NC}"
fi

echo ""
echo -e "${GREEN}✅ Reset completed${NC}"
echo ""
echo "To set up again: ./scripts/setup.sh"
echo ""

