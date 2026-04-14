import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ExternalLink, Sparkles, Clock, Image as ImageIcon } from 'lucide-react'
import { aiSearchService, type AISearchResponse, type SearchResult } from '../services/aiSearchService'

interface AIModePageProps {
  query: string
  onNewSearch: (query: string) => void
  onNavigate: (url: string) => void
  theme?: 'dark' | 'light'
}

export default function AIModePage({ query, onNewSearch, onNavigate, theme = 'dark' }: AIModePageProps) {
  const [response, setResponse] = useState<AISearchResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [displayedText, setDisplayedText] = useState('')
  const [activeTab, setActiveTab] = useState<'answer' | 'sources' | 'images'>('answer')
  const streamingRef = useRef(false)
  const startTimeRef = useRef(Date.now())

  useEffect(() => {
    performSearch()
  }, [query])

  const performSearch = async () => {
    setLoading(true)
    setDisplayedText('')
    streamingRef.current = false
    startTimeRef.current = Date.now()

    try {
      const result = await aiSearchService.search(query)
      setResponse(result)
      setLoading(false)
      
      // Start streaming effect
      streamText(result.answer)
    } catch (err) {
      console.error('[AIMode] Search failed:', err)
      setResponse({
        answer: 'Sorry, something went wrong. Please try again.',
        results: [],
        query,
        response_time: Date.now() - startTimeRef.current,
        mode: 'direct'
      })
      setLoading(false)
    }
  }

  const streamText = (text: string) => {
    streamingRef.current = true
    let index = 0
    const interval = setInterval(() => {
      if (!streamingRef.current) {
        clearInterval(interval)
        return
      }
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1))
        index++
      } else {
        clearInterval(interval)
        streamingRef.current = false
      }
    }, 8) // Fast streaming for smooth effect
  }

  const handleSourceClick = (url: string) => {
    onNavigate(url)
  }

  const handleNewSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const newQuery = formData.get('search') as string
    if (newQuery.trim()) {
      onNewSearch(newQuery)
    }
  }

  const isDark = theme === 'dark'

  return (
    <div className={`w-full h-full overflow-y-auto ${
      isDark ? 'bg-[#0A0A0F]' : 'bg-white'
    }`}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Search Input */}
        <motion.form
          onSubmit={handleNewSearch}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="relative group">
            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${
              isDark ? 'text-gray-500 group-focus-within:text-luna-purple' : 'text-gray-400'
            }`} size={20} />
            <input
              type="text"
              name="search"
              defaultValue={query}
              placeholder="Ask anything..."
              className={`w-full pl-14 pr-5 py-4 rounded-xl text-base focus:outline-none transition-all ${
                isDark
                  ? 'bg-[#141419] text-white placeholder-gray-500 focus:bg-[#1C1C24] focus:ring-2 focus:ring-luna-purple/50'
                  : 'bg-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 focus:border-blue-500'
              }`}
            />
          </div>
        </motion.form>

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 mb-8"
          >
            <div className="flex gap-1.5">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                className={`w-2 h-2 rounded-full ${isDark ? 'bg-luna-purple' : 'bg-blue-500'}`}
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                className={`w-2 h-2 rounded-full ${isDark ? 'bg-luna-purple' : 'bg-blue-500'}`}
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                className={`w-2 h-2 rounded-full ${isDark ? 'bg-luna-purple' : 'bg-blue-500'}`}
              />
            </div>
            <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Searching...
            </span>
          </motion.div>
        )}

        {/* Response */}
        {response && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-800">
              <button
                onClick={() => setActiveTab('answer')}
                className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                  activeTab === 'answer'
                    ? isDark ? 'text-white' : 'text-gray-900'
                    : isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Sparkles size={16} className="inline mr-2" />
                Answer
                {activeTab === 'answer' && (
                  <motion.div
                    layoutId="activeTab"
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${
                      isDark ? 'bg-luna-purple' : 'bg-blue-500'
                    }`}
                  />
                )}
              </button>
              {response.results.length > 0 && (
                <button
                  onClick={() => setActiveTab('sources')}
                  className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                    activeTab === 'sources'
                      ? isDark ? 'text-white' : 'text-gray-900'
                      : isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <ExternalLink size={16} className="inline mr-2" />
                  Sources ({response.results.length})
                  {activeTab === 'sources' && (
                    <motion.div
                      layoutId="activeTab"
                      className={`absolute bottom-0 left-0 right-0 h-0.5 ${
                        isDark ? 'bg-luna-purple' : 'bg-blue-500'
                      }`}
                    />
                  )}
                </button>
              )}
              {response.images && response.images.length > 0 && (
                <button
                  onClick={() => setActiveTab('images')}
                  className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                    activeTab === 'images'
                      ? isDark ? 'text-white' : 'text-gray-900'
                      : isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <ImageIcon size={16} className="inline mr-2" />
                  Images ({response.images.length})
                  {activeTab === 'images' && (
                    <motion.div
                      layoutId="activeTab"
                      className={`absolute bottom-0 left-0 right-0 h-0.5 ${
                        isDark ? 'bg-luna-purple' : 'bg-blue-500'
                      }`}
                    />
                  )}
                </button>
              )}
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'answer' && (
                <motion.div
                  key="answer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className={`prose prose-lg max-w-none ${
                    isDark ? 'prose-invert' : ''
                  }`}>
                    <p className={`text-base leading-relaxed whitespace-pre-wrap ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {displayedText}
                      {streamingRef.current && (
                        <motion.span
                          animate={{ opacity: [1, 0] }}
                          transition={{ repeat: Infinity, duration: 0.8 }}
                          className={isDark ? 'text-luna-purple' : 'text-blue-500'}
                        >
                          ▊
                        </motion.span>
                      )}
                    </p>
                  </div>

                  {/* Response Time */}
                  <div className="flex items-center gap-2 mt-6 text-xs text-gray-500">
                    <Clock size={14} />
                    <span>Answered in {(response.response_time / 1000).toFixed(2)}s</span>
                  </div>
                </motion.div>
              )}

              {activeTab === 'sources' && (
                <motion.div
                  key="sources"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {response.results.map((result, idx) => (
                    <SourceCard
                      key={idx}
                      result={result}
                      onClick={() => handleSourceClick(result.url)}
                      theme={theme}
                    />
                  ))}
                </motion.div>
              )}

              {activeTab === 'images' && response.images && (
                <motion.div
                  key="images"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-2 md:grid-cols-3 gap-4"
                >
                  {response.images.map((img, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.05 }}
                      className="aspect-square rounded-lg overflow-hidden cursor-pointer"
                    >
                      <img
                        src={img}
                        alt={`Result ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  )
}

function SourceCard({ result, onClick, theme }: { result: SearchResult; onClick: () => void; theme: 'dark' | 'light' }) {
  const isDark = theme === 'dark'
  
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`p-4 rounded-xl text-left transition-all ${
        isDark
          ? 'bg-[#141419] hover:bg-[#1C1C24] border border-gray-800'
          : 'bg-white hover:bg-gray-50 border border-gray-200'
      }`}
    >
      <div className="flex items-start gap-3">
        {result.favicon && (
          <img
            src={result.favicon}
            alt=""
            className="w-5 h-5 rounded mt-0.5 flex-shrink-0"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className={`text-sm font-medium mb-1 line-clamp-2 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            {result.title}
          </h3>
          <p className={`text-xs mb-2 line-clamp-2 ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {result.snippet}
          </p>
          <div className="flex items-center gap-2">
            <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              {result.domain}
            </span>
            <ExternalLink size={12} className={isDark ? 'text-gray-600' : 'text-gray-400'} />
          </div>
        </div>
      </div>
    </motion.button>
  )
}
