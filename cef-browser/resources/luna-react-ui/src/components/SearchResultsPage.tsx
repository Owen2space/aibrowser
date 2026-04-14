import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, ExternalLink, ChevronDown, ArrowUp, Mic, Sparkles, Search } from 'lucide-react'
import { aiSearchService, type SearchResult } from '../services/aiSearchService'

interface SearchResultsPageProps {
  query: string
  onNewSearch: (q: string) => void
  onNavigate: (url: string) => void
}

type Tab = 'answer' | 'sources' | 'images' | 'related'
type Mode = 'identity' | 'direct' | 'search'

export default function SearchResultsPage({ query, onNewSearch, onNavigate }: SearchResultsPageProps) {
  const [tab, setTab] = useState<Tab>('answer')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState<SearchResult[]>([])
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [followUp, setFollowUp] = useState('')
  const [showSources, setShowSources] = useState(false)
  const [step, setStep] = useState('Searching...')
  const [mode, setMode] = useState<Mode>('search')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { runSearch(query) }, [query])

  const runSearch = async (q: string) => {
    setLoading(true); setAnswer(''); setSources([]); setImages([]); setTab('answer'); setShowSources(false)
    setStep('Thinking...')
    const t1 = setTimeout(() => setStep('Searching the web...'), 600)
    const t2 = setTimeout(() => setStep('Generating answer...'), 1300)
    try {
      const result = await aiSearchService.search(q, 'basic')
      setAnswer(result.answer)
      setSources(result.results)
      setImages(result.images || [])
      setMode(result.mode)
    } catch {
      setAnswer('Something went wrong. Please try again.')
    } finally {
      clearTimeout(t1); clearTimeout(t2)
      setLoading(false)
    }
  }

  const handleFollowUp = (e: React.FormEvent) => {
    e.preventDefault()
    if (!followUp.trim()) return
    onNewSearch(followUp.trim())
    setFollowUp('')
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'answer', label: 'Answer' },
    { id: 'sources', label: sources.length ? `Sources  ${sources.length}` : 'Sources' },
    { id: 'images', label: images.length ? `Images  ${images.length}` : 'Images' },
    { id: 'related', label: 'Related' },
  ]

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0C0C10', overflow: 'hidden' }}>

      {/* Query header */}
      <div style={{ padding: '20px 32px 12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 28, height: 28, borderRadius: 9, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
            <span style={{ color: 'white', fontSize: 11, fontWeight: 700 }}>L</span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: 'rgba(255,255,255,0.9)', lineHeight: 1.3, margin: 0 }}>{query}</h1>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0 32px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              position: 'relative',
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
              color: tab === t.id ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.35)',
              fontFamily: 'inherit',
              transition: 'color 0.15s',
            }}
          >
            {t.label}
            {tab === t.id && (
              <motion.div
                layoutId="tab-underline"
                style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, borderRadius: 2, background: 'linear-gradient(90deg, #6366F1, #8B5CF6)' }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 32px' }}>
        <AnimatePresence mode="wait">

          {tab === 'answer' && (
            <motion.div key="answer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ maxWidth: 720 }}>
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {/* Step indicator */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[0, 1, 2].map(i => (
                        <motion.div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366F1' }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{step}</span>
                  </div>
                  {/* Skeleton lines */}
                  {[100, 85, 92, 70, 88, 60].map((w, i) => (
                    <div key={i} className="shimmer" style={{ height: 14, borderRadius: 6, width: `${w}%` }} />
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Sources toggle — only show for web search mode */}
                  {sources.length > 0 && mode === 'search' && (
                    <div>
                      <button
                        onClick={() => setShowSources(!showSources)}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 12, fontFamily: 'inherit', padding: 0 }}
                      >
                        <Globe size={13} style={{ color: '#818CF8' }} />
                        <span>{sources.length} sources</span>
                        <ChevronDown size={12} style={{ transform: showSources ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                      </button>
                      <AnimatePresence>
                        {showSources && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                            {sources.slice(0, 8).map((s, i) => (
                              <button key={i} onClick={() => onNavigate(s.url)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer', textAlign: 'left', fontSize: 11, color: 'rgba(255,255,255,0.55)', fontFamily: 'inherit', overflow: 'hidden' }}>
                                {s.favicon && <img src={s.favicon} alt="" style={{ width: 14, height: 14, borderRadius: 3, flexShrink: 0 }} />}
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Answer — render with basic markdown support */}
                  <div style={{ fontSize: 14, lineHeight: 1.8, color: 'rgba(255,255,255,0.82)' }}>
                    {answer.split('\n').map((line, i) => {
                      if (!line.trim()) return <div key={i} style={{ height: 8 }} />
                      // Render bullet points
                      const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-')
                      // Render bold **text**
                      const parts = line.split(/(\*\*[^*]+\*\*)/)
                      return (
                        <div key={i} style={{ marginBottom: isBullet ? 4 : 0, paddingLeft: isBullet ? 12 : 0 }}>
                          {parts.map((part, j) =>
                            part.startsWith('**') && part.endsWith('**')
                              ? <strong key={j} style={{ color: 'rgba(255,255,255,0.95)', fontWeight: 600 }}>{part.slice(2, -2)}</strong>
                              : <span key={j}>{part}</span>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Mode badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {mode === 'search' && sources.length > 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>
                        <Search size={11} />
                        <span>Web search</span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'rgba(99,102,241,0.5)' }}>
                        <Sparkles size={11} />
                        <span>Luna AI</span>
                      </div>
                    )}
                  </div>

                  {/* Source chips — only for web search */}
                  {sources.length > 0 && mode === 'search' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {sources.slice(0, 5).map((s, i) => (
                        <motion.button key={i} onClick={() => onNavigate(s.url)} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 20, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: 11, color: 'rgba(255,255,255,0.45)', fontFamily: 'inherit' }} whileHover={{ scale: 1.03, borderColor: 'rgba(99,102,241,0.3)', color: 'rgba(255,255,255,0.75)' }} whileTap={{ scale: 0.97 }}>
                          {s.favicon && <img src={s.favicon} alt="" style={{ width: 12, height: 12, borderRadius: 2 }} />}
                          <span>{s.domain}</span>
                          <ExternalLink size={9} />
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'sources' && (
            <motion.div key="sources" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {loading ? (
                [1,2,3,4].map(i => <div key={i} className="shimmer" style={{ height: 72, borderRadius: 12 }} />)
              ) : sources.map((s, i) => (
                <motion.button key={i} onClick={() => onNavigate(s.url)} style={{ textAlign: 'left', padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer', fontFamily: 'inherit' }} whileHover={{ scale: 1.005, borderColor: 'rgba(99,102,241,0.2)' }} whileTap={{ scale: 0.998 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    {s.favicon && <img src={s.favicon} alt="" style={{ width: 14, height: 14, borderRadius: 3 }} />}
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{s.domain}</span>
                    <ExternalLink size={10} style={{ color: 'rgba(255,255,255,0.2)', marginLeft: 'auto' }} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.82)', marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.snippet}</div>
                </motion.button>
              ))}
            </motion.div>
          )}

          {tab === 'images' && (
            <motion.div key="images" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 720 }}>
              {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[1,2,3,4,5,6].map(i => <div key={i} className="shimmer" style={{ height: 140, borderRadius: 10 }} />)}
                </div>
              ) : images.length === 0 ? (
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, padding: '20px 0' }}>No images found for this query.</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {images.map((img, i) => (
                    <motion.img
                      key={i}
                      src={img}
                      alt=""
                      style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 10, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.07)' }}
                      whileHover={{ scale: 1.02, borderColor: 'rgba(99,102,241,0.4)' }}
                      onClick={() => window.open(img, '_blank')}
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'related' && (
            <motion.div key="related" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                `What is the history of ${query}?`,
                `${query} explained for beginners`,
                `Latest news about ${query}`,
                `${query} vs alternatives`,
                `How does ${query} work?`,
              ].map((q, i) => (
                <motion.button key={i} onClick={() => onNewSearch(q)} style={{ textAlign: 'left', padding: '12px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer', fontSize: 13, color: 'rgba(255,255,255,0.6)', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} whileHover={{ scale: 1.005, borderColor: 'rgba(99,102,241,0.2)', color: 'rgba(255,255,255,0.9)' }}>
                  <span>{q}</span>
                  <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 16 }}>→</span>
                </motion.button>
              ))}
            </motion.div>
          )}

        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Follow-up input — pinned to bottom */}
      <div style={{ padding: '12px 32px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
        <form onSubmit={handleFollowUp}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div style={{ width: 20, height: 20, borderRadius: 6, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ color: 'white', fontSize: 9, fontWeight: 700 }}>L</span>
            </div>
            <input
              type="text"
              value={followUp}
              onChange={e => setFollowUp(e.target.value)}
              placeholder="Ask a follow-up..."
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: 'rgba(255,255,255,0.82)', fontFamily: 'inherit' }}
            />
            <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', display: 'flex', padding: 0 }}>
              <Mic size={14} />
            </button>
            <motion.button
              type="submit"
              disabled={!followUp.trim()}
              style={{ width: 28, height: 28, borderRadius: 8, border: 'none', cursor: followUp.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', background: followUp.trim() ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : 'rgba(255,255,255,0.06)', transition: 'all 0.2s', flexShrink: 0 }}
              whileHover={followUp.trim() ? { scale: 1.06 } : {}}
              whileTap={followUp.trim() ? { scale: 0.94 } : {}}
            >
              <ArrowUp size={13} style={{ color: followUp.trim() ? 'white' : 'rgba(255,255,255,0.2)' }} />
            </motion.button>
          </div>
        </form>
      </div>

    </div>
  )
}
