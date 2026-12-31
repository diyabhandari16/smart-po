@echo off
if not exist .env (
  echo Missing .env file. Copy .env.example to .env and configure your destination.
  exit /b 1
)
call npm run watch-poc