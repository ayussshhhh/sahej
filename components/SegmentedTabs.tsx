import { Pressable, Text, View } from 'react-native';
import { colors, typography } from '../lib/theme/tokens';

export function SegmentedTabs<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (value: T) => void }) {
  return <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 30, padding: 5 }}>
    {options.map(option => <Pressable key={option} accessibilityRole="tab" accessibilityLabel={option} accessibilityState={{ selected: value === option }} onPress={() => onChange(option)} style={{ flex: 1, minHeight: 48, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: value === option ? colors.selected : 'transparent' }}>
      <Text style={[typography.button, { color: value === option ? colors.text.primary : colors.text.muted }]}>{option}</Text>
    </Pressable>)}
  </View>;
}
