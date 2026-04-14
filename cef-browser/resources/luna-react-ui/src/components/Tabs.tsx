import { useState } from 'react'
import { motion, Reorder } from 'framer-motion'
import { X, Plus } from 'lucide-react'

interface Tab {
  id: string
  title: string
  url: string
}

interface TabsProps {
  theme: 'dark' | 'light'
}

export default function Tabs({ theme }: TabsProps) {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: '1', title: 'New Tab', url: 'about:blank' }
  ])
  const [activeTab, setActiveTab] = useState('1')

  const addTab = () => {
    const newTab = {
      id: Date.now().toString(),
      title: 'New Tab',
      url: 'about:blank'
    }
    setTabs([...tabs, newTab])
    setActiveTab(newTab.id)
  }

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newTabs = tabs.filter(tab => tab.id !== id)
    if (newTabs.length === 0) {
      addTab()
    } else {
      setTabs(newTabs)
      if (activeTab === id) {
        setActiveTab(newTabs[0].id)
      }
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Reorder.Group axis="x" values={tabs} onReorder={setTabs} className="flex items-center gap-2">
        {tabs.map(tab => (
          <Reorder.Item key={tab.id} value={tab}>
            <motion.button
              onClick={() => setActiveTab(tab.id)}
              className={`
                group relative px-5 py-2.5 rounded-2xl flex items-center gap-3 min-w-[140px] max-w-[220px]
                floating-tab transition-all duration-300
                ${theme === 'dark' 
                  ? activeTab === tab.id 
                    ? 'bg-luna-panel text-white shadow-glow-purple' 
                    : 'glass text-gray-400 hover:text-white'
                  : activeTab === tab.id
                    ? 'bg-white text-gray-900 shadow-lg border border-gray-200'
                    : 'bg-gray-100 text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                }
              `}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              layout
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute inset-0 rounded-2xl ${
                    theme === 'dark'
                      ? 'bg-gradient-to-r from-luna-purple/20 to-luna-blue/20'
                      : 'bg-gradient-to-r from-purple-100 to-blue-100'
                  }`}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative flex-1 truncate text-sm font-medium">
                {tab.title}
              </span>
              <button
                onClick={(e) => closeTab(tab.id, e)}
                className={`relative opacity-0 group-hover:opacity-100 rounded-lg p-1 transition-all ${
                  theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-gray-300'
                }`}
              >
                <X size={14} />
              </button>
            </motion.button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      
      <motion.button
        onClick={addTab}
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
          theme === 'dark'
            ? 'glass glass-hover text-gray-400 hover:text-white'
            : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900'
        }`}
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
      >
        <Plus size={20} />
      </motion.button>
    </div>
  )
}
