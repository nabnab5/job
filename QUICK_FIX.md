# Quick Fix Guide - MySQL Authentication Error

## Problem
The error `ER_NOT_SUPPORTED_AUTH_MODE: Client does not support authentication protocol requested by server` occurs because:

1. MySQL 8.0 uses `caching_sha2_password` by default
2. The old `mysql` package doesn't support it
3. We need to use `mysql2` instead

## Solution Applied

### 1. Updated Database Connection (`config/database.js`)
- Changed from `mysql` to `mysql2` package
- Added `authPlugin: 'mysql_native_password'` for compatibility

### 2. Updated Docker MySQL Configuration (`docker-compose.yml`)
- Added `command: --default-authentication-plugin=mysql_native_password`
- This makes MySQL 8.0 use the older (but compatible) authentication method

### 3. Fixed Error Handling (`controllers/auth.js`)
- Added proper null checks for database results
- Improved error handling in register function

## Next Steps

**IMPORTANT**: You need to rebuild and restart your containers:

```bash
# Stop current containers
docker-compose down

# Remove old database volume (WARNING: This deletes data!)
docker volume rm loginjobpredection_mysql_data

# Rebuild and start
docker-compose up --build -d

# Run migrations
docker-compose exec app npx knex migrate:latest

# Seed admin user (optional)
docker-compose exec app npx knex seed:run
```

OR use the script:
```bash
./scripts/reset.sh  # This will remove volumes
./scripts/setup.sh  # This will rebuild everything
```

## Why This Happens

MySQL 8.0 introduced a new authentication plugin (`caching_sha2_password`) that is more secure but not compatible with older MySQL clients like the `mysql` npm package. The `mysql2` package supports it, but we're configuring MySQL to use the older `mysql_native_password` for maximum compatibility.

## Verification

After rebuilding, check logs:
```bash
docker-compose logs app | grep "Connected to the database"
```

You should see: `Connected to the database` without errors.

