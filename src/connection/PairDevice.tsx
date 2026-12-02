import { invitationURL } from './pairing';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Platform, Text, TextInput, View } from 'react-native';
import { Button } from '../ui/Button';
import { styles } from '../ui/styles';
import type { Profile } from './profile';

export function PairDevice({ onConnect, preview, busy }: {
  preview: boolean; busy: boolean; onConnect(profile: Profile, label?: string): void;
}) {
  const [permission, askPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [link, setLink] = useState('');
  const [label, setLabel] = useState(Platform.OS === 'ios' ? 'iPhone' : Platform.OS === 'android' ? 'Android' : 'Браузер');
  const [notice, setNotice] = useState('');
  const invitation = invitationURL(link);

  function pair(url: URL) {
    if (preview) { setNotice('Пример привязки в каталоге'); return; }
    setNotice('');
    onConnect({origin: url.origin, token: url.href}, label.trim());
  }

  return <View style={styles.card}>
    <Text style={styles.title}>Привязать устройство</Text>
    <Text style={styles.muted}>Получите приглашение в личном чате с ботом через /mobile или в Shell Proxmox.</Text>
    {scanning && permission?.granted ? <>
      <CameraView style={{ height: 240 }} barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => { setScanning(false); setLink(data); }} />
      <Button label="Закрыть камеру" onPress={() => setScanning(false)} />
    </> : <Button label="Сканировать QR" disabled={busy} onPress={async () => {
      try {
        if (permission?.granted || (await askPermission()).granted) setScanning(true);
        else setNotice('Разрешите камеру в настройках или вставьте приглашение ниже.');
      } catch { setNotice('Камера недоступна. Вставьте приглашение ниже.'); }
    }} />}
    <TextInput accessibilityLabel="Приглашение" placeholder="Вставить приглашение" value={link}
      secureTextEntry autoCapitalize="none" autoCorrect={false} onChangeText={setLink} style={styles.pairInput} />
    {!!link && !invitation && <Text>Нужна ссылка из приглашения пульта.</Text>}
    {invitation && <>
      <Text>{invitation.origin}</Text>
      <Text style={styles.fieldLabel}>Название устройства</Text>
      <TextInput accessibilityLabel="Название устройства" value={label} onChangeText={setLabel}
        maxLength={60} style={styles.pairInput} />
      <Button label="Привязать к этому пульту" disabled={busy || !label.trim()} onPress={() => invitation && pair(invitation)} />
    </>}
    {!!notice && <Text accessibilityLiveRegion="polite">{notice}</Text>}
  </View>;
}
