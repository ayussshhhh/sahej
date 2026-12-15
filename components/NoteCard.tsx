import { NativePressable as Pressable } from './NativePressable';
import { Lock, Pencil, StickyNote } from 'lucide-react-native';
import { Text, View } from 'react-native';
import type { PersonalNote } from '../features/library/models';
import { colors, typography } from '../lib/theme/tokens';

export function NoteCard({ note, onPress, wide, cardWidth }: { note: PersonalNote; onPress: () => void; wide: boolean; cardWidth?: number }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Edit private note ${note.title}`} onPress={onPress}
    style={({ pressed }) => ({ width: cardWidth ?? (wide ? '100%' : '48%'), backgroundColor: colors.surface, borderRadius: 24, padding: 12, minHeight: 205, opacity: pressed ? 0.7 : 1 })}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Lock size={13} color={colors.text.muted} /><Text style={[typography.metadata, { color: colors.text.muted }]}>Private note</Text></View>
    <View style={{ height: 110, marginTop: 12, padding: 12, borderRadius: 16, backgroundColor: '#343026', overflow: 'hidden', gap: 8 }}>
      <StickyNote size={24} color="#E9D8B5" />
      <Text style={[typography.metadata, { color: '#E9D8B5' }]} numberOfLines={3}>{note.body.trim() || 'Your own space for a thought.'}</Text>
    </View>
    <Text style={[typography.linkTitle, { color: colors.text.primary, minHeight: 90, paddingVertical: 14 }]} numberOfLines={3}>{note.title}</Text>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Only on this device</Text>
    <View style={{ minHeight: 48, marginTop: 12, borderRadius: 22, backgroundColor: colors.selected, alignItems: 'center', justifyContent: 'center' }}><Pencil size={18} color={colors.text.primary} /></View>
  </Pressable>;
}
