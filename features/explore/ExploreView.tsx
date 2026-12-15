import { NativePressable as Pressable } from '../../components/NativePressable';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useAppLayout } from '../../lib/theme/layout';
import { Sheet } from '../../components/Sheet';
import { LinkCard } from '../../components/LinkCard';
import { LinkPreview } from '../library/LinkPreview';
import { CaptureSheet } from '../capture/CaptureSheet';
import { useLibrary } from '../capture/LibraryProvider';
import type { SavedLink } from '../capture/links';
import { colors, typography } from '../../lib/theme/tokens';

export const EXPLORE_TOPICS = [
  { name: 'Recipes', subtitle: 'Cook something tonight', emoji: '🍲', color: '#40260F', ink: '#FFD8B5', categories: ['Recipes'] },
  { name: 'Events', subtitle: 'Make a date of it', emoji: '🎟️', color: '#2F2044', ink: '#E8D5FF', categories: ['Events'] },
  { name: 'Eats', subtitle: 'Find your next bite', emoji: '🍣', color: '#421C1A', ink: '#FFD1CC', categories: ['Food', 'Restaurants'] },
  { name: 'Cafés', subtitle: 'Take a coffee break', emoji: '☕', color: '#342719', ink: '#F1DBC1', categories: ['Cafés'] },
  { name: 'Watch', subtitle: 'Settle into a story', emoji: '🎬', color: '#192C48', ink: '#D3E2FF', categories: ['Films', 'TV shows'] },
  { name: 'Reads', subtitle: 'Something to get lost in', emoji: '📚', color: '#193920', ink: '#CFE9D0', categories: ['Books', 'Articles'] },
  { name: 'Play', subtitle: 'Make time for fun', emoji: '🎲', color: '#163C36', ink: '#C2E9DF', categories: ['Games'] },
  { name: 'Travel', subtitle: 'Keep a little wanderlust', emoji: '🧳', color: '#3D2938', ink: '#F2D2E8', categories: ['Travel', 'Places', 'Accommodation', 'Hotels', 'Landmarks & monuments', 'Beaches', 'Nature', 'Viewpoints'] },
] as const;
type Topic = typeof EXPLORE_TOPICS[number];
export function ExploreView() {
  const { cardWidth } = useAppLayout();
  const { links, previews = {} } = useLibrary();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [preview, setPreview] = useState<SavedLink | null>(null);
  const [editing, setEditing] = useState<SavedLink | null>(null);
  const matching = (item: Topic) => links.filter(link => (item.categories as readonly string[]).includes(link.category || ''));
  return <>
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 26, paddingBottom: 160, gap: 8 }}>
      <Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>Find something new</Text>
      <Text style={[typography.body, { color: colors.text.muted, marginBottom: 14 }]}>Ideas from your saves</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {EXPLORE_TOPICS.map(item => <Pressable key={item.name} accessibilityRole="button" accessibilityLabel={`Explore ${item.name}, ${matching(item).length} saves`} onPress={() => setTopic(item)} style={({ pressed }) => ({ width: cardWidth, minHeight: 214, borderRadius: 28, backgroundColor: item.color, padding: 16, opacity: pressed ? 0.75 : 1, overflow: 'hidden' })}>
          <Text style={[typography.sectionHeading, { color: item.ink }]}>{item.name}</Text>
          <Text style={[typography.metadata, { color: item.ink, marginTop: 6 }]}>{item.subtitle}</Text>
          <Text style={[typography.metadata, { color: item.ink, marginTop: 12 }]}>{matching(item).length} saved</Text>
          <Text accessible={false} style={{ fontSize: 62, lineHeight: 78, alignSelf: 'flex-end', marginTop: 8 }}>{item.emoji}</Text>
        </Pressable>)}
      </View>
    </ScrollView>
    {topic && !preview && !editing && <Sheet title={topic.name} onClose={() => setTopic(null)}>
      {matching(topic).length ? matching(topic).map(link => <LinkCard key={link.id} link={link} metadata={previews[link.id]} wide onPreview={() => setPreview(link)} onPress={() => setEditing(link)} />) : <View style={{ paddingVertical: 30, gap: 12 }}><Text style={[typography.sectionHeading, { color: colors.text.primary }]}>A little inspiration starts with a save</Text><Text style={[typography.body, { color: colors.text.muted }]}>Save a link in {topic.categories.join(' or ')} to find it here. Explore uses your own library.</Text></View>}
    </Sheet>}
    {preview && <LinkPreview link={preview} onClose={() => setPreview(null)} onEdit={() => { setEditing(preview); setPreview(null); }} />}
    {editing && <CaptureSheet source="manual" initialSaved={editing} onClose={() => setEditing(null)} />}
  </>;
}
