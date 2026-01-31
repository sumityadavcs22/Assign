import { verifyToken, findUserById } from '../services/auth.js';

export async function requireAuth(request, reply) {
  const raw = request.headers.authorization;
  if (!raw || typeof raw !== 'string') return reply.status(401).send({ error: 'Not authenticated' });
  const parts = raw.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return reply.status(401).send({ error: 'Not authenticated' });
  }
  const token = parts[1];
  const userId = verifyToken(token);
  if (!userId) return reply.status(401).send({ error: 'Invalid token' });
  const user = findUserById(userId);
  if (!user) return reply.status(401).send({ error: 'Invalid token' });
  request.user = user;
  return;
}

export default requireAuth;
