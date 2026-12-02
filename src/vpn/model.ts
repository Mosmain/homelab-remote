export interface Server {
  name: string;
  group: string;
  ping: number;
}

export interface Snapshot {
  at: string;
  node: string | null;
  selector: string | null;
  mode: string;
  delay: number | null;
  servers: Server[];
}

export type Command = { type: 'select'; name: string } | { type: 'auto' | 'direct' | 'refresh' };

export interface VpnClient {
  status(): Promise<Snapshot>;
  execute(command: Command): Promise<string>;
}

export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isServer(value: unknown): value is Server {
  return record(value) && typeof value.name === 'string' && typeof value.group === 'string'
    && typeof value.ping === 'number';
}

export function parseSnapshot(value: unknown): Snapshot {
  if (!record(value) || typeof value.at !== 'string' || typeof value.mode !== 'string'
    || !(typeof value.node === 'string' || value.node === null)
    || !(typeof value.selector === 'string' || value.selector === null)
    || !(typeof value.delay === 'number' || value.delay === null)
    || !Array.isArray(value.servers) || !value.servers.every(isServer)) {
    throw new Error('Пульт вернул неизвестный формат статуса');
  }
  return {at: value.at, mode: value.mode, node: value.node, selector: value.selector,
    delay: value.delay, servers: value.servers};
}
