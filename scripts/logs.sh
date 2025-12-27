#!/bin/bash

# JobPredict - Logs Script
# Shows Docker container logs

SERVICE=${1:-app}

echo "📋 Viewing logs for: $SERVICE"
echo "   (Press Ctrl+C to exit)"
echo ""

docker-compose logs -f $SERVICE

