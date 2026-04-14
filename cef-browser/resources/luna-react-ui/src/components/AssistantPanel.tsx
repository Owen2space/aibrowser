import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Send, Sparkles, ExternalLink, Zap, StopCircle, CheckCircle, AlertCircle, Loader } from 'lucide-react'
import { aiSearchService, type SearchResult } from '../services/aiSearchService'
import { agentService, type AgentStep, type AgentPlan, type AgentEvent } from '../services/agentService'

interface Message {
  role: 'user' | 'assistant' | 'agent'
  content: string
  timestamp: Date
  sources?: SearchResult[]
  plan?: AgentPlan
  isStreaming?: boolean
}

interface AssistantPanelProps {
  theme: 'dark' | 'light'
  onClose: () => void
  currentUrl: string
}

const S = {
  panel: {
    position: 'fixed' as const,
    top: 0,
    right: 0,
    width: 360,
    height: '100vh',
    display: 'flex',
    flexDirection: 'column' as const,
    background: 'rgba(14,14,20,0.97)',
    borderLeft: '1px solid rgba(255,255,255,0.08)',
    boxShadow: '-8px 0 40px rgba(0,0,0,0.5)',
    zIndex: 10000,
    pointerEvents: 'auto' as const,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    flexShrink: 0,
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.9)' },
  subtitle: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 1 },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255,255,255,0.35)',
  },
  quickCards: {
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 6,
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    flexShrink: 0,
  },
  quickCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    cursor: 'pointer',
    textAlign: 'left' as const,
  },
  quickCardIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    background: 'rgba(99,102,241,0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  messages: {
    flex: 1,
    overflowY: 'auto' as const,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 12,
  },
  userBubble: {
    alignSelf: 'flex-end' as const,
    maxWidth: '82%',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3))',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: '14px 14px 4px 14px',
    padding: '10px 14px',
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 1.5,
  },
  aiBubble: {
    alignSelf: 'flex-start' as const,
    maxWidth: '88%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '14px 14px 14px 4px',
    padding: '10px 14px',
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 1.6,
  },
  timestamp: { fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 4 },
  sourceChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '3px 8px',
    borderRadius: 6,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.07)',
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    cursor: 'pointer',
    marginTop: 6,
    marginRight: 4,
  },
  inputArea: {
    padding: '12px 16px',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    flexShrink: 0,
  },
  inputRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 14px',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontFamily: 'inherit',
  },
  sendBtn: (active: boolean) => ({
    width: 30,
    height: 30,
    borderRadius: 8,
    border: 'none',
    cursor: active ? 'pointer' : 'default',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: active ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : 'rgba(255,255,255,0.06)',
    flexShrink: 0,
    transition: 'all 0.2s',
  }),
}

const quickActions = [
  { label: 'Summarize this page', desc: 'Read and summarize current page', icon: '📄' },
  { label: 'Extract key points', desc: 'Find the main ideas', icon: '🔑' },
  { label: 'What can I do here?', desc: 'Explore page actions', icon: '🧭' },
  { label: 'Find all links on this page', desc: 'Agent scans the page', icon: '🔗' },
]

// Detect if query needs the agent (action-oriented) vs just reading/answering
function isAgentTask(query: string): boolean {
  const isAgent = /\b(go to|navigate|open|click|fill|type|submit|search for|find on|scroll|book|buy|add to cart|sign in|log in|download|play|watch)\b/i.test(query)
  console.log('[AssistantPanel] isAgentTask check:', query, '→', isAgent)
  return isAgent
}

export default function AssistantPanel({ onClose, currentUrl }: AssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [agentRunning, setAgentRunning] = useState(false)
  const [liveSteps, setLiveSteps] = useState<AgentStep[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, liveSteps])

  // Listen for agent commands dispatched from the Navbar
  useEffect(() => {
    const handler = (e: Event) => {
      const query = (e as CustomEvent).detail?.query
      if (query) handleSend(query)
    }
    window.addEventListener('luna-agent-cmd', handler)
    return () => window.removeEventListener('luna-agent-cmd', handler)
  }, [])

  const handleSend = async (overrideQuery?: string) => {
    const query = (overrideQuery ?? input).trim()
    console.log('[AssistantPanel v2.1] handleSend called with:', query)
    if (!query || isLoading || agentRunning) {
      console.log('[AssistantPanel v2.1] Blocked - empty or already running')
      return
    }
    setMessages(prev => [...prev, { role: 'user', content: query, timestamp: new Date() }])
    setInput('')

    // CRITICAL FIX: Detect "go to X" and navigate directly using window.luna.send
    const navMatch = query.match(/^(?:go to|navigate to|open)\s+(.+)$/i)
    if (navMatch) {
      const url = navMatch[1].trim()
      console.log('[AssistantPanel v2.1] Direct navigation to:', url)
      
      // Try multiple bridge methods
      const luna = (window as any).luna
      const lunaBridge = (window as any).lunaBridge
      
      console.log('[AssistantPanel v2.1] luna exists?', !!luna)
      console.log('[AssistantPanel v2.1] lunaBridge exists?', !!lunaBridge)
      
      if (luna?.send) {
        console.log('[AssistantPanel v2.1] Using window.luna.send')
        luna.send('navigate', url)
      } else if (lunaBridge?.navigate) {
        console.log('[AssistantPanel v2.1] Using lunaBridge.navigate')
        lunaBridge.navigate(url)
      } else {
        console.error('[AssistantPanel v2.1] NO BRIDGE AVAILABLE!')
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: `Error: Bridge not available. Please rebuild and restart the browser.`, 
          timestamp: new Date() 
        }])
        return
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Navigating to ${url}...`, 
        timestamp: new Date() 
      }])
      return
    }

    if (isAgentTask(query)) {
      console.log('[AssistantPanel] Starting AGENT mode')
      // ── Agent mode ──────────────────────────────────────────────────────
      setAgentRunning(true)
      setLiveSteps([])

      agentService.run(query, (event: AgentEvent) => {
        console.log('[AssistantPanel] Agent event:', event.type)
        switch (event.type) {
          case 'observation':
            setMessages(prev => [...prev, { role: 'agent', content: `🔍 ${event.text}`, timestamp: new Date() }])
            break
          case 'plan':
            setLiveSteps(event.plan.steps.map((s: AgentStep) => ({ ...s })))
            setMessages(prev => [...prev, { role: 'agent', content: `📋 Plan ready — ${event.plan.steps.length} steps`, timestamp: new Date(), plan: event.plan }])
            break
          case 'step_start':
            setLiveSteps(prev => prev.map(s => s.id === event.stepId ? { ...s, status: 'running' } : s))
            break
          case 'step_done':
            setLiveSteps(prev => prev.map(s => s.id === event.stepId ? { ...s, status: 'done', result: event.result } : s))
            break
          case 'step_error':
            setLiveSteps(prev => prev.map(s => s.id === event.stepId ? { ...s, status: 'error' } : s))
            break
          case 'done':
            setMessages(prev => [...prev, { role: 'assistant', content: event.summary, timestamp: new Date() }])
            setAgentRunning(false)
            setLiveSteps([])
            break
          case 'error':
            setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${event.message}`, timestamp: new Date() }])
            setAgentRunning(false)
            setLiveSteps([])
            break
        }
      })
    } else {
      // ── Assistant mode ───────────────────────────────────────────────────
      setIsLoading(true)
      try {
        const isPageRequest = /summarize|summary|what.*page|explain.*page|key points|this page|current page|extract/i.test(query)
        let result
        if (isPageRequest && currentUrl?.startsWith('http')) {
          result = await aiSearchService.summarizePage(currentUrl, query)
        } else {
          result = await aiSearchService.search(query, 'advanced')
        }
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: result.answer,
          timestamp: new Date(),
          sources: result.results.slice(0, 4),
        }])
      } catch {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please try again.', timestamp: new Date() }])
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleAbort = () => {
    agentService.abort()
    setAgentRunning(false)
    setLiveSteps([])
    setMessages(prev => [...prev, { role: 'agent', content: '⛔ Agent stopped.', timestamp: new Date() }])
  }

  return (
    <motion.div
      style={S.panel}
      initial={{ x: 360 }}
      animate={{ x: 0 }}
      exit={{ x: 360 }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}
    >
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <div style={S.iconBox}>
            <Sparkles size={16} color="white" />
          </div>
          <div>
            <div style={S.title}>Luna Assistant</div>
            <div style={S.subtitle}>{agentRunning ? '⚡ Agent running...' : 'AI-powered help'}</div>
          </div>
        </div>
        <motion.button style={S.closeBtn} onClick={onClose} whileHover={{ color: 'rgba(255,255,255,0.8)' }} whileTap={{ scale: 0.92 }}>
          <X size={16} />
        </motion.button>
      </div>

      {/* Quick actions */}
      {messages.length === 0 && (
        <div style={S.quickCards}>
          {/* DEBUG: Test bridge button */}
          <motion.button 
            style={{...S.quickCard, background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)'}} 
            onClick={() => {
              console.log('[DEBUG] Testing bridge...')
              const luna = (window as any).luna
              const lunaBridge = (window as any).lunaBridge
              console.log('[DEBUG] window.luna:', luna)
              console.log('[DEBUG] window.lunaBridge:', lunaBridge)
              if (luna?.send) {
                console.log('[DEBUG] Calling luna.send("navigate", "https://example.com")')
                luna.send('navigate', 'https://example.com')
              } else if (lunaBridge?.navigate) {
                console.log('[DEBUG] Calling lunaBridge.navigate("https://example.com")')
                lunaBridge.navigate('https://example.com')
              } else {
                console.error('[DEBUG] NO BRIDGE FOUND!')
              }
            }}
            whileHover={{ borderColor: 'rgba(239,68,68,0.5)', background: 'rgba(239,68,68,0.15)' }} 
            whileTap={{ scale: 0.98 }}
          >
            <div style={S.quickCardIcon}><span style={{ fontSize: 13 }}>🔧</span></div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.75)' }}>Test Bridge (DEBUG)</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>Navigate to example.com</div>
            </div>
          </motion.button>
          
          {quickActions.map((a, i) => (
            <motion.button key={i} style={S.quickCard} onClick={() => handleSend(a.label)} whileHover={{ borderColor: 'rgba(99,102,241,0.25)', background: 'rgba(99,102,241,0.06)' }} whileTap={{ scale: 0.98 }}>
              <div style={S.quickCardIcon}><span style={{ fontSize: 13 }}>{a.icon}</span></div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.75)' }}>{a.label}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>{a.desc}</div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div style={S.messages}>
        {messages.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'agent' ? (
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', padding: '4px 0', fontStyle: 'italic' }}>{msg.content}</div>
            ) : (
              <div style={msg.role === 'user' ? S.userBubble : S.aiBubble}>
                <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                <div style={S.timestamp}>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            )}
            {msg.sources && msg.sources.length > 0 && (
              <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap' as const }}>
                {msg.sources.map((s, si) => (
                  <a key={si} href={s.url} target="_blank" rel="noopener noreferrer" style={{ ...S.sourceChip, textDecoration: 'none' }}>
                    {s.favicon && <img src={s.favicon} alt="" style={{ width: 12, height: 12, borderRadius: 2 }} />}
                    <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.domain}</span>
                    <ExternalLink size={9} />
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        ))}

        {/* Live agent steps */}
        {liveSteps.length > 0 && (
          <div style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 12, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {liveSteps.map(step => (
              <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                {step.status === 'running' && <Loader size={12} style={{ color: '#818CF8', animation: 'spin 1s linear infinite' }} />}
                {step.status === 'done' && <CheckCircle size={12} style={{ color: '#4ADE80' }} />}
                {step.status === 'error' && <AlertCircle size={12} style={{ color: '#F87171' }} />}
                {step.status === 'pending' && <div style={{ width: 12, height: 12, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)' }} />}
                <span style={{ color: step.status === 'running' ? 'rgba(255,255,255,0.8)' : step.status === 'done' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.3)' }}>
                  {step.description}
                </span>
              </div>
            ))}
          </div>
        )}

        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ alignSelf: 'flex-start' }}>
            <div style={{ ...S.aiBubble, padding: '12px 16px' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0,1,2].map(i => (
                  <motion.div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366F1' }} animate={{ opacity: [0.3,1,0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={S.inputArea}>
        <div style={S.inputRow}>
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !agentRunning && handleSend()}
            placeholder={agentRunning ? 'Agent is working...' : 'Ask or give a task...'}
            style={{ ...S.input, opacity: agentRunning ? 0.5 : 1 }}
            disabled={agentRunning}
          />
          {agentRunning ? (
            <motion.button onClick={handleAbort} style={{ ...S.sendBtn(true), background: 'rgba(239,68,68,0.3)' }} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}>
              <StopCircle size={13} color="white" />
            </motion.button>
          ) : (
            <motion.button onClick={() => handleSend()} disabled={!input.trim() || isLoading}
              style={S.sendBtn(!!input.trim() && !isLoading)}
              whileHover={input.trim() && !isLoading ? { scale: 1.06 } : {}}
              whileTap={input.trim() && !isLoading ? { scale: 0.94 } : {}}>
              {isLoading ? <Zap size={13} color="rgba(255,255,255,0.5)" /> : <Send size={13} color={input.trim() ? 'white' : 'rgba(255,255,255,0.25)'} />}
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
