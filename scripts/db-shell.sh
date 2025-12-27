#!/bin/bash

# JobPredict - Database Shell Script
# Opens a MySQL shell in the database container

echo "🗄️  Opening MySQL shell..."
echo ""
echo "   Database: jobpredict"
echo "   User: jobuser"
echo "   (Type 'exit' to quit)"
echo ""

docker-compose exec db mysql -u jobuser -pjobpass jobpredict

