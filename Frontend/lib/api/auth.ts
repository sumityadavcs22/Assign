const AUTH_STORAGE_KEY = 'startup-deals-token';

export type User = { id: string; email: string; name: string; verified?: boolean };

let token: string | null = null;

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  if (token !== null) return token;
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(t: string | null): void {
  token = t;
  if (typeof window === 'undefined') return;
  try {
    if (t) localStorage.setItem(AUTH_STORAGE_KEY, t);
    else localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore
  }
}

const getBase = () => process.env.NEXT_PUBLIC_API_URL ?? '';

async function request<T>(path: string, opts?: RequestInit & { token?: string | null }): Promise<T> {
  const base = getBase();
  const tokenVal = opts?.token ?? getStoredToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(opts?.headers as Record<string, string>) };
  if (tokenVal) headers['Authorization'] = `Bearer ${tokenVal}`;
  const res = await fetch(`${base}${path}`, { ...opts, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function login(email: string, password: string): Promise<{ user: User; token: string }> {
  const data = await request<{ user: User; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredToken(data.token);
  return data;
}

export async function register(email: string, password: string, name: string): Promise<{ user: User; token: string }> {
  const data = await request<{ user: User; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
  setStoredToken(data.token);
  return data;
}

export async function fetchMe(): Promise<User | null> {
  const t = getStoredToken();
  if (!t) return null;
  try {
    return await request<User>('/api/auth/me', { token: t });
  } catch {
    setStoredToken(null);
    return null;
  }
}
