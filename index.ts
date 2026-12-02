import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';
import App from './App';

const catalog = __DEV__ && (process.env.EXPO_PUBLIC_COMPONENT_CATALOG === '1' ||
  (Platform.OS === 'web' && new URLSearchParams(window.location.search).has('components')));
const root = catalog ? require('./src/ui/ComponentCatalog').ComponentCatalog : App;

registerRootComponent(root);
