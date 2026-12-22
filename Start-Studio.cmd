@echo off
setlocal
cd /d "%~dp0"
".local\builder\node_modules\node-win-x64\bin\node.exe" "tuzhu\windows.mjs" %*
if errorlevel 1 (
  echo Studio did not start. See tuzhu\README.md.
  if "%~1"=="" pause
  exit /b 1
)
