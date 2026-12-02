import { Button, Column, Host, TextInput } from '@expo/ui';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { accent, styles } from '../ui/styles';
import { PairDevice } from './PairDevice';
import { DeviceAccess } from './DeviceAccess';
import { Button as Action } from '../ui/Button';
import { defaultOrigin, type Profile } from './profile';

interface Props {
  profile: Profile | null;
  preview?: boolean;
  busy: boolean;
  onConnect(profile: Profile | null, label?: string): void;
}

export function ConnectionScreen({ profile, busy, onConnect, preview = false }: Props) {
  const [manual, setManual] = useState(false);
  const [origin, setOrigin] = useState(profile?.origin ?? defaultOrigin);
  const [token, setToken] = useState((profile?.role ? '' : profile?.token) ?? '');
  const [focus, setFocus] = useState<'origin' | 'token' | null>(null);
  const field = (name: typeof focus) => ({
    width: '100%' as const, paddingHorizontal: 15, paddingVertical: 15,
    backgroundColor: focus === name ? '#ffffff' : '#f3f6f5',
    borderColor: focus === name ? accent : '#adbfba', borderWidth: 1.5, borderRadius: 12,
  });

  return (
    <View style={{gap: 12}}>
      {profile?.role === 'owner' && <DeviceAccess profile={profile} />}
      <PairDevice onConnect={onConnect} preview={preview} busy={busy} />
      <Action variant="text" label={manual ? 'Скрыть ручной вход' : 'Ввести адрес и токен вручную'} onPress={() => setManual(!manual)} />
      {manual && <View style={styles.card}>
      <Text style={styles.title}>Подключение к дому</Text>
      <Text style={styles.fieldLabel}>Адрес пульта</Text>
      <Host matchContents={{ vertical: true }} colorScheme="light">
        <TextInput style={field('origin')} accessibilityLabel="HTTPS-адрес" editable={!busy}
          defaultValue={profile?.origin ?? defaultOrigin} onChangeText={setOrigin} placeholder="https://"
          onFocus={() => setFocus('origin')} onBlur={() => setFocus(null)}
          keyboardType="url" autoCapitalize="none" autoCorrect={false} />
      </Host>
      <Text style={styles.fieldLabel}>Токен или приглашение из Telegram</Text>
      <Host matchContents={{ vertical: true }} colorScheme="light">
        <TextInput style={field('token')} accessibilityLabel="Токен или приглашение" editable={!busy}
          defaultValue={(profile?.role ? '' : profile?.token) ?? ''} onChangeText={setToken} placeholder="Вставьте ссылку, код или токен"
          onFocus={() => setFocus('token')} onBlur={() => setFocus(null)}
          autoCapitalize="none" autoCorrect={false} secureTextEntry />
      </Host>
      <Host matchContents={{ vertical: true }} colorScheme="light" seedColor={accent}>
        <Column spacing={6} style={{ width: '100%' }}>
          <Button style={{ width: '100%' }} label="Проверить и подключить"
            disabled={busy || !origin.trim() || !token.trim()}
            onPress={() => onConnect({ origin: origin.trim(), token: token.trim() })} />

        </Column>
      </Host>
      </View>}
      <Action label="Открыть демо" variant="outlined" disabled={busy} onPress={() => onConnect(null)} />
    </View>
  );
}
