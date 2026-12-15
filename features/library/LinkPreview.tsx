import { useState } from 'react';
import { Text } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { SourceBadge } from '../../components/SourceBadge';
import { Button } from '../../components/Button';
import type { SavedLink } from '../capture/links';
import { colors, typography } from '../../lib/theme/tokens';
import { openLink } from './openLink';
import { useLibrary } from '../capture/LibraryProvider';
import { PreviewLoader } from './PreviewLoader';
import { LinkArtwork } from '../../components/LinkArtwork';

export function LinkPreview({ link, onClose, onEdit, sample = false }: { link: SavedLink; onClose: () => void; onEdit: () => void; sample?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const { previews = {} } = useLibrary();
  const cached = !sample ? previews[link.id] : undefined;
  return <Sheet title="Link preview" half onClose={onClose}>
    {sample && <Text style={[typography.metadata, { color: colors.unresolved }]}>Local sample item · not saved · no AI used</Text>}
    <SourceBadge url={link.url} />
    <LinkArtwork key={cached?.fetchedAt || 'platform'} url={link.url} category={link.category} metadata={cached} />
    {cached?.description && <Text style={[typography.body, { color: colors.text.muted }]}>{cached.description}</Text>}
    <Text style={[typography.sectionHeading, { color: colors.text.primary }]}>{link.title || cached?.title || link.url}</Text>
    <Text selectable style={[typography.metadata, { color: colors.text.muted }]}>{link.url}</Text>
    <Text style={[typography.body, { color: colors.text.primary }]}>{link.category || 'Unresolved'}{link.tags.length ? `\n${link.tags.map(tag => `#${tag}`).join(' ')}` : ''}</Text>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>{cached ? 'Cached on this device. Opening this view makes no website requests.' : 'Category artwork is local. Website content is loaded only when you request it.'}</Text>
    {!sample && !cached && <PreviewLoader link={link} />}
    {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error}</Text>}
    <Button label="Open link" onPress={() => { void openLink(link.url).catch(() => setError("Couldn't open this link. Try again.")); }} />
    {!sample && <Button label="Edit details" secondary onPress={onEdit} />}
  </Sheet>;
}
