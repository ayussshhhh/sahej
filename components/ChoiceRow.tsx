import { Check, Lock } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { colors, typography } from '../lib/theme/tokens';

export function ChoiceRow({ label, selected, onPress, privateItem = false, disabled = false }: { label: string; selected: boolean; onPress: () => void; privateItem?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onPress}
    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 10 }}>
    <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: selected ? colors.text.primary : colors.text.muted, alignItems: 'center', justifyContent: 'center' }}>{selected && <Check size={16} color={colors.text.primary} />}</View>
    {privateItem && <Lock size={14} color={colors.text.muted} />}
    <Text style={[typography.body, { flex: 1, color: colors.text.primary }]}>{label}</Text>
  </Pressable>;
}
