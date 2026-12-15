import { useState } from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Field } from '../../components/Field';
import { SourceBadge } from '../../components/SourceBadge';
import { useLibrary } from '../capture/LibraryProvider';
import { searchSavedPlaces } from './places';
import { openLink } from '../library/openLink';
import { colors, typography } from '../../lib/theme/tokens';

export function PlaceSearchSheet({ onClose }: { onClose: () => void }) {
  const { links, folders = [] } = useLibrary();
  const [query, setQuery] = useState('');
  const [error, setError] = useState(false);
  const results = searchSavedPlaces(links, folders, query);
  return <Sheet title="Search saved places" onClose={onClose}>
    <Field label="Search saved places" value={query} onChangeText={setQuery} placeholder="Name, tag, category, or folder" />
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Searches your saved place links. A location must be confirmed before a place can appear on the globe.</Text>
    {!results.length && <Text style={[typography.body, { color: colors.text.muted }]}>No saved places match. Save a link in Places or a place category to find it here.</Text>}
    {results.map(link => <View key={link.id} style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 20, gap: 10 }}>
      <SourceBadge url={link.url} />
      <Text style={[typography.linkTitle, { color: colors.text.primary }]}>{link.title || link.url}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><MapPin size={14} color={colors.text.muted} /><Text style={[typography.metadata, { color: colors.text.muted }]}>Location not set</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open saved place ${link.title || link.url}`} onPress={() => { void openLink(link.url).catch(() => setError(true)); }} style={{ minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', gap: 8, alignItems: 'center' }}><ArrowUpRight size={17} color={colors.text.primary} /><Text style={[typography.button, { color: colors.text.primary }]}>Open original link</Text></Pressable>
    </View>)}
    {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>Couldn’t open this link. Try again.</Text>}
  </Sheet>;
}
