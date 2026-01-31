import { motion } from 'motion/react';
import { Search, Filter } from 'lucide-react';
import { CATEGORIES } from '@/data/deals';

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  showLockedOnly: boolean;
  setShowLockedOnly: (show: boolean) => void;
}

export function FilterBar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  showLockedOnly,
  setShowLockedOnly,
}: FilterBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-8"
    >
      <div className="flex items-center gap-2 mb-4">
        <Filter className="h-5 w-5 text-gray-400" />
        <h3 className="font-semibold text-gray-900">Filter & Search</h3>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search deals..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((category) => (
          <motion.button
            key={category}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === category
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category}
          </motion.button>
        ))}
      </div>

      {/* Locked Filter Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowLockedOnly(!showLockedOnly)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${
            showLockedOnly
              ? 'border-purple-600 bg-purple-50 text-purple-700'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
          }`}
        >
          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
            showLockedOnly ? 'bg-purple-600 border-purple-600' : 'border-gray-300'
          }`}>
            {showLockedOnly && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-2 h-2 bg-white rounded-sm"
              />
            )}
          </div>
          <span className="text-sm font-medium">Show Locked Only</span>
        </button>
      </div>
    </motion.div>
  );
}
