@echo off
echo Starting Candy Crush Battle Project...

:: Start Backend Server
start "Battle Server" cmd /c "cd server && npm install && npm run dev"

:: Start Frontend Client
start "Battle Client" cmd /c "cd client && npm install && npm run dev"

echo.
echo Both Server and Client are starting in separate windows.
echo Server: http://localhost:3001
echo Client: http://localhost:3000
echo.
pause
