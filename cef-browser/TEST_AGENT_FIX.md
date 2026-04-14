# Test Agent Automation Fix

## Quick Start

### 1. Clear Cache and Rebuild
```bash
cd cef-browser
clear-cache.bat
```

### 2. Run Browser
```bash
run.bat
```

### 3. Open DevTools
Press `F12` to open browser console

### 4. Test the Bridge

#### Method A: Debug Button
1. Click the sparkle icon (top-right) to open Luna Assistant
2. Click the red "🔧 Test Bridge (DEBUG)" button
3. Watch console for output

#### Method B: Type Command
1. Open Luna Assistant
2. Type: `go to youtube.com`
3. Press Enter
4. Watch console for output

## What to Look For

### ✅ SUCCESS - Console Output
```
[DEBUG] Testing bridge...
[DEBUG] window.luna: {send: ƒ}
[DEBUG] Calling luna.send("navigate", "https://example.com")
```

Or when typing "go to youtube.com":
```
[AssistantPanel v2.1] handleSend called with: go to youtube.com
[AssistantPanel v2.1] Direct navigation to: youtube.com
[AssistantPanel v2.1] luna exists? true
[AssistantPanel v2.1] Using window.luna.send
```

**Result:** Browser should navigate to the URL

### ❌ FAILURE - Old Cache
```
[AssistantPanel] handleSend called with: go to youtube.com
```
(Notice: NO "v2.1" in the log)

**Fix:** Run `clear-cache.bat` and try again

### ❌ FAILURE - No Bridge
```
[DEBUG] window.luna: undefined
[DEBUG] window.lunaBridge: undefined
[DEBUG] NO BRIDGE FOUND!
```

**Fix:** 
1. Rebuild C++: `build.bat`
2. Check that you're on the React UI page (not a content page)
3. The bridge is only injected into the UI browser

## Test Scenarios

### Test 1: Simple Navigation
**Input:** `go to github.com`
**Expected:** Browser navigates to GitHub
**Console:** Should show `[AssistantPanel v2.1]` logs

### Test 2: Full Agent Task
**Input:** `search for best laptops 2026 on google`
**Expected:** 
1. Agent creates a plan
2. Navigates to Google
3. Types in search box
4. Submits search
**Console:** Should show agent planning and execution steps

### Test 3: Debug Button
**Action:** Click "Test Bridge (DEBUG)" button
**Expected:** Browser navigates to example.com
**Console:** Should show detailed bridge detection

## Common Issues

### Issue: "Nothing happens"
**Symptoms:** Type command, see "Done", but browser doesn't move
**Cause:** Bridge not connected or old cache
**Fix:**
1. Check console for `v2.1` in logs
2. If missing, run `clear-cache.bat`
3. If present, check for bridge errors

### Issue: "Bridge not available"
**Symptoms:** Console shows `NO BRIDGE AVAILABLE!`
**Cause:** C++ bridge injection failed
**Fix:**
1. Verify you're on the UI page (check URL bar)
2. Rebuild C++: `build.bat`
3. Check C++ console for injection logs

### Issue: "Old logs still showing"
**Symptoms:** Console shows `[AssistantPanel]` without `v2.1`
**Cause:** Browser is loading cached JavaScript
**Fix:**
1. Close browser completely
2. Run `clear-cache.bat`
3. Run `run.bat` again
4. Hard refresh: Ctrl+Shift+R

## Verification Checklist

- [ ] Console shows `[AssistantPanel v2.1]` logs
- [ ] Console shows `[Agent v2.1]` logs
- [ ] Title bar shows "Luna Space v2.1"
- [ ] Debug button appears in Assistant Panel
- [ ] Clicking debug button navigates to example.com
- [ ] Typing "go to X" navigates to X
- [ ] Console shows `window.luna: {send: ƒ}`

## Advanced Debugging

### Check Bridge Injection
Open console and type:
```javascript
window.luna
window.lunaBridge
```

Should see:
```javascript
{send: ƒ}
{navigate: ƒ, goBack: ƒ, goForward: ƒ, ...}
```

### Manual Bridge Test
```javascript
window.luna.send('navigate', 'https://google.com')
```

Should navigate immediately.

### Check C++ Logs
If you have Visual Studio or DebugView running, look for:
```
[BrowserClient] Injected window.luna bridge
[BrowserClient] Received IPC message: luna_cmd
[BrowserClient] luna_cmd: navigate payload: https://google.com
[BrowserWindow] NavigateToURL: https://google.com
```

## Success Criteria

✅ You've successfully fixed the agent automation when:
1. Debug button navigates to example.com
2. "go to X" commands work instantly
3. Console shows v2.1 logs
4. Full agent tasks execute (navigate, click, type, etc.)

## Still Not Working?

If you've tried everything:
1. Check `AGENT_FIX_V2.md` for detailed architecture
2. Verify CEF is properly installed
3. Check for C++ compilation errors
4. Review `browser_client.cpp` OnProcessMessageReceived
5. Consider adding more C++ logging with OutputDebugStringA
