import { Text, View } from 'react-native';
import { styles } from '../ui/styles';
import type { Snapshot } from './model';

interface Props {
  state: Snapshot | null;
  live: boolean;
  busy: boolean;
}

const modes: Record<string, string> = {
  main: 'Авто · основная подписка',
  reserve: 'Авто · резервная подписка',
  manual: 'Ручной выбор',
  direct_auto: 'Автоматический обход при сбое VPN',
  direct_manual: 'Прямое соединение включено вручную',
};

export function VpnSummary({state, live, busy}: Props) {
  let title = busy ? 'Подключение…' : 'Нет свежих данных';
  let detail = '';
  if (state && (state.node === 'DIRECT' || state.mode === 'direct_auto' || state.mode === 'direct_manual')) {
    title = 'Дом без VPN';
    detail = 'Включён прямой маршрут';
  } else if (state) {
    const healthy = (state.delay ?? 0) > 0;
    title = healthy ? 'VPN отвечает' : 'VPN не отвечает';
    detail = (state.node ?? 'Сервер неизвестен') + ' · ' + (healthy ? state.delay + ' мс' : 'нет успешной проверки');
  }
  return (
    <View style={styles.hero}>
      <Text style={styles.kicker}>{live ? 'ДОМАШНЯЯ СЕТЬ' : 'ДЕМОРЕЖИМ'} / VPN</Text>
      <Text style={styles.head}>{title}</Text>
      {detail ? <Text style={styles.light}>{detail}</Text> : null}
      {state && <Text style={styles.light}>{modes[state.mode] ?? state.mode}</Text>}
      {state && <Text style={styles.light}>Отвечают серверы: {state.servers.filter(server => server.ping > 0).length} из {state.servers.length}</Text>}
      {state && <Text style={styles.light}>Снимок в {new Date(state.at).toLocaleTimeString()}</Text>}
    </View>
  );
}
