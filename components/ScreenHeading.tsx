import type { ReactNode } from 'react';
import { Text } from 'react-native';
import { colors, typography } from '../lib/theme/tokens';

type Props = { children: ReactNode; className?: string };

export function ScreenHeading({ children, className }: Props) {
  return (
    <Text
      accessibilityRole="header"
      className={`text-text-primary ${className ?? ''}`}
      style={[typography.screenHeading, { color: colors.text.primary }]}
    >
      {children}
    </Text>
  );
}
