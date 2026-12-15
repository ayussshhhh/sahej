import { readCloudLibrary } from './cloudLibrary';
import { extractLink, normalizeTags, type CaptureSource, type GrantState, type LinkDetails, type PermissionOperation, type PermissionScope, type SavedLink } from '../../features/capture/links';
import { previewRepository } from './previews';
import { folderRepository, setLinkFolders } from './folders';
import { personalRepository } from './personal';
import { exportRepository } from './export';
import { DuplicateLinkError, linkIdentity } from '../../features/capture/duplicates';

type SqlValue = string | number | null;
// Structural interface lets tests exercise the same queries using Node's real SQLite.
export interface SqlDatabase {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: SqlValue[]): Promise<unknown>;
  getFirstAsync<T>(sql: string, ...params: SqlValue[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...params: SqlValue[]): Promise<T[]>;
  withTransactionAsync(action: () => Promise<void>): Promise<void>;
}

type LinkRow = Omit<SavedLink, 'tags'>;
export type Serial = <T>(action: () => Promise<T>) => Promise<T>;
export type LinkRepository = ReturnType<typeof createRepository>;

export function createRepository(db: SqlDatabase) {
  // Every operation joins this queue so reads cannot enter an in-flight write transaction.
  let queue: Promise<unknown> = Promise.resolve();
  function serial<T>(action: () => Promise<T>): Promise<T> {
    const next = queue.then(action);
    queue = next.catch(() => undefined);
    return next;
  }
  async function permission(operation: PermissionOperation, scope: PermissionScope): Promise<GrantState> {
    const row = await db.getFirstAsync<{ grant_state: GrantState }>(
      'SELECT grant_state FROM permissions WHERE owner_id = (SELECT id FROM local_owner) AND operation = ? AND scope = ?', operation, scope,
    );
    return row?.grant_state ?? 'unknown';
  }
  async function readLinks(): Promise<SavedLink[]> {
    const links = await db.getAllAsync<LinkRow>(`SELECT l.id, l.url, l.title, c.name AS category, l.captured_at AS capturedAt
      FROM links l LEFT JOIN categories c ON c.id = l.category_id
      WHERE l.owner_id = (SELECT id FROM local_owner) ORDER BY l.captured_at DESC, l.rowid DESC`);
    const tags = await db.getAllAsync<{ link_id: string; name: string }>(
      'SELECT lt.link_id, t.name FROM link_tags lt JOIN tags t ON t.id = lt.tag_id ORDER BY lt.rowid',
    );
    return links.map(link => ({ ...link, tags: tags.filter(tag => tag.link_id === link.id).map(tag => tag.name) }));
  }
  async function findDuplicateLink(input: string): Promise<SavedLink | null> {
    const identity = linkIdentity(extractLink(input));
    const rows = await db.getAllAsync<LinkRow>(`SELECT l.id, l.url, l.title, c.name AS category, l.captured_at AS capturedAt
      FROM links l LEFT JOIN categories c ON c.id = l.category_id
      WHERE l.owner_id = (SELECT id FROM local_owner) ORDER BY l.captured_at, l.rowid`);
    const existing = rows.find(row => { try { return linkIdentity(row.url) === identity; } catch { return false; } });
    if (!existing) return null;
    const tags = await db.getAllAsync<{ name: string }>('SELECT t.name FROM link_tags lt JOIN tags t ON t.id = lt.tag_id WHERE lt.link_id = ? ORDER BY lt.rowid', existing.id);
    return { ...existing, tags: tags.map(tag => tag.name) };
  }
  return {
    cloudLibrary: (account: string) => serial(async () => {
      await db.runAsync('INSERT OR IGNORE INTO cloud_library_owner(id, account_id) VALUES (1, ?)', account);
      const binding = await db.getFirstAsync<{account_id: string}>('SELECT account_id FROM cloud_library_owner WHERE id = 1');
      if (binding?.account_id !== account) throw new Error('This library belongs to another account.');
      return readCloudLibrary(db);
    }),
    ...folderRepository(db, serial),
    ...personalRepository(db, serial),
    ...previewRepository(db, serial),
    ...exportRepository(db, serial, readLinks),
    getLinks: () => serial(readLinks),
    findDuplicateLink: (input: string) => serial(() => findDuplicateLink(input)),
    getPermission: (operation: PermissionOperation, scope: PermissionScope) => serial(() => permission(operation, scope)),
    setPermission(operation: PermissionOperation, scope: PermissionScope, grant: Exclude<GrantState, 'unknown'>) {
      return serial(async () => {
        await db.runAsync(`INSERT INTO permissions(owner_id, operation, scope, grant_state)
          VALUES ((SELECT id FROM local_owner), ?, ?, ?)
          ON CONFLICT(owner_id, operation, scope) DO UPDATE SET grant_state = excluded.grant_state`, operation, scope, grant);
      });
    },
    saveLink(input: string, source: CaptureSource): Promise<SavedLink> {
      return serial(async () => {
        const url = extractLink(input);
        let saved: LinkRow | null = null;
        await db.withTransactionAsync(async () => {
          if (await permission('offline-capture', source) !== 'granted') throw new Error('Allow local capture before saving this link.');
          const duplicate = await findDuplicateLink(url);
          if (duplicate) throw new DuplicateLinkError(duplicate);
          saved = await db.getFirstAsync<LinkRow>(`INSERT INTO links(owner_id, url) VALUES ((SELECT id FROM local_owner), ?)
            RETURNING id, url, title, NULL AS category, captured_at AS capturedAt`, url);
        });
        if (!saved) throw new Error("Couldn't save this link. Try again.");
        return { ...(saved as LinkRow), tags: [] };
      });
    },
    updateDetails(id: string, details: LinkDetails): Promise<void> {
      return serial(async () => {
        await db.withTransactionAsync(async () => {
          const existing = await db.getFirstAsync<{ id: string }>('SELECT id FROM links WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id);
          if (!existing) throw new Error('This saved link is unavailable.');
          const category = details.category.trim();
          if (category) await db.runAsync('INSERT INTO categories(name) VALUES (?) ON CONFLICT(name) DO NOTHING', category);
          await db.runAsync('UPDATE links SET title = ?, category_id = (SELECT id FROM categories WHERE name = ?) WHERE id = ?', details.title.trim() || null, category || null, id);
          await db.runAsync('DELETE FROM link_tags WHERE link_id = ?', id);
          for (const tag of normalizeTags(details.tags)) {
            await db.runAsync('INSERT INTO tags(name) VALUES (?) ON CONFLICT(name) DO NOTHING', tag);
            await db.runAsync("INSERT INTO link_tags(link_id, tag_id, state) VALUES (?, (SELECT id FROM tags WHERE name = ?), 'confirmed')", id, tag);
          }
          if (details.folderIds) await setLinkFolders(db, id, details.folderIds);
        });
      });
    },
    deleteLink(id: string): Promise<void> {
      return serial(async () => {
        await db.withTransactionAsync(async () => {
          if (!await db.getFirstAsync('SELECT id FROM links WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id)) throw new Error('This saved link is unavailable.');
          await db.runAsync('DELETE FROM folder_links WHERE link_id = ?', id);
          await db.runAsync('DELETE FROM link_tags WHERE link_id = ?', id);
          await db.runAsync('DELETE FROM links WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id);
        });
      });
    },
  };
}
