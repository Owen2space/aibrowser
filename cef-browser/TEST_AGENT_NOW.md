# 🧪 Test Luna Agent Automation - Quick Guide

## ✅ The Fix is Applied

I've fixed the agent automation based on research of how Comet and other AI browsers work.

---

## 🚀 How to Test RIGHT NOW

### Step 1: Open Assistant Panel

Press `Ctrl+Shift+A` or click the "Luna AI" button in the navbar.

### Step 2: Try These Commands

Type each command and press Enter:

#### Test 1: Simple Navigation
```
go to youtube.com
```

**What should happen:**
- Assistant shows: "Perceiving page..."
- Then: "Planning with Gemini..."
- Then: "Plan ready — 2 steps"
- Browser navigates to YouTube
- Shows "Done" with summary

#### Test 2: Scroll
```
scroll down
```

**What should happen:**
- Page scrolls down immediately
- Shows "Done"

#### Test 3: Search Command
```
search for cats on youtube
```

**What should happen:**
- Navigates to YouTube
- Finds search box
- Types "cats"
- Submits search
- Shows results

---

## 🔍 Check the Console (F12)

Open DevTools (F12) and look for these logs:

### Good Signs ✅:
```
[Agent] sendCmd called: navigate youtube.com
[Agent] Using window.luna.send
[Bridge] Sending: navigate youtube.com
```

### Bad Signs ❌:
```
[Agent] No bridge available!
```

If you see the bad sign, the bridge isn't loaded yet. Refresh the page.

---

## 🎯 What Commands Work

### Navigation:
- `go to [url]`
- `navigate to [url]`
- `open [url]`

### Scroll:
- `scroll down`
- `scroll up`
- `scroll to top`
- `scroll to bottom`

### Search:
- `search for [query] on [site]`

### Click:
- `click [element name]`

---

## 🐛 If It Doesn't Work

### Check 1: Is window.luna available?

In console, type:
```javascript
window.luna
```

Should show: `{send: ƒ}`

If undefined, refresh the page.

### Check 2: Are logs appearing?

You should see `[Agent]` logs in console.

If not, the agent isn't running. Try a different command format.

### Check 3: Is the browser navigating?

If logs show but browser doesn't navigate, there's a C++ issue.

---

## 💡 Pro Tips

1. **Be specific**: "go to youtube.com" works better than "youtube"
2. **Wait for completion**: Let each command finish before trying another
3. **Check console**: Logs tell you exactly what's happening
4. **Use simple commands first**: Test navigation before complex workflows

---

## 🎉 Expected Experience

When it works, you'll see:

1. Type command in assistant
2. See planning steps appear
3. Watch browser execute actions
4. Get summary of what happened

It should feel like the browser is "thinking" and then "doing" - just like Comet!

---

## 📝 Report Back

After testing, let me know:

1. ✅ Did navigation work?
2. ✅ Did you see console logs?
3. ✅ Did the browser actually navigate?
4. ❌ Any errors in console?

This will help me debug further if needed!
