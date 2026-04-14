# Luna Space Testing Guide

## Quick Start

### 1. Build the Browser
```bash
cd cef-browser
./build.bat
```

### 2. Run the Browser
```bash
./run.bat
```

## What You Should See

### UI Layout
- **Top Navbar**: Back/Forward/Refresh buttons + URL bar + New Tab/Settings buttons
- **Tabs Bar**: Tab list with close buttons
- **Split Screen**:
  - **Left (70%)**: Browser view area
  - **Right (30%)**: Luna AI chat panel

### AI Panel Features
- Welcome message from Luna AI
- Quick action buttons:
  - 📄 Summarize page
  - 💡 Explain this
  - 🔍 Search web
- Chat input box at bottom
- Send button

## Testing Features

### 1. Test AI Chat (Demo Mode)

**Open Browser DevTools**: Press `F12`

**Check Console**: You should see:
```
[Bridge] Initializing Luna Bridge...
[AI] Initializing Luna AI...
[Automation] Initializing automation system...
[Tabs] Initializing tab manager...
[Luna] Initializing Luna Space...
```

**Try Chatting**:
1. Type in the AI input box: "Hello Luna"
2. Press Enter or click Send
3. You should see your message and a demo response

**Try Quick Actions**:
1. Click "📄 Summarize page"
2. See demo response about summarization

### 2. Test Navigation

**URL Bar**:
1. Click the URL bar
2. Type: `google.com`
3. Press Enter
4. Check console for: `[Bridge Demo] navigate {url: "https://google.com"}`

**Navigation Buttons**:
1. Click Back button (should be disabled initially)
2. Click Refresh button
3. Check console for navigation logs

### 3. Test Tab Management

**Create New Tab**:
1. Click the `+` button in navbar
2. New tab should appear in tabs bar
3. Check console: `[Tabs] Tab created: 1 https://www.google.com`

**Switch Tabs**:
1. Click on different tabs
2. Active tab should highlight
3. URL bar should update

**Close Tab**:
1. Click `×` on a tab
2. Tab should close (won't close if it's the last tab)
3. Check console: `[Tabs] Tab closed: 1`

### 4. Test Automation Overlay

**In Browser Console**, run:
```javascript
// Test automation overlay
window.lunaAutomation.demoSearchAmazon('laptop');
```

**You Should See**:
1. Dark overlay appears over browser pane
2. "AI is working..." message
3. Step-by-step progress:
   - ⏳ Opening Amazon.com
   - ▶️ Waiting for page to load
   - ✅ Typing "laptop" in search box
   - etc.
4. Overlay disappears after completion

### 5. Test with Real Gemini API (Optional)

**Get API Key**:
1. Go to: https://makersuite.google.com/app/apikey
2. Create a new API key

**Set API Key in Console**:
```javascript
window.lunaAI.setApiKey('YOUR_GEMINI_API_KEY_HERE');
```

**Test Real AI**:
1. Type in AI chat: "What is artificial intelligence?"
2. Wait for real Gemini response
3. Should see actual AI-generated answer

### 6. Test AI Panel Toggle

**Toggle Button**:
1. Click the `×` button in AI panel header
2. AI panel should collapse
3. Browser pane expands to full width
4. Click again to restore

## Console Commands

### Bridge Commands
```javascript
// Navigate
await window.lunaBridge.navigate('https://github.com');

// Go back
await window.lunaBridge.goBack();

// Reload
await window.lunaBridge.reload();

// Create tab
await window.lunaBridge.createTab('https://google.com');
```

### AI Commands
```javascript
// Send message
await window.lunaAI.sendMessage('Tell me about CEF');

// Summarize page
await window.lunaAI.summarizePage();

// Clear history
window.lunaAI.clearHistory();
```

### Tab Commands
```javascript
// Get active tab
const tab = window.lunaTabs.getActiveTab();
console.log(tab);

// Get all tabs
const tabs = window.lunaTabs.getAllTabs();
console.log(tabs);

// Create tab
await window.lunaTabs.createTab('https://example.com', 'Example');
```

### Automation Commands
```javascript
// Show overlay
window.lunaAutomation.show('Testing automation...');

// Add steps
window.lunaAutomation.addStep('Step 1', 'pending');
window.lunaAutomation.addStep('Step 2', 'running');
window.lunaAutomation.addStep('Step 3', 'completed');

// Hide overlay
window.lunaAutomation.hide();

// Run demo workflow
await window.lunaAutomation.demoSearchAmazon('laptop');
```

## Expected Behavior

### ✅ Working Now
- Split-screen UI layout
- AI chat interface (demo mode)
- Tab UI management
- Navigation controls UI
- Automation overlay display
- All JavaScript modules load
- Console logging works

### ⏳ Needs C++ Integration
- Actual browser navigation (currently logs to console)
- Real tab switching (currently UI only)
- CEF browser embedding in left pane
- JavaScript ↔ C++ communication via cefQuery
- Page content extraction
- Script execution in pages

## Troubleshooting

### Issue: Blank Window
**Solution**: Check that `comet.html` exists in `build/Release/resources/ui/`

### Issue: No Console Logs
**Solution**: Open DevTools with F12, check Console tab

### Issue: JavaScript Errors
**Solution**: Check that all 5 JS files are in `build/Release/resources/ui/js/`:
- luna-bridge.js
- luna-ai.js
- luna-automation.js
- luna-tabs.js
- luna-main.js

### Issue: AI Not Responding
**Solution**: This is expected in demo mode. Set Gemini API key for real responses.

### Issue: Tabs Not Working
**Solution**: This is expected - tabs need C++ integration to create actual browser instances.

## Next Steps

After confirming the UI works:

1. **Implement C++ JavaScript Binding**
   - Add `OnContextCreated` in `browser_client.cpp`
   - Register `cefQuery` function
   - Handle messages from JavaScript

2. **Implement Message Handlers**
   - Handle navigation requests
   - Handle tab creation/switching
   - Handle automation commands

3. **Embed Browser in Split-Screen**
   - Modify `browser_window.cpp`
   - Create browser as child of left pane
   - Position correctly in split-screen layout

4. **Test Full Integration**
   - Real navigation
   - Real tab switching
   - AI with page context
   - Automation execution

## Demo Video Script

1. Show split-screen layout
2. Type in AI chat, show demo response
3. Click quick actions
4. Create new tabs
5. Switch between tabs
6. Test automation overlay
7. Toggle AI panel
8. Show console logs

## Success Criteria

✅ UI loads without errors
✅ Split-screen layout displays correctly
✅ AI chat accepts input and shows responses
✅ Tabs can be created and switched (UI level)
✅ Navigation controls are functional (UI level)
✅ Automation overlay displays correctly
✅ Console shows all initialization messages
✅ No JavaScript errors in console

The JavaScript layer is complete and ready for C++ integration!
