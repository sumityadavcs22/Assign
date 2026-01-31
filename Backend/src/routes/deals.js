/**
 * HTTP routes for /api/deals (list, get by id, claim).
 * Claim and dashboard require auth (Authorization: Bearer token).
 */

import {
  listDeals,
  getDealById,
  claimDeal,
  listClaimedForFounder,
} from '../services/offerings.js';
import { getToken } from './auth.js';
import requireAuth from '../middleware/auth.js';

function founderId(request) {
  const token = getToken(request);
  if (token) return token;
  const h = request.headers['x-founder-id'];
  if (h && typeof h === 'string' && h.trim()) return h.trim();
  return 'default';
}

export async function registerDealRoutes(app) {
  // List deals (optional query: category, search, lockedOnly)
  app.get('/api/deals', async (request, reply) => {
    const founderIdVal = founderId(request);
    const { category, search, lockedOnly } = request.query || {};
    const deals = listDeals({ founderId: founderIdVal, category, search, lockedOnly });
    return reply.send(deals);
  });

  // Get single deal
  app.get('/api/deals/:id', async (request, reply) => {
    const founderIdVal = founderId(request);
    const { id } = request.params;
    const deal = getDealById(id, founderIdVal);
    if (!deal) {
      return reply.status(404).send({ error: 'Deal not found', id });
    }
    return reply.send(deal);
  });

  // Claim a deal — requires login
  app.post('/api/deals/:id/claim', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params;
    const token = request.user && request.user.id;
    const result = claimDeal(id, token);
    if (result.ok) {
      return reply.send(result.deal);
    }
    if (result.reason === 'not_found') {
      return reply.status(404).send({ error: 'Deal not found', id });
    }
    if (result.reason === 'already_claimed') {
      return reply.send(result.deal);
    }
    if (result.reason === 'deal_locked') {
      return reply.status(400).send({ error: 'This deal requires verification before it can be claimed' });
    }
    return reply.status(400).send({ error: result.reason });
  });

  // Dashboard: claimed deals — requires login
  app.get('/api/me/claimed', { preHandler: requireAuth }, async (request, reply) => {
    const token = request.user && request.user.id;
    const claimed = listClaimedForFounder(token);
    return reply.send(claimed);
  });
}
