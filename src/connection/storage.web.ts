import type { Profile } from './profile';

const key = 'homelab.connection';
// Keep a working session even in browsers that disable sessionStorage.
let profile: Profile | null = null;

export async function readProfile(): Promise<Profile | null> {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) profile = JSON.parse(raw);
  } catch { /* Storage is unavailable. */ }
  return profile;
}

export async function saveProfile(next: Profile | null): Promise<void> {
  profile = next;
  try {
    if (next) sessionStorage.setItem(key, JSON.stringify(next));
    else sessionStorage.removeItem(key);
  } catch { /* Keep the in-memory session. */ }
}
