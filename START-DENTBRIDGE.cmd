@echo off
setlocal
pushd "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto missingnode
where npm >nul 2>nul
if errorlevel 1 goto missingnode
if not exist ".env" (
  echo Missing .env. Read START-HERE-AR.md and configure the project first.
  goto failed
)
if not exist "node_modules" (
  echo Installing DENTBRIDGE dependencies. Internet is required on the first run.
  call npm ci --ignore-scripts
  if errorlevel 1 goto failed
)
echo.
echo Open http://127.0.0.1:5179/ when Vite reports ready.
echo Keep this window open. Press Ctrl+C to stop.
echo.
call npm run dev -- --host 127.0.0.1 --port 5179 --strictPort
if errorlevel 1 goto failed
popd
exit /b 0
:missingnode
echo Install Node.js 24, then run this file again.
goto failed
:failed
echo.
echo DENTBRIDGE could not start. Read the error above and START-HERE-AR.md.
pause
popd
exit /b 1
