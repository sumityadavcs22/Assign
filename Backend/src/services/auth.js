/**
 * Auth: register, login, resolve user from token.
 * Passwords hashed with scrypt; token is user id for demo.
 */

import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import jwt from 'jsonwebtoken';
import { loadUsers, saveUsers } from '../store/schema.js';

const SALT_LEN = 16;
const KEY_LEN = 64;

function hashPassword(password, salt) {
  return scryptSync(password, salt, KEY_LEN).toString('base64');
}

function verifyPassword(password, salt, storedHash) {
  const h = scryptSync(password, salt, KEY_LEN);
  const stored = Buffer.from(storedHash, 'base64');
  return h.length === stored.length && timingSafeEqual(h, stored);
}

export function register({ email, password, name }) {
  const users = loadUsers();
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized || !(password || '').trim() || !(name || '').trim()) {
    return { ok: false, reason: 'email, password, and name required' };
  }
  if (users.some(u => u.email.toLowerCase() === normalized)) {
    return { ok: false, reason: 'email already registered' };
  }
  const salt = randomBytes(SALT_LEN).toString('base64');
  const passwordHash = hashPassword(password.trim(), salt);
  const user = {
    id: 'u' + Date.now(),
    email: normalized,
    name: (name || '').trim(),
    passwordHash,
    salt,
    verified: false,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  const token = signToken(user.id);
  return { ok: true, user: { id: user.id, email: user.email, name: user.name, verified: user.verified }, token };
}

export function login({ email, password }) {
  const users = loadUsers();
  const normalized = (email || '').trim().toLowerCase();
  const user = users.find(u => u.email.toLowerCase() === normalized);
  if (!user || !verifyPassword((password || '').trim(), user.salt, user.passwordHash)) {
    return { ok: false, reason: 'invalid email or password' };
  }
  const token = signToken(user.id);
  return { ok: true, user: { id: user.id, email: user.email, name: user.name, verified: user.verified ?? false }, token };
}

export function findUserById(userId) {
  const users = loadUsers();
  const user = users.find(u => u.id === userId);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, verified: user.verified ?? false };
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

export function signToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload && payload.sub ? payload.sub : null;
  } catch (err) {
    return null;
  }
}
