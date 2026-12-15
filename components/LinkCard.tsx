import { ArrowUpRight, Eye, Pencil } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { domainFor, type SavedLink } from '../features/capture/links';
import { openLink } from '../features/library/openLink';
import { colors, typography } from '../lib/theme/tokens';
import { SourceBadge } from './SourceBadge';
import { LinkArtwork } from './LinkArtwork';
import type { LinkMetadata } from '../features/library/previewTypes';

export function LinkCard({ link, metadata, onPress, onPreview, wide, cardWidth }: { link: SavedLink; metadata?: LinkMetadata; onPress: () => void; onPreview: () => void; wide: boolean; cardWidth?: number }) {
  const [error, setError] = useState(false);
  const name = link.title || metadata?.title || domainFor(link.url);
  const compact = cardWidth !== undefined && cardWidth < 168;
  return <View style={{ width: cardWidth ?? (wide ? '100%' : '48%'), borderRadius: 24, backgroundColor: colors.surface, padding: 12, minHeight: 205 }}>
    <SourceBadge url={link.url} />
    <LinkArtwork key={metadata?.fetchedAt || 'platform'} url={link.url} category={link.category} metadata={metadata} />
    <Pressable accessibilityRole="button" accessibilityLabel={`Preview ${name}`} onPress={onPreview} style={{ minHeight: 90, justifyContent: 'center', paddingVertical: 14 }}>
      <Text style={[typography.linkTitle, { color: colors.text.primary }]} numberOfLines={3}>{link.title || metadata?.title || link.url}</Text>
    </Pressable>
    <Text style={[typography.metadata, { color: link.category ? colors.text.muted : colors.unresolved }]}>{link.category || 'Unresolved'}</Text>
    {!!link.tags.length && <Text style={[typography.metadata, { color: colors.text.muted, marginTop: 8 }]}>{link.tags.map(tag => `#${tag}`).join(' ')}</Text>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 12, gap: 0 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${name}`} onPress={() => { void openLink(link.url).catch(() => setError(true)); }} style={{ minHeight: 48, minWidth: 48, flexGrow: 1, flexBasis: compact ? '100%' : 48, borderRadius: 22, backgroundColor: colors.selected, alignItems: 'center', justifyContent: 'center' }}><ArrowUpRight size={18} color={colors.text.primary} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Half preview ${name}`} onPress={onPreview} style={{ flexGrow: compact ? 1 : 0, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><Eye size={18} color={colors.text.muted} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${name}`} onPress={onPress} style={{ flexGrow: compact ? 1 : 0, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><Pencil size={17} color={colors.text.muted} /></Pressable>
    </View>
    {error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>Couldn’t open this link.</Text>}
  </View>;
}
