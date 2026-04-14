import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Palette, Brain, Shield, Globe, Bell, Keyboard, Info, Settings, Check } from 'lucide-react'
import { settingsStore, type LunaSettings } from '../services/settingsStore'

interface SettingsPanelProps { onClose: () => void }
type Section = 'general' | 'appearance' | 'ai' | 'privacy' | 'notifications' | 'shortcuts' | 'about'

const SECTIONS: { id: Section; icon: any; label: string }[] = [
  { id: 'general',       icon: Globe,    label: 'General' },
  { id: 'appearance',    icon: Palette,  label: 'Appearance' },
  { id: 'ai',            icon: Brain,    label: 'AI & Search' },
  { id: 'privacy',       icon: Shield,   label: 'Privacy' },
  { id: 'notifications', icon: Bell,     label: 'Notifications' },
  { id: 'shortcuts',     icon: Keyboard, label: 'Shortcuts' },
  { id: 'about',         icon: Info,     label: 'About' },
]

const S = {
  page: { width: '100%', height: '100%', display: 'flex', background: '#0C0C10', overflow: 'hidden' },
  sidebar: { width: 220, background: '#0A0A0E', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column' as const, padding: '24px 0' },
  sidebarHeader: { display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 8 },
  sidebarTitle: { fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.85)' },
  item: (active: boolean) => ({ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', cursor: 'pointer', background: active ? 'rgba(99,102,241,0.1)' : 'transparent', borderLeft: `2px solid ${active ? '#6366F1' : 'transparent'}`, color: active ? '#A5B4FC' : 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: active ? 500 : 400, transition: 'all 0.15s' }),
  content: { flex: 1, overflowY: 'auto' as const, padding: '32px 40px', display: 'flex', flexDirection: 'column' as const, gap: 24 },
  pageTitle: { fontSize: 22, fontWeight: 600, color: 'rgba(255,255,255,0.9)', marginBottom: 16 },
  card: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' },
  cardTitle: { fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.3)', padding: '14px 18px 10px', letterSpacing: '0.07em', textTransform: 'uppercase' as const },
  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 18px', borderTop: '1px solid rgba(255,255,255,0.04)' },
  label: { fontSize: 13, color: 'rgba(255,255,255,0.82)', fontWeight: 500 },
  sub: { fontSize: 11, color: 'rgba(255,255,255,0.28)', marginTop: 2 },
  select: { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 12px', color: 'rgba(255,255,255,0.8)', fontSize: 12, cursor: 'pointer', outline: 'none' },
  input: { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 12px', color: 'rgba(255,255,255,0.8)', fontSize: 12, outline: 'none', width: 240, fontFamily: 'monospace' },
  toggle: (on: boolean) => ({ width: 38, height: 22, borderRadius: 11, cursor: 'pointer', border: 'none', background: on ? '#6366F1' : 'rgba(255,255,255,0.1)', position: 'relative' as const, transition: 'background 0.2s', flexShrink: 0 }),
  thumb: (on: boolean) => ({ position: 'absolute' as const, top: 3, left: on ? 19 : 3, width: 16, height: 16, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }),
  dangerBtn: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '7px 14px', color: '#F87171', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' },
  successBtn: { background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '7px 14px', color: '#4ADE80', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 5 },
  kbd: { fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace', background: 'rgba(255,255,255,0.07)', padding: '3px 8px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)' },
  saveBar: { position: 'sticky' as const, bottom: 0, background: 'rgba(12,12,16,0.95)', borderTop: '1px solid rgba(255,255,255,0.07)', padding: '12px 0', display: 'flex', alignItems: 'center', gap: 10, backdropFilter: 'blur(8px)' },
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return <button style={S.toggle(value)} onClick={() => onChange(!value)}><div style={S.thumb(value)} /></button>
}

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div style={S.row}>
      <div><div style={S.label}>{label}</div>{sub && <div style={S.sub}>{sub}</div>}</div>
      {children}
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <div style={S.card}><div style={S.cardTitle}>{title}</div>{children}</div>
}

export default function SettingsPanel({ onClose }: SettingsPanelProps) {
  const [section, setSection] = useState<Section>('general')
  const [cfg, setCfg] = useState<LunaSettings>(settingsStore.get())
  const [cleared, setCleared] = useState<string | null>(null)

  // Subscribe to external changes
  useEffect(() => settingsStore.subscribe(setCfg), [])

  const set = (k: keyof LunaSettings, v: any) => {
    const next = settingsStore.set({ [k]: v })
    setCfg(next)
  }

  const handleClearHistory = () => {
    settingsStore.clearHistory()
    setCleared('history')
    setTimeout(() => setCleared(null), 2000)
  }

  const handleClearCache = () => {
    settingsStore.clearCache()
    setCleared('cache')
    setTimeout(() => setCleared(null), 2000)
  }

  const renderSection = () => {
    switch (section) {
      case 'general': return (
        <>
          <Card title="Startup">
            <Row label="Start page" sub="What opens when you launch the browser">
              <select style={S.select} value={cfg.startPage} onChange={e => set('startPage', e.target.value as any)}>
                <option value="newtab">New Tab Page</option>
                <option value="blank">Blank Page</option>
              </select>
            </Row>
            <Row label="Language" sub="Interface language (requires restart)">
              <select style={S.select} value={cfg.language} onChange={e => set('language', e.target.value)}>
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="sw">Swahili</option>
                <option value="zh">Chinese</option>
                <option value="ar">Arabic</option>
                <option value="pt">Portuguese</option>
              </select>
            </Row>
          </Card>
          <Card title="Search">
            <Row label="Default search engine" sub="Used when typing in the address bar">
              <select style={S.select} value={cfg.defaultSearch} onChange={e => set('defaultSearch', e.target.value as any)}>
                <option value="luna">Luna AI Search</option>
                <option value="google">Google</option>
                <option value="bing">Bing</option>
                <option value="duckduckgo">DuckDuckGo</option>
              </select>
            </Row>
            <Row label="Save browsing history" sub="Store visited pages locally">
              <Toggle value={cfg.saveHistory} onChange={v => set('saveHistory', v)} />
            </Row>
          </Card>
        </>
      )

      case 'appearance': return (
        <Card title="Display">
          <Row label="Color theme" sub="Changes the browser color scheme immediately">
            <select style={S.select} value={cfg.theme} onChange={e => set('theme', e.target.value as any)}>
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">Follow System</option>
            </select>
          </Row>
          <Row label="Font size" sub="Affects the browser UI text size">
            <select style={S.select} value={cfg.fontSize} onChange={e => set('fontSize', e.target.value as any)}>
              <option value="small">Small (13px)</option>
              <option value="medium">Medium (15px)</option>
              <option value="large">Large (17px)</option>
            </select>
          </Row>
        </Card>
      )

      case 'ai': return (
        <>
          <Card title="AI Model">
            <Row label="Default AI model" sub="Gemini 2.5 Flash is the primary model">
              <select style={S.select} value={cfg.aiModel} onChange={e => set('aiModel', e.target.value as any)}>
                <option value="auto">Auto (Gemini primary, Mistral fallback)</option>
                <option value="gemini">Gemini 2.5 Flash only</option>
                <option value="mistral">Mistral only (faster, less capable)</option>
              </select>
            </Row>
            <Row label="Search depth" sub="Advanced fetches full page content from sources">
              <select style={S.select} value={cfg.searchDepth} onChange={e => set('searchDepth', e.target.value as any)}>
                <option value="basic">Basic (faster)</option>
                <option value="advanced">Advanced (deeper, recommended)</option>
              </select>
            </Row>
            <Row label="Max search sources" sub="More sources = richer, more detailed answers">
              <select style={S.select} value={cfg.searchSources} onChange={e => set('searchSources', Number(e.target.value))}>
                <option value={5}>5 sources</option>
                <option value={8}>8 sources</option>
                <option value={10}>10 sources</option>
                <option value={12}>12 sources (recommended)</option>
              </select>
            </Row>
            <Row label="Show images in results">
              <Toggle value={cfg.showImages} onChange={v => set('showImages', v)} />
            </Row>
            <Row label="Show videos in results">
              <Toggle value={cfg.showVideos} onChange={v => set('showVideos', v)} />
            </Row>
          </Card>
          <Card title="API Keys">
            <Row label="Tavily Search API" sub="Powers live web search — required">
              <input style={S.input} type="password" value={cfg.tavilyKey} onChange={e => set('tavilyKey', e.target.value)} placeholder="tvly-..." />
            </Row>
            <Row label="Gemini API Key" sub="Gemini 2.5 Flash — primary AI model">
              <input style={S.input} type="password" value={cfg.geminiKey} onChange={e => set('geminiKey', e.target.value)} placeholder="AIza..." />
            </Row>
          </Card>
        </>
      )

      case 'privacy': return (
        <>
          <Card title="Protection">
            <Row label="Ad blocker" sub="Block ads and trackers on websites">
              <Toggle value={cfg.adBlock} onChange={v => set('adBlock', v)} />
            </Row>
            <Row label="Tracking protection" sub="Prevent cross-site tracking">
              <Toggle value={cfg.trackingProtection} onChange={v => set('trackingProtection', v)} />
            </Row>
            <Row label="HTTPS only mode" sub="Warn when visiting non-secure sites">
              <Toggle value={cfg.httpsOnly} onChange={v => set('httpsOnly', v)} />
            </Row>
          </Card>
          <Card title="Clear Data">
            <Row label="Clear browsing history" sub="Remove all visited pages from local storage">
              <button style={cleared === 'history' ? S.successBtn : S.dangerBtn} onClick={handleClearHistory}>
                {cleared === 'history' ? <><Check size={12} /> Cleared</> : 'Clear History'}
              </button>
            </Row>
            <Row label="Clear cookies & cache" sub="Clears all cached data (keeps settings)">
              <button style={cleared === 'cache' ? S.successBtn : S.dangerBtn} onClick={handleClearCache}>
                {cleared === 'cache' ? <><Check size={12} /> Cleared</> : 'Clear Cache'}
              </button>
            </Row>
          </Card>
        </>
      )

      case 'notifications': return (
        <Card title="Notifications">
          <Row label="Enable browser notifications" sub="Allow sites to send push notifications">
            <Toggle value={cfg.notifications} onChange={v => set('notifications', v)} />
          </Row>
          <Row label="AI search completion alerts" sub="Notify when long searches finish">
            <Toggle value={false} onChange={() => {}} />
          </Row>
        </Card>
      )

      case 'shortcuts': return (
        <Card title="Keyboard Shortcuts">
          {[
            ['New Tab',            'Ctrl + T'],
            ['Close Tab',          'Ctrl + W'],
            ['Luna AI Panel',      'Ctrl + Shift + A'],
            ['Focus Address Bar',  'Ctrl + L'],
            ['Reload Page',        'Ctrl + R'],
            ['Hard Reload',        'Ctrl + Shift + R'],
            ['Go Back',            'Alt + ←'],
            ['Go Forward',         'Alt + →'],
            ['Open Settings',      'Click gear icon'],
            ['Zoom In',            'Ctrl + +'],
            ['Zoom Out',           'Ctrl + -'],
            ['Reset Zoom',         'Ctrl + 0'],
          ].map(([action, key]) => (
            <Row key={action} label={action}>
              <span style={S.kbd}>{key}</span>
            </Row>
          ))}
        </Card>
      )

      case 'about': return (
        <Card title="Luna Space Browser">
          {[
            ['Version',       '1.0.0'],
            ['Engine',        'Chromium (CEF 145)'],
            ['Primary AI',    'Gemini 2.5 Flash'],
            ['Fallback AI',   'Mistral Small'],
            ['Search',        'Tavily API (12 sources)'],
            ['UI',            'React 18 · TypeScript · Vite'],
            ['Backend',       'C++ · CEF · Windows'],
            ['Architecture',  '3-window CEF (UI · Content · Panel)'],
          ].map(([k, v]) => (
            <Row key={k} label={k}>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{v}</span>
            </Row>
          ))}
        </Card>
      )
    }
  }

  return (
    <div style={S.page}>
      {/* Sidebar */}
      <div style={S.sidebar}>
        <div style={S.sidebarHeader}>
          <Settings size={16} style={{ color: '#6366F1' }} />
          <span style={S.sidebarTitle}>Settings</span>
        </div>
        {SECTIONS.map(s => (
          <motion.div key={s.id} style={S.item(section === s.id)} onClick={() => setSection(s.id)} whileHover={{ color: section === s.id ? '#A5B4FC' : 'rgba(255,255,255,0.7)' }}>
            <s.icon size={15} />
            {s.label}
          </motion.div>
        ))}
        <div style={{ flex: 1 }} />
        <motion.div style={{ ...S.item(false), color: 'rgba(255,255,255,0.25)', marginTop: 8 }} onClick={onClose} whileHover={{ color: 'rgba(255,255,255,0.6)' }}>
          ← Back
        </motion.div>
      </div>

      {/* Content */}
      <div style={S.content}>
        <div style={S.pageTitle}>{SECTIONS.find(s => s.id === section)?.label}</div>
        {renderSection()}

        {/* Auto-save indicator */}
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', textAlign: 'center' as const, paddingBottom: 8 }}>
          Settings save automatically
        </div>
      </div>
    </div>
  )
}
