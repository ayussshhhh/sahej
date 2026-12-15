export const FOLDER_ICONS = ['folder', 'travel', 'heart', 'food', 'books', 'music', 'work', 'coffee'] as const;
export type FolderIconName = typeof FOLDER_ICONS[number];
export function isFolderIcon(value: string): value is FolderIconName { return (FOLDER_ICONS as readonly string[]).includes(value); }
