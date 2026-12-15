import appConfig from '../app.json';
import { useState } from 'react';
import { router } from 'expo-router';
import { ChevronLeft, Database, Lock, UserRound } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '../components/PageHeader';
import { IconButton } from '../components/IconButton';
import { Button } from '../components/Button';
import { ProfileAvatar } from '../components/ProfileAvatar';
import { useLibrary } from '../features/capture/LibraryProvider';
import { ProfilePhotoButton } from '../features/profile/ProfilePhotoButton';
import { ExportLibrary } from '../features/export/ExportLibrary';
import { AccountActions } from '../features/auth/AccountActions';
import { AccountPrivacy } from '../features/profile/AccountPrivacy';
import { colors, typography } from '../lib/theme/tokens';

export default function SettingsScreen() {
  const { profile = { displayName: '', username: '' }, links, folders = [], notes = [] } = useLibrary();
  const [privacy, setPrivacy] = useState(false);
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)');
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}><ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 40, gap: 24, width: '100%', maxWidth: 780, alignSelf: 'center' }}>
    <PageHeader title="Settings" notifications={false} trailing={<IconButton label="Back to app" onPress={back}><ChevronLeft size={22} color={colors.text.primary} /></IconButton>} />
    <View style={{ alignItems: 'center', gap: 10, paddingVertical: 12 }}><ProfileAvatar emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} imageData={profile.avatarData} name={profile.displayName} /><Text style={[typography.sectionHeading, { color: colors.text.primary }]}>{profile.displayName || 'Your profile'}</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>{profile.username ? `@${profile.username}` : 'Local account'}</Text></View>
    <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 20, gap: 16 }}><UserRound size={22} color={colors.text.muted} /><Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>Account</Text><AccountActions /><ProfilePhotoButton /><Button label="Edit profile" onPress={() => router.push('/(tabs)/profile')} /><Button label="Preview onboarding" secondary onPress={() => router.push('/onboarding')} /></View>
    <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 20, gap: 16 }}><Lock size={22} color={colors.text.muted} /><Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>Privacy & permissions</Text><Text style={[typography.body, { color: colors.text.muted }]}>Saving, online processing, AI, sharing and device location have separate permissions. Sahej asks when you use each feature.</Text><Button label="Account privacy" secondary onPress={() => setPrivacy(true)} /></View>
    <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 20, gap: 16 }}><Database size={22} color={colors.text.muted} /><Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>On this device</Text><Text style={[typography.body, { color: colors.text.primary }]}>{links.length} links · {folders.length} folders · {notes.length} private notes</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>Stored locally with SQLite. This is not a cloud backup.</Text><ExportLibrary /></View>
    <Text style={[typography.metadata, { color: colors.text.muted, textAlign: 'center' }]}>Sahej · {appConfig.expo.version}</Text>
  </ScrollView>{privacy && <AccountPrivacy onClose={() => setPrivacy(false)} />}</SafeAreaView>;
}
