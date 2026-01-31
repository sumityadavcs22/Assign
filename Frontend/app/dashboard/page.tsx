'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Trophy, TrendingUp, Check, Clock, BadgeCheck, BadgeX } from 'lucide-react';
import Link from 'next/link';
import { getClaimedDeals } from '@/lib/api/deals';
import { useAuth } from '@/lib/contexts/auth-context';
import type { Deal } from '@/lib/data/deals';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [claimedDeals, setClaimedDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login?returnUrl=/dashboard');
      return;
    }
  }, [user, loading, router]);

  const fetchClaimedDeals = () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    getClaimedDeals()
      .then(data => setClaimedDeals(data))
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getClaimedDeals()
      .then(data => { if (!cancelled) setClaimedDeals(data); })
      .catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load'); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    const onFocus = () => {
      if (user && !loading) fetchClaimedDeals();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [user, loading]);

  const totalValue = claimedDeals.reduce((sum, deal) => {
    const value = parseInt(deal.value.replace(/[^0-9]/g, ''), 10);
    return sum + (isNaN(value) ? 0 : value);
  }, 0);

  const formatValue = (num: number) => {
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(0)}k`;
    return `$${num}`;
  };

  if (loading || (!user && !error)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 pb-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Could not load dashboard</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 pb-16 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Your{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Dashboard
            </span>
          </h1>
          <p className="text-xl text-gray-600">Track your claimed deals and savings</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl p-8 mb-8 text-white shadow-xl"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {user.name ?? 'Founder'}!</h2>
              <p className="text-purple-100">Your startup is growing 🚀</p>
              <div className="mt-2">
                {user.verified ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-200 bg-white/10 px-3 py-1 rounded-full">
                    <BadgeCheck className="h-4 w-4" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-200 bg-white/10 px-3 py-1 rounded-full">
                    <BadgeX className="h-4 w-4" /> Not verified
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="h-5 w-5 text-yellow-300" />
                <span className="text-sm text-purple-100">Total Saved</span>
              </div>
              <p className="text-3xl font-bold">{formatValue(totalValue)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Check className="h-5 w-5 text-green-300" />
                <span className="text-sm text-purple-100">Deals Claimed</span>
              </div>
              <p className="text-3xl font-bold">{claimedDeals.length}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-blue-300" />
                <span className="text-sm text-purple-100">This Month</span>
              </div>
              <p className="text-3xl font-bold">+{claimedDeals.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Claimed Deals</h2>

          {claimedDeals.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm">
              <div className="text-6xl mb-4">🎁</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No deals claimed yet</h3>
              <p className="text-gray-600 mb-6">Start exploring and claim amazing deals for your startup</p>
              <Link href="/deals">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold"
                >
                  Browse Deals
                </motion.button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {claimedDeals.map((deal, i) => (
                <motion.div
                  key={deal.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  whileHover={{ x: 4 }}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all"
                >
                  <Link href={`/deals/${deal.id}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-4xl">{deal.logo}</div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 mb-1">{deal.title}</h3>
                          <p className="text-sm text-gray-600">{deal.company}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm text-gray-500 mb-1">Value</p>
                          <p className="text-xl font-bold text-purple-600">{deal.value}</p>
                        </div>

                        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                          deal.claimStatus === 'approved'
                            ? 'bg-green-100 text-green-700'
                            : deal.claimStatus === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {deal.claimStatus === 'approved' ? (
                            <><Check className="h-4 w-4" /><span className="text-sm font-medium">Approved</span></>
                          ) : (
                            <><Clock className="h-4 w-4" /><span className="text-sm font-medium">Pending</span></>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8 border border-blue-200"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Pro Tips</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">1</span>
              </div>
              <p className="text-gray-700">Check back regularly for new deals - partners add new offers weekly</p>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">2</span>
              </div>
              <p className="text-gray-700">Complete verification to unlock premium deals worth over $500k</p>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">3</span>
              </div>
              <p className="text-gray-700">Stack multiple deals together to maximize your startup&apos;s runway</p>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
