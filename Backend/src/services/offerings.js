/**
 * Business logic for offerings (deals) and claims.
 * Builds the deal shape expected by the frontend from offerings + claims.
 */

import { loadOfferings, saveOfferings, loadClaims, saveClaims } from '../store/schema.js';

const DEFAULT_FOUNDER = 'default';

function normalizeFounderId(headerValue) {
  if (headerValue && typeof headerValue === 'string' && headerValue.trim()) {
    return headerValue.trim();
  }
  return DEFAULT_FOUNDER;
}

function claimForFounder(claims, offeringId, founderId) {
  return claims.find(c => c.offeringId === offeringId && c.founderId === founderId);
}

function toDeal(offering, claim) {
  const claimed = !!claim;
  const claimStatus = claim ? claim.status : undefined;
  return {
    id: offering.id,
    title: offering.title,
    company: offering.company,
    logo: offering.logo,
    category: offering.category,
    description: offering.description,
    value: offering.value,
    discount: offering.discount,
    isLocked: !!offering.isLocked,
    lockReason: offering.lockReason ?? undefined,
    features: Array.isArray(offering.features) ? offering.features : [],
    claimInstructions: offering.claimInstructions,
    validUntil: offering.validUntil,
    claimed,
    claimStatus,
  };
}

function matchesSearch(deal, q) {
  if (!q || !q.trim()) return true;
  const lower = q.trim().toLowerCase();
  return (
    deal.title.toLowerCase().includes(lower) ||
    deal.company.toLowerCase().includes(lower) ||
    deal.description.toLowerCase().includes(lower)
  );
}

export function listDeals(opts = {}) {
  const { founderId = DEFAULT_FOUNDER, category, search, lockedOnly } = opts;
  const offerings = loadOfferings();
  const claims = loadClaims();

  let list = offerings.map(o => {
    const claim = claimForFounder(claims, o.id, founderId);
    return toDeal(o, claim);
  });

  if (category && category !== 'All') {
    list = list.filter(d => d.category === category);
  }
  if (search) {
    list = list.filter(d => matchesSearch(d, search));
  }
  if (lockedOnly === true || lockedOnly === 'true') {
    list = list.filter(d => d.isLocked);
  }

  return list;
}

export function getDealById(offeringId, founderId = DEFAULT_FOUNDER) {
  const offerings = loadOfferings();
  const claims = loadClaims();
  const offering = offerings.find(o => o.id === offeringId);
  if (!offering) return null;
  const claim = claimForFounder(claims, offering.id, founderId);
  return toDeal(offering, claim);
}

export function claimDeal(offeringId, founderId = DEFAULT_FOUNDER) {
  const offerings = loadOfferings();
  const claims = loadClaims();
  const offering = offerings.find(o => o.id === offeringId);
  if (!offering) return { ok: false, reason: 'not_found' };
  if (offering.isLocked) return { ok: false, reason: 'deal_locked' };

  const existing = claimForFounder(claims, offeringId, founderId);
  if (existing) return { ok: false, reason: 'already_claimed', deal: toDeal(offering, existing) };

  const newClaim = {
    id: 'c' + Date.now(),
    offeringId,
    founderId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  claims.push(newClaim);
  saveClaims(claims);
  return { ok: true, deal: toDeal(offering, newClaim) };
}

export function getFounderIdFromRequest(request) {
  return normalizeFounderId(request.headers['x-founder-id']);
}

export function listClaimedForFounder(founderId = DEFAULT_FOUNDER) {
  return listDeals({ founderId }).filter(d => d.claimed);
}
