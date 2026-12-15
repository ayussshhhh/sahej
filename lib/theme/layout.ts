import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const APP_MAX_WIDTH = 1200;
export function gridLayout(width: number, fontScale = 1) {
  const available = Math.max(0, Math.min(width, APP_MAX_WIDTH) - 40);
  // Keep paired tiles on phones and tablets; let very narrow/large-text layouts stack.
  const columns = available >= 240 && fontScale <= 1.5 ? 2 : 1;
  return { columns, cardWidth: (available - 14 * (columns - 1)) / columns };
}
export function useAppLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = height < 500;
  return { ...gridLayout(Math.min(width, APP_MAX_WIDTH) - insets.left - insets.right, fontScale), compact, navHeight: compact ? 60 : 76 };
}
