'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, Lock, Check, Calendar, ExternalLink, AlertCircle, LogIn } from 'lucide-react';
import { getDealById, claimDeal } from '@/lib/api/deals';
import { useAuth } from '@/lib/contexts/auth-context';
import type { Deal } from '@/lib/data/deals';
import { useState, useEffect } from 'react';

export default function DealDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = params.id as string;
  const [deal, setDeal] = useState<Deal | null | undefined>(undefined);
  const [isClaimDialogOpen, setIsClaimDialogOpen] = useState(false);
  const [claimStatus, setClaimStatus] = useState<'idle' | 'claiming' | 'success'>('idle');
  const [claimError, setClaimError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getDealById(id)
      .then(d => { if (!cancelled) setDeal(d ?? null); })
      .catch(() => { if (!cancelled) setDeal(null); });
    return () => { cancelled = true; };
  }, [id]);

  const handleClaim = async () => {
    if (!deal) return;
    if (!user) {
      router.push(`/login?returnUrl=${encodeURIComponent(`/deals/${deal.id}`)}`);
      return;
    }
    if (deal.isLocked) {
      setIsClaimDialogOpen(true);
      return;
    }

    setClaimStatus('claiming');
    setClaimError(null);
    try {
      const updated = await claimDeal(deal.id);
      setDeal(updated);
      setClaimStatus('success');
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Claim failed');
      setClaimStatus('idle');
    }
  };

  if (deal === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 pb-16 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Deal not found</h2>
          <Link href="/deals" className="text-purple-600 hover:text-purple-700 font-medium">
            ← Back to deals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.button
          type="button"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.push('/deals')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 font-medium cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to deals
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden"
        >
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-8 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="text-6xl">{deal.logo}</div>
                <div>
                  <h1 className="text-3xl font-bold mb-2">{deal.title}</h1>
                  <p className="text-purple-100">{deal.company}</p>
                </div>
              </div>
              {deal.claimed && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                    deal.claimStatus === 'approved' ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'
                  }`}
                >
                  {deal.claimStatus === 'approved' ? (
                    <><Check className="h-5 w-5" /> Claimed</>
                  ) : (
                    <>⏳ Pending</>
                  )}
                </motion.div>
              )}
            </div>
            <div className="mt-6 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full">
              <span className="text-sm font-medium">Total Value:</span>
              <span className="text-2xl font-bold">{deal.value}</span>
            </div>
          </div>

          <div className="p-8">
            {deal.isLocked && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 bg-amber-50 border border-amber-200 rounded-2xl p-6"
              >
                <div className="flex items-start gap-4">
                  <Lock className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-amber-900 mb-1">Verification Required</h3>
                    <p className="text-amber-700">{deal.lockReason}</p>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">About This Deal</h2>
              <p className="text-gray-600 leading-relaxed">{deal.description}</p>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">What&apos;s Included</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {deal.features.map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-purple-50"
                  >
                    <Check className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">How to Claim</h2>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-gray-700">{deal.claimInstructions}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-gray-600 mb-8">
              <Calendar className="h-5 w-5" />
              <span>Valid until {new Date(deal.validUntil).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {claimError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{claimError}</div>
            )}

            {!deal.claimed && (
              <motion.button
                type="button"
                whileHover={{ scale: deal.isLocked ? 1 : 1.02 }}
                whileTap={{ scale: deal.isLocked ? 1 : 0.98 }}
                onClick={handleClaim}
                disabled={claimStatus === 'claiming' || deal.isLocked}
                className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center gap-2 ${
                  deal.isLocked
                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-2 border-gray-200'
                    : !user
                    ? 'bg-purple-100 text-purple-700 border-2 border-purple-300 hover:bg-purple-200 cursor-pointer'
                    : claimStatus === 'success'
                    ? 'bg-green-600 text-white cursor-pointer'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-xl cursor-pointer'
                }`}
              >
                {claimStatus === 'claiming' ? (
                  <>⏳ Processing...</>
                ) : claimStatus === 'success' ? (
                  <><Check className="h-6 w-6" /> Successfully Claimed!</>
                ) : deal.isLocked ? (
                  <><Lock className="h-5 w-5" /> Complete Verification</>
                ) : !user ? (
                  <><LogIn className="h-5 w-5" /> Log in to claim</>
                ) : (
                  <><ExternalLink className="h-5 w-5" /> Claim This Deal</>
                )}
              </motion.button>
            )}

            {deal.claimed && (
              <div className="text-center py-6 bg-green-50 rounded-2xl border border-green-200">
                <Check className="h-12 w-12 text-green-600 mx-auto mb-3" />
                <p className="font-semibold text-green-900 mb-1">Deal Claimed Successfully</p>
                <p className="text-sm text-green-700 mb-4">
                  {deal.claimStatus === 'approved' ? 'This deal is now active in your dashboard' : 'Your claim is being processed'}
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors"
                >
                  View Dashboard
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {isClaimDialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setIsClaimDialogOpen(false)}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-md w-full"
            >
              <div className="text-center">
                <AlertCircle className="h-16 w-16 text-amber-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Verification Required</h3>
                <p className="text-gray-600 mb-6">{deal.lockReason}</p>
                <p className="text-sm text-gray-500 mb-6">Complete verification to unlock this deal.</p>
                <button
                  type="button"
                  onClick={() => setIsClaimDialogOpen(false)}
                  className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors cursor-pointer"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
