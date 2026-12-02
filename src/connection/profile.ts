export type Role = 'view' | 'control' | 'owner';

export interface Profile {
  role?: Role;
  origin: string;
  token: string;
}

export const defaultOrigin = process.env.EXPO_PUBLIC_GATEWAY_ORIGIN || '';
