import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, ScrollView, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useRemote } from './src/app/useRemote';
import { ConnectionScreen } from './src/connection/ConnectionScreen';
import { Button } from './src/ui/Button';
import { useMotionValue } from './src/ui/useMotionValue';
import { accent, styles } from './src/ui/styles';
import { VpnScreen } from './src/vpn/VpnScreen';

function ScreenTransition({ children }: { children: ReactNode }) {
  const progress = useMotionValue(1, 0.8);
  return (
    <Animated.View style={{ gap: 12, opacity: progress, transform: [{ translateY:
      progress.interpolate({ inputRange: [0.8, 1], outputRange: [6, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

export default function App() {
  const [settings, setSettings] = useState(false);
  const remote = useRemote();
  const showConnection = settings || remote.needsSetup;
  const live = remote.profile !== null;
  return (
    <SafeAreaProvider><SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content"/>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        <View style={styles.row}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={styles.brand}>Дом</Text>
            {remote.busy && <ActivityIndicator size="small" color={accent} accessibilityLabel="Идёт запрос" />}
          </View>
          {!remote.needsSetup && <Button variant="outlined" label={settings ? 'Закрыть' : live ? 'Подключение' : 'Демо · подключить дом'}
            disabled={remote.busy} onPress={() => setSettings(!settings)}/>}
        </View>
        {remote.ready && <ScreenTransition key={showConnection ? 'connection' : 'vpn'}>
        {showConnection
          ? <ConnectionScreen profile={remote.profile} busy={remote.busy} onConnect={async (profile, label) => {
              if (await remote.changeProfile(profile, label)) setSettings(false);
            }}/>
          : <VpnScreen snapshot={remote.snapshot} busy={remote.busy} live={live} readOnly={remote.profile?.role === 'view'}
              onCommand={remote.execute} onReload={remote.reload}/>}
        </ScreenTransition>}
        {!!remote.notice && <Text accessibilityLiveRegion="polite" style={styles.notice}>
          {remote.notice}
        </Text>}
      </ScrollView>
    </SafeAreaView></SafeAreaProvider>
  );
}
