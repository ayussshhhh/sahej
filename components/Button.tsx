import { NativePressable as Pressable } from './NativePressable';
import { Text } from 'react-native';
import { colors, typography } from '../lib/theme/tokens';

type Props = { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean };
export function Button({ label, onPress, disabled, secondary }: Props) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled}
    onPress={onPress} style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 20, paddingVertical: 14,
      borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: secondary ? colors.surface : colors.text.primary,
      opacity: disabled ? 0.45 : pressed ? 0.75 : 1 })}>
    <Text style={[typography.button, { color: secondary ? colors.text.primary : colors.canvas }]}>{label}</Text>
  </Pressable>;
}
