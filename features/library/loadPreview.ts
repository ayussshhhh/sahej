import type { LinkRepository } from '../../lib/db/repository';
import type { SavedLink } from '../capture/links';
import type { LinkMetadata } from './previewTypes';
export type PreviewRemote = { allow: () => Promise<void>; fetch: (url: string) => Promise<Pick<LinkMetadata,'title'|'description'|'imageData'>> };
export async function loadPreview(link: SavedLink, repository: Pick<LinkRepository,'getPreviews'|'getPermission'|'cachePreview'>, remote: PreviewRemote): Promise<LinkMetadata> {
  const cached = (await repository.getPreviews()).find(item => item.linkId === link.id && item.url === link.url);
  if (cached) return cached;
  if (await repository.getPermission('online-processing','link-previews') !== 'granted') throw new Error('Allow online preview processing first.');
  await remote.allow();
  const data = await remote.fetch(link.url);
  const preview = { ...data, linkId: link.id, url: link.url, fetchedAt: new Date().toISOString() };
  await repository.cachePreview(preview);
  return preview;
}
