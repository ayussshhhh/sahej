import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Button } from '../../components/Button';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { ProfilePhotoButton } from './ProfilePhotoButton';
import { EmojiAvatarPicker } from './EmojiAvatarPicker';
import { useLibrary } from '../capture/LibraryProvider';
import { colors, typography } from '../../lib/theme/tokens';

export function ProfilePictureMenu({ onClose }: { onClose: () => void }) {
  const { profile, repository, refresh } = useLibrary();
  const [selecting, setSelecting] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(false); const running = useRef(false);
  async function remove() {
    if (running.current) return; running.current = true; setBusy(true); setError(false);
    try { await repository.removeAvatar(); await refresh(); onClose(); }
    catch { setError(true); } finally { running.current = false; setBusy(false); }
  }
  if (selecting) return <EmojiAvatarPicker onClose={() => setSelecting(false)} />;
  return <Sheet title="Profile picture" onClose={() => { if (!running.current) onClose(); }}>
    <View style={{ alignItems: 'center' }}><ProfileAvatar name={profile.displayName} imageData={profile.avatarData} emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} size={88} /></View>
    <ProfilePhotoButton disabled={busy} onSaved={onClose} onBusyChange={value => { running.current = value; setBusy(value); }} />
    <Button label="Select Avatar" disabled={busy} onPress={() => setSelecting(true)} />
    {(profile.avatarData || profile.avatarEmoji) && <Button label={busy ? 'Removing…' : profile.avatarData ? 'Remove picture' : 'Remove avatar'} secondary disabled={busy} onPress={() => void remove()} />}
    {error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>Couldn’t remove your picture. It is still saved.</Text>}
  </Sheet>;
}
