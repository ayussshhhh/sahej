import { NativePressable as Pressable } from './NativePressable';
import type { ReactNode } from 'react';
import { colors } from '../lib/theme/tokens';

export function IconButton({ label, onPress, children, disabled = false }: { label: string; onPress: () => void; children: ReactNode; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => ({ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: colors.surface, opacity: disabled ? 0.4 : pressed ? 0.65 : 1 })}>{children}</Pressable>;
}
