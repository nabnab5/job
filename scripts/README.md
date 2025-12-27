# JobPredict - Scripts Directory

This directory contains utility scripts to manage the JobPredict application.

## Available Scripts

### 🚀 Setup Script
**`setup.sh`** - Complete project setup
- Checks and creates `.env` file
- Builds Docker images
- Starts containers
- Runs migrations
- Optionally seeds database

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### ▶️ Start Script
**`start.sh`** - Start the application
- Starts Docker containers
- Waits for database
- Checks and runs migrations if needed

```bash
chmod +x scripts/start.sh
./scripts/start.sh
```

### 🛑 Stop Script
**`stop.sh`** - Stop the application
- Stops all Docker containers

```bash
chmod +x scripts/stop.sh
./scripts/stop.sh
```

### 🔄 Reset Script
**`reset.sh`** - Reset the entire project
- Stops containers
- Removes volumes (deletes database)
- Optionally removes uploads

```bash
chmod +x scripts/reset.sh
./scripts/reset.sh
```

### 🗄️ Migration Script
**`migrate.sh`** - Run database migrations
- Ensures containers are running
- Runs pending migrations

```bash
chmod +x scripts/migrate.sh
./scripts/migrate.sh
```

### 🌱 Seed Script
**`seed.sh`** - Seed the database
- Runs seed files (creates admin user)

```bash
chmod +x scripts/seed.sh
./scripts/seed.sh
```

### 📋 Logs Script
**`logs.sh`** - View container logs
- Shows logs for a specific service
- Default: `app` service

```bash
chmod +x scripts/logs.sh
./scripts/logs.sh          # View app logs
./scripts/logs.sh db       # View database logs
```

### 💻 Database Shell Script
**`db-shell.sh`** - Open MySQL shell
- Opens interactive MySQL shell in database container

```bash
chmod +x scripts/db-shell.sh
./scripts/db-shell.sh
```

## Quick Start

1. **First time setup:**
   ```bash
   chmod +x scripts/*.sh
   ./scripts/setup.sh
   ```

2. **Daily use:**
   ```bash
   ./scripts/start.sh      # Start the app
   ./scripts/logs.sh       # View logs
   ./scripts/stop.sh       # Stop the app
   ```

3. **Development:**
   ```bash
   ./scripts/migrate.sh    # After creating new migrations
   ./scripts/db-shell.sh   # To inspect database
   ```

## Windows Users

If you're on Windows using Git Bash or WSL, these scripts should work. If not, you can:

1. Use Git Bash (comes with Git for Windows)
2. Use WSL (Windows Subsystem for Linux)
3. Use the equivalent PowerShell scripts (see `scripts/ps/` if available)

## Troubleshooting

### Permission Denied
Make scripts executable:
```bash
chmod +x scripts/*.sh
```

### Docker Not Running
Start Docker Desktop before running scripts.

### Database Connection Issues
Wait a few seconds after starting containers, or check logs:
```bash
./scripts/logs.sh db
```

