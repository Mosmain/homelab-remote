import { apiRequest } from './apiRequest.ts';
import type { Profile } from './profile.ts';
import { connect, InvalidToken } from '../vpn/http.ts';

const codePattern = /^[\w-]{43}$/;

export function invitationURL(text: string): URL | undefined {
  try {
    const url = new URL(text.trim());
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search &&
        url.pathname === '/' && url.hash.startsWith('#pair=') && codePattern.test(url.hash.slice(6))) return url;
  } catch { /* The user may still be typing. */ }
}

async function redeem(origin: string, code: string, label: string): Promise<Profile> {
  const response = await apiRequest(origin + '/v1/pair', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, label }),
  });
  if (response.status === 410) throw new Error('Токен или приглашение недействительны. Создайте новое приглашение в боте.');
  if (!response.ok) throw new Error('Пульт отклонил привязку · ' + response.status);
  const data = response.json();
  if (typeof data?.token !== 'string' || !['view', 'control', 'owner'].includes(data.role))
    throw new Error('Неизвестный ответ пульта');
  return { origin, token: data.token, role: data.role };
}

export async function verifyConnection(input: Profile, label: string) {
  const client = connect(input); // Validate the selected HTTPS origin before sending credentials.
  const origin = new URL(input.origin).origin;
  const link = invitationURL(input.token);
  if (link) {
    if (link.origin !== origin) throw new Error('Адрес пульта отличается от адреса в приглашении.');
    return { profile: await redeem(origin, link.hash.slice(6), label), snapshot: null };
  }
  if (input.token.includes('://')) throw new Error('Скопируйте ссылку целиком кнопкой «Скопировать приглашение» в боте.');
  try {
    return { profile: input, snapshot: await client.status() };
  } catch (error) {
    // Both individual device keys and unwrapped invitation codes are 43 URL-safe characters.
    if (!(error instanceof InvalidToken) || !codePattern.test(input.token)) throw error;
    return { profile: await redeem(origin, input.token, label), snapshot: null };
  }
}
