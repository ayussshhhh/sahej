import { MoreHorizontal, Plus } from 'lucide-react-native';
import { FolderIcon } from '../../components/FolderIcon';
import { Pressable, Text, View } from 'react-native';
import type { Folder } from './models';
import { colors, typography } from '../../lib/theme/tokens';

export function FolderGrid({ folders, onOpen, onCreate, onEdit, wide, cardWidth }: { folders: Folder[]; onOpen: (id: string) => void; onCreate: () => void; onEdit: (folder: Folder) => void; wide: boolean; cardWidth?: number }) {
  return <View style={{ gap: 18 }}>
    <Pressable accessibilityRole="button" accessibilityLabel="New folder" onPress={onCreate} style={{ minHeight: 48, flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start' }}><Plus size={20} color={colors.text.primary} /><Text style={[typography.button, { color: colors.text.primary }]}>New folder</Text></Pressable>
    {!folders.length && <Text style={[typography.body, { color: colors.text.muted }]}>Create a folder for ideas that belong together.</Text>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>{folders.map(folder => <View key={folder.id} style={{ width: cardWidth ?? (wide ? '100%' : '48%'), minHeight: 155, padding: 18, borderRadius: 24, backgroundColor: colors.surface }}><Pressable accessibilityRole="button" accessibilityLabel={`Open folder ${folder.name}`} accessibilityHint="Long press to edit this folder" onPress={() => onOpen(folder.id)} onLongPress={() => onEdit(folder)} delayLongPress={450}>
      <FolderIcon name={folder.icon} />
      <Text style={[typography.linkTitle, { color: colors.text.primary, marginTop: 24 }]}>{folder.name}</Text>
      <Text style={[typography.metadata, { color: colors.text.muted, marginTop: 8 }]}>{folder.linkIds.length + folder.noteIds.length} items</Text>
    </Pressable><Pressable accessibilityRole="button" accessibilityLabel={`Edit folder ${folder.name}`} onPress={() => onEdit(folder)} style={{ position: 'absolute', right: 4, top: 4, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><MoreHorizontal size={20} color={colors.text.muted} /></Pressable></View>)}</View>
  </View>;
}
