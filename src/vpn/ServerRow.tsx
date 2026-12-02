import { Animated, Pressable, Text, View } from 'react-native';
import { useMotionValue } from '../ui/useMotionValue';
import { styles } from '../ui/styles';
import type { Server } from './model';

interface Props {
  server: Server;
  current: boolean;
  disabled?: boolean;
  onSelect(name: string): void;
}

export function ServerRow({ server, current, disabled, onSelect }: Props) {
  const selection = useMotionValue(current ? 1 : 0);
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: current, disabled }}
      disabled={disabled} style={({ pressed }) => [styles.server, current && styles.selectedServer, pressed && { opacity: 0.78 }]} onPress={() => onSelect(server.name)}>
      <View style={styles.radio}>
        <Animated.View style={[styles.dot, { opacity: selection, transform: [{ scale: selection }] }]} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{server.name}</Text>
        <Text style={styles.muted}>{server.group}{current && ' · текущий'}</Text>
      </View>
      <Text style={styles.buttonText}>{server.ping ? server.ping + ' мс' : 'нет ответа'}</Text>
    </Pressable>
  );
}
