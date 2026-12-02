import { Button as NativeButton, Host } from '@expo/ui';
import { accent } from './styles';
import type { ButtonProps } from '@expo/ui';

export function Button(props: Pick<ButtonProps, 'label' | 'onPress' | 'disabled' | 'variant'>) {
  return (
    <Host matchContents seedColor={accent} colorScheme="light" style={{ flexShrink: 1 }}>
      <NativeButton {...props} />
    </Host>
  );
}
