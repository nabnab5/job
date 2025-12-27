# JobPredict - Docker Setup Guide

## Prerequisites
- Docker and Docker Compose installed
- Git (optional)

## Quick Start

1. **Clone or navigate to the project directory**

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file and update the values:
   - `JWT_SECRET`: Change to a strong random secret
   - Database credentials (optional, defaults are fine for development)

3. **Build and start containers**
   ```bash
   docker-compose up --build
   ```

4. **Run database migrations** (if not done automatically)
   ```bash
   docker-compose exec app npx knex migrate:latest
   ```

5. **Seed admin user** (optional)
   ```bash
   docker-compose exec app npx knex seed:run
   ```
   Default admin credentials:
   - Email: `admin@jobpredict.com`
   - Password: `admin123`

6. **Access the application**
   - Frontend: http://localhost:3000
   - Database: localhost:3306 (from host) or `db:3306` (from app container)

## Development Commands

```bash
# Start services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f app
docker-compose logs -f db

# Stop services
docker-compose down

# Stop and remove volumes (⚠️ deletes database data)
docker-compose down -v

# Run migrations
docker-compose exec app npx knex migrate:latest

# Run seeds
docker-compose exec app npx knex seed:run

# Access app container shell
docker-compose exec app sh

# Access database
docker-compose exec db mysql -u jobuser -pjobpass jobpredict
```

## Environment Variables

See `.env.example` for all available environment variables.

Key variables:
- `DATABASE_HOST`: Database hostname (use `db` in Docker)
- `DATABASE_USER`: Database username
- `DATABASE_PASSWORD`: Database password
- `DATABASE`: Database name
- `JWT_SECRET`: Secret for JWT tokens (change in production!)
- `JWT_EXPIRES_IN`: JWT expiration (default: 7d)
- `JWT_COOKIE_EXPIRES`: Cookie expiration in days (default: 7)

## Volumes

- `mysql_data`: Persistent database storage
- `./public/uploads`: File uploads (CVs, photos)

## Troubleshooting

### Database connection errors
- Wait a few seconds after starting containers for DB to initialize
- Check database health: `docker-compose ps`
- View DB logs: `docker-compose logs db`

### Migration errors
- Ensure database is healthy before running migrations
- Check migrations table: `docker-compose exec db mysql -u jobuser -pjobpass jobpredict -e "SELECT * FROM knex_migrations;"`

### Permission errors
- Ensure upload directories exist: `mkdir -p public/uploads/cvs public/uploads/photos`
- Check file permissions in Docker container

