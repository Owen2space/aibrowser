import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, RotateCw, Search, Sparkles, X } from 'lucide-react'
import { settingsStore } from '../services/settingsStore'
import { detectInputType } from '../utils/inputDetector'

interface NavbarProps {
  onNavigate: (url: string) => void
  onSearch: (query: string) => void
  onBack: () => void
  onForward: () => void
  onRefresh: () => void
  onAssistantToggle: () => void
  showAssistant: boolean
  canGoBack: boolean
  canGoForward: boolean
  currentUrl: string
  isSearchMode: boolean
  currentQuery: string
}

export default function Navbar({ onNavigate, onSearch, onBack, onForward, onRefresh, onAssistantToggle, showAssistant, canGoBack, canGoForward, currentUrl, isSearchMode, currentQuery }: NavbarProps) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setValue(isSearchMode ? currentQuery : currentUrl)
  }, [currentUrl, currentQuery, isSearchMode, focused])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const val = value.trim()
    if (!val) return

    // If it's an agent command, open the assistant panel with it
    const isAgentCmd = /^(go to|navigate to|open |click |find |search for |scroll |book |buy |type )/i.test(val)
    if (isAgentCmd) {
      // Dispatch a custom event that AssistantPanel can pick up
      window.dispatchEvent(new CustomEvent('luna-agent-cmd', { detail: { query: val } }))
      setFocused(false)
      return
    }

    // Smart detection: URL vs query
    const inputType = detectInputType(val)
    const engine = settingsStore.get().defaultSearch
    
    if (inputType === 'url') {
      // Direct navigation
      onNavigate(val)
    } else {
      // It's a query
      if (engine === 'luna') {
        // Use Luna AI mode
        onSearch(val)
      } else {
        // Use traditional search engine
        const urls: Record<string, string> = {
          google: `https://www.google.com/search?q=${encodeURIComponent(val)}`,
          bing: `https://www.bing.com/search?q=${encodeURIComponent(val)}`,
          duckduckgo: `https://duckduckgo.com/?q=${encodeURIComponent(val)}`,
        }
        onNavigate(urls[engine] || urls.google)
      }
    }
    setFocused(false)
  }

  const navBtnStyle = (disabled: boolean) => ({
    width: 32,
    height: 32,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    color: disabled ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.45)',
    transition: 'all 0.15s',
  })

  return (
    <div style={{
      height: 52,
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '0 12px',
      background: 'rgba(12,12,16,0.98)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      flexShrink: 0,
    }}>
      {/* Nav buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {[
          { icon: ArrowLeft, action: onBack, disabled: !canGoBack },
          { icon: ArrowRight, action: onForward, disabled: !canGoForward },
          { icon: RotateCw, action: onRefresh, disabled: false },
        ].map(({ icon: Icon, action, disabled }, i) => (
          <motion.button
            key={i}
            onClick={action}
            disabled={disabled}
            style={navBtnStyle(disabled)}
            whileHover={!disabled ? { color: 'rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.07)' } : {}}
            whileTap={!disabled ? { scale: 0.92 } : {}}
          >
            <Icon size={15} />
          </motion.button>
        ))}
      </div>

      {/* URL / Search bar */}
      <form onSubmit={handleSubmit} style={{ flex: 1, maxWidth: 680, margin: '0 auto' }}>
        <motion.div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            height: 36,
            padding: '0 12px',
            borderRadius: 10,
            background: focused ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.05)',
            border: focused ? '1px solid rgba(99,102,241,0.35)' : '1px solid rgba(255,255,255,0.08)',
            transition: 'all 0.2s',
          }}
          animate={focused ? { boxShadow: '0 0 0 3px rgba(99,102,241,0.12)' } : { boxShadow: 'none' }}
        >
          <Search size={13} style={{ color: focused ? '#818CF8' : 'rgba(255,255,255,0.2)', flexShrink: 0 }} />
          <input
            type="text"
            value={focused ? value : (isSearchMode ? currentQuery : currentUrl)}
            onChange={e => setValue(e.target.value)}
            onFocus={() => { setFocused(true); setValue(isSearchMode ? currentQuery : currentUrl) }}
            onBlur={() => setFocused(false)}
            placeholder="Search or go to a URL..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 13,
              color: 'rgba(255,255,255,0.85)',
              minWidth: 0,
            }}
          />
          {focused && value && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setValue('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', padding: 0, display: 'flex' }}
            >
              <X size={13} />
            </motion.button>
          )}
        </motion.div>
      </form>

      {/* Luna AI button */}
      <motion.button
        onClick={onAssistantToggle}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          height: 32,
          padding: '0 12px',
          borderRadius: 10,
          border: showAssistant ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.08)',
          background: showAssistant ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.05)',
          cursor: 'pointer',
          color: showAssistant ? '#A5B4FC' : 'rgba(255,255,255,0.45)',
          fontSize: 12,
          fontWeight: 500,
          transition: 'all 0.15s',
        }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
      >
        <Sparkles size={13} style={{ color: showAssistant ? '#818CF8' : 'rgba(255,255,255,0.35)' }} />
        Luna AI
      </motion.button>
    </div>
  )
}
