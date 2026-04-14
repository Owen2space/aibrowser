import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Clock, Bookmark, Sparkles, Settings, User, Home } from 'lucide-react'
import { profileStore, type LunaProfile } from '../services/profileStore'
import { AVATARS } from './Avatars'

interface LeftSidebarProps {
  onNewTab: () => void
  onHomeClick: () => void
  onSettings: () => void
  onProfile: () => void
}

const S = {
  sidebar: { width: 52, height: '100%', display: 'flex', flexDirection: 'column' as const, alignItems: 'center', padding: '12px 0', background: '#0C0C10', borderRight: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 },
  logo: { width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, cursor: 'pointer', flexShrink: 0 },
  logoText: { color: 'white', fontWeight: 700, fontSize: 13 },
  navGroup: { flex: 1, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 2 },
  bottomGroup: { display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 4 },
  btn: (active: boolean) => ({ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none', background: active ? 'rgba(99,102,241,0.15)' : 'transparent', color: active ? '#A5B4FC' : 'rgba(255,255,255,0.3)', position: 'relative' as const, transition: 'all 0.15s' }),
  tooltip: { position: 'absolute' as const, left: 44, top: '50%', transform: 'translateY(-50%)', background: 'rgba(18,18,24,0.98)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap' as const, pointerEvents: 'none' as const, zIndex: 100, boxShadow: '0 4px 16px rgba(0,0,0,0.4)' },
}

export default function LeftSidebar({ onNewTab, onHomeClick, onSettings, onProfile }: LeftSidebarProps) {
  const [active, setActive] = useState('home')
  const [tooltip, setTooltip] = useState<string | null>(null)
  const [profile, setProfile] = useState<LunaProfile | null>(profileStore.get())

  useEffect(() => profileStore.subscribe(setProfile), [])

  const items = [
    { id: 'home',      icon: Home,     label: 'Home',         action: onHomeClick },
    { id: 'new',       icon: Plus,     label: 'New Tab',      action: onNewTab },
    { id: 'history',   icon: Clock,    label: 'History',      action: () => {} },
    { id: 'bookmarks', icon: Bookmark, label: 'Bookmarks',    action: () => {} },
    { id: 'ai',        icon: Sparkles, label: 'AI Assistant', action: () => {} },
  ]

  const profileAvatar = profile ? AVATARS.find(a => a.id === profile.avatarId) : null

  return (
    <div style={S.sidebar}>
      {/* Logo */}
      <motion.div style={S.logo} onClick={onHomeClick} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}>
        <span style={S.logoText}>L</span>
      </motion.div>

      {/* Nav items */}
      <div style={S.navGroup}>
        {items.map(item => (
          <div key={item.id} style={{ position: 'relative' }} onMouseEnter={() => setTooltip(item.label)} onMouseLeave={() => setTooltip(null)}>
            <motion.button onClick={() => { setActive(item.id); item.action() }} style={S.btn(active === item.id)} whileHover={{ scale: 1.08, color: 'rgba(255,255,255,0.8)' }} whileTap={{ scale: 0.95 }}>
              <item.icon size={17} />
            </motion.button>
            <AnimatePresence>
              {tooltip === item.label && (
                <motion.div style={S.tooltip} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -4 }}>{item.label}</motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Bottom — Settings then Profile */}
      <div style={S.bottomGroup}>
        {/* Settings */}
        <div style={{ position: 'relative' }} onMouseEnter={() => setTooltip('Settings')} onMouseLeave={() => setTooltip(null)}>
          <motion.button style={S.btn(false)} onClick={onSettings} whileHover={{ scale: 1.08, color: 'rgba(255,255,255,0.8)' }} whileTap={{ scale: 0.95 }}>
            <Settings size={17} />
          </motion.button>
          <AnimatePresence>
            {tooltip === 'Settings' && (
              <motion.div style={S.tooltip} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -4 }}>Settings</motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div style={{ position: 'relative' }} onMouseEnter={() => setTooltip(profile ? `@${profile.username}` : 'Profile')} onMouseLeave={() => setTooltip(null)}>
          <motion.button
            onClick={onProfile}
            style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', cursor: 'pointer', overflow: 'hidden', padding: 0, background: profileAvatar ? profileAvatar.bg : 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: profile ? '0 0 0 2px rgba(99,102,241,0.4)' : 'none' }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.93 }}
          >
            {profileAvatar ? profileAvatar.svg(32) : <User size={15} style={{ color: 'rgba(255,255,255,0.35)' }} />}
          </motion.button>
          <AnimatePresence>
            {tooltip && tooltip.startsWith('@') || tooltip === 'Profile' ? (
              <motion.div style={S.tooltip} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -4 }}>
                {tooltip}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
