import { router } from 'expo-router';
import { Bookmark, FolderOpen, MessageCircle, NotebookPen, Settings, UserRound, X } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLibrary } from '../capture/LibraryProvider';
import { colors, typography } from '../../lib/theme/tokens';

type Destination = 'Saved' | 'Folders' | 'Notes' | 'Settings';
export function HomeDrawer({ onClose, onSelect }: { onClose: () => void; onSelect: (destination: Destination) => void }) {
  const { profile = { displayName: '', username: '' }, links, folders = [], notes = [] } = useLibrary();
  const insets = useSafeAreaInsets();
  const rows = [
    { name: 'Saved' as const, label: 'All saves', icon: Bookmark, count: links.length },
    { name: 'Folders' as const, label: 'Your folders', icon: FolderOpen, count: folders.length },
    { name: 'Notes' as const, label: 'Private notes', icon: NotebookPen, count: notes.length },
  ];
  const navigate = (path: '/(tabs)/profile' | '/(tabs)/plan') => { onClose(); router.push(path); };
  return <Modal visible transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']} accessibilityViewIsModal>
    <View style={{ flex: 1, backgroundColor: '#00000088', alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss menu backdrop" onPress={onClose} style={{ position: 'absolute', inset: 0 }} />
      <View pointerEvents="box-none" style={{ flex: 1, width: '100%', maxWidth: 1200, flexDirection: 'row' }}>
        <View style={{ width: '86%', maxWidth: 370, backgroundColor: colors.canvas, paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 20), borderRightWidth: 1, borderColor: colors.border }}>
          <View style={{ alignItems: 'flex-end', paddingHorizontal: 12 }}><Pressable accessibilityRole="button" accessibilityLabel="Close menu" onPress={onClose} style={{ width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }}><X size={22} color={colors.text.muted} /></Pressable></View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 20 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="View your profile" onPress={() => navigate('/(tabs)/profile')} style={{ gap: 8, paddingBottom: 28 }}>
              <ProfileAvatar emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} imageData={profile.avatarData} name={profile.displayName} size={78} />
              <Text style={[typography.sectionHeading, { color: colors.text.primary }]}>{profile.displayName || 'Make yourself at home'}</Text>
              <Text style={[typography.body, { color: colors.text.muted }]}>{profile.username ? `@${profile.username}` : 'Set up your profile'}</Text>
            </Pressable>
            <View style={{ paddingVertical: 22, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, marginBottom: 18, gap: 6 }}><Text style={[typography.sectionHeading, { color: colors.text.primary }]}>{links.length} saves</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>Your collection, on this device</Text></View>
            {rows.map(row => <Pressable key={row.name} accessibilityRole="button" accessibilityLabel={`${row.label}, ${row.count}`} onPress={() => { onClose(); onSelect(row.name); }} style={{ minHeight: 68, flexDirection: 'row', gap: 12, alignItems: 'center' }}><Text style={[typography.button, { color: colors.text.primary, flex: 1 }]}>{row.label}</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>{row.count}</Text><row.icon size={22} color={colors.text.muted} /></Pressable>)}
            <Pressable accessibilityRole="button" onPress={() => navigate('/(tabs)/plan')} style={{ minHeight: 68, flexDirection: 'row', alignItems: 'center' }}><Text style={[typography.button, { color: colors.text.primary, flex: 1 }]}>Chat & explore</Text><MessageCircle size={22} color={colors.text.muted} /></Pressable>
            <Pressable accessibilityRole="button" onPress={() => navigate('/(tabs)/profile')} style={{ minHeight: 68, flexDirection: 'row', alignItems: 'center' }}><Text style={[typography.button, { color: colors.text.primary, flex: 1 }]}>Edit your profile</Text><UserRound size={22} color={colors.text.muted} /></Pressable>
          </ScrollView>
          <Pressable accessibilityRole="button" onPress={() => { onClose(); onSelect('Settings'); }} style={{ marginHorizontal: 24, borderTopWidth: 1, borderColor: colors.border, minHeight: 68, flexDirection: 'row', alignItems: 'center' }}><Text style={[typography.button, { color: colors.text.primary, flex: 1 }]}>Settings</Text><Settings size={22} color={colors.text.muted} /></Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss menu" onPress={onClose} style={{ flex: 1 }} />
      </View>
    </View>
  </Modal>;
}
