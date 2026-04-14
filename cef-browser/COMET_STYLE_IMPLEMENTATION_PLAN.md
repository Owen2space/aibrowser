# Luna Space → Perplexity Comet Style Implementation Plan

## Overview
Transform Luna Space into a Comet-style AI-powered browser with integrated assistant, automation, and intelligent search.

## Current Status
✅ Basic browser working (navigation, CEF integration)
✅ React UI framework in place
❌ Missing Comet-style features and UI

## Comet Key Features to Implement

### 1. UI/UX (Visual Layer)

#### Left Sidebar (Vertical Icon Bar)
```
┌─┐
│⚙│ Settings
│📄│ Collections  
│+│ New Tab
│🕐│ History
│📊│ Analytics
│⋯│ More
└─┘
```

#### Top Bar (Minimal)
- Back/Forward buttons
- Refresh
- URL/Search bar (integrated AI search)
- Assistant button (right side)
- Tab management

#### Assistant Panel (Right Side - Toggleable)
- "Ask anything..." input
- Context cards (stocks, time, quick actions)
- Chat history
- Model selector
- Voice input option

### 2. Core Features

#### A. AI Search Integration
**What it does:**
- When you search, get AI-powered answers + traditional links
- Uses Perplexity-style answer format

**Implementation:**
```typescript
// Search flow
User types → Detect if query or URL
  ↓
If query → Send to AI search API
  ↓
Display: AI Answer + Source Links + Traditional results
```

**Files to create:**
- `aiSearchService.ts` - Handles AI search requests
- `SearchResults.tsx` - Displays AI answers + links

#### B. Assistant Sidebar
**What it does:**
- Summarize current page
- Answer questions about page content
- Translate, explain, verify facts
- Remember context across pages

**Implementation:**
```typescript
// Assistant flow
User clicks "Ask" button → Opens sidebar
  ↓
User types question → Send page content + question to AI
  ↓
AI responds with answer + sources
```

**Files to create:**
- `AssistantPanel.tsx` - Right sidebar UI
- `pageContextService.ts` - Extracts page content
- `assistantService.ts` - Handles AI conversations

#### C. Browser Automation
**What it does:**
- Navigate websites automatically
- Click links, fill forms
- Multi-tab workflows
- Show blue outline when AI is controlling

**Implementation:**
```typescript
// Automation flow
User: "Find best price for iPhone 15"
  ↓
AI: Opens multiple tabs, searches stores
  ↓
AI: Compares prices, highlights best deal
  ↓
AI: Can add to cart if user approves
```

**Files to create:**
- `browserAutomation.ts` - Controls browser actions
- `taskPlanner.ts` - Plans multi-step tasks
- `visualIndicator.tsx` - Shows AI activity overlay

#### D. Personal Search
**What it does:**
- Search your browsing history with natural language
- "Find that article about AI I read yesterday"
- Uses local history + AI understanding

**Implementation:**
```typescript
// Personal search flow
User: "Find article about drones from yesterday"
  ↓
AI: Searches local history
  ↓
AI: Returns relevant pages with context
```

**Files to create:**
- `historySearch.ts` - Indexes browsing history
- `personalSearchService.ts` - AI-powered history search

### 3. UI Components to Build

#### Priority 1: Essential UI
1. **LeftSidebar.tsx** - Vertical icon navigation
2. **AssistantPanel.tsx** - Right-side AI chat
3. **SearchBar.tsx** - Integrated AI search
4. **AIIndicator.tsx** - Shows when AI is active

#### Priority 2: Enhanced Features
5. **ContextCards.tsx** - Quick info widgets (stocks, time, etc.)
6. **TabManager.tsx** - Visual tab management
7. **CommandPalette.tsx** - Quick actions (Cmd+K)

### 4. Architecture Changes

#### Current Architecture:
```
Main Window
├─ Navbar (60px)
└─ Content Browser (full width)
```

#### Target Comet Architecture:
```
Main Window
├─ Left Sidebar (50px) - Fixed
├─ Content Area
│  ├─ Top Bar (50px)
│  └─ Browser View
└─ Right Assistant Panel (400px) - Toggleable
```

### 5. Implementation Phases

#### Phase 1: UI Restructure (Week 1)
- [ ] Add left sidebar with icons
- [ ] Add assistant panel (right side)
- [ ] Redesign top bar
- [ ] Add AI indicator overlay

#### Phase 2: AI Search (Week 2)
- [ ] Integrate AI search API
- [ ] Create search results UI
- [ ] Add answer cards
- [ ] Source attribution

#### Phase 3: Assistant Features (Week 3)
- [ ] Page summarization
- [ ] Context-aware Q&A
- [ ] Multi-page memory
- [ ] Voice input

#### Phase 4: Automation (Week 4)
- [ ] Basic navigation automation
- [ ] Form filling
- [ ] Multi-tab workflows
- [ ] Visual feedback

#### Phase 5: Personal Search (Week 5)
- [ ] History indexing
- [ ] Natural language search
- [ ] Context retrieval

### 6. Technical Stack

#### Frontend (React)
- **UI**: React + TypeScript + Tailwind
- **Animations**: Framer Motion
- **State**: React hooks + Context
- **Icons**: Lucide React

#### Backend (C++)
- **Browser**: CEF (Chromium)
- **Bridge**: IPC messages
- **Automation**: CEF DOM manipulation

#### AI Services
- **Search**: Perplexity API / OpenAI
- **Assistant**: GPT-4 / Claude / Gemini
- **Embeddings**: For history search

### 7. Key Files to Create

```
cef-browser/resources/luna-react-ui/src/
├── components/
│   ├── LeftSidebar.tsx          ← NEW
│   ├── AssistantPanel.tsx       ← NEW
│   ├── SearchBar.tsx            ← UPDATE
│   ├── AIIndicator.tsx          ← NEW
│   ├── ContextCards.tsx         ← NEW
│   └── TabManager.tsx           ← NEW
├── services/
│   ├── aiSearchService.ts       ← NEW
│   ├── assistantService.ts      ← NEW
│   ├── pageContextService.ts    ← NEW
│   ├── browserAutomation.ts     ← NEW
│   ├── historySearch.ts         ← NEW
│   └── personalSearchService.ts ← NEW
└── App.tsx                      ← UPDATE
```

### 8. Color Scheme (Comet Style)

```css
/* Dark Theme */
--bg-primary: #0A0A0F;
--bg-secondary: #1A1A1F;
--bg-tertiary: #2A2A2F;
--accent-purple: #7A5CFF;
--accent-blue: #4FD1FF;
--text-primary: #FFFFFF;
--text-secondary: #A0A0A0;
--border: #2A2A2F;

/* Glassmorphism */
backdrop-filter: blur(20px);
background: rgba(26, 26, 31, 0.8);
```

### 9. Quick Start Implementation

**Step 1: Add Left Sidebar**
```bash
# Create LeftSidebar component
# Add to App.tsx layout
# Style with Comet colors
```

**Step 2: Add Assistant Panel**
```bash
# Create AssistantPanel component
# Add toggle button
# Implement basic chat UI
```

**Step 3: Integrate AI**
```bash
# Add AI service
# Connect to API
# Display responses
```

### 10. Success Metrics

✅ **Visual**: Looks like Comet (dark theme, sidebar, assistant)
✅ **Functional**: AI search works, assistant responds
✅ **Automation**: Can navigate and fill forms
✅ **Personal**: Can search history naturally

## Next Steps

1. Review this plan
2. Start with Phase 1 (UI Restructure)
3. Build components incrementally
4. Test each feature before moving on

Would you like me to start implementing Phase 1?
