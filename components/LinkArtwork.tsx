import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { CategoryIcon } from './CategoryIcon';
import { detectPlatform } from '../features/capture/platforms';
import type { LinkMetadata } from '../features/library/previewTypes';
import { typography } from '../lib/theme/tokens';

export function LinkArtwork({ url, metadata, category }: { url: string; metadata?: LinkMetadata; category?: string | null }) {
  const source = detectPlatform(url); const [failed, setFailed] = useState(false);
  if (metadata?.imageData && !failed) return <Image accessibilityLabel="Cached website preview" source={{ uri: metadata.imageData }} onError={() => setFailed(true)} style={{ width: '100%', height: 110, borderRadius: 16, marginTop: 12 }} resizeMode="cover" />;
  return <View accessibilityLabel={`${category || 'Unresolved'} category artwork`} style={{ height: 110, borderRadius: 16, marginTop: 12, backgroundColor: source.color, padding: 12, justifyContent: 'space-between', overflow: 'hidden' }}><View accessible={false} style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 18, borderColor: '#ffffff12', right: -30, top: -30 }} /><CategoryIcon name={category || 'Unresolved'} size={30} color="#D9EDE5" /><Text style={[typography.metadata, { color: '#D9EDE5' }]} numberOfLines={1}>{category || 'Unresolved'}</Text></View>;
}
