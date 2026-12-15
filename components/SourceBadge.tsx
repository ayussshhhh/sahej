import { Globe, Play, Music2 } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { detectPlatform } from '../features/capture/platforms';
import { colors, typography } from '../lib/theme/tokens';
import { InstagramMark } from './InstagramMark';

export function sourceName(url: string): string {
  return detectPlatform(url).name;
}

export function SourceBadge({ url }: { url: string }) {
  const name = sourceName(url);
  const Icon = name === 'YouTube' ? Play : ['Spotify', 'Apple Music', 'SoundCloud'].includes(name) ? Music2 : Globe;
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{name === 'Instagram' ? <InstagramMark /> : <Icon size={13} color={colors.text.muted} />}</View>
    <Text style={[typography.metadata, { color: colors.text.muted, flexShrink: 1 }]}>{name}</Text>
  </View>;
}
