import { StyleSheet } from 'react-native';

export const accent = '#176451';

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f2f5f3' },
  page: { flexGrow: 1, backgroundColor: '#f2f5f3', padding: 20, paddingBottom: 36, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { fontSize: 36, fontWeight: '700', letterSpacing: -1.4, color: '#162f29' },
  hero: { backgroundColor: '#173e35', borderRadius: 24, padding: 22, gap: 8 },
  kicker: { fontSize: 12, fontWeight: '600', letterSpacing: 1.4, color: '#b3dac9' },
  head: { fontSize: 30, lineHeight: 36, letterSpacing: -0.8, color: '#ffffff', fontWeight: '700' },
  light: { fontSize: 14, color: '#d3e6dc' },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.6, color: '#19392f' },
  buttonText: { color: accent, fontWeight: '600', fontVariant: ['tabular-nums'] },
  server: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16,
    backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#d7e1dc' },
  selectedServer: { borderColor: '#67a38c', backgroundColor: '#e5f2ea' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: '#79968a',
    alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: accent },
  name: { fontSize: 17, fontWeight: '600', color: '#18372d' },
  muted: { color: '#516459', fontSize: 14 },
  card: { padding: 20, gap: 12, borderRadius: 22, backgroundColor: '#ffffff',
    borderWidth: 1, borderColor: '#d7e1dc' },
  pairInput: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#adbfba', backgroundColor: '#f3f6f5' },
  fieldLabel: { color: '#334d42', fontSize: 14, fontWeight: '600', marginTop: 6 },
  notice: { paddingHorizontal: 4, paddingVertical: 8, color: '#314b40', fontSize: 15 },
});
