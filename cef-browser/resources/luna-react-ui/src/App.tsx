import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import LeftSidebar from './components/LeftSidebar'
import TabBar, { type Tab } from './components/TabBar'
import NewTabPage from './components/NewTabPage'
import AIModePage from './components/AIModePage'
import AssistantPanel from './components/AssistantPanel'
import SettingsPanel from './components/SettingsPanel'
import ProfilePage from './components/ProfilePage'
import { lunaBridge } from './bridge'
import { detectInputType, normalizeUrl } from './utils/inputDetector'

const SIDEBAR_W = 52
const NAVBAR_H = 52
const TABBAR_H = 38
const ASSISTANT_W = 360

let tabIdCounter = 1
function newTabId() { return `tab-${tabIdCounter++}` }

function createTab(overrides?: Partial<Tab>): Tab {
  return {
    id: newTabId(),
    title: 'New Tab',
    mode: 'newtab',
    ...overrides,
  }
}

export default function App() {
  // Panel-only mode: render just the AssistantPanel for the separate panel window
  const isPanelMode = new URLSearchParams(window.location.search).get('panel') === '1'
  if (isPanelMode) {
    return (
      <div style={{ width: '100vw', height: '100vh', background: '#0E0E14' }}>
        <AssistantPanel
          theme="dark"
          onClose={() => (window as any).lunaBridge?.send?.('closePanel', '')}
          currentUrl={(window as any).__currentUrl || ''}
        />
      </div>
    )
  }

  const [tabs, setTabs] = useState<Tab[]>([createTab()])
  const [activeTabId, setActiveTabId] = useState(tabs[0].id)
  const [showAssistant, setShowAssistant] = useState(false)
  const [canGoBack] = useState(false)
  const [canGoForward] = useState(false)
  const nextCefTabId = useRef(1)  // C++ tab IDs: 1 is the initial about:blank browser
  const assistantStateByTab = useRef<Record<string, boolean>>({})  // Track assistant state per tab

  const activeTab = tabs.find(t => t.id === activeTabId) ?? tabs[0]

  // Keep activeTab.url in sync with C++ browser navigation (back/forward/link clicks)
  useEffect(() => {
    lunaBridge.onUrlChange((url: string) => {
      if (url && url !== 'about:blank') {
        let domain = ''
        try { domain = new URL(url).hostname.replace('www.', '') } catch {}
        setTabs(prev => prev.map(t =>
          t.id === activeTabId
            ? { ...t, url, title: domain || t.title }
            : t
        ))
      }
    })
  }, [activeTabId])

  // Restore assistant state when switching tabs
  useEffect(() => {
    const wasOpen = assistantStateByTab.current[activeTabId] || false
    setShowAssistant(wasOpen)
    if (activeTab.mode === 'browse') {
      lunaBridge.resizeContent(wasOpen, ASSISTANT_W)
    }
  }, [activeTabId, activeTab.mode])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleAssistant(false)
      if (e.ctrlKey && e.key === 't') { e.preventDefault(); addTab() }
      if (e.ctrlKey && e.key === 'w') { e.preventDefault(); closeTab(activeTabId) }
      if (e.ctrlKey && e.shiftKey && e.key === 'A') setShowAssistant(p => !p)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [activeTabId])

  // Auto-open assistant panel when an agent command is typed in the navbar
  useEffect(() => {
    const handler = () => toggleAssistant(true)
    window.addEventListener('luna-agent-cmd', handler)
    return () => window.removeEventListener('luna-agent-cmd', handler)
  }, [showAssistant])

  // Handle bridge commands from agentService (navigate, etc.)
  useEffect(() => {
    const handler = (e: Event) => {
      const { action, payload } = (e as CustomEvent).detail
      if (action === 'navigate' && payload) handleNavigate(payload)
      else if (action === 'goBack') lunaBridge.goBack()
      else if (action === 'goForward') lunaBridge.goForward()
      else if (action === 'reload') lunaBridge.reload()
      else if (action === 'agentPerceive') console.log('[Agent] agentPerceive via event')
      else if (action === 'agentExec') console.log('[Agent] agentExec via event')
    }
    window.addEventListener('luna-bridge-cmd', handler)
    return () => window.removeEventListener('luna-bridge-cmd', handler)
  }, [activeTabId])

  const updateTab = useCallback((id: string, updates: Partial<Tab>) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }, [])

  const addTab = useCallback(() => {
    const tab = createTab()
    setTabs(prev => [...prev, tab])
    setActiveTabId(tab.id)
    lunaBridge.hideContent()
  }, [])

  const closeTab = useCallback((id: string) => {
    setTabs(prev => {
      if (prev.length === 1) return prev
      const idx = prev.findIndex(t => t.id === id)
      const next = prev.filter(t => t.id !== id)
      if (id === activeTabId) {
        const newActive = next[Math.min(idx, next.length - 1)]
        setActiveTabId(newActive.id)
        if (newActive.mode === 'browse' && newActive.cefTabId) {
          lunaBridge.switchToTab(newActive.cefTabId)
        } else if (newActive.mode === 'browse' && newActive.url) {
          lunaBridge.navigate(newActive.url)
          lunaBridge.showContent()
        } else {
          lunaBridge.hideContent()
        }
      }
      // Close the C++ tab if it had one
      const closedTab = prev.find(t => t.id === id)
      if (closedTab?.cefTabId) {
        lunaBridge.closeTab(closedTab.cefTabId)
      }
      return next
    })
  }, [activeTabId])

  const switchTab = useCallback((id: string) => {
    const nextTab = tabs.find(t => t.id === id)
    if (!nextTab || id === activeTabId) return

    setActiveTabId(id)

    if (nextTab.mode === 'browse' && nextTab.cefTabId) {
      // Tell C++ to switch to this tab's browser (handles show/hide internally)
      lunaBridge.switchToTab(nextTab.cefTabId)
      // showContent is handled by switchToTab in C++
    } else if (nextTab.mode === 'browse' && nextTab.url) {
      // Has URL but no cefTabId yet — navigate
      lunaBridge.navigate(nextTab.url)
      lunaBridge.showContent()
    } else {
      // newtab or search — hide content browser, show full React UI
      lunaBridge.hideContent()
    }
  }, [tabs, activeTabId])

  const handleSearch = (query: string) => {
    // Smart detection: URL vs AI query
    const inputType = detectInputType(query)
    
    if (inputType === 'url') {
      // It's a URL - navigate to it
      handleNavigate(query)
    } else {
      // It's a query - show AI mode
      updateTab(activeTabId, { 
        mode: 'search', 
        query, 
        title: query.length > 24 ? query.slice(0, 24) + '…' : query 
      })
      lunaBridge.hideContent()
    }
  }

  const handleNavigate = (url: string) => {
    const finalUrl = normalizeUrl(url)
    let domain = ''
    try { domain = new URL(finalUrl).hostname.replace('www.', '') } catch {}

    const currentTab = tabs.find(t => t.id === activeTabId)

    if (currentTab?.cefTabId) {
      // Already has a C++ browser — just navigate it (no reload of other tabs)
      updateTab(activeTabId, {
        mode: 'browse',
        url: finalUrl,
        title: domain || finalUrl,
        favicon: domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined,
      })
      lunaBridge.navigate(finalUrl)
    } else {
      // First browse in this React tab — create a NEW C++ browser for it
      const cefId = nextCefTabId.current++
      updateTab(activeTabId, {
        mode: 'browse',
        url: finalUrl,
        title: domain || finalUrl,
        favicon: domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined,
        cefTabId: cefId,
      })
      // Tell C++ to create a new tab with this specific ID and URL
      lunaBridge.createTabWithId(cefId, finalUrl)
    }
    lunaBridge.showContent()
  }

  const toggleAssistant = (open: boolean) => {
    setShowAssistant(open)
    assistantStateByTab.current[activeTabId] = open  // Remember state for this tab
    // When browsing, resize content browser to make room for the panel
    if (activeTab.mode === 'browse') {
      lunaBridge.resizeContent(open, ASSISTANT_W)
    }
  }

  const handleNewTab = () => {
    updateTab(activeTabId, { mode: 'newtab', title: 'New Tab', url: undefined, query: undefined })
    lunaBridge.hideContent()
  }

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      display: 'flex', 
      background: '#0C0C10', 
      overflow: 'hidden' 
    }}>
      {/* Left Sidebar - always opaque */}
      <div style={{ width: SIDEBAR_W, height: '100vh', flexShrink: 0, background: '#0C0C10' }}>
        <LeftSidebar onNewTab={addTab} onHomeClick={handleNewTab} onSettings={() => {
          updateTab(activeTabId, { mode: 'settings', title: 'Settings', url: undefined, query: undefined })
          lunaBridge.hideContent()
        }} onProfile={() => {
          updateTab(activeTabId, { mode: 'profile' as any, title: 'Profile', url: undefined, query: undefined })
          lunaBridge.hideContent()
        }} />
      </div>

      {/* Main column */}
      <div style={{ 
        flex: 1, 
        height: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        overflow: 'hidden', 
        minWidth: 0,
        background: '#0C0C10'
      }}>
        {/* Navbar */}
        <div style={{ height: NAVBAR_H, flexShrink: 0, background: '#0C0C10' }}>
          <Navbar
            onNavigate={handleNavigate}
            onSearch={handleSearch}
            onBack={() => lunaBridge.goBack()}
            onForward={() => lunaBridge.goForward()}
            onRefresh={() => lunaBridge.reload()}
            onAssistantToggle={() => toggleAssistant(!showAssistant)}
            showAssistant={showAssistant}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            currentUrl={activeTab.url || ''}
            isSearchMode={activeTab.mode === 'search'}
            currentQuery={activeTab.query || ''}
          />
        </div>

        {/* Tab bar */}
        <div style={{ height: TABBAR_H, flexShrink: 0, background: '#0C0C10' }}>
          <TabBar
            tabs={tabs}
            activeId={activeTabId}
            onSelect={switchTab}
            onClose={closeTab}
            onNew={addTab}
          />
        </div>

        {/* Content area - transparent in browse mode so content browser shows through */}
        <div
          className={activeTab.mode === 'browse' ? 'browse-transparent' : ''}
          style={{ flex: 1, position: 'relative', overflow: 'hidden', background: activeTab.mode === 'browse' ? 'transparent' : '#0C0C10' }}
        >
          <AnimatePresence mode="wait">
            {activeTab.mode === 'newtab' && (
              <motion.div
                key={`newtab-${activeTabId}`}
                style={{ position: 'absolute', inset: 0 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                <NewTabPage onSearch={handleSearch} onNavigate={handleNavigate} />
              </motion.div>
            )}

            {activeTab.mode === 'search' && (
              <motion.div
                key={`search-${activeTabId}-${activeTab.query}`}
                style={{ position: 'absolute', inset: 0 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                <AIModePage
                  query={activeTab.query || ''}
                  onNewSearch={handleSearch}
                  onNavigate={handleNavigate}
                  theme="dark"
                />
              </motion.div>
            )}

            {activeTab.mode === 'browse' && (
              <motion.div
                key={`browse-${activeTabId}`}
                style={{ position: 'absolute', inset: 0, background: 'transparent' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              />
            )}

            {activeTab.mode === 'settings' && (
              <motion.div key="settings" style={{ position: 'absolute', inset: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <SettingsPanel onClose={handleNewTab} />
              </motion.div>
            )}

            {(activeTab.mode as any) === 'profile' && (
              <motion.div key="profile" style={{ position: 'absolute', inset: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <ProfilePage onClose={handleNewTab} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Assistant Panel */}
      <AnimatePresence>
        {showAssistant && (
          <AssistantPanel
            theme="dark"
            onClose={() => toggleAssistant(false)}
            currentUrl={activeTab.url || ''}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

declare global {
  interface Window {
    cefQuery?: (options: {
      request: string
      onSuccess: (response: string) => void
      onFailure: (code: number, message: string) => void
    }) => void
  }
}
