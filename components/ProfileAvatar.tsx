import { UserRound } from 'lucide-react-native';
import { Image, Text, View } from 'react-native';
import { useState } from 'react';
import { colors, typography } from '../lib/theme/tokens';

export function ProfileAvatar({ name, size = 72, imageData, emoji, backgroundColor }: { name: string; size?: number; imageData?: string | null; emoji?: string | null; backgroundColor?: string | null }) {
  const [failed, setFailed] = useState<string | null>(null);
  const initials = name.trim().split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
  if (imageData?.startsWith('data:image/jpeg;base64,') && failed !== imageData) return <Image accessibilityLabel={name ? `${name}'s profile picture` : 'Your profile picture'} source={{ uri: imageData }} onError={() => setFailed(imageData)} style={{ width: size, height: size, borderRadius: size / 2 }} resizeMode="cover" />;
  if (emoji && backgroundColor && /^#[0-9A-Fa-f]{6}$/.test(backgroundColor)) return <View accessibilityLabel={`${name || 'Your'} profile avatar ${emoji}`} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor, alignItems: 'center', justifyContent: 'center' }}><Text maxFontSizeMultiplier={1} style={{ fontSize: size * 0.52, lineHeight: size * 0.75 }}>{emoji}</Text></View>;
  return <View accessibilityLabel={name ? `${name}'s profile picture` : 'Default profile picture'} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.selected, alignItems: 'center', justifyContent: 'center' }}>{initials ? <Text maxFontSizeMultiplier={1.25} style={[typography.sectionHeading, { color: colors.text.primary, fontSize: Math.max(10, size * 0.3), lineHeight: Math.max(14, size * 0.4) }]}>{initials}</Text> : <UserRound size={size * 0.42} color={colors.text.muted} />}</View>;
}
