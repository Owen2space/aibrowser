# Luna Space CEF - Setup Guide

## Prerequisites

### 1. Install Visual Studio 2022
- Download from: https://visualstudio.microsoft.com/downloads/
- Select "Desktop development with C++"
- Include: MSVC v143, Windows 10/11 SDK, CMake tools

### 2. Install CMake
- Download from: https://cmake.org/download/
- Version 3.21 or higher
- Add to PATH during installation

### 3. Install Python
- Download from: https://www.python.org/downloads/
- Version 3.8 or higher
- Add to PATH during installation

## Download CEF

### Step 1: Get CEF Binary Distribution
1. Go to: https://cef-builds.spotifycdn.com/index.html
2. Select:
   - Branch: Latest Stable (e.g., 120.x)
   - Platform: Windows 64-bit
   - Distribution: Standard
3. Download (approx. 2GB)

### Step 2: Extract CEF
```bash
# Extract to parent directory
cd ..
7z x cef_binary_120.x.x_windows64.tar.bz2
7z x cef_binary_120.x.x_windows64.tar
rename cef_binary_120.x.x_windows64 cef_binary
```

Your directory structure should be:
```
parent-folder/
├── cef_binary/          # CEF distribution
│   ├── include/
│   ├── libcef_dll/
│   ├── Release/
│   └── Resources/
└── cef-browser/         # This project
    ├── src/
    ├── CMakeLists.txt
    └── ...
```

## Build Instructions

### Step 1: Generate Build Files
```bash
cd cef-browser
mkdir build
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
```

### Step 2: Build the Project
```bash
# Debug build
cmake --build . --config Debug

# Release build
cmake --build . --config Release
```

### Step 3: Run the Browser
```bash
# Debug
.\Debug\luna_space_cef.exe

# Release
.\Release\luna_space_cef.exe
```

## Project Structure

```
cef-browser/
├── src/
│   ├── main.cpp                    # Entry point
│   ├── browser/
│   │   ├── browser_app.h/cpp       # CEF application
│   │   ├── browser_client.h/cpp    # Browser client handlers
│   │   ├── browser_window.h/cpp    # Main window
│   │   ├── tab_manager.h/cpp       # Tab management
│   │   └── js_bridge.h/cpp         # JavaScript bridge
│   ├── services/
│   │   ├── ai_service.h/cpp        # AI integration
│   │   └── automation_service.h/cpp # Automation
│   └── resources/
│       └── ui/                     # HTML/CSS/JS UI
├── CMakeLists.txt                  # Build configuration
└── build/                          # Build output
```

## Features Implemented

### Phase 1: Core Browser ✅
- [x] CEF initialization
- [x] Browser window creation
- [x] Multi-tab support
- [x] Navigation (back/forward/reload)
- [x] URL bar
- [x] Tab management

### Phase 2: UI (In Progress)
- [ ] Modern UI with HTML/CSS/JS
- [ ] Sidebar
- [ ] Settings panel
- [ ] Theme system

### Phase 3: Services (Planned)
- [ ] AI search integration
- [ ] Automation engine
- [ ] Bookmarks manager
- [ ] History tracking

## Development Workflow

### 1. Make Changes
Edit C++ files in `src/` directory

### 2. Rebuild
```bash
cd build
cmake --build . --config Debug
```

### 3. Test
```bash
.\Debug\luna_space_cef.exe
```

### 4. Debug
- Open `build/luna_space_cef.sln` in Visual Studio
- Set breakpoints
- Press F5 to debug

## Common Issues

### Issue: CMake can't find CEF
**Solution**: Ensure `cef_binary` folder is in parent directory
```bash
set CEF_ROOT=C:\path\to\cef_binary
cmake .. -DCEF_ROOT=%CEF_ROOT%
```

### Issue: Build fails with linker errors
**Solution**: Make sure you're building for x64
```bash
cmake .. -G "Visual Studio 17 2022" -A x64
```

### Issue: Browser crashes on startup
**Solution**: Copy CEF resources to output directory
```bash
# Resources are copied automatically by CMake
# If missing, manually copy from cef_binary/Resources/
```

### Issue: JavaScript not working
**Solution**: Check browser settings in tab_manager.cpp
```cpp
browser_settings.javascript = STATE_ENABLED;
```

## Next Steps

1. **Complete Browser Window** - Add UI chrome (navbar, tabs, sidebar)
2. **JavaScript Bridge** - Connect C++ backend to HTML/CSS/JS frontend
3. **Port Services** - Migrate AI, automation, bookmarks from Electron version
4. **Testing** - Comprehensive testing of all features
5. **Distribution** - Create installer and auto-update system

## Resources

- CEF Documentation: https://bitbucket.org/chromiumembedded/cef/wiki/Home
- CEF Forum: http://www.magpcss.org/ceforum/
- CEF Tutorial: https://bitbucket.org/chromiumembedded/cef/wiki/Tutorial
- CEF API Docs: https://cef-builds.spotifycdn.com/docs/

## Support

For issues specific to this project:
1. Check this guide first
2. Review CEF documentation
3. Search CEF forum
4. Check example projects in CEF distribution

## Timeline

- **Week 1**: Setup complete, basic browser running ✅
- **Week 2-3**: UI implementation
- **Week 4-5**: Service migration
- **Week 6**: Testing and polish
- **Week 7-8**: Distribution and deployment

Let's build this! 🚀
