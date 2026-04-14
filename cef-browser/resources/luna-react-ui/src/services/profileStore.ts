// Profile store — persists to localStorage

export interface LunaProfile {
  id: string
  username: string
  email: string
  bio: string
  avatarId: string
  createdAt: string
  theme: string // personal accent color
}

const KEY = 'luna_profile'

function generateId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const seg = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `LNS-${seg(4)}-${seg(4)}-${seg(4)}`
}

type Listener = (p: LunaProfile | null) => void
const listeners: Listener[] = []

export const profileStore = {
  get(): LunaProfile | null {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  },

  save(p: LunaProfile) {
    localStorage.setItem(KEY, JSON.stringify(p))
    listeners.forEach(l => l(p))
  },

  create(data: Omit<LunaProfile, 'id' | 'createdAt'>): LunaProfile {
    const profile: LunaProfile = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    }
    profileStore.save(profile)
    return profile
  },

  update(updates: Partial<LunaProfile>) {
    const current = profileStore.get()
    if (!current) return
    const next = { ...current, ...updates }
    profileStore.save(next)
    return next
  },

  delete() {
    localStorage.removeItem(KEY)
    listeners.forEach(l => l(null))
  },

  subscribe(fn: Listener) {
    listeners.push(fn)
    return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1) }
  },
}
