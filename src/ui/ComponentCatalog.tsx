import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ConnectionScreen } from '../connection/ConnectionScreen';
import { ServerRow } from '../vpn/ServerRow';
import { VpnSummary } from '../vpn/VpnSummary';
import type { Snapshot } from '../vpn/model';
import { Button } from './Button';
import { styles } from './styles';

const server = { name: 'Helsinki · Finland North · Residential Gateway', group: 'Liberty', ping: 42 };
const healthy: Snapshot = {
  at: '2026-01-01T10:00:00Z', node: server.name, selector: server.name,
  mode: 'main', delay: server.ping, servers: [server],
};
const examples = {
  'VPN отвечает': healthy,
  'Нет ответа': { ...healthy, delay: 0, servers: [{ ...server, ping: 0 }] },
  'Дом без VPN': { ...healthy, node: 'DIRECT', mode: 'direct_manual', delay: null },
  'Загрузка': null,
} satisfies Record<string, Snapshot | null>;

export function ComponentCatalog() {
  const [example, setExample] = useState<keyof typeof examples>('VPN отвечает');
  const [selected, setSelected] = useState(false);
  const [notice, setNotice] = useState('');
  return (
    <SafeAreaProvider><SafeAreaView style={styles.safe}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        <Text style={styles.brand}>Компоненты</Text>
        <VpnSummary state={examples[example]} live={false} busy={example === 'Загрузка'} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(examples) as (keyof typeof examples)[]).map(name =>
            <Button key={name} label={name} variant={name === example ? 'filled' : 'outlined'}
              onPress={() => setExample(name)} />)}
        </View>
        <Text style={styles.title}>Строка сервера</Text>
        <ServerRow server={server} current={selected} onSelect={() => setSelected(value => !value)} />
        <ConnectionScreen preview profile={null} busy={false} onConnect={profile =>
          setNotice(profile ? 'Нажата кнопка подключения' : 'Выбран деморежим')} />
        {!!notice && <Text accessibilityLiveRegion="polite">{notice}</Text>}
      </ScrollView>
    </SafeAreaView></SafeAreaProvider>
  );
}
