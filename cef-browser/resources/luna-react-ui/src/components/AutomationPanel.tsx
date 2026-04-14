import { motion } from 'framer-motion'
import { X, Loader2, CheckCircle2 } from 'lucide-react'

interface AutomationPanelProps {
  steps: string[]
  onClose: () => void
  theme: 'dark' | 'light'
}

export default function AutomationPanel({ steps, onClose, theme }: AutomationPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-40"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className={`w-full max-w-lg rounded-3xl p-8 shadow-float border ${
          theme === 'dark'
            ? 'glass border-white/10'
            : 'bg-white border-gray-200'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-luna-purple to-luna-blue flex items-center justify-center shadow-glow-purple">
              <Loader2 className="animate-spin text-white" size={24} />
            </div>
            <div>
              <h3 className={`font-semibold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Luna is working</h3>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Automating your task</p>
            </div>
          </div>
          <motion.button
            onClick={onClose}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              theme === 'dark'
                ? 'hover:bg-white/10 text-gray-400 hover:text-white'
                : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
            }`}
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={20} />
          </motion.button>
        </div>

        {/* AI Activity Timeline */}
        <div className="space-y-1 mb-6">
          <p className={`text-xs font-medium mb-3 px-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>AI Activity</p>
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1, type: "spring", damping: 20 }}
              className={`flex items-start gap-3 p-4 rounded-xl border ${
                theme === 'dark'
                  ? 'bg-luna-panel/50 border-white/5'
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="mt-0.5">
                {idx === steps.length - 1 ? (
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-luna-purple to-luna-blue flex items-center justify-center shadow-glow-purple">
                    <Loader2 className="animate-spin text-white" size={12} />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="text-green-400" size={14} />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>{step}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className={`flex items-center justify-between text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            <span>Progress</span>
            <span>{Math.min(Math.round((steps.length / 5) * 100), 100)}%</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-luna-surface' : 'bg-gray-200'}`}>
            <motion.div
              className="h-full bg-gradient-to-r from-luna-purple via-luna-purple-light to-luna-blue shadow-glow-purple"
              initial={{ width: '0%' }}
              animate={{ width: `${Math.min((steps.length / 5) * 100, 100)}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
