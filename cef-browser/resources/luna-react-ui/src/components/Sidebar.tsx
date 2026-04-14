import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, FileText, Lightbulb, Search, Sparkles, ChevronRight } from 'lucide-react'

interface SidebarProps {
  onAutomationStart: (steps: string[]) => void
  theme: 'dark' | 'light'
}

export default function Sidebar({ onAutomationStart, theme }: SidebarProps) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([
    {
      role: 'assistant',
      content: 'Hi! I\'m Luna AI. I can help you browse, search, and automate tasks.'
    }
  ])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = input
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])

    if ((window as any).luna?.askAI) {
      try {
        const response = await (window as any).luna.askAI(userMessage)
        setMessages(prev => [...prev, { role: 'assistant', content: response }])
      } catch (error) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: 'Sorry, I encountered an error.' 
        }])
      }
    } else {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Luna AI is processing your request...' 
      }])
    }
  }

  const quickActions = [
    { icon: FileText, label: 'Summarize page', action: 'summarize', gradient: 'from-luna-purple to-luna-purple-light', desc: 'Get key points' },
    { icon: Lightbulb, label: 'Explain this', action: 'explain', gradient: 'from-luna-blue to-luna-purple', desc: 'Simplify content' },
    { icon: Search, label: 'Find similar', action: 'search', gradient: 'from-luna-purple-light to-luna-blue', desc: 'Related pages' }
  ]

  const handleQuickAction = (action: string) => {
    onAutomationStart([`Starting ${action}...`, 'Processing...'])
  }

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className={`w-full h-full border-l flex flex-col shadow-float ${
        theme === 'dark'
          ? 'glass border-white/5'
          : 'bg-white border-gray-200'
      }`}
    >
      {/* Header */}
      <div className={`h-16 px-6 flex items-center gap-3 border-b ${
        theme === 'dark' ? 'border-white/5' : 'border-gray-200'
      }`}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-luna-purple to-luna-blue flex items-center justify-center shadow-glow-purple">
          <Sparkles size={20} className="text-white" />
        </div>
        <div>
          <h2 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Luna AI</h2>
          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Your AI Assistant</p>
        </div>
      </div>

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar ${
        theme === 'light' ? 'bg-gray-50' : ''
      }`}>
        <AnimatePresence mode="popLayout">
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`
                w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0
                ${msg.role === 'assistant' 
                  ? 'bg-gradient-to-br from-luna-purple to-luna-blue shadow-glow-purple' 
                  : theme === 'dark' ? 'bg-luna-panel' : 'bg-gray-200'
                }
              `}>
                {msg.role === 'assistant' ? (
                  <Sparkles size={14} className="text-white" />
                ) : (
                  <span className={`text-xs font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>You</span>
                )}
              </div>
              <div className={`
                flex-1 px-4 py-3 rounded-2xl text-sm leading-relaxed border
                ${theme === 'dark'
                  ? msg.role === 'assistant' 
                    ? 'bg-luna-panel/50 text-gray-100 border-white/5' 
                    : 'bg-gradient-to-r from-luna-purple/20 to-luna-blue/20 text-white border-luna-purple/30'
                  : msg.role === 'assistant'
                    ? 'bg-gray-100 text-gray-900 border-gray-200'
                    : 'bg-gradient-to-r from-purple-100 to-blue-100 text-gray-900 border-purple-200'
                }
              `}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Quick Actions */}
        {messages.length === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-3 pt-4"
          >
            <p className={`text-xs font-medium px-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Quick Actions</p>
            {quickActions.map((action, idx) => (
              <motion.button
                key={idx}
                onClick={() => handleQuickAction(action.action)}
                className={`w-full px-4 py-3.5 rounded-xl text-left flex items-center gap-3 group border ${
                  theme === 'dark'
                    ? 'glass glass-hover border-white/5'
                    : 'bg-white hover:bg-gray-50 border-gray-200'
                }`}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + idx * 0.1 }}
              >
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${action.gradient} flex items-center justify-center flex-shrink-0`}>
                  <action.icon size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'text-gray-300 group-hover:text-white'
                      : 'text-gray-700 group-hover:text-gray-900'
                  }`}>{action.label}</p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>{action.desc}</p>
                </div>
                <ChevronRight size={16} className={`transition-colors flex-shrink-0 ${
                  theme === 'dark'
                    ? 'text-gray-600 group-hover:text-gray-400'
                    : 'text-gray-400 group-hover:text-gray-600'
                }`} />
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className={`p-6 border-t ${theme === 'dark' ? 'border-white/5' : 'border-gray-200'}`}>
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask Luna anything..."
            className={`w-full px-4 py-3.5 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-luna-purple/50 text-sm transition-all border ${
              theme === 'dark'
                ? 'glass placeholder-gray-500 text-white border-white/5'
                : 'bg-gray-100 placeholder-gray-400 text-gray-900 border-gray-200'
            }`}
          />
          <motion.button
            onClick={handleSend}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-gradient-to-br from-luna-purple to-luna-blue flex items-center justify-center hover:shadow-glow-purple transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Send size={16} className="text-white" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
