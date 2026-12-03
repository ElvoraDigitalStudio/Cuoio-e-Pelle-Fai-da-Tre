@echo off
setlocal DisableDelayedExpansion

if not exist "%~dp0index.html" (
    echo Estrai tutti i file dello ZIP nella stessa cartella, poi riprova.
    pause
    exit /b 1
)

set "CUOIO_CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CUOIO_CHROME%" set "CUOIO_CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CUOIO_CHROME%" set "CUOIO_CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%CUOIO_CHROME%" (
    echo Google Chrome non trovato. Serve Chrome per questo avvio locale con musica.
    pause
    exit /b 1
)

start "" "%CUOIO_CHROME%" "--user-data-dir=%TEMP%\CuoioEPelle-Chrome" --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required --new-window "%~dp0index.html"
