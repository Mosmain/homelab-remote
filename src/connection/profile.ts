export type Role = 'view' | 'control' | 'owner';

export interface Profile {
  role?: Role;
  origin: string;
  token: string;
}

export { default as defaultOrigin } from '../../gateway.cjs';
