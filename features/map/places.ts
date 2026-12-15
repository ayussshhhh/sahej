import { CATEGORY_GROUPS } from '../capture/categories';
import type { SavedLink } from '../capture/links';
import type { Folder } from '../library/models';

const placeCategories = new Set<string>([
  ...CATEGORY_GROUPS[1].options, 'Places', 'Travel',
  'Place', 'Restaurant', 'Cafe', 'Cafes', 'Café', 'Hotel', 'Park',
].map(category => category.toLowerCase()));

export function isPlaceLink(link: SavedLink): boolean {
  return !!link.category && placeCategories.has(link.category.trim().toLowerCase());
}

export function searchSavedPlaces(links: SavedLink[], folders: Folder[], query: string): SavedLink[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return links.filter(isPlaceLink).filter(link => {
    const names = folders.filter(folder => folder.linkIds.includes(link.id)).map(folder => folder.name);
    const text = [link.title, link.url, link.category, ...link.tags, ...names].filter(Boolean).join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}
