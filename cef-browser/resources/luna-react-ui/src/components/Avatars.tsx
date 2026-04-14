// 10 unique avatars — 5 memoji-style, 5 abstract/character
// Each tells a story through design

import React from 'react'

export interface AvatarDef {
  id: string
  name: string
  story: string
  type: 'memoji' | 'abstract'
  bg: string
  svg: (size: number) => React.ReactElement
}

export const AVATARS: AvatarDef[] = [
  // ── MEMOJI STYLE ──────────────────────────────────────────────────────────

  {
    id: 'nova',
    name: 'Nova',
    story: 'The night-shift coder who ships at 3am',
    type: 'memoji',
    bg: 'linear-gradient(135deg, #1a1a2e, #16213e)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Face */}
        <circle cx="40" cy="38" r="22" fill="#FDDBB4"/>
        {/* Hair — dark wavy */}
        <path d="M18 30 Q20 14 40 13 Q60 14 62 30 Q58 18 40 17 Q22 18 18 30Z" fill="#1a1a1a"/>
        <path d="M18 30 Q16 36 18 42" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round"/>
        <path d="M62 30 Q64 36 62 42" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round"/>
        {/* Eyes — tired but sharp */}
        <ellipse cx="32" cy="37" rx="4" ry="3.5" fill="#1a1a1a"/>
        <ellipse cx="48" cy="37" rx="4" ry="3.5" fill="#1a1a1a"/>
        <circle cx="33.5" cy="35.5" r="1.2" fill="white"/>
        <circle cx="49.5" cy="35.5" r="1.2" fill="white"/>
        {/* Glasses */}
        <rect x="26" y="33" width="12" height="9" rx="4" stroke="#6366F1" strokeWidth="1.5" fill="none"/>
        <rect x="42" y="33" width="12" height="9" rx="4" stroke="#6366F1" strokeWidth="1.5" fill="none"/>
        <line x1="38" y1="37" x2="42" y2="37" stroke="#6366F1" strokeWidth="1.5"/>
        {/* Smile — subtle smirk */}
        <path d="M34 46 Q40 50 46 46" stroke="#c8956c" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
        {/* Hoodie */}
        <path d="M10 80 Q10 60 40 58 Q70 60 70 80Z" fill="#1e1e2e"/>
        <path d="M35 58 Q40 65 45 58" fill="#2a2a3e"/>
        {/* Stars on hoodie */}
        <circle cx="25" cy="70" r="1.5" fill="#6366F1" opacity="0.7"/>
        <circle cx="55" cy="68" r="1" fill="#8B5CF6" opacity="0.7"/>
        <circle cx="60" cy="74" r="1.5" fill="#6366F1" opacity="0.5"/>
      </svg>
    )
  },

  {
    id: 'soleil',
    name: 'Soleil',
    story: 'The creative who turns ideas into worlds',
    type: 'memoji',
    bg: 'linear-gradient(135deg, #ff9a56, #ff6b35)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Face */}
        <circle cx="40" cy="38" r="22" fill="#FFD4A3"/>
        {/* Curly hair */}
        <circle cx="22" cy="26" r="8" fill="#8B4513"/>
        <circle cx="30" cy="18" r="9" fill="#8B4513"/>
        <circle cx="40" cy="15" r="9" fill="#8B4513"/>
        <circle cx="50" cy="18" r="9" fill="#8B4513"/>
        <circle cx="58" cy="26" r="8" fill="#8B4513"/>
        <circle cx="22" cy="34" r="6" fill="#8B4513"/>
        <circle cx="58" cy="34" r="6" fill="#8B4513"/>
        {/* Eyes — bright and wide */}
        <circle cx="32" cy="37" r="5" fill="white"/>
        <circle cx="48" cy="37" r="5" fill="white"/>
        <circle cx="32" cy="37" r="3" fill="#4a2c0a"/>
        <circle cx="48" cy="37" r="3" fill="#4a2c0a"/>
        <circle cx="33.5" cy="35.5" r="1.5" fill="white"/>
        <circle cx="49.5" cy="35.5" r="1.5" fill="white"/>
        {/* Freckles */}
        <circle cx="28" cy="43" r="1" fill="#c8956c" opacity="0.6"/>
        <circle cx="31" cy="45" r="1" fill="#c8956c" opacity="0.6"/>
        <circle cx="49" cy="43" r="1" fill="#c8956c" opacity="0.6"/>
        <circle cx="52" cy="45" r="1" fill="#c8956c" opacity="0.6"/>
        {/* Big smile */}
        <path d="M30 46 Q40 54 50 46" stroke="#c8956c" strokeWidth="2" strokeLinecap="round" fill="none"/>
        <path d="M30 46 Q40 56 50 46" fill="#FF8C69" opacity="0.3"/>
        {/* Colorful top */}
        <path d="M10 80 Q10 60 40 58 Q70 60 70 80Z" fill="#FF6B35"/>
        <path d="M20 65 L25 75 M35 62 L35 75 M50 62 L50 75 M60 65 L55 75" stroke="#FFD700" strokeWidth="2" opacity="0.6"/>
      </svg>
    )
  },

  {
    id: 'zen',
    name: 'Zen',
    story: 'The minimalist who finds signal in noise',
    type: 'memoji',
    bg: 'linear-gradient(135deg, #2d3748, #4a5568)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Face */}
        <circle cx="40" cy="38" r="22" fill="#F5CBA7"/>
        {/* Clean short hair */}
        <path d="M18 32 Q18 14 40 13 Q62 14 62 32 Q60 20 40 18 Q20 20 18 32Z" fill="#2c2c2c"/>
        {/* Calm eyes — half closed */}
        <path d="M27 37 Q32 33 37 37" stroke="#2c2c2c" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
        <path d="M43 37 Q48 33 53 37" stroke="#2c2c2c" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
        <ellipse cx="32" cy="38.5" rx="4" ry="2.5" fill="#2c2c2c"/>
        <ellipse cx="48" cy="38.5" rx="4" ry="2.5" fill="#2c2c2c"/>
        {/* Neutral mouth */}
        <path d="M35 47 Q40 49 45 47" stroke="#c8956c" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {/* Turtleneck */}
        <path d="M10 80 Q10 60 40 58 Q70 60 70 80Z" fill="#2c2c2c"/>
        <rect x="33" y="57" width="14" height="8" rx="3" fill="#3a3a3a"/>
        {/* Small earring */}
        <circle cx="18" cy="40" r="2" fill="#FFD700" opacity="0.8"/>
      </svg>
    )
  },

  {
    id: 'pixel',
    name: 'Pixel',
    story: 'The gamer who sees life as a quest',
    type: 'memoji',
    bg: 'linear-gradient(135deg, #0f0c29, #302b63)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Face */}
        <circle cx="40" cy="38" r="22" fill="#FDDBB4"/>
        {/* Spiky hair */}
        <polygon points="40,8 36,18 32,10 30,20 26,12 26,24 22,18 22,30" fill="#00ff88"/>
        <polygon points="40,8 44,18 48,10 50,20 54,12 54,24 58,18 58,30" fill="#00ff88"/>
        <path d="M22 30 Q22 16 40 14 Q58 16 58 30" fill="#00ff88"/>
        {/* Pixel eyes */}
        <rect x="28" y="34" width="8" height="8" rx="1" fill="#1a1a1a"/>
        <rect x="44" y="34" width="8" height="8" rx="1" fill="#1a1a1a"/>
        <rect x="30" y="35" width="3" height="3" fill="#00ff88"/>
        <rect x="46" y="35" width="3" height="3" fill="#00ff88"/>
        {/* Grin */}
        <path d="M32 47 L34 49 L36 47 L38 49 L40 47 L42 49 L44 47 L46 49 L48 47" stroke="#c8956c" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {/* Gaming jacket */}
        <path d="M10 80 Q10 60 40 58 Q70 60 70 80Z" fill="#1a0a2e"/>
        <text x="28" y="74" fontSize="8" fill="#00ff88" fontFamily="monospace">PLAY</text>
        {/* Controller icon */}
        <rect x="52" y="65" width="10" height="7" rx="2" fill="#302b63" stroke="#00ff88" strokeWidth="0.8"/>
      </svg>
    )
  },

  {
    id: 'aurora',
    name: 'Aurora',
    story: 'The dreamer who chases northern lights',
    type: 'memoji',
    bg: 'linear-gradient(135deg, #0d1b2a, #1b4332)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Face */}
        <circle cx="40" cy="38" r="22" fill="#FFE4C4"/>
        {/* Long flowing hair */}
        <path d="M18 28 Q14 50 16 70" stroke="#4a90d9" strokeWidth="8" strokeLinecap="round"/>
        <path d="M62 28 Q66 50 64 70" stroke="#4a90d9" strokeWidth="8" strokeLinecap="round"/>
        <path d="M18 28 Q18 12 40 11 Q62 12 62 28 Q58 16 40 15 Q22 16 18 28Z" fill="#4a90d9"/>
        {/* Dreamy eyes */}
        <ellipse cx="32" cy="37" rx="5" ry="5.5" fill="white"/>
        <ellipse cx="48" cy="37" rx="5" ry="5.5" fill="white"/>
        <circle cx="32" cy="38" r="3.5" fill="#1a6b8a"/>
        <circle cx="48" cy="38" r="3.5" fill="#1a6b8a"/>
        <circle cx="33.5" cy="36" r="1.5" fill="white"/>
        <circle cx="49.5" cy="36" r="1.5" fill="white"/>
        {/* Eyelashes */}
        <path d="M27 33 L26 30 M30 32 L29 29 M33 32 L33 29" stroke="#4a90d9" strokeWidth="1.2" strokeLinecap="round"/>
        <path d="M43 32 L43 29 M46 32 L47 29 M49 33 L50 30" stroke="#4a90d9" strokeWidth="1.2" strokeLinecap="round"/>
        {/* Soft smile */}
        <path d="M33 47 Q40 52 47 47" stroke="#c8956c" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
        {/* Aurora-colored top */}
        <path d="M10 80 Q10 60 40 58 Q70 60 70 80Z" fill="#0d3b2e"/>
        <path d="M15 70 Q30 62 45 70 Q60 62 70 70" stroke="#00ff88" strokeWidth="1.5" opacity="0.5" fill="none"/>
        <path d="M10 75 Q25 67 40 75 Q55 67 70 75" stroke="#4a90d9" strokeWidth="1.5" opacity="0.4" fill="none"/>
      </svg>
    )
  },

  // ── ABSTRACT / CHARACTER STYLE ────────────────────────────────────────────

  {
    id: 'void',
    name: 'Void',
    story: 'The architect of digital universes',
    type: 'abstract',
    bg: 'linear-gradient(135deg, #000000, #0a0a1a)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Outer ring */}
        <circle cx="40" cy="40" r="32" stroke="url(#voidGrad)" strokeWidth="1.5" fill="none" opacity="0.6"/>
        <circle cx="40" cy="40" r="24" stroke="url(#voidGrad)" strokeWidth="1" fill="none" opacity="0.4"/>
        {/* Core */}
        <circle cx="40" cy="40" r="18" fill="#0a0a1a"/>
        <circle cx="40" cy="40" r="14" fill="url(#voidCore)"/>
        {/* Geometric face */}
        <polygon points="40,26 52,46 28,46" fill="none" stroke="#6366F1" strokeWidth="1.2" opacity="0.8"/>
        {/* Eyes — glowing dots */}
        <circle cx="34" cy="38" r="3" fill="#6366F1"/>
        <circle cx="46" cy="38" r="3" fill="#8B5CF6"/>
        <circle cx="34" cy="38" r="1.5" fill="white" opacity="0.9"/>
        <circle cx="46" cy="38" r="1.5" fill="white" opacity="0.9"/>
        {/* Mouth — data stream */}
        <path d="M33 44 L35 42 L37 44 L39 42 L41 44 L43 42 L45 44 L47 42" stroke="#6366F1" strokeWidth="1" fill="none" opacity="0.8"/>
        {/* Orbiting particles */}
        <circle cx="40" cy="8" r="2.5" fill="#6366F1"/>
        <circle cx="72" cy="40" r="2" fill="#8B5CF6"/>
        <circle cx="40" cy="72" r="2.5" fill="#6366F1"/>
        <circle cx="8" cy="40" r="2" fill="#8B5CF6"/>
        <defs>
          <linearGradient id="voidGrad" x1="0" y1="0" x2="80" y2="80">
            <stop offset="0%" stopColor="#6366F1"/>
            <stop offset="100%" stopColor="#8B5CF6"/>
          </linearGradient>
          <radialGradient id="voidCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1a1a3e"/>
            <stop offset="100%" stopColor="#0a0a1a"/>
          </radialGradient>
        </defs>
      </svg>
    )
  },

  {
    id: 'prism',
    name: 'Prism',
    story: 'The analyst who refracts truth from data',
    type: 'abstract',
    bg: 'linear-gradient(135deg, #0f2027, #203a43)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Prism body */}
        <polygon points="40,10 68,62 12,62" fill="url(#prismFill)" stroke="url(#prismStroke)" strokeWidth="1.5"/>
        {/* Light refraction */}
        <line x1="40" y1="62" x2="20" y2="80" stroke="#FF0080" strokeWidth="2" opacity="0.7"/>
        <line x1="40" y1="62" x2="30" y2="80" stroke="#FF8C00" strokeWidth="2" opacity="0.7"/>
        <line x1="40" y1="62" x2="40" y2="80" stroke="#FFD700" strokeWidth="2" opacity="0.7"/>
        <line x1="40" y1="62" x2="50" y2="80" stroke="#00FF88" strokeWidth="2" opacity="0.7"/>
        <line x1="40" y1="62" x2="60" y2="80" stroke="#00BFFF" strokeWidth="2" opacity="0.7"/>
        {/* Face inside prism */}
        <circle cx="33" cy="42" r="4" fill="rgba(255,255,255,0.15)" stroke="white" strokeWidth="0.8"/>
        <circle cx="47" cy="42" r="4" fill="rgba(255,255,255,0.15)" stroke="white" strokeWidth="0.8"/>
        <circle cx="33" cy="42" r="2" fill="white" opacity="0.9"/>
        <circle cx="47" cy="42" r="2" fill="white" opacity="0.9"/>
        <path d="M34 52 Q40 56 46 52" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8"/>
        {/* Light beam entering */}
        <line x1="40" y1="0" x2="40" y2="10" stroke="white" strokeWidth="2.5" opacity="0.9"/>
        <defs>
          <linearGradient id="prismFill" x1="0" y1="0" x2="80" y2="80">
            <stop offset="0%" stopColor="rgba(99,102,241,0.2)"/>
            <stop offset="100%" stopColor="rgba(139,92,246,0.1)"/>
          </linearGradient>
          <linearGradient id="prismStroke" x1="0" y1="0" x2="80" y2="80">
            <stop offset="0%" stopColor="#6366F1"/>
            <stop offset="100%" stopColor="#8B5CF6"/>
          </linearGradient>
        </defs>
      </svg>
    )
  },

  {
    id: 'ghost',
    name: 'Ghost',
    story: 'The lurker who knows everything, says little',
    type: 'abstract',
    bg: 'linear-gradient(135deg, #1a1a2e, #2d2d44)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Ghost body */}
        <path d="M20 70 Q20 20 40 15 Q60 20 60 70 Q55 65 50 70 Q45 65 40 70 Q35 65 30 70 Q25 65 20 70Z" fill="url(#ghostFill)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
        {/* Eyes */}
        <ellipse cx="32" cy="42" rx="6" ry="7" fill="#0a0a1a"/>
        <ellipse cx="48" cy="42" rx="6" ry="7" fill="#0a0a1a"/>
        <circle cx="34" cy="40" r="2.5" fill="#6366F1"/>
        <circle cx="50" cy="40" r="2.5" fill="#6366F1"/>
        <circle cx="35" cy="39" r="1" fill="white"/>
        <circle cx="51" cy="39" r="1" fill="white"/>
        {/* Mouth — wavy */}
        <path d="M33 54 Q36 51 40 54 Q44 57 47 54" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {/* Floating particles */}
        <circle cx="15" cy="30" r="2" fill="rgba(99,102,241,0.4)"/>
        <circle cx="65" cy="25" r="1.5" fill="rgba(139,92,246,0.4)"/>
        <circle cx="12" cy="50" r="1" fill="rgba(99,102,241,0.3)"/>
        <circle cx="68" cy="55" r="2" fill="rgba(139,92,246,0.3)"/>
        <defs>
          <linearGradient id="ghostFill" x1="40" y1="15" x2="40" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255,255,255,0.15)"/>
            <stop offset="100%" stopColor="rgba(255,255,255,0.05)"/>
          </linearGradient>
        </defs>
      </svg>
    )
  },

  {
    id: 'forge',
    name: 'Forge',
    story: 'The builder who ships before sunrise',
    type: 'abstract',
    bg: 'linear-gradient(135deg, #1a0a00, #3d1a00)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Robot/forge head */}
        <rect x="16" y="22" width="48" height="42" rx="8" fill="#1e1e1e" stroke="#FF6B35" strokeWidth="1.5"/>
        {/* Antenna */}
        <line x1="40" y1="22" x2="40" y2="10" stroke="#FF6B35" strokeWidth="2"/>
        <circle cx="40" cy="8" r="4" fill="#FF6B35"/>
        <circle cx="40" cy="8" r="2" fill="#FFD700"/>
        {/* Visor */}
        <rect x="20" y="30" width="40" height="16" rx="4" fill="#0a0a0a" stroke="#FF6B35" strokeWidth="1"/>
        {/* Eyes — LED style */}
        <rect x="26" y="34" width="10" height="8" rx="2" fill="#FF6B35" opacity="0.9"/>
        <rect x="44" y="34" width="10" height="8" rx="2" fill="#FF6B35" opacity="0.9"/>
        <rect x="28" y="36" width="6" height="4" rx="1" fill="#FFD700"/>
        <rect x="46" y="36" width="6" height="4" rx="1" fill="#FFD700"/>
        {/* Mouth panel */}
        <rect x="26" y="52" width="28" height="8" rx="3" fill="#0a0a0a" stroke="#FF6B35" strokeWidth="0.8"/>
        <line x1="30" y1="56" x2="50" y2="56" stroke="#FF6B35" strokeWidth="1" opacity="0.6"/>
        <circle cx="34" cy="56" r="1.5" fill="#FF6B35"/>
        <circle cx="40" cy="56" r="1.5" fill="#FF6B35"/>
        <circle cx="46" cy="56" r="1.5" fill="#FF6B35"/>
        {/* Side bolts */}
        <circle cx="16" cy="35" r="3" fill="#2a2a2a" stroke="#FF6B35" strokeWidth="1"/>
        <circle cx="64" cy="35" r="3" fill="#2a2a2a" stroke="#FF6B35" strokeWidth="1"/>
        <circle cx="16" cy="50" r="3" fill="#2a2a2a" stroke="#FF6B35" strokeWidth="1"/>
        <circle cx="64" cy="50" r="3" fill="#2a2a2a" stroke="#FF6B35" strokeWidth="1"/>
        {/* Chest panel */}
        <rect x="28" y="66" width="24" height="10" rx="4" fill="#1e1e1e" stroke="#FF6B35" strokeWidth="1"/>
        <text x="32" y="74" fontSize="6" fill="#FF6B35" fontFamily="monospace">BUILD</text>
      </svg>
    )
  },

  {
    id: 'cosmos',
    name: 'Cosmos',
    story: 'The explorer mapping uncharted territories',
    type: 'abstract',
    bg: 'linear-gradient(135deg, #000814, #001d3d)',
    svg: (s) => (
      <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
        {/* Planet body */}
        <circle cx="40" cy="40" r="26" fill="url(#cosmosBody)"/>
        {/* Ring */}
        <ellipse cx="40" cy="40" rx="36" ry="10" fill="none" stroke="url(#cosmosRing)" strokeWidth="3" opacity="0.7"/>
        {/* Continent shapes */}
        <path d="M28 30 Q35 25 42 30 Q38 38 30 36Z" fill="rgba(0,255,136,0.3)"/>
        <path d="M44 38 Q52 34 55 42 Q50 48 44 44Z" fill="rgba(0,191,255,0.3)"/>
        <path d="M30 44 Q36 48 34 54 Q28 52 26 46Z" fill="rgba(0,255,136,0.2)"/>
        {/* Face — astronaut visor style */}
        <circle cx="40" cy="40" r="14" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
        {/* Eyes — star-like */}
        <path d="M32 37 L34 35 L36 37 L34 39Z" fill="#FFD700"/>
        <path d="M44 37 L46 35 L48 37 L46 39Z" fill="#FFD700"/>
        {/* Smile */}
        <path d="M34 44 Q40 48 46 44" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {/* Stars */}
        <circle cx="10" cy="10" r="1.5" fill="white" opacity="0.8"/>
        <circle cx="70" cy="15" r="1" fill="white" opacity="0.6"/>
        <circle cx="65" cy="65" r="1.5" fill="white" opacity="0.8"/>
        <circle cx="12" cy="60" r="1" fill="white" opacity="0.6"/>
        <circle cx="20" cy="20" r="0.8" fill="white" opacity="0.5"/>
        <circle cx="60" cy="20" r="0.8" fill="white" opacity="0.5"/>
        <defs>
          <radialGradient id="cosmosBody" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#003566"/>
            <stop offset="60%" stopColor="#001d3d"/>
            <stop offset="100%" stopColor="#000814"/>
          </radialGradient>
          <linearGradient id="cosmosRing" x1="0" y1="0" x2="80" y2="0">
            <stop offset="0%" stopColor="#FFD700" stopOpacity="0"/>
            <stop offset="30%" stopColor="#FFD700"/>
            <stop offset="70%" stopColor="#FF8C00"/>
            <stop offset="100%" stopColor="#FF8C00" stopOpacity="0"/>
          </linearGradient>
        </defs>
      </svg>
    )
  },
]

export function AvatarSVG({ id, size = 80 }: { id: string; size?: number }) {
  const avatar = AVATARS.find(a => a.id === id) || AVATARS[0]
  return avatar.svg(size)
}
