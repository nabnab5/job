#!/bin/bash

# JobPredict - Stop Script
# Stops Docker containers

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🛑 Stopping JobPredict..."
echo ""

# Stop containers
docker-compose down

echo ""
echo -e "${GREEN}✅ Containers stopped${NC}"
echo ""
echo "To start again: ./scripts/start.sh"

