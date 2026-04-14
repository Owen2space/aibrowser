import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, FileText, Copy, Check, Edit2, Trash2, ArrowLeft, Sparkles } from 'lucide-react'
import { profileStore, type LunaProfile } from '../services/profileStore'
import { AVATARS } from './Avatars'

interface ProfilePageProps { onClose: () => void }

type View = 'view' | 'create' | 'edit' | 'pick-avatar'

export default function ProfilePage({ onClose }: ProfilePageProps) {
  const [profile, setProfile] = useState<LunaProfile | null>(profileStore.get())
  const [view, setView] = useState<View>(profile ? 'view' : 'create')
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', bio: '', avatarId: 'nova' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [avatarPickerFrom, setAvatarPickerFrom] = useState<'create' | 'edit'>('create')

  useEffect(() => profileStore.subscribe(setProfile), [])

  useEffect(() => {
    if (profile && view === 'edit') {
      setForm({ username: profile.username, email: profile.email, bio: profile.bio, avatarId: profile.avatarId })
    }
  }, [view, profile])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.username.trim()) e.username = 'Username is required'
    else if (form.username.length < 3) e.username = 'At least 3 characters'
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) e.username = 'Letters, numbers, underscores only'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleCreate = () => {
    if (!validate()) return
    const p = profileStore.create({ username: form.username, email: form.email, bio: form.bio, avatarId: form.avatarId, theme: '#6366F1' })
    setProfile(p)
    setView('view')
  }

  const handleUpdate = () => {
    if (!validate()) return
    profileStore.update({ username: form.username, email: form.email, bio: form.bio, avatarId: form.avatarId })
    setView('view')
  }

  const handleDelete = () => {
    if (confirm('Delete your profile? This cannot be undone.')) {
      profileStore.delete()
      setProfile(null)
      setForm({ username: '', email: '', bio: '', avatarId: 'nova' })
      setView('create')
    }
  }

  const copyId = () => {
    if (profile) {
      navigator.clipboard.writeText(profile.id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const currentAvatar = AVATARS.find(a => a.id === form.avatarId) || AVATARS[0]

  const S = {
    page: { width: '100%', height: '100%', background: '#0C0C10', display: 'flex', flexDirection: 'column' as const, overflow: 'hidden' },
    header: { display: 'flex', alignItems: 'center', gap: 12, padding: '20px 28px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 },
    backBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: 0, fontFamily: 'inherit' },
    title: { fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.9)' },
    scroll: { flex: 1, overflowY: 'auto' as const, padding: '24px 28px' },
    input: { width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '11px 14px', color: 'rgba(255,255,255,0.85)', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' as const },
    inputErr: { width: '100%', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '11px 14px', color: 'rgba(255,255,255,0.85)', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' as const },
    label: { fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.45)', marginBottom: 6, display: 'block' },
    err: { fontSize: 11, color: '#F87171', marginTop: 4 },
    btn: { width: '100%', padding: '12px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', color: 'white', marginTop: 8 },
    dangerBtn: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '9px 16px', color: '#F87171', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
    outlineBtn: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '9px 16px', color: 'rgba(255,255,255,0.7)', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  }

  // ── Avatar Picker ──────────────────────────────────────────────────────────
  if (view === 'pick-avatar') {
    return (
      <div style={S.page}>
        <div style={S.header}>
          <button style={S.backBtn} onClick={() => setView(avatarPickerFrom)}>
            <ArrowLeft size={15} /> Choose Avatar
          </button>
        </div>
        <div style={S.scroll}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 16 }}>Memoji Style</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {AVATARS.filter(a => a.type === 'memoji').map(av => (
                <motion.button
                  key={av.id}
                  onClick={() => { setForm(f => ({ ...f, avatarId: av.id })); setView(avatarPickerFrom) }}
                  style={{ background: form.avatarId === av.id ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)', border: `1.5px solid ${form.avatarId === av.id ? '#6366F1' : 'rgba(255,255,255,0.07)'}`, borderRadius: 16, padding: 16, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: 'inherit' }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: av.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {av.svg(72)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{av.name}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2, textAlign: 'center' }}>{av.story}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 16 }}>Abstract Style</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {AVATARS.filter(a => a.type === 'abstract').map(av => (
                <motion.button
                  key={av.id}
                  onClick={() => { setForm(f => ({ ...f, avatarId: av.id })); setView(avatarPickerFrom) }}
                  style={{ background: form.avatarId === av.id ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)', border: `1.5px solid ${form.avatarId === av.id ? '#6366F1' : 'rgba(255,255,255,0.07)'}`, borderRadius: 16, padding: 16, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: 'inherit' }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: av.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {av.svg(72)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{av.name}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2, textAlign: 'center' }}>{av.story}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Create Profile ─────────────────────────────────────────────────────────
  if (view === 'create') {
    return (
      <div style={S.page}>
        <div style={S.header}>
          <button style={S.backBtn} onClick={onClose}><ArrowLeft size={15} /> Back</button>
          <span style={S.title}>Create Profile</span>
        </div>
        <div style={S.scroll}>
          {/* Avatar picker */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
            <motion.button
              onClick={() => { setAvatarPickerFrom('create'); setView('pick-avatar') }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div style={{ width: 96, height: 96, borderRadius: '50%', background: currentAvatar.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid rgba(99,102,241,0.4)' }}>
                {currentAvatar.svg(96)}
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0C0C10' }}>
                <Edit2 size={12} color="white" />
              </div>
            </motion.button>
            <div style={{ marginTop: 10, fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>{currentAvatar.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{currentAvatar.story}</div>
            <button onClick={() => { setAvatarPickerFrom('create'); setView('pick-avatar') }} style={{ marginTop: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#818CF8', fontSize: 12, fontFamily: 'inherit' }}>
              Choose avatar →
            </button>
          </div>

          {/* Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={S.label}><User size={11} style={{ display: 'inline', marginRight: 4 }} />Username</label>
              <input style={errors.username ? S.inputErr : S.input} value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="e.g. nova_coder" />
              {errors.username && <div style={S.err}>{errors.username}</div>}
            </div>
            <div>
              <label style={S.label}><Mail size={11} style={{ display: 'inline', marginRight: 4 }} />Email</label>
              <input style={errors.email ? S.inputErr : S.input} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
              {errors.email && <div style={S.err}>{errors.email}</div>}
            </div>
            <div>
              <label style={S.label}><FileText size={11} style={{ display: 'inline', marginRight: 4 }} />Bio <span style={{ color: 'rgba(255,255,255,0.2)' }}>(optional)</span></label>
              <textarea style={{ ...S.input, resize: 'none', height: 80 } as any} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell Luna a bit about yourself..." />
            </div>
            <motion.button style={S.btn} onClick={handleCreate} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              <Sparkles size={14} style={{ display: 'inline', marginRight: 6 }} />
              Create Profile
            </motion.button>
          </div>
        </div>
      </div>
    )
  }

  // ── Edit Profile ───────────────────────────────────────────────────────────
  if (view === 'edit' && profile) {
    return (
      <div style={S.page}>
        <div style={S.header}>
          <button style={S.backBtn} onClick={() => setView('view')}><ArrowLeft size={15} /> Edit Profile</button>
        </div>
        <div style={S.scroll}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
            <motion.button
              onClick={() => { setAvatarPickerFrom('edit'); setView('pick-avatar') }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}
              whileHover={{ scale: 1.05 }}
            >
              <div style={{ width: 96, height: 96, borderRadius: '50%', background: currentAvatar.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid rgba(99,102,241,0.4)' }}>
                {currentAvatar.svg(96)}
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #0C0C10' }}>
                <Edit2 size={12} color="white" />
              </div>
            </motion.button>
            <button onClick={() => { setAvatarPickerFrom('edit'); setView('pick-avatar') }} style={{ marginTop: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#818CF8', fontSize: 12, fontFamily: 'inherit' }}>
              Change avatar →
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={S.label}>Username</label>
              <input style={errors.username ? S.inputErr : S.input} value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
              {errors.username && <div style={S.err}>{errors.username}</div>}
            </div>
            <div>
              <label style={S.label}>Email</label>
              <input style={errors.email ? S.inputErr : S.input} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              {errors.email && <div style={S.err}>{errors.email}</div>}
            </div>
            <div>
              <label style={S.label}>Bio</label>
              <textarea style={{ ...S.input, resize: 'none', height: 80 } as any} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
            </div>
            <motion.button style={S.btn} onClick={handleUpdate} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              Save Changes
            </motion.button>
          </div>
        </div>
      </div>
    )
  }

  // ── View Profile ───────────────────────────────────────────────────────────
  if (view === 'view' && profile) {
    const av = AVATARS.find(a => a.id === profile.avatarId) || AVATARS[0]
    const joined = new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    return (
      <div style={S.page}>
        <div style={S.header}>
          <button style={S.backBtn} onClick={onClose}><ArrowLeft size={15} /> Profile</button>
        </div>
        <div style={S.scroll}>
          {/* Avatar + name */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28, paddingTop: 8 }}>
            <motion.div
              style={{ width: 100, height: 100, borderRadius: '50%', background: av.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid rgba(99,102,241,0.3)', boxShadow: '0 0 40px rgba(99,102,241,0.2)' }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 20 }}
            >
              {av.svg(100)}
            </motion.div>
            <div style={{ marginTop: 14, fontSize: 20, fontWeight: 700, color: 'rgba(255,255,255,0.92)' }}>@{profile.username}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>{av.name} · {av.story}</div>
            {profile.bio && (
              <div style={{ marginTop: 10, fontSize: 13, color: 'rgba(255,255,255,0.55)', textAlign: 'center', maxWidth: 260, lineHeight: 1.6 }}>{profile.bio}</div>
            )}
          </div>

          {/* Info cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {/* Unique ID */}
            <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Your Luna ID</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#A5B4FC', fontFamily: 'monospace', letterSpacing: '0.05em' }}>{profile.id}</span>
                <motion.button
                  onClick={copyId}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#4ADE80' : 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: 'inherit' }}
                  whileTap={{ scale: 0.9 }}
                >
                  {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                </motion.button>
              </div>
            </div>

            {/* Email */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Mail size={15} style={{ color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{profile.email}</span>
            </div>

            {/* Joined */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Member since</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{joined}</span>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <motion.button style={S.outlineBtn} onClick={() => { setForm({ username: profile.username, email: profile.email, bio: profile.bio, avatarId: profile.avatarId }); setView('edit') }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Edit2 size={13} /> Edit Profile
            </motion.button>
            <motion.button style={S.dangerBtn} onClick={handleDelete} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Trash2 size={13} /> Delete
            </motion.button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
