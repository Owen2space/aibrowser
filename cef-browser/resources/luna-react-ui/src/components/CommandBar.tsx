import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Search, Sparkles, FileText, ShoppingCart, Zap } from 'lucide-react'

interface CommandBarProps {
  onClose: () => void
  onCommand: (command: string) => void
  theme: 'dark' | 'light'
}

const suggestions = [
  { icon: Search, text: 'Find the best laptop under $1000', category: 'Search', gradient: 'from-luna-purple to-luna-blue' },
  { icon: Sparkles, text: 'Research electric cars', category: 'Research', gradient: 'from-luna-blue to-luna-purple-light' },
  { icon: FileText, text: 'Summarize this page', category: 'Page', gradient: 'from-luna-purple-light to-luna-purple' },
  { icon: ShoppingCart, text: 'Find deals on headphones', category: 'Shopping', gradient: 'from-luna-blue to-luna-purple' },
  { icon: Zap, text: 'Automate form filling', category: 'Automation', gradient: 'from-luna-purple to-luna-blue' }
]

export default function CommandBar({ onClose, onCommand, theme }: CommandBarProps) {
  const [input, setInput] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredSuggestions = input
    ? suggestions.filter(s => s.text.toLowerCase().includes(input.toLowerCase()))
    : suggestions

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (prev + 1) % filteredSuggestions.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const command = input || filteredSuggestions[selectedIndex]?.text
        if (command) {
          onCommand(command)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [input, selectedIndex, filteredSuggestions, onCommand])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-xl z-50 flex items-start justify-center pt-32"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: -20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: -20, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl rounded-3xl shadow-float overflow-hidden border ${
          theme === 'dark'
            ? 'glass border-white/10'
            : 'bg-white border-gray-200'
        }`}
      >
        {/* Search Input */}
        <div className={`p-6 border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-200'}`}>
          <div className="relative">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-luna-purple to-luna-blue flex items-center justify-center shadow-glow-purple">
                <Sparkles size={16} className="text-white" />
              </div>
            </div>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Luna to do anything..."
              className={`w-full pl-16 pr-6 py-4 bg-transparent text-lg focus:outline-none ${
                theme === 'dark'
                  ? 'placeholder-gray-500 text-white'
                  : 'placeholder-gray-400 text-gray-900'
              }`}
            />
          </div>
        </div>

        {/* Suggestions */}
        <div className="max-h-96 overflow-y-auto custom-scrollbar">
          {filteredSuggestions.map((suggestion, idx) => (
            <motion.button
              key={idx}
              onClick={() => onCommand(suggestion.text)}
              className={`
                w-full px-6 py-4 flex items-center gap-4 text-left transition-all
                ${theme === 'dark'
                  ? idx === selectedIndex ? 'bg-luna-panel/50' : 'hover:bg-luna-panel/30'
                  : idx === selectedIndex ? 'bg-gray-100' : 'hover:bg-gray-50'
                }
              `}
              whileHover={{ x: 4 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${suggestion.gradient}
                ${idx === selectedIndex ? 'shadow-glow-purple' : ''}
              `}>
                <suggestion.icon size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{suggestion.text}</p>
                <p className={`text-xs mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{suggestion.category}</p>
              </div>
              {idx === selectedIndex && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                    theme === 'dark'
                      ? 'bg-luna-purple/20 border-luna-purple/30'
                      : 'bg-purple-100 border-purple-200'
                  }`}
                >
                  <span className={`text-xs font-medium ${theme === 'dark' ? 'text-luna-purple-light' : 'text-purple-600'}`}>Enter</span>
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>

        {/* Footer */}
        <div className={`px-6 py-4 border-t flex items-center justify-between text-xs ${
          theme === 'dark'
            ? 'border-white/5 text-gray-400'
            : 'border-gray-200 text-gray-600'
        }`}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <kbd className={`px-2 py-1 rounded border ${
                theme === 'dark'
                  ? 'bg-luna-panel border-white/10 text-gray-300'
                  : 'bg-gray-100 border-gray-300 text-gray-700'
              }`}>↑↓</kbd>
              <span>Navigate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className={`px-2 py-1 rounded border ${
                theme === 'dark'
                  ? 'bg-luna-panel border-white/10 text-gray-300'
                  : 'bg-gray-100 border-gray-300 text-gray-700'
              }`}>Enter</kbd>
              <span>Select</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className={`px-2 py-1 rounded border ${
                theme === 'dark'
                  ? 'bg-luna-panel border-white/10 text-gray-300'
                  : 'bg-gray-100 border-gray-300 text-gray-700'
              }`}>Esc</kbd>
              <span>Close</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles size={12} className="text-luna-purple" />
            <span>Powered by Luna AI</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
