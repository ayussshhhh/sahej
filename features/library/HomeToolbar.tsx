import { Plus, Search, SquarePen } from 'lucide-react-native';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../../lib/theme/tokens';
import { useAppLayout } from '../../lib/theme/layout';

export function HomeToolbar({ query, onQuery, placeholder, onAdd, onNote }: { query: string; onQuery: (value: string) => void; placeholder: string; onAdd: () => void; onNote: () => void }) {
  const insets = useSafeAreaInsets();
  const { navHeight } = useAppLayout();
  return <View pointerEvents="box-none" style={{ position: 'absolute', bottom: Math.max(insets.bottom, 16) + navHeight + 8, left: 16, right: 16, alignItems: 'center' }}><View style={{ width: '100%', maxWidth: 700, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <Pressable accessibilityRole="button" accessibilityLabel="Add link" onPress={onAdd} style={{ minWidth: 48, minHeight: 52, borderRadius: 28, backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}><Plus size={25} color={colors.text.primary} /></Pressable>
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.border, borderRadius: 30 }}>
      <Search size={18} color={colors.text.muted} />
      <TextInput accessibilityLabel="Search saved links" value={query} onChangeText={onQuery} placeholder={placeholder} placeholderTextColor={colors.text.muted} style={[typography.body, { color: colors.text.primary, flex: 1, minWidth: 0, minHeight: 52, paddingVertical: 12, fontSize: 14 }]} />
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Create note" onPress={onNote} style={{ minWidth: 48, minHeight: 52, borderRadius: 28, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}><SquarePen size={23} color={colors.text.primary} /></Pressable>
  </View></View>;
}
