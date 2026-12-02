import * as SecureStore from 'expo-secure-store';
import type { Profile } from './profile';

const key = 'homelab.connection';

export async function readProfile(): Promise<Profile | null> {
  const raw = await SecureStore.getItemAsync(key);
  if (!raw) return null;
  const data: unknown = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || !('origin' in data) || typeof data.origin !== 'string'
    || !('token' in data) || typeof data.token !== 'string') throw new Error('Проверь сохранённое подключение');
  const role = 'role' in data ? data.role : undefined;
  return {origin: data.origin, token: data.token, role: role === 'owner' || role === 'control' || role === 'view' ? role : undefined};
}

export async function saveProfile(profile: Profile | null) {
  if (profile) await SecureStore.setItemAsync(key, JSON.stringify(profile));
  else await SecureStore.deleteItemAsync(key);
}
