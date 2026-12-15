import { useState } from 'react';
import { router, useIsFocused } from 'expo-router';
import { Lock, ChevronDown, FolderOpen } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '../../components/PageHeader';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { GlobeArtwork } from '../../components/GlobeArtwork';
import { useLibrary } from '../../features/capture/LibraryProvider';
import { ProfileEditor } from '../../features/profile/ProfileEditor';
import { CategoryTiles } from '../../features/profile/CategoryTiles';
import { ProfilePictureMenu } from '../../features/profile/ProfilePictureMenu';
import { AccountPrivacy } from '../../features/profile/AccountPrivacy';
import { isPlaceLink } from '../../features/map/places';
import { colors, typography } from '../../lib/theme/tokens';

export default function ProfileScreen() {
  const focused = useIsFocused();
  const { profile = { displayName: '', username: '' }, links, folders = [], notes = [] } = useLibrary();
  const [editing, setEditing] = useState(false);
  const [picture, setPicture] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [tab, setTab] = useState('Taste');
  if (!focused) return null;
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.canvas }}>
    <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: 180 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <PageHeader title="Profile" notifications={false} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Account privacy" onPress={() => setPrivacy(true)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Lock size={19} color={colors.text.muted} /></Pressable>} />
        <View style={{ marginTop: 28, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}><Text style={[typography.sectionHeading, { color: colors.text.primary, flexShrink: 1 }]}>{profile.username || 'Your profile'}</Text><ChevronDown size={18} color={colors.text.muted} /></View>
            <Text style={[typography.body, { color: colors.text.primary, marginTop: 6 }]}>{profile.displayName || 'Add your name'}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Change profile picture" onPress={() => setPicture(true)}><ProfileAvatar emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} imageData={profile.avatarData} name={profile.displayName} /></Pressable>
        </View>
        <Text style={[typography.metadata, { color: colors.text.muted, marginTop: 22 }]}>{links.length} Saves · {folders.length} Folders · {notes.length} Private notes</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
          <Pressable accessibilityRole="button" onPress={() => setEditing(true)} style={{ flex: 1, minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}><ProfileAvatar name={profile.displayName} imageData={profile.avatarData} emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} size={24} /><Text style={[typography.button, { color: colors.text.primary }]}>Edit profile</Text></Pressable>
          <View style={{ flex: 1, minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Lock size={13} color={colors.text.muted} /><Text style={[typography.metadata, { color: colors.text.muted }]}>Local profile</Text></View>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, marginTop: 24, gap: 24 }}>
        {['Taste', 'Posts', 'Guides', 'Collections'].map(name => <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }} onPress={() => setTab(name)} style={{ minHeight: 52, justifyContent: 'center', borderBottomWidth: tab === name ? 3 : 0, borderColor: colors.text.primary }}><Text style={[typography.button, { color: tab === name ? colors.text.primary : colors.text.muted }]}>{name}</Text></Pressable>)}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 22, gap: 16 }}>
        {tab === 'Taste' ? <>
          <View style={{ borderRadius: 26, backgroundColor: '#10273C', overflow: 'hidden', height: 170 }}>
            <View pointerEvents="none" style={{ position: 'absolute', right: -65, top: -60 }}><GlobeArtwork size={300} /></View>
            <Text style={[typography.button, { color: colors.text.primary, padding: 18 }]}>Your world</Text>
            <Text style={[typography.body, { color: colors.text.primary, padding: 18, marginTop: 40 }]}>{links.filter(isPlaceLink).length} places saved</Text>
          </View>
          <CategoryTiles links={links} />
        </> : tab === 'Collections' ? <>
          {!folders.length && <Text style={[typography.body, { color: colors.text.muted }]}>Your custom folders will appear here.</Text>}
          {folders.map(folder => <Pressable key={folder.id} accessibilityRole="button" accessibilityLabel={`View collection ${folder.name}`} onPress={() => router.push({ pathname: '/(tabs)', params: { folder: folder.id } })} style={{ backgroundColor: colors.surface, padding: 20, borderRadius: 22, gap: 10 }}><FolderOpen size={22} color={colors.text.muted} /><Text style={[typography.linkTitle, { color: colors.text.primary }]}>{folder.name}</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>{folder.linkIds.length + folder.noteIds.length} items</Text></Pressable>)}
        </> : <View style={{ borderRadius: 24, backgroundColor: colors.surface, padding: 28, minHeight: 150, justifyContent: 'center' }}><Text style={[typography.body, { color: colors.text.muted }]}>{tab === 'Posts' ? 'No posts yet.' : 'No guides yet.'}</Text></View>}
      </View>
    </ScrollView>
    {picture && <ProfilePictureMenu onClose={() => setPicture(false)} />}
    {editing && <ProfileEditor onClose={() => setEditing(false)} />}
    {privacy && <AccountPrivacy onClose={() => setPrivacy(false)} />}
  </SafeAreaView>;
}
