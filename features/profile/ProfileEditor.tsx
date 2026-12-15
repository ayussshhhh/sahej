import { useRef, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Field } from '../../components/Field';
import { Button } from '../../components/Button';
import { useLibrary } from '../capture/LibraryProvider';
import { colors, typography } from '../../lib/theme/tokens';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { ProfilePictureMenu } from './ProfilePictureMenu';

export function ProfileEditor({ onClose }: { onClose: () => void }) {
  const { profile, repository, refresh } = useLibrary();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [username, setUsername] = useState(profile.username);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [picture, setPicture] = useState(false);
  const running = useRef(false);
  async function save() {
    if (running.current) return;
    running.current = true; setBusy(true); setError(false);
    try { await repository.updateProfile({ displayName, username }); await refresh(); onClose(); }
    catch { setError(true); }
    finally { running.current = false; setBusy(false); }
  }
  if (picture) return <ProfilePictureMenu onClose={() => setPicture(false)} />;
  return <Sheet title="Edit profile" onClose={() => { if (!busy) onClose(); }}>
    <Pressable accessibilityRole="button" accessibilityLabel="Change profile picture" disabled={busy} onPress={() => setPicture(true)} style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}>
      <ProfileAvatar name={profile.displayName} imageData={profile.avatarData} emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} size={88} />
      <Text style={[typography.button, { color: colors.text.primary }]}>Change profile picture</Text>
    </Pressable>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Your name and username are stored only in this local profile.</Text>
    <Field label="Display name" value={displayName} onChangeText={setDisplayName} placeholder="Your name" />
    <Field label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="your_username" />
    {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>Couldn’t save your profile. Try again.</Text>}
    <Button label={busy ? 'Saving…' : 'Save profile'} onPress={() => void save()} disabled={busy} />
  </Sheet>;
}
