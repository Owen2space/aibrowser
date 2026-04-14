import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, Mic, Paperclip, TrendingUp } from 'lucide-react'
import { detectInputType } from '../utils/inputDetector'

interface NewTabPageProps {
  onSearch: (query: string) => void
  onNavigate: (url: string) => void
}

interface StockData {
  symbol: string
  price: number
  changePct: number
  name: string
}

function useStock(symbol: string) {
  const [data, setData] = useState<StockData | null>(null)
  useEffect(() => {
    fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=5d`)
      .then(r => r.json())
      .then(json => {
        const meta = json?.chart?.result?.[0]?.meta
        if (!meta) return
        const price = meta.regularMarketPrice
        const prev = meta.previousClose || meta.chartPreviousClose
        setData({ symbol, price, changePct: ((price - prev) / prev) * 100, name: meta.shortName || symbol })
      }).catch(() => {})
  }, [symbol])
  return data
}

function LiveClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="text-center">
      <div className="text-3xl font-light text-white/90 tabular-nums tracking-tight">
        {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
      <div className="text-xs text-white/30 mt-1">
        {now.toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' })}
      </div>
    </div>
  )
}

function AnalogClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const h = now.getHours() % 12
  const m = now.getMinutes()
  const s = now.getSeconds()
  const hDeg = (h / 12) * 360 + (m / 60) * 30
  const mDeg = (m / 60) * 360
  const sDeg = (s / 60) * 360
  const cx = 32, cy = 32
  const hand = (deg: number, len: number) => ({
    x2: cx + len * Math.sin(deg * Math.PI / 180),
    y2: cy - len * Math.cos(deg * Math.PI / 180)
  })
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx={cx} cy={cy} r={28} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => {
          const a = (i / 12) * 360
          const x1 = cx + 25 * Math.sin(a * Math.PI / 180)
          const y1 = cy - 25 * Math.cos(a * Math.PI / 180)
          const x2 = cx + 28 * Math.sin(a * Math.PI / 180)
          const y2 = cy - 28 * Math.cos(a * Math.PI / 180)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.15)" strokeWidth={i % 3 === 0 ? '1.5' : '0.8'} />
        })}
        <line x1={cx} y1={cy} {...hand(hDeg, 16)} stroke="rgba(255,255,255,0.9)" strokeWidth="2" strokeLinecap="round" />
        <line x1={cx} y1={cy} {...hand(mDeg, 22)} stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1={cx} y1={cy} {...hand(sDeg, 24)} stroke="#6366F1" strokeWidth="1" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="2.5" fill="white" />
      </svg>
      <span className="text-white/30 text-xs">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    </div>
  )
}

const quickPrompts = [
  "What happened in tech today?",
  "Explain quantum computing simply",
  "Best productivity tips for developers",
]

export default function NewTabPage({ onSearch, onNavigate }: NewTabPageProps) {
  const [input, setInput] = useState('')
  const stock = useStock('NVDA')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    const val = input.trim()
    
    // Smart detection
    const inputType = detectInputType(val)
    if (inputType === 'url') {
      onNavigate(val)
    } else {
      onSearch(val)
    }
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden" style={{ background: '#0C0C10' }}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="orb-animate absolute top-[10%] left-[15%] w-[600px] h-[600px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)' }} />
        <div className="orb-animate absolute bottom-[5%] right-[10%] w-[450px] h-[450px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)', animationDelay: '2s' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.05) 0%, transparent 55%)' }} />
      </div>

      <div className="relative z-10 w-full max-w-[640px] px-6 flex flex-col items-center gap-7">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <LiveClock />
        </motion.div>

        <motion.form onSubmit={handleSubmit} className="w-full" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="w-full rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 4px 40px rgba(0,0,0,0.3)' }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e as any) } }}
              placeholder="Ask Luna anything..."
              rows={3}
              className="w-full bg-transparent text-white/90 placeholder-white/20 text-[15px] px-5 pt-5 pb-3 resize-none focus:outline-none leading-relaxed"
            />
            <div className="flex items-center justify-between px-4 pb-4">
              <div className="flex items-center gap-1">
                <ActionBtn><Paperclip size={15} /></ActionBtn>
                <ActionBtn><Mic size={15} /></ActionBtn>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-white/20 select-none">Mistral · Gemini</span>
                <motion.button
                  type="submit"
                  disabled={!input.trim()}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                  style={input.trim() ? { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', boxShadow: '0 2px 12px rgba(99,102,241,0.4)' } : { background: 'rgba(255,255,255,0.06)' }}
                  whileHover={input.trim() ? { scale: 1.05 } : {}}
                  whileTap={input.trim() ? { scale: 0.95 } : {}}
                >
                  <ArrowUp size={15} className={input.trim() ? 'text-white' : 'text-white/20'} />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.form>

        <motion.div className="flex flex-wrap justify-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
          {quickPrompts.map((p, i) => (
            <motion.button key={i} onClick={() => onSearch(p)} className="px-3.5 py-1.5 rounded-full text-xs text-white/40 hover:text-white/70 transition-colors" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              {p}
            </motion.button>
          ))}
        </motion.div>

        <motion.div className="w-full grid grid-cols-3 gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <motion.div onClick={() => onSearch('NVDA stock analysis today')} className="rounded-2xl p-4 cursor-pointer" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }} whileHover={{ scale: 1.02, borderColor: 'rgba(99,102,241,0.25)' }} whileTap={{ scale: 0.98 }}>
            {stock ? (
              <>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-white/90 font-semibold text-sm">{stock.symbol}</div>
                    <div className="text-white/30 text-xs mt-0.5 truncate">{stock.name}</div>
                  </div>
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded-md ${stock.changePct >= 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
                    {stock.changePct >= 0 ? '+' : ''}{stock.changePct.toFixed(2)}%
                  </span>
                </div>
                <svg viewBox="0 0 80 28" className="w-full h-7 mb-2">
                  <polyline points="0,24 12,18 24,20 36,12 48,16 60,8 72,11 80,9" fill="none" stroke={stock.changePct >= 0 ? '#34D399' : '#F87171'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="text-white font-semibold text-lg">${stock.price.toFixed(2)}</div>
              </>
            ) : (
              <div className="space-y-2 animate-pulse">
                <div className="h-3.5 bg-white/8 rounded w-12" />
                <div className="h-2.5 bg-white/5 rounded w-20 mt-1" />
                <div className="h-7 bg-white/5 rounded mt-3" />
                <div className="h-5 bg-white/8 rounded w-16 mt-1" />
              </div>
            )}
          </motion.div>

          <div className="rounded-2xl p-4 flex flex-col items-center justify-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <AnalogClock />
          </div>

          <motion.div onClick={() => onSearch('top tech news today')} className="rounded-2xl p-4 cursor-pointer" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }} whileHover={{ scale: 1.02, borderColor: 'rgba(139,92,246,0.25)' }} whileTap={{ scale: 0.98 }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)' }}>
                <TrendingUp size={13} className="text-violet-400" />
              </div>
              <span className="text-white/50 text-xs font-medium">Trending</span>
            </div>
            <p className="text-white/70 text-xs leading-relaxed">Top tech news today</p>
            <p className="text-white/25 text-xs mt-2">Tap to explore</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

function ActionBtn({ children }: { children: React.ReactNode }) {
  return (
    <motion.button type="button" className="w-7 h-7 rounded-lg flex items-center justify-center text-white/25 hover:text-white/50 hover:bg-white/5 transition-colors" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
      {children}
    </motion.button>
  )
}
