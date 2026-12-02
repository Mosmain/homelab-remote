import { Alert, Text, View } from 'react-native';
import { Button } from '../ui/Button';
import { styles } from '../ui/styles';
import type { Command, Snapshot } from './model';
import { ServerRow } from './ServerRow';
import { VpnSummary } from './VpnSummary';

interface Props {
  snapshot: Snapshot | null;
  busy: boolean;
  live: boolean;
  readOnly?: boolean;
  onReload(): void;
  onCommand(command: Command): void;
}

export function VpnScreen({snapshot, busy, live, readOnly, onReload, onCommand}: Props) {
  const servers = [...(snapshot?.servers ?? [])].sort((a,b) => (a.ping || Infinity) - (b.ping || Infinity));
  return <>
    <VpnSummary state={snapshot} busy={busy} live={live}/>
    <View style={styles.row}>
      <Text style={styles.title}>VPN-серверы</Text>
      <Button variant="text" label="Обновить" disabled={busy} onPress={onReload}/>
    </View>
    {servers.map(server =>
      <ServerRow key={server.group + '/' + server.name} server={server} current={server.name === snapshot?.node}
        disabled={busy || readOnly} onSelect={name => onCommand({type: 'select', name})}/>)}
    {!readOnly && <>
    <Button label="Включить автовыбор" disabled={busy || !snapshot} onPress={() => onCommand({type: 'auto'})}/>
    <Button variant="outlined" label="Обновить подписку" disabled={busy} onPress={() => onCommand({type: 'refresh'})}/>
    <Button variant="text" label="Прямое соединение" disabled={busy || !snapshot || snapshot.mode === 'direct_manual'}
      onPress={() => Alert.alert('Перевести весь дом на прямое соединение?',
        'VPN останется выключенным, пока вы не выберете сервер или не включите автовыбор.', [
          {text: 'Отмена', style: 'cancel'},
          {text: 'Перевести', style: 'destructive', onPress: () => onCommand({type: 'direct'})},
        ])}/></>}
  </>;
}
