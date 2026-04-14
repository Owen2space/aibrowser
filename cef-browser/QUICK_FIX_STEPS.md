# Quick Fix Steps - Agent Automation

## The Problem
Agent says "Done" but browser doesn't navigate.

## The Solution (3 Steps)

### Step 1: Clear Cache & Rebuild
```bash
cd cef-browser
clear-cache.bat
```

### Step 2: Run Browser
```bash
run.bat
```

### Step 3: Test It
1. Press `F12` (open console)
2. Click sparkle icon (Luna Assistant)
3. Click red "Test Bridge" button
4. Watch console - should see `[DEBUG]` logs
5. Browser should navigate to example.com

## Quick Test Commands

Type these in Luna Assistant:
- `go to youtube.com`
- `go to github.com`
- `navigate to reddit.com`

## How to Know It's Fixed

✅ Console shows: `[AssistantPanel v2.1]`
✅ Console shows: `window.luna: {send: ƒ}`
✅ Browser navigates when you click test button
✅ "go to X" commands work instantly

## Still Broken?

### If console shows old logs (no "v2.1"):
```bash
# Close browser, then:
cd cef-browser
clear-cache.bat
run.bat
```

### If console shows "NO BRIDGE":
```bash
# Rebuild C++:
cd cef-browser
build.bat
run.bat
```

### If nothing in console:
- Press F12 to open DevTools
- Make sure you're looking at the Console tab
- Try clicking the test button again

## Files Changed
- `AssistantPanel.tsx` - Added v2.1 logging + test button
- `agentService.ts` - Fixed bridge detection
- `index.html` - Added cache-busting headers
- Built new: `dist/assets/index-CPNLWW9w.js`

## Read More
- `TEST_AGENT_FIX.md` - Detailed testing guide
- `AGENT_FIX_V2.md` - Technical architecture
