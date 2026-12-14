@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Reset database to server/init-db/01-schema.sql
docker compose down -v
docker compose up -d
echo Done. Wait ~15s for MariaDB to finish loading.
timeout /t 15
