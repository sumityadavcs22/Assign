import type { Deal } from '@/data/deals';
import { getStoredToken } from './auth';

const BASE = (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? '';

async function request<T>(path: string, opts?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(opts?.headers as Record<string, string>) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function getDeals(params?: { category?: string; search?: string; lockedOnly?: boolean }): Promise<Deal[]> {
  const q = new URLSearchParams();
  if (params?.category && params.category !== 'All') q.set('category', params.category);
  if (params?.search?.trim()) q.set('search', params.search.trim());
  if (params?.lockedOnly) q.set('lockedOnly', 'true');
  const query = q.toString();
  return request<Deal[]>(`/api/deals${query ? `?${query}` : ''}`);
}

export async function getDealById(id: string): Promise<Deal | null> {
  try {
    return await request<Deal>(`/api/deals/${id}`);
  } catch {
    return null;
  }
}

export async function claimDeal(id: string): Promise<Deal> {
  return request<Deal>(`/api/deals/${id}/claim`, { method: 'POST' });
}

export async function getClaimedDeals(): Promise<Deal[]> {
  return request<Deal[]>('/api/me/claimed');
}
