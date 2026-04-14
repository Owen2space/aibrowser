# Download CMake (Pre-built Binaries)

You have the CMake source code, but you need the pre-built binaries.

## Quick Download

1. Go to: https://cmake.org/download/
2. Download: **cmake-3.28.1-windows-x86_64.zip** (NOT the source!)
3. Extract to: `C:\TeraBoxDownload\chro\cmake-3.28.1-windows-x86_64`
4. The cmake.exe will be at: `C:\TeraBoxDownload\chro\cmake-3.28.1-windows-x86_64\bin\cmake.exe`

## Or Use Winget (Easiest)

```powershell
winget install Kitware.CMake
```

This installs CMake and adds it to PATH automatically.

## After Installing

Verify it works:
```powershell
cmake --version
```

Then build:
```powershell
cd "C:\Users\Owen\Desktop\der versions\version new\New folder\fyj\broswer\cef-browser"
mkdir build
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
cmake --build . --config Release
```

## Direct Download Link

https://github.com/Kitware/CMake/releases/download/v3.28.1/cmake-3.28.1-windows-x86_64.zip

Extract this ZIP file and you'll have the cmake.exe binary ready to use!
