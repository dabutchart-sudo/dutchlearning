@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher py.exe was not found. Install Python or run python preview\serve-safe-dev.py.
  pause
  exit /b 1
)
start "" "http://127.0.0.1:8771/"
py -3 preview\serve-safe-dev.py
pause
