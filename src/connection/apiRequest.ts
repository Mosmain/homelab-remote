import { defaultOrigin } from './profile.ts';

interface Options {
  method: string;
  headers: Record<string, string>;
  body?: string;
}

interface NativeTransport {
  request(address: string, method: string, headers: Record<string, string>, body: string | null,
    timeoutMs: number): Promise<{ status: number; body: string }>;
}

export async function apiRequest(address: string, options: Options, timeoutMs = 15000) {
  let status: number;
  let body: string;
  if (process.env.EXPO_OS === 'ios' && process.env.EXPO_PUBLIC_CUSTOM_CA === '1' && new URL(address).origin === defaultOrigin) {
    const { requireOptionalNativeModule } = require('expo') as typeof import('expo');
    const transport = requireOptionalNativeModule<NativeTransport>('HomelabTrust');
    if (!transport) throw new Error('Для домашнего HTTPS установите сборку пульта для iPhone.');
    const result = await transport.request(address, options.method, options.headers, options.body ?? null, timeoutMs);
    status = result.status;
    body = result.body;
  } else {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const url = new URL(address);
      const preview = process.env.EXPO_OS === 'web' && __DEV__ && url.origin === defaultOrigin
        && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
      const response = await fetch(preview ? '/__homelab' + url.pathname : address, {
        ...options,
        headers: preview ? { ...options.headers, 'X-Homelab-Preview': '1' } : options.headers,
        signal: controller.signal,
      });
      if (preview && response.headers.get('x-homelab-preview-error') === 'upstream')
        throw new Error('С компьютера не удалось подключиться к домашнему HTTPS API. Проверьте домашнюю сеть и доступность пульта.');
      status = response.status;
      body = await response.text();
    } finally {
      clearTimeout(timer);
    }
  }
  return { status, ok: status >= 200 && status < 300, json: () => JSON.parse(body) };
}
