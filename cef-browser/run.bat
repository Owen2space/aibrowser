@echo off
echo ========================================
echo Luna Space CEF Browser - Run
echo ========================================
echo.

if not exist "build\Release\luna_space_cef.exe" (
    echo ERROR: Browser not built yet!
    echo.
    echo Please run build.bat first to compile the browser.
    echo.
    pause
    exit /b 1
)

echo Starting Luna Space Browser...
echo.

cd build\Release
start luna_space_cef.exe

echo Browser started!
echo.
echo If the browser doesn't open, check for error messages above.
echo.
