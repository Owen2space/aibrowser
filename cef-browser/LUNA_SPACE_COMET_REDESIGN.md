# Luna Space - Comet-Inspired Redesign with Apple Polish

## Design Philosophy

**Think Different. Browse Smarter.**

Luna Space will combine Perplexity Comet's AI-native approach with Apple's legendary attention to detail, creating a browser that feels like it was designed by Jony Ive's team.

## Key Comet Features to Implement

### 1. Collapsible AI Sidebar (Primary Feature)
- **Toggle Button**: Elegant icon in navbar to show/hide sidebar
- **Keyboard Shortcut**: `Cmd/Ctrl + Shift + A` to toggle
- **Smooth Animation**: Fluid slide-in/out with spring physics
- **Context Awareness**: Sidebar sees current page and can act on it
- **Persistent State**: Remembers open/closed preference

### 2. Unified Search/Command Bar
- **Center Stage**: Large, centered search bar on new tab
- **Smart Detection**: Automatically determines if input is URL, search, or AI command
- **Instant Results**: Real-time suggestions as you type
- **Multi-Modal**: Support text, voice, and image input

### 3. AI-First Navigation
- **Goal-Oriented**: Think in tasks, not tabs
- **Contextual Actions**: AI suggests actions based on current page
- **Cross-Tab Intelligence**: AI can compare and synthesize info across tabs
- **Proactive Assistance**: AI offers help before you ask

### 4. Clean, Minimal Interface
- **No Clutter**: Hide everything except what matters
- **Adaptive UI**: Interface adapts to task at hand
- **Breathing Room**: Generous whitespace, never cramped
- **Subtle Animations**: Every interaction feels alive

## Apple-Level Design Principles

### Visual Design
1. **Typography**: SF Pro Display for headings, SF Pro Text for body
2. **Spacing**: 8px grid system, consistent rhythm
3. **Shadows**: Subtle, realistic depth (not flat, not overdone)
4. **Blur Effects**: Tasteful glassmorphism, never gaudy
5. **Color**: Purposeful, never decorative
6. **Icons**: Crisp, consistent, meaningful

### Interaction Design
1. **Feedback**: Every action has immediate, clear feedback
2. **Transitions**: Smooth, natural, physics-based
3. **Gestures**: Intuitive, discoverable
4. **Shortcuts**: Powerful but not required
5. **Forgiving**: Easy to undo, hard to break

### Motion Design
1. **Spring Animations**: Natural bounce, not linear
2. **Stagger Effects**: Elements animate in sequence
3. **Micro-interactions**: Delightful details everywhere
4. **Performance**: 60fps minimum, buttery smooth

## New Features to Add

### 1. Smart Home Page
**Inspiration**: Safari's start page + Comet's AI cards

```
┌─────────────────────────────────────────────────┐
│                                                 │
│              🌙 Good morning, User              │
│                                                 │
│     ┌───────────────────────────────────┐      │
│     │  Ask Luna anything or navigate... │      │
│     └───────────────────────────────────┘      │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ Weather  │  │  Stocks  │  │  News    │     │
│  │  72°F ☀  │  │ NVDA ↑   │  │ 3 items  │     │
│  └──────────┘  └──────────┘  └──────────┘     │
│                                                 │
│  Recent Tabs                                    │
│  ○ GitHub - Project    ○ Gmail                 │
│  ○ Documentation       ○ Stack Overflow        │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 2. Collapsible Sidebar with States

**Closed State** (default for browsing):
- Only toggle button visible in navbar
- Full width for content
- Clean, distraction-free

**Open State** (when needed):
- Slides in from right with spring animation
- 380px width (optimal for reading)
- Glassmorphism background
- Content dims slightly to focus attention

**Pinned State** (for power users):
- Always visible
- Resizable (280px - 480px)
- Preference saved

### 3. Contextual AI Actions

**On Any Page**:
- Summarize this page
- Explain like I'm 5
- Find key points
- Compare with [other tab]
- Extract data to spreadsheet
- Translate to [language]

**On Shopping Sites**:
- Find better price
- Show price history
- Compare alternatives
- Read reviews summary

**On Articles**:
- TL;DR
- Fact check claims
- Find related articles
- Save to reading list

**On Forms**:
- Auto-fill intelligently
- Validate before submit
- Save as template

### 4. Tab Management Reimagined

**Tab Groups** (like Safari):
- Auto-group by topic
- Color-coded
- Collapsible
- Sync across devices

**Tab Preview**:
- Hover to see live preview
- Show page title + favicon
- Quick actions (close, pin, mute)

**Tab Search**:
- Cmd/Ctrl + Shift + T
- Fuzzy search across all tabs
- Jump to tab instantly

### 5. Intelligent Search

**Search Modes**:
1. **Web Search**: Traditional search results
2. **AI Answer**: Direct answer with sources
3. **Research**: Deep dive with multiple sources
4. **Compare**: Side-by-side comparison
5. **Summarize**: Quick overview

**Search Features**:
- Real-time suggestions
- Search history with context
- Voice input
- Image search
- Search within page
- Search across tabs

### 6. Privacy & Performance

**Privacy First**:
- Built-in ad blocker
- Tracker protection
- Cookie management
- Private browsing mode
- VPN integration (optional)

**Performance**:
- Lazy load tabs
- Suspend inactive tabs
- Memory optimization
- Fast startup
- Instant page load

## UI Components Redesign

### Navbar (Refined)
```
┌─────────────────────────────────────────────────────────────┐
│ ← → ⟳  🏠  │  🔍 Search or ask Luna...        │ ☀ ⚙ 👤 🤖 │
└─────────────────────────────────────────────────────────────┘
```

**Elements**:
- Navigation: Back, Forward, Refresh, Home
- Search Bar: Centered, expandable, smart
- Right Controls: Theme, Settings, Profile, AI Toggle

### Tabs (Refined)
```
┌──────────────────────────────────────────────────────────┐
│  ○ New Tab  ●  GitHub  ●  Gmail  ●  Docs  +  ⋮          │
└──────────────────────────────────────────────────────────┘
```

**Features**:
- Rounded corners
- Active tab highlighted
- Close on hover
- Drag to reorder
- Right-click menu
- Tab groups

### Sidebar (New Design)
```
┌─────────────────────────────┐
│  🌙 Luna AI                 │
│  Your intelligent assistant │
├─────────────────────────────┤
│                             │
│  💬 Chat History            │
│  ┌─────────────────────┐   │
│  │ You: Summarize...   │   │
│  │ Luna: Here's a...   │   │
│  └─────────────────────┘   │
│                             │
│  ⚡ Quick Actions           │
│  • Summarize page          │
│  • Explain this            │
│  • Find similar            │
│  • Extract data            │
│                             │
│  📊 Page Insights           │
│  • Reading time: 5 min     │
│  • Credibility: High       │
│  • Last updated: Today     │
│                             │
│  ┌─────────────────────┐   │
│  │ Ask Luna...         │   │
│  └─────────────────────┘   │
└─────────────────────────────┘
```

### Command Bar (Enhanced)
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  🌙  Ask Luna anything...                              │
│  ─────────────────────────────────────────────────     │
│                                                         │
│  💡 Suggestions                                         │
│  → Summarize this page                                 │
│  → Find the best laptop under $1000                    │
│  → Compare these products                              │
│  → Research electric cars                              │
│                                                         │
│  ⌨️  Shortcuts: ↑↓ Navigate • Enter Select • Esc Close │
└─────────────────────────────────────────────────────────┘
```

## Color Palette (Refined)

### Dark Mode (Default)
```css
--bg-primary: #0A0A0F;        /* Deeper black */
--bg-secondary: #141419;      /* Surface */
--bg-tertiary: #1C1C24;       /* Elevated */
--text-primary: #FFFFFF;      /* Pure white */
--text-secondary: #A0A0AB;    /* Muted */
--text-tertiary: #6B6B76;     /* Subtle */
--accent-purple: #7B5FFF;     /* Vibrant purple */
--accent-blue: #4FD1FF;       /* Electric blue */
--accent-green: #34D399;      /* Success */
--accent-red: #EF4444;        /* Error */
--border: rgba(255,255,255,0.08);
--shadow: rgba(0,0,0,0.5);
```

### Light Mode
```css
--bg-primary: #FFFFFF;        /* Pure white */
--bg-secondary: #F9FAFB;      /* Off-white */
--bg-tertiary: #F3F4F6;       /* Subtle gray */
--text-primary: #111827;      /* Near black */
--text-secondary: #6B7280;    /* Gray */
--text-tertiary: #9CA3AF;     /* Light gray */
--accent-purple: #7B5FFF;     /* Same */
--accent-blue: #0EA5E9;       /* Brighter blue */
--accent-green: #10B981;      /* Success */
--accent-red: #DC2626;        /* Error */
--border: rgba(0,0,0,0.08);
--shadow: rgba(0,0,0,0.1);
```

## Implementation Priority

### Phase 1: Core Redesign (Week 1)
1. ✅ Collapsible sidebar with toggle
2. ✅ Refined navbar with better spacing
3. ✅ Enhanced tab design
4. ✅ Improved color system
5. ✅ Smooth animations

### Phase 2: Smart Features (Week 2)
1. ✅ Functional search with AI detection
2. ✅ Contextual quick actions
3. ✅ Page insights
4. ✅ Tab management
5. ✅ Command bar enhancements

### Phase 3: Advanced AI (Week 3)
1. ⏳ Real AI integration
2. ⏳ Cross-tab intelligence
3. ⏳ Automation workflows
4. ⏳ Voice input
5. ⏳ Image analysis

### Phase 4: Polish (Week 4)
1. ⏳ Micro-interactions
2. ⏳ Performance optimization
3. ⏳ Accessibility
4. ⏳ Keyboard shortcuts
5. ⏳ User testing

## Success Metrics

**User Experience**:
- Sidebar toggle feels instant (<100ms)
- Search results appear in <500ms
- AI responses in <2s
- 60fps animations throughout
- Zero layout shifts

**Functionality**:
- Search works 100% of the time
- AI actions are contextually relevant
- Sidebar state persists
- Theme switching is seamless
- All shortcuts work

**Design Quality**:
- Passes Apple's design review (hypothetically)
- Users say "wow" on first use
- Feels premium, not cheap
- Consistent across all screens
- Accessible to everyone

## Next Steps

1. Implement collapsible sidebar
2. Redesign navbar with better proportions
3. Add functional search
4. Enhance command bar
5. Polish animations
6. Test, refine, repeat

---

**Remember**: Every pixel matters. Every animation counts. Every interaction should feel magical.

*"Design is not just what it looks like and feels like. Design is how it works."* - Steve Jobs
