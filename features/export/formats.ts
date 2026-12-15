import type { SavedLink } from '../capture/links';
import { detectPlatform } from '../capture/platforms';

export type ExportSnapshot = { version: 1; exportedAt: string; links: (SavedLink & { folderIds: string[] })[]; folders: { id: string; name: string; icon: string }[] };
export type ExportFormat = 'json' | 'csv' | 'html' | 'sqlite';
export const EXPORT_FORMATS: { id: ExportFormat; label: string; mime: string; uti: string }[] = [
  { id: 'json', label: 'JSON', mime: 'application/json', uti: 'public.json' },
  { id: 'csv', label: 'CSV', mime: 'text/csv', uti: 'public.comma-separated-values-text' },
  { id: 'html', label: 'Browser bookmarks', mime: 'text/html', uti: 'public.html' },
  { id: 'sqlite', label: 'SQLite', mime: 'application/vnd.sqlite3', uti: 'public.database' },
];
function html(input: string) { return input.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!); }
function csv(input: string) {
  // Spreadsheet programs must not interpret user-entered titles/tags as formulas.
  const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(input) ? `'${input}` : input;
  return `"${safe.replace(/"/g, '""')}"`;
}
export function formatExport(snapshot: ExportSnapshot, format: Exclude<ExportFormat, 'sqlite'>): string {
  if (format === 'json') return JSON.stringify(snapshot, null, 2);
  if (format === 'csv') return '\uFEFF' + [
    ['id', 'url', 'title', 'category', 'platform', 'tags_json', 'folders_json', 'captured_at'].map(csv).join(','),
    ...snapshot.links.map(link => [link.id, link.url, link.title || '', link.category || '', detectPlatform(link.url).name, JSON.stringify(link.tags), JSON.stringify(snapshot.folders.filter(folder => link.folderIds.includes(folder.id)).map(folder => folder.name)), link.capturedAt].map(csv).join(',')),
  ].join('\r\n');
  const bookmark = (link: SavedLink) => {
    // A malformed legacy value must never become an executable bookmark.
    try { const url = new URL(link.url); if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return ''; } catch { return ''; }
    return `<DT><A HREF="${html(link.url)}" TAGS="${html(link.tags.join(','))}">${html(link.title || link.url)}</A>`;
  };
  return `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Sahej bookmarks</TITLE>\n<H1>Sahej bookmarks</H1>\n<DL><p>\n${snapshot.folders.map(folder => `<DT><H3>${html(folder.name)}</H3>\n<DL><p>\n${snapshot.links.filter(link => link.folderIds.includes(folder.id)).map(bookmark).join('\n')}\n</DL><p>`).join('\n')}\n${snapshot.links.filter(link => !link.folderIds.length).map(bookmark).join('\n')}\n</DL><p>`;
}
