# 🧪 Testing the Comet/Perplexity UX

## Quick Test Guide

### 🚀 Build and Run

```bash
cd cef-browser/resources/luna-react-ui
npm run build
cd ../..
.\run.bat
```

---

## ✅ Test Cases

### 1. **Smart URL Detection**

Type these in the navbar or new tab - should navigate directly:

- `google.com`
- `youtube.com`
- `github.com/microsoft/vscode`
- `localhost:3000`
- `192.168.1.1`
- `www.reddit.com`
- `https://example.com`

**Expected:** Browser navigates, CEF content shows

---

### 2. **Smart Query Detection**

Type these - should show AI mode:

- `best laptops 2026`
- `how to learn React`
- `what is quantum computing`
- `explain AI simply`
- `top tech news today`
- `NVDA stock analysis`

**Expected:** AI mode activates, streaming answer appears

---

### 3. **AI Mode Features**

After typing a query:

✅ **Streaming Effect**
- Answer appears character by character
- Blinking cursor while streaming
- Smooth, natural typing

✅ **Tabs**
- Click "Answer" tab - see AI response
- Click "Sources" tab - see source cards
- Click "Images" tab (if available) - see image grid

✅ **Source Cards**
- Hover over cards - they scale up
- Click a card - navigates to that URL
- See favicon, title, snippet, domain

✅ **Response Time**
- Check bottom of answer
- Shows "Answered in X.XXs"

---

### 4. **Mode Switching**

Test smooth transitions:

1. Start on New Tab
2. Type a query → AI mode
3. Click a source card → Web mode
4. Type a new query → Back to AI mode
5. Type a URL → Web mode

**Expected:** Smooth fades, no flicker, CEF shows/hides correctly

---

### 5. **New Tab Experience**

On new tab page:

✅ **Main Input**
- Type query → AI mode
- Type URL → Navigate

✅ **Quick Prompts**
- Click "What happened in tech today?" → AI mode
- Click "Explain quantum computing simply" → AI mode

✅ **Cards**
- Click NVDA stock card → AI search for stock
- Click Trending card → AI search for news

---

### 6. **Navbar Behavior**

Test navbar input:

✅ **URL Mode**
- Shows current URL when browsing
- Can edit and navigate

✅ **Query Mode**
- Shows current query in AI mode
- Can edit and re-search

✅ **Focus State**
- Click input → highlights current value
- Type → updates value
- Press Enter → submits

---

## 🎨 Visual Checks

### Dark Theme (Default)

- Background: Very dark (`#0A0A0F`)
- Cards: Dark gray (`#141419`)
- Text: White/gray
- Accent: Purple (`#6366F1`)
- Smooth gradients

### Animations

- ✅ Streaming text is smooth
- ✅ Loading dots pulse
- ✅ Tab underline slides
- ✅ Cards hover smoothly
- ✅ Mode transitions fade

---

## 🐛 Common Issues

### Issue: "AI mode not showing"
**Fix:** Check that default search engine is set to "Luna" in Settings

### Issue: "Streaming too fast/slow"
**Fix:** Edit `AIModePage.tsx`, change interval from `8` to desired ms

### Issue: "URLs being treated as queries"
**Fix:** Check `inputDetector.ts`, add pattern to URL_PATTERNS

### Issue: "Sources not clickable"
**Fix:** Check browser console for errors, verify onNavigate prop

---

## 📊 Performance Checks

### Response Times

Typical ranges:
- Identity queries: 0.5-1s
- Direct answers: 1-2s
- Search queries: 2-4s

### Streaming Speed

- Should feel natural (not instant, not slow)
- ~8ms per character = ~125 chars/second
- Full answer (800 words) streams in ~6-8 seconds

### UI Responsiveness

- Input should be instant
- Tab switches < 200ms
- Mode transitions < 150ms
- No lag or stutter

---

## 🎯 User Experience Goals

When testing, ask yourself:

1. **Does it feel smart?**
   - Does Luna understand my intent?
   - Do I need to think about "search vs navigate"?

2. **Does it feel fast?**
   - Are answers appearing quickly?
   - Are transitions smooth?

3. **Does it feel polished?**
   - Are animations smooth?
   - Is the UI clean and uncluttered?

4. **Does it feel helpful?**
   - Are answers comprehensive?
   - Are sources relevant?
   - Can I easily explore further?

---

## 🎉 Success Criteria

✅ URLs navigate directly without showing AI mode
✅ Queries show AI mode with streaming answers
✅ Source cards are clickable and navigate correctly
✅ Tabs switch smoothly between Answer/Sources/Images
✅ Mode transitions are smooth (no flicker)
✅ Response times are displayed
✅ Streaming effect feels natural
✅ Hover effects work on all interactive elements
✅ New tab quick actions work
✅ Settings default search engine is respected

---

## 💡 Pro Tips

### For Best Results:

1. **Clear, specific queries** - "best laptops 2026" better than "laptops"
2. **Use natural language** - "how to learn React" works great
3. **Click sources** - Explore deeper when needed
4. **Try quick prompts** - Pre-made queries on new tab
5. **Check response time** - See how fast Luna is

### For Testing:

1. **Test edge cases** - Single words, very long queries, special chars
2. **Test all entry points** - Navbar, new tab, homepage
3. **Test mode switching** - Back and forth multiple times
4. **Test with slow network** - See loading states
5. **Test with errors** - Disconnect internet, see error handling

---

## 🔥 The "Wow" Moments

When showing Luna to others, highlight:

1. **Type "best laptops 2026"** → Instant AI answer with sources
2. **Click a source card** → Seamless navigation
3. **Watch the streaming** → Feels alive and responsive
4. **Type "youtube.com"** → Direct navigation (no search needed)
5. **Switch between modes** → Smooth, no jarring transitions

---

## 📝 Feedback Checklist

After testing, note:

- [ ] Smart detection accuracy (URLs vs queries)
- [ ] Streaming speed (too fast/slow/just right)
- [ ] Source card relevance
- [ ] Answer quality
- [ ] UI smoothness
- [ ] Any bugs or glitches
- [ ] Performance issues
- [ ] Suggestions for improvement

---

## 🚀 Next Steps

If everything works:

1. ✅ Smart detection is accurate
2. ✅ AI mode looks great
3. ✅ Streaming is smooth
4. ✅ Sources are clickable
5. ✅ Transitions are seamless

**You're ready to use Luna as your daily AI browser!** 🎉

If issues found, check:
- Browser console for errors
- Network tab for API failures
- React DevTools for component state
- `COMET_UX_COMPLETE.md` for implementation details
