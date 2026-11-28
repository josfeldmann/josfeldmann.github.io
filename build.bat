@echo off
echo Building the project...
call npm run build

if %errorlevel% neq 0 (
    echo Build failed! Stopping script.
    pause
    exit /b %errorlevel%
)

echo Starting server...
call npx http-server out
pause