import { useAppLayout } from '../../lib/theme/layout';
import { Text, View } from 'react-native';
import type { SavedLink } from '../capture/links';
import { colors, typography } from '../../lib/theme/tokens';

const tints = ['#30271C', '#233027', '#292039', '#312021', '#172C37'];

export function categorySummaries(links: SavedLink[]): { category: string; count: number; latestTitle: string | null }[] {
  const groups = new Map<string, { category: string; count: number; latestTitle: string | null }>();
  for (const link of links) {
    if (!link.category) continue;
    const existing = groups.get(link.category);
    if (existing) existing.count += 1;
    else groups.set(link.category, { category: link.category, count: 1, latestTitle: link.title });
  }
  return [...groups.values()];
}

export function CategoryTiles({ links }: { links: SavedLink[] }) {
  const categories = categorySummaries(links);
  const { cardWidth } = useAppLayout();
  return <>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>{categories.map((item, index) => <View key={item.category} accessible accessibilityLabel={`${item.category}: ${item.count} saved ${item.count === 1 ? 'link' : 'links'}`}
      style={{ width: cardWidth, borderRadius: 24, minHeight: 155, backgroundColor: tints[index % tints.length], padding: 16 }}>
      <Text style={[typography.button, { color: colors.text.primary }]}>{item.category}</Text>
      <Text style={[typography.metadata, { color: colors.text.muted, marginTop: 24 }]}>{item.count} saved</Text>
      <Text style={[typography.metadata, { color: colors.text.primary, marginTop: 8 }]} numberOfLines={2}>{item.latestTitle || 'Ready to revisit'}</Text>
    </View>)}</View>
    {!categories.length && <Text style={[typography.body, { color: colors.text.muted }]}>Your categorized saves will shape this space.</Text>}
  </>;
}
