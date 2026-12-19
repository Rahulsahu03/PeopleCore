function resolveApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL;
  if (!raw) return '/api/v1';
  let url = raw.startsWith('http') || raw.startsWith('/') ? raw : `https://${raw}`;
  if (url.startsWith('https://') && !url.includes('.') && !url.includes('localhost')) {
    url = `${url}.onrender.com`;
  }
  if (!url.endsWith('/api/v1')) {
    url = `${url.replace(/\/+$/, '')}/api/v1`;
  }
  return url;
}

const API_URL = resolveApiUrl();

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('peoplecore_token', token);
    else localStorage.removeItem('peoplecore_token');
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== 'undefined') {
    accessToken = localStorage.getItem('peoplecore_token');
  }
  return accessToken;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error?.message || body.message || 'Request failed', res.status, body.error?.code);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}
