import { motion } from 'motion/react';
import { Lock, Check, Clock, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Deal } from '@/data/deals';

interface DealCardProps {
  deal: Deal;
  index?: number;
}

export function DealCard({ deal, index = 0 }: DealCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group relative"
    >
      <Link to={`/deals/${deal.id}`}>
        <div className={`relative overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 ${
          deal.isLocked ? 'border-gray-200' : 'border-gray-200 group-hover:border-purple-300 group-hover:shadow-xl'
        }`}>
          {/* Locked Overlay */}
          {deal.isLocked && (
            <div className="absolute inset-0 z-10 backdrop-blur-sm bg-white/40">
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <Lock className="h-12 w-12 text-gray-400 mb-3" />
                <p className="text-sm font-medium text-gray-700 mb-1">Verification Required</p>
                <p className="text-xs text-gray-500">{deal.lockReason}</p>
              </div>
            </div>
          )}

          {/* Claimed Badge */}
          {deal.claimed && (
            <div className="absolute top-4 right-4 z-20">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                  deal.claimStatus === 'approved' 
                    ? 'bg-green-100 text-green-700'
                    : deal.claimStatus === 'pending'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {deal.claimStatus === 'approved' ? (
                  <><Check className="h-3 w-3" /> Claimed</>
                ) : (
                  <><Clock className="h-3 w-3" /> Pending</>
                )}
              </motion.div>
            </div>
          )}

          <div className="p-6">
            {/* Logo & Category */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="text-4xl">{deal.logo}</div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                    {deal.company}
                  </h3>
                  <p className="text-xs text-gray-500">{deal.category}</p>
                </div>
              </div>
            </div>

            {/* Title */}
            <h4 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
              {deal.title}
            </h4>

            {/* Description */}
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
              {deal.description}
            </p>

            {/* Value */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div>
                <p className="text-xs text-gray-500">Value</p>
                <p className="text-lg font-bold text-purple-600">{deal.value}</p>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                View Details
                <ExternalLink className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Hover Effect */}
          {!deal.isLocked && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
              initial={false}
            />
          )}
        </div>
      </Link>
    </motion.div>
  );
}
