/**
 * Auth routes: register, login, me.
 */

import { register, login, findUserById, verifyToken } from '../services/auth.js';

function getToken(request) {
  const raw = request.headers.authorization;
  if (!raw || typeof raw !== 'string') return null;
  const parts = raw.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return null;
  // verify JWT and return user id (sub)
  const token = parts[1] || null;
  if (!token) return null;
  return verifyToken(token);
}

export async function registerAuthRoutes(app) {
  app.post('/api/auth/register', async (request, reply) => {
    const body = request.body || {};
    const result = register({
      email: body.email,
      password: body.password,
      name: body.name,
    });
    if (!result.ok) {
      return reply.status(400).send({ error: result.reason });
    }
    return reply.send({ token: result.token, user: result.user });
  });

  app.post('/api/auth/login', async (request, reply) => {
    const body = request.body || {};
    const result = login({ email: body.email, password: body.password });
    if (!result.ok) {
      return reply.status(401).send({ error: result.reason });
    }
    return reply.send({ token: result.token, user: result.user });
  });

  app.get('/api/auth/me', async (request, reply) => {
    const token = getToken(request);
    if (!token) {
      return reply.status(401).send({ error: 'Not authenticated' });
    }
    const user = findUserById(token);
    if (!user) {
      return reply.status(401).send({ error: 'Invalid token' });
    }
    return reply.send(user);
  });
}

export { getToken };
