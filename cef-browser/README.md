# Luna Space - Chromium Browser

A modern, AI-powered browser built with CEF (Chromium Embedded Framework).

## Features

- ✅ Native Chromium engine (no Electron)
- ✅ Multi-tab browsing
- ✅ Full Google/YouTube login support
- 🚧 AI-powered search
- 🚧 Automation capabilities
- 🚧 Modern UI with themes

## Quick Start

### 1. Download CEF (One-time setup)
```bash
# Download from: https://cef-builds.spotifycdn.com/index.html
# Select: Windows 64-bit, Standard Distribution, Latest Stable
# Extract to parent directory as 'cef_binary'
```

### 2. Build
```bash
cd cef-browser
mkdir build
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
cmake --build . --config Release
```

### 3. Run
```bash
.\Release\luna_space_cef.exe
```

## Requirements

- Windows 10/11 (64-bit)
- Visual Studio 2022 with C++ tools
- CMake 3.21+
- 8GB RAM minimum
- 5GB disk space

## Project Status

### ✅ Completed
- CEF integration
- Basic browser window
- Multi-tab support
- Navigation controls
- Tab management

### 🚧 In Progress
- Modern UI implementation
- JavaScript bridge
- Settings panel

### 📋 Planned
- AI search integration
- Automation engine
- Bookmarks & history
- Extensions support

## Documentation

- [Setup Guide](SETUP_GUIDE.md) - Detailed setup instructions
- [Migration Plan](../CEF_MIGRATION_PLAN.md) - Full migration roadmap
- [CEF Docs](https://bitbucket.org/chromiumembedded/cef/wiki/Home) - Official CEF documentation

## Architecture

```
Luna Space CEF
├── C++ Core (Browser Engine)
│   ├── CEF Integration
│   ├── Tab Management
│   ├── Window Management
│   └── System Integration
├── JavaScript Bridge
│   └── C++ ↔ JS Communication
└── HTML/CSS/JS UI
    ├── React Components (adapted)
    ├── Theme System
    └── Settings Panel
```

## Why CEF?

- **Native Chromium**: Full Chrome compatibility
- **Google Login**: Works without OAuth workarounds
- **Performance**: Better than Electron
- **Control**: Full access to Chromium features
- **Modern**: Latest Chromium engine

## Development

### Build Debug Version
```bash
cmake --build . --config Debug
.\Debug\luna_space_cef.exe
```

### Debug in Visual Studio
```bash
# Open build/luna_space_cef.sln
# Set breakpoints
# Press F5
```

### Add Features
1. Edit C++ files in `src/`
2. Rebuild: `cmake --build . --config Debug`
3. Test changes

## Contributing

This is a migration from Electron to CEF. Core features are being ported from the original Luna Space browser.

## License

MIT License - See LICENSE file

## Support

- CEF Forum: http://www.magpcss.org/ceforum/
- Issues: Create an issue in this repository
- Documentation: See SETUP_GUIDE.md

---

Built with ❤️ using Chromium Embedded Framework
