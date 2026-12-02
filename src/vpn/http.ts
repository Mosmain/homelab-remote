import { apiRequest } from '../connection/apiRequest.ts';
import type { Profile } from '../connection/profile.ts';
import { parseSnapshot, record, type VpnClient } from './model.ts';

export class InvalidToken extends Error {}

export function connect({origin, token}: Profile): VpnClient {
  const url = new URL(origin.trim());
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('Введи HTTPS-адрес пульта без пути');
  }
  async function request(path: string, body?: object): Promise<unknown> {
    const response = await apiRequest(url.origin + '/v1/vpn' + path, {
      method: body ? 'POST' : 'GET',
      headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
      body: body && JSON.stringify(body),
    }, body ? 120000 : 15000);
    if (response.status === 401) throw new InvalidToken('Проверьте токен подключения');
    if (response.status === 409) throw new Error('Состояние изменилось или операция занята. Обнови экран.');
    if (!response.ok) throw new Error('Пульт вернул ошибку ' + response.status);
    return response.json();
  }

  return {
    async status() { return parseSnapshot(await request('')); },
    async execute(command) {
      const result = await request('/' + command.type, command.type === 'select' ? {name: command.name} : {});
      if (!record(result) || typeof result.message !== 'string') throw new Error('Нет подтверждения операции');
      return result.message;
    },
  };
}
