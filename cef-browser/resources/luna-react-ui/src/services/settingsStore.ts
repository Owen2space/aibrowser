// Settings store — persists to localStorage and exposes reactive settings

export interface LunaSettings {
  defaultSearch: 'luna' | 'google' | 'bing' | 'duckduckgo'
  theme: 'dark' | 'light' | 'system'
  fontSize: 'small' | 'medium' | 'large'
  aiModel: 'auto' | 'gemini' | 'mistral'
  searchDepth: 'basic' | 'advanced'
  searchSources: number
  tavilyKey: string
  geminiKey: string
  adBlock: boolean
  trackingProtection: boolean
  httpsOnly: boolean
  saveHistory: boolean
  notifications: boolean
  startPage: 'newtab' | 'blank'
  language: string
  showImages: boolean
  showVideos: boolean
}

const DEFAULTS: LunaSettings = {
  defaultSearch: 'luna',
  theme: 'dark',
  fontSize: 'medium',
  aiModel: 'auto',
  searchDepth: 'advanced',
  searchSources: 12,
  tavilyKey: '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',
  geminiKey: 'AIzaSyCZKUUNyGmoeXElCpE2cOM0cSb3dzvFCJE',
  adBlock: true,
  trackingProtection: true,
  httpsOnly: false,
  saveHistory: true,
  notifications: false,
  startPage: 'newtab',
  language: 'en',
  showImages: true,
  showVideos: true,
}

const KEY = 'luna_settings'

function load(): LunaSettings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {}
  return { ...DEFAULTS }
}

function save(s: LunaSettings) {
  localStorage.setItem(KEY, JSON.stringify(s))
  apply(s)
}

export function apply(s: LunaSettings) {
  // Theme
  const root = document.documentElement
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = s.theme === 'dark' || (s.theme === 'system' && prefersDark)
  root.setAttribute('data-theme', isDark ? 'dark' : 'light')
  root.style.colorScheme = isDark ? 'dark' : 'light'

  // Font size
  const fontMap = { small: '13px', medium: '15px', large: '17px' }
  root.style.fontSize = fontMap[s.fontSize]

  // Expose keys globally so aiSearchService can pick them up
  ;(window as any).__lunaSettings = s
}

type Listener = (s: LunaSettings) => void
const listeners: Listener[] = []

export const settingsStore = {
  get(): LunaSettings { return load() },

  set(updates: Partial<LunaSettings>) {
    const next = { ...load(), ...updates }
    save(next)
    listeners.forEach(l => l(next))
    return next
  },

  subscribe(fn: Listener) {
    listeners.push(fn)
    return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1) }
  },

  clearHistory() {
    // Clear luna search history from localStorage
    Object.keys(localStorage).filter(k => k.startsWith('luna_history')).forEach(k => localStorage.removeItem(k))
  },

  clearCache() {
    // Clear all luna cached data except settings
    Object.keys(localStorage).filter(k => !k.startsWith('luna_settings')).forEach(k => localStorage.removeItem(k))
    // Clear session storage
    sessionStorage.clear()
  },
}

// Apply on load
apply(load())
