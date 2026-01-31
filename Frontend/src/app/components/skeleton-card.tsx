import { motion } from 'motion/react';

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="p-6">
        {/* Logo & Category */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ opacity: [0.4, 0.6, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-12 h-12 bg-gray-200 rounded-lg"
            />
            <div>
              <motion.div
                animate={{ opacity: [0.4, 0.6, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-24 h-4 bg-gray-200 rounded mb-2"
              />
              <motion.div
                animate={{ opacity: [0.4, 0.6, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                className="w-16 h-3 bg-gray-200 rounded"
              />
            </div>
          </div>
        </div>

        {/* Title */}
        <motion.div
          animate={{ opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
          className="w-full h-6 bg-gray-200 rounded mb-2"
        />
        <motion.div
          animate={{ opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          className="w-3/4 h-6 bg-gray-200 rounded mb-4"
        />

        {/* Description */}
        <motion.div
          animate={{ opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          className="w-full h-4 bg-gray-200 rounded mb-2"
        />
        <motion.div
          animate={{ opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
          className="w-2/3 h-4 bg-gray-200 rounded mb-4"
        />

        {/* Value */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div>
            <motion.div
              animate={{ opacity: [0.4, 0.6, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="w-12 h-3 bg-gray-200 rounded mb-2"
            />
            <motion.div
              animate={{ opacity: [0.4, 0.6, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="w-20 h-6 bg-gray-200 rounded"
            />
          </div>
          <motion.div
            animate={{ opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
            className="w-24 h-4 bg-gray-200 rounded"
          />
        </div>
      </div>
    </div>
  );
}
