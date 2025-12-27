#!/bin/bash

# JobPredict - Seed Script
# Seeds the database with initial data

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🌱 Seeding Database"
echo ""

# Check if containers are running
if ! docker-compose ps | grep -q "Up"; then
    echo -e "${RED}❌ Containers are not running${NC}"
    echo "Please start containers first: ./scripts/start.sh"
    exit 1
fi

# Run seeds
echo "🌱 Running seeds..."
docker-compose exec -T app npx knex seed:run

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Database seeded successfully${NC}"
    echo ""
    echo "Admin user:"
    echo "   Email: admin@jobpredict.com"
    echo "   Password: admin123"
else
    echo ""
    echo -e "${YELLOW}⚠️  Seeding failed or already completed${NC}"
fi

echo ""

