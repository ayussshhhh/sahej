import type { SavedLink } from './links';

// Normalize URL syntax only. Keep path case, query order/values and fragments:
// removing them could merge distinct documents, playlists or post variants.
export function linkIdentity(url: string): string { return new URL(url).href; }

export class DuplicateLinkError extends Error {
  constructor(public readonly link: SavedLink) {
    super('This link has already been saved.');
    this.name = 'DuplicateLinkError';
  }
}
