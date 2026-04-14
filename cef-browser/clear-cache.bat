@echo off
echo ========================================
echo Luna Space - Clear Cache and Rebuild
echo ========================================
echo.

echo [1/3] Clearing CEF cache...
if exist "build\Release\cache" (
    rmdir /s /q "build\Release\cache"
    echo Cache cleared.
) else (
    echo No cache found.
)
echo.

echo [2/3] Rebuilding React UI...
cd resources\luna-react-ui
call npm run build
cd ..\..
echo.

echo [3/3] Done!
echo.
echo Now run: run.bat
echo.
pause
