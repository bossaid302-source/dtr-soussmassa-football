import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string) ||
  'http://localhost:3000/api';

const TOKEN_KEY = 'dtr_token';

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `خطأ في الاتصال بالخادم (${res.status})`);
  }
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  pull: (since?: string) => request<any>(`/sync/pull${since ? `?since=${since}` : ''}`),
  push: (operations: any[]) =>
    request<{ applied: string[]; skipped: string[] }>('/sync/push', {
      method: 'POST',
      body: JSON.stringify({ operations }),
    }),
  competitions: (token?: string) => request<any[]>('/competitions', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  players: (token?: string) => request<any[]>('/players', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  activities: (token?: string) => request<any[]>('/activities', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  nationalTeams: (token?: string) => request<any[]>('/national-teams', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
};
