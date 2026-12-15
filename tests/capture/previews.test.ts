import { expect, jest, test } from '@jest/globals';
import { loadPreview } from '../../features/library/loadPreview';
import type { GrantState, SavedLink } from '../../features/capture/links';
import type { LinkMetadata } from '../../features/library/previewTypes';
const link: SavedLink = { id: 'id', url: 'https://open.spotify.com/track/test', title: 'Manual title', category: 'Albums', tags: [], capturedAt: '' };
test('CAP: cached previews reopen offline without permissions, auth, provider requests, or new writes', async () => {
  const cached: LinkMetadata = { linkId: link.id, url: link.url, title: 'Cached', description: '', imageData: null, fetchedAt: '' };
  const permission = jest.fn<() => Promise<GrantState>>().mockResolvedValue('denied');
  const save = jest.fn<() => Promise<void>>(); const remote = { allow: jest.fn(async () => {}), fetch: jest.fn(async () => ({ title: 'Remote', description: null, imageData: null })) };
  expect(await loadPreview(link, { getPreviews: async () => [cached], getPermission: permission, cachePreview: save },remote)).toBe(cached);
  expect(remote.fetch).not.toHaveBeenCalled(); expect(remote.allow).not.toHaveBeenCalled(); expect(permission).not.toHaveBeenCalled(); expect(save).not.toHaveBeenCalled();
});
test('CAP: preview denial prevents requests; a failed provider fetch never deletes or edits the source', async () => {
  const remote = { allow: jest.fn(async () => {}), fetch: jest.fn(async () => { throw new Error('Offline'); }) };
  const save = jest.fn<() => Promise<void>>();
  const repo = { getPreviews: async () => [], getPermission: async (): Promise<GrantState> => 'denied', cachePreview: save };
  await expect(loadPreview(link,repo,remote)).rejects.toThrow('Allow'); expect(remote.allow).not.toHaveBeenCalled();
  await expect(loadPreview(link,{ ...repo,getPermission: async () => 'granted' },remote)).rejects.toThrow('Offline');
  expect(save).not.toHaveBeenCalled(); expect(link.title).toBe('Manual title');
});
