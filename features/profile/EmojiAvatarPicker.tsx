import { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Button } from '../../components/Button';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { useLibrary } from '../capture/LibraryProvider';
import { AVATAR_COLORS, AVATAR_EMOJIS } from './emojiAvatars';
import { colors, typography } from '../../lib/theme/tokens';

export function EmojiAvatarPicker({ onClose }: { onClose: () => void }) {
  const { profile, repository, refresh } = useLibrary();
  const [emoji, setEmoji] = useState(profile.avatarEmoji || AVATAR_EMOJIS[0]);
  const [color, setColor] = useState(profile.avatarColor || AVATAR_COLORS[0].value);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(false); const running = useRef(false);
  async function save() {
    if (running.current) return; running.current = true; setBusy(true); setError(false);
    try { await repository.setEmojiAvatar(emoji, color); await refresh(); onClose(); }
    catch { setError(true); } finally { running.current = false; setBusy(false); }
  }
  return <Sheet title="Select Avatar" onClose={() => { if (!running.current) onClose(); }}>
    <View style={{ alignItems: 'center' }}><ProfileAvatar name={profile.displayName} emoji={emoji} backgroundColor={color} size={88} /></View>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Choose an emoji and background colour. Saved only on this device.</Text>
    <Text style={[typography.button, { color: colors.text.primary }]}>Background colour</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel="Avatar background colour" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{AVATAR_COLORS.map(({ value: swatchColor, name }) => <Pressable key={swatchColor} accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ checked: color === swatchColor, disabled: busy }} disabled={busy} onPress={() => setColor(swatchColor)} style={{ width: 48, height: 48, backgroundColor: swatchColor, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: color === swatchColor ? 3 : 0, borderColor: colors.text.primary }}>{color === swatchColor && <Text style={{ color: '#101010', fontSize: 20 }}>✓</Text>}</Pressable>)}</View>
    <Text style={[typography.button, { color: colors.text.primary }]}>Emoji</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel="Avatar emoji" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{AVATAR_EMOJIS.map(item => <Pressable key={item} accessibilityRole="radio" accessibilityLabel={`Emoji ${item}`} accessibilityState={{ checked: emoji === item, disabled: busy }} disabled={busy} onPress={() => setEmoji(item)} style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: emoji === item ? colors.selected : colors.surface, borderWidth: emoji === item ? 1 : 0, borderColor: colors.text.primary, alignItems: 'center', justifyContent: 'center' }}><Text maxFontSizeMultiplier={1} style={{ fontSize: 26 }}>{item}</Text></Pressable>)}</View>
    {error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>Couldn’t save your avatar. Your current picture is unchanged.</Text>}
    <Button label={busy ? 'Saving avatar…' : 'Save avatar'} disabled={busy} onPress={() => void save()} />
  </Sheet>;
}
