import { apiRequest } from './apiRequest';
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Button } from '../ui/Button';
import { styles } from '../ui/styles';
import type { Profile, Role } from './profile';

const roles = { view: 'Просмотр', control: 'Управление VPN', owner: 'Владелец' };
interface Device { id: number; label: string; role: Role }

export function DeviceAccess({ profile }: { profile: Profile }) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [role, setRole] = useState<Role>('view');
  const [qr, setQr] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function access(method: 'GET' | 'POST' | 'DELETE', id?: number) {
    setBusy(true);
    setError('');
    try {
      const response = await apiRequest(profile.origin + '/v1/access' + (id === undefined ? '' : '/' + id), {
        method, headers: { Authorization: 'Bearer ' + profile.token, 'Content-Type': 'application/json' },
        body: method === 'POST' ? JSON.stringify({ role }) : undefined,
      });
      if (!response.ok) throw new Error('Пульт отклонил запрос · ' + response.status);
      if (method === 'POST') setQr((response.json()).png);
      if (method === 'GET') setDevices(response.json());
      if (method === 'DELETE') {
        setDevices(items => items.filter(item => item.id !== id));
        setQr('');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Запрос не выполнен');
    } finally { setBusy(false); }
  }

  return <View style={styles.card}>
    <Text style={styles.title}>Доступ к дому</Text>
    <Text>Права нового устройства</Text>
    {(Object.keys(roles) as Role[]).map(key =>
      <Button key={key} label={roles[key]} disabled={busy} variant={role === key ? 'filled' : 'outlined'}
        onPress={() => { setRole(key); setQr(''); }} />)}
    <Button label="Показать одноразовый QR" disabled={busy} onPress={() => access('POST')} />
    {!!qr && <><Image source={{ uri: 'data:image/png;base64,' + qr }} resizeMode="contain"
      style={{ width: '100%', height: 240 }} accessibilityLabel="QR для нового устройства" />
      <Text>Приглашение действует 5 минут.</Text></>}
    <Button label="Показать устройства" disabled={busy} onPress={() => access('GET')} />
    {devices.map(d => <Button key={d.id} variant="outlined" disabled={busy}
      label={'Отозвать №' + d.id + ' · ' + d.label + ' · ' + roles[d.role]} onPress={() => access('DELETE', d.id)} />)}
    {!!error && <Text>{error}</Text>}
  </View>;
}
