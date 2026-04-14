# Install Requirements for CEF Browser

You need CMake and Visual Studio 2022 to build the browser.

## Option 1: Install CMake via Chocolatey (Easiest)

If you have Chocolatey package manager:

```powershell
# Run PowerShell as Administrator
choco install cmake --installargs 'ADD_CMAKE_TO_PATH=System'
```

Then restart your terminal.

## Option 2: Install CMake Manually

1. Download CMake from: https://cmake.org/download/
2. Get the Windows x64 Installer (cmake-3.x.x-windows-x86_64.msi)
3. Run the installer
4. **IMPORTANT**: Check "Add CMake to system PATH for all users"
5. Complete installation
6. Restart your terminal

## Option 3: Use Visual Studio's CMake

If you have Visual Studio 2022 installed:

1. Open Visual Studio Installer
2. Modify your VS 2022 installation
3. Under "Individual components", search for "CMake"
4. Check "C++ CMake tools for Windows"
5. Install

Then use Visual Studio's CMake:
```powershell
# Find VS CMake (usually here)
& "C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin\cmake.exe" --version
```

## Verify Installation

After installing, restart your terminal and run:

```powershell
cmake --version
```

You should see something like:
```
cmake version 3.28.1
```

## Install Visual Studio 2022 (If Not Installed)

1. Download from: https://visualstudio.microsoft.com/downloads/
2. Get "Community" edition (free)
3. During installation, select:
   - ✅ Desktop development with C++
   - ✅ MSVC v143 build tools
   - ✅ Windows 10/11 SDK
   - ✅ C++ CMake tools for Windows

## After Installing

Once CMake is installed and in PATH:

```powershell
cd C:\Users\Owen\Desktop\der versions\version new\New folder\fyj\broswer\cef-browser
.\build.bat
```

The build should work!

## Quick Install Commands

### Using winget (Windows Package Manager)
```powershell
winget install Kitware.CMake
```

### Using Chocolatey
```powershell
choco install cmake
```

### Using Scoop
```powershell
scoop install cmake
```

After any of these, restart your terminal and try building again!
