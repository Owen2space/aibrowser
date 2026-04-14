@echo off
echo ========================================
echo Luna Space CEF Browser - Build Script
echo ========================================
echo.

REM Check if build directory exists
if not exist "build" (
    echo Creating build directory...
    mkdir build
)

cd build

echo.
echo Step 1: Generating build files with CMake...
echo ========================================
cmake .. -G "Visual Studio 17 2022" -A x64

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: CMake generation failed!
    echo.
    echo Possible issues:
    echo - Visual Studio 2022 not installed
    echo - CMake not in PATH
    echo - CEF path incorrect
    echo.
    pause
    exit /b 1
)

echo.
echo Step 2: Building Release version...
echo ========================================
cmake --build . --config Release

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    echo Check the output above for errors.
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo BUILD SUCCESSFUL!
echo ========================================
echo.
echo Executable location: build\Release\luna_space_cef.exe
echo.
echo To run the browser:
echo   cd build\Release
echo   luna_space_cef.exe
echo.
pause
