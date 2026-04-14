# Luna Space - Quick Reference Card

## 🚀 Run Luna Space

```bash
cd cef-browser
./run.bat
```

---

## 🎮 Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Enter` in URL bar | Navigate to URL or search |
| `Enter` in AI chat | Send message |
| `Shift + Enter` in AI chat | New line |
| `F12` | Open DevTools |
| `Ctrl + T` | New tab (coming soon) |
| `Ctrl + W` | Close tab (coming soon) |

---

## 💬 AI Chat Commands

### Quick Actions (Click Buttons)
- 📄 **Summarize page** - Get page summary
- 💡 **Explain this** - Explain page content
- 🔍 **Search web** - Start web search

### Chat Examples
```
"Hello Luna"
"Summarize this page"
"Search for best laptops 2024"
"Explain what this website does"
```

---

## 🔧 Console Commands (F12)

### Bridge (Navigation)
```javascript
// Navigate to URL
await window.lunaBridge.navigate('https://github.com');

// Go back
await window.lunaBridge.goBack();

// Reload page
await window.lunaBridge.reload();
```

### AI
```javascript
// Set Gemini API key
window.lunaAI.setApiKey('YOUR_KEY');

// Send message
await window.lunaAI.sendMessage('Tell me about AI');

// Summarize current page
await window.lunaAI.summarizePage();
```

### Tabs
```javascript
// Create new tab
await window.lunaTabs.createTab('https://google.com', 'Google');

// Get active tab
const tab = window.lunaTabs.getActiveTab();
console.log(tab);

// Get all tabs
const tabs = window.lunaTabs.getAllTabs();
console.log(tabs);
```

### Automation
```javascript
// Show automation overlay
window.lunaAutomation.show('Working...');

// Demo: Search Amazon
await window.lunaAutomation.demoSearchAmazon('laptop');

// Custom workflow
const steps = [
    { action: 'navigate', url: 'https://example.com', description: 'Opening site' },
    { action: 'wait', duration: 2000, description: 'Waiting' },
    { action: 'click', selector: '#button', description: 'Clicking button' }
];
await window.lunaAutomation.executeWorkflow(steps);
```

---

## 🎨 UI Elements

### Navbar Buttons
- `←` Back (disabled when no history)
- `→` Forward (disabled when no forward history)
- `⟳` Refresh current page
- `+` Create new tab
- `⚙` Open settings (coming soon)

### AI Panel
- **Header**: Luna AI title with toggle button
- **Messages**: Chat history
- **Quick Actions**: Pre-defined action buttons
- **Input**: Type messages here
- **Send**: Click or press Enter

### Tabs Bar
- Click tab to switch
- Click `×` to close tab
- Can't close last tab

---

## 🔑 Gemini API Setup

### Get API Key
1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

### Set in Luna Space
```javascript
// In browser console (F12):
window.lunaAI.setApiKey('YOUR_API_KEY_HERE');
```

### Verify
Type in AI chat: "What is AI?"
- With key: Real AI response
- Without key: Demo response

---

## 📊 Status Indicators

### Automation Overlay
- ⏳ **Pending** - Step queued
- ▶️ **Running** - Step executing
- ✅ **Completed** - Step successful
- ❌ **Error** - Step failed

### Tab States
- **Active**: Lighter background
- **Inactive**: Darker background
- **Loading**: (coming soon)

---

## 🐛 Troubleshooting

### No console logs?
Press `F12` to open DevTools

### AI not responding?
Set Gemini API key (see above)

### Tabs not working?
This is expected - needs C++ integration

### Blank window?
Check that files exist in `build/Release/resources/ui/`

### JavaScript errors?
Rebuild: `cd cef-browser && ./build.bat`

---

## 📁 Important Files

### UI Files
```
cef-browser/resources/ui/
├── comet.html              # Main HTML
├── styles/comet.css        # Styling
└── js/
    ├── luna-bridge.js      # CEF bridge
    ├── luna-ai.js          # AI integration
    ├── luna-automation.js  # Automation
    ├── luna-tabs.js        # Tab management
    └── luna-main.js        # Main controller
```

### Documentation
```
cef-browser/
├── TEST_LUNA_SPACE.md              # Testing guide
├── WHAT_YOU_WILL_SEE.md            # Visual guide
├── QUICK_REFERENCE.md              # This file
└── CEF_COMET_IMPLEMENTATION_COMPLETE.md  # Full docs
```

---

## 🎯 What Works Now

✅ Split-screen UI layout
✅ AI chat interface (demo mode)
✅ Tab UI management
✅ Navigation controls UI
✅ Automation overlay display
✅ URL bar with smart detection
✅ Quick action buttons
✅ Console commands
✅ Gemini API integration (with key)

---

## 🔮 Coming Soon (Needs C++ Integration)

⏳ Real browser navigation
⏳ Actual tab switching
⏳ Page content extraction
⏳ Script execution
⏳ Browser embedding in left pane

---

## 💡 Tips

1. **Use DevTools**: Press F12 to see what's happening
2. **Check Console**: All actions log to console
3. **Try Demo Mode**: Works without API key
4. **Test Automation**: Run `window.lunaAutomation.demoSearchAmazon('laptop')`
5. **Explore API**: All functions available in console

---

## 🆘 Need Help?

### Check Documentation
- `TEST_LUNA_SPACE.md` - Detailed testing guide
- `WHAT_YOU_WILL_SEE.md` - Visual walkthrough
- `CEF_COMET_IMPLEMENTATION_COMPLETE.md` - Full implementation details

### Console Logging
All systems log their actions:
```
[Bridge] - CEF communication
[AI] - AI operations
[Automation] - Automation steps
[Tabs] - Tab management
[Luna] - Main controller
```

### Demo Workflows
Try these in console:
```javascript
// Search Amazon
await window.lunaAutomation.demoSearchAmazon('laptop');

// Fill form
await window.lunaAutomation.demoFillForm({
    name: 'John Doe',
    email: 'john@example.com'
});
```

---

## 🌙 Enjoy Luna Space!

All 5 features are implemented and ready to test. The UI is fully functional in demo mode, and ready for C++ integration to enable full browser capabilities.

**Happy browsing!** 🚀
