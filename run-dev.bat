@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [1/3] docker compose up -d
docker compose up -d
echo [2/3] npm install
call npm install
echo [3/3] npm run dev
call npm run dev
pause
