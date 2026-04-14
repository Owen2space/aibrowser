import { motion } from 'framer-motion'
import { Search, TrendingUp, Newspaper, Clock, Bookmark } from 'lucide-react'

interface HomePageProps {
  theme: 'dark' | 'light'
  onSearch: (query: string) => void
}

export default function HomePage({ theme, onSearch }: HomePageProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const query = formData.get('search') as string
    if (query.trim()) {
      onSearch(query)
    }
  }

  const quickLinks = [
    { icon: TrendingUp, label: 'Stocks', color: 'from-green-500 to-emerald-600' },
    { icon: Newspaper, label: 'News', color: 'from-blue-500 to-cyan-600' },
    { icon: Clock, label: 'Recent', color: 'from-purple-500 to-pink-600' },
    { icon: Bookmark, label: 'Saved', color: 'from-orange-500 to-red-600' }
  ]

  const recentTabs = [
    { title: 'GitHub - Projects', url: 'github.com' },
    { title: 'Gmail', url: 'gmail.com' },
    { title: 'Documentation', url: 'docs.example.com' },
    { title: 'Stack Overflow', url: 'stackoverflow.com' }
  ]

  return (
    <div className={`w-full h-full overflow-y-auto flex items-center justify-center ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-[#0A0A0F] via-[#0F0F14] to-[#0A0A0F]'
        : 'bg-gradient-to-br from-white via-gray-50 to-white'
    }`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-3xl px-8 py-12"
      >
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-12"
        >
          <h1 className={`text-5xl font-bold mb-3 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
          </h1>
          <p className={`text-lg ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            What would you like to explore today?
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="mb-12"
        >
          <div className="relative group">
            <Search className={`absolute left-6 top-1/2 -translate-y-1/2 transition-colors ${
              theme === 'dark'
                ? 'text-gray-500 group-focus-within:text-luna-purple'
                : 'text-gray-400 group-focus-within:text-blue-500'
            }`} size={24} />
            <input
              type="text"
              name="search"
              placeholder="Ask Luna anything or navigate..."
              className={`w-full pl-16 pr-6 py-5 rounded-2xl text-lg focus:outline-none transition-all ${
                theme === 'dark'
                  ? 'bg-[#141419] text-white placeholder-gray-500 focus:bg-[#1C1C24] focus:ring-2 focus:ring-luna-purple/50'
                  : 'bg-white text-gray-900 placeholder-gray-400 border-2 border-gray-200 focus:border-blue-500 shadow-sm'
              }`}
              autoFocus
            />
          </div>
        </motion.form>

        {/* Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-4 gap-4 mb-12"
        >
          {quickLinks.map((link, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.95 }}
              className={`p-6 rounded-2xl transition-all ${
                theme === 'dark'
                  ? 'bg-[#141419] hover:bg-[#1C1C24]'
                  : 'bg-white hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${link.color} flex items-center justify-center mb-3 mx-auto`}>
                <link.icon size={24} className="text-white" />
              </div>
              <p className={`text-sm font-medium ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {link.label}
              </p>
            </motion.button>
          ))}
        </motion.div>

        {/* Recent Tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className={`text-sm font-semibold mb-4 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Recent
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {recentTabs.map((tab, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`p-4 rounded-xl text-left transition-all ${
                  theme === 'dark'
                    ? 'bg-[#141419] hover:bg-[#1C1C24]'
                    : 'bg-white hover:bg-gray-50 border border-gray-200'
                }`}
              >
                <p className={`text-sm font-medium mb-1 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {tab.title}
                </p>
                <p className={`text-xs ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                }`}>
                  {tab.url}
                </p>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
