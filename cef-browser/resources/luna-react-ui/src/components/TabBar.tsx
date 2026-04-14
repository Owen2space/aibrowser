import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Globe, Sparkles } from 'lucide-react'

export interface Tab {
  id: string
  title: string
  mode: 'newtab' | 'search' | 'browse' | 'settings'
  url?: string
  query?: string
  favicon?: string
  cefTabId?: number  // C++ tab ID — set when a URL is first loaded
}

interface TabBarProps {
  tabs: Tab[]
  activeId: string
  onSelect: (id: string) => void
  onClose: (id: string) => void
  onNew: () => void
}

export default function TabBar({ tabs, activeId, onSelect, onClose, onNew }: TabBarProps) {
  const [hoverId, setHoverId] = useState<string | null>(null)

  return (
    <div style={{
      height: 38,
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      padding: '0 8px',
      background: 'rgba(10,10,14,0.98)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      overflowX: 'auto',
      overflowY: 'hidden',
      flexShrink: 0,
    }}
    className="tab-bar-scroll"
    >
      <AnimatePresence initial={false}>
        {tabs.map(tab => {
          const isActive = tab.id === activeId
          const isHovered = hoverId === tab.id
          const showClose = isActive || isHovered

          return (
            <motion.div
              key={tab.id}
              layout
              initial={{ opacity: 0, width: 0, scale: 0.9 }}
              animate={{ opacity: 1, width: 'auto', scale: 1 }}
              exit={{ opacity: 0, width: 0, scale: 0.9 }}
              transition={{ type: 'spring', damping: 22, stiffness: 300 }}
              style={{ flexShrink: 0 }}
            >
              <div
                onClick={() => onSelect(tab.id)}
                onMouseEnter={() => setHoverId(tab.id)}
                onMouseLeave={() => setHoverId(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  height: 28,
                  padding: '0 10px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  background: isActive
                    ? 'rgba(99,102,241,0.12)'
                    : isHovered
                      ? 'rgba(255,255,255,0.05)'
                      : 'transparent',
                  border: isActive
                    ? '1px solid rgba(99,102,241,0.25)'
                    : '1px solid transparent',
                  transition: 'all 0.15s',
                  maxWidth: 180,
                  minWidth: 100,
                  position: 'relative',
                  userSelect: 'none',
                }}
              >
                {/* Tab icon */}
                <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                  {tab.mode === 'search' ? (
                    <Sparkles size={11} style={{ color: isActive ? '#818CF8' : 'rgba(255,255,255,0.3)' }} />
                  ) : tab.favicon ? (
                    <img src={tab.favicon} alt="" style={{ width: 12, height: 12, borderRadius: 2 }} />
                  ) : (
                    <Globe size={11} style={{ color: isActive ? '#818CF8' : 'rgba(255,255,255,0.3)' }} />
                  )}
                </div>

                {/* Tab title */}
                <span style={{
                  fontSize: 12,
                  color: isActive ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.45)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                  transition: 'color 0.15s',
                }}>
                  {tab.title}
                </span>

                {/* Close button */}
                <AnimatePresence>
                  {showClose && tabs.length > 1 && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      onClick={e => { e.stopPropagation(); onClose(tab.id) }}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'rgba(255,255,255,0.4)',
                        flexShrink: 0,
                        padding: 0,
                      }}
                      whileHover={{ color: 'rgba(255,255,255,0.9)', background: 'rgba(255,255,255,0.1)' }}
                    >
                      <X size={10} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>

      {/* New tab button */}
      <motion.button
        onClick={onNew}
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255,255,255,0.3)',
          flexShrink: 0,
          marginLeft: 2,
        }}
        whileHover={{ color: 'rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.07)' }}
        whileTap={{ scale: 0.9 }}
        title="New Tab (Ctrl+T)"
      >
        <Plus size={14} />
      </motion.button>
    </div>
  )
}
