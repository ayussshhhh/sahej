import type { SqlDatabase } from './repository';
import { migrateLibrary } from './library-migration';
import { migrateFolderIcons } from './folder-migration';
import { migratePreviews } from './preview-migration';
import { migrateAvatar } from './avatar-migration';
import { migrateEmojiAvatar } from './emoji-avatar-migration';

export async function migrateDatabase(db: SqlDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((version?.user_version ?? 0) > 8) throw new Error('This database requires a newer version of Sahej.');
  if (version?.user_version === 8) return;
  await db.withTransactionAsync(async () => {
    if (!version?.user_version) await db.execAsync(`
      CREATE TABLE local_owner (id TEXT PRIMARY KEY NOT NULL);
      INSERT INTO local_owner VALUES (lower(hex(randomblob(16))));
      CREATE TABLE permissions (
        owner_id TEXT NOT NULL REFERENCES local_owner(id),
        operation TEXT NOT NULL CHECK(operation IN ('offline-capture','online-capture','online-processing','ai-processing','sharing')),
        scope TEXT NOT NULL,
        grant_state TEXT NOT NULL CHECK(grant_state IN ('granted','denied')),
        PRIMARY KEY(owner_id, operation, scope)
      );
      CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);
      CREATE TABLE links (
        id TEXT PRIMARY KEY NOT NULL DEFAULT (lower(hex(randomblob(16)))),
        owner_id TEXT NOT NULL REFERENCES local_owner(id),
        url TEXT NOT NULL, title TEXT,
        category_id INTEGER REFERENCES categories(id),
        captured_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      );
      CREATE INDEX links_by_capture ON links(captured_at DESC);
      CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);
      CREATE TABLE link_tags (
        link_id TEXT NOT NULL REFERENCES links(id),
        tag_id INTEGER NOT NULL REFERENCES tags(id),
        state TEXT NOT NULL CHECK(state IN ('confirmed','uncertain','unresolved')),
        PRIMARY KEY(link_id, tag_id)
      );
      PRAGMA user_version = 1;
    `);
    if ((version?.user_version ?? 0) < 2) await migrateLibrary(db);
    if ((version?.user_version ?? 0) < 3) await migrateFolderIcons(db);
    if ((version?.user_version ?? 0) < 4) await migratePreviews(db);
    if ((version?.user_version ?? 0) < 5) await migrateAvatar(db);
    if ((version?.user_version ?? 0) < 6) await migrateEmojiAvatar(db);
    await db.execAsync("CREATE TABLE IF NOT EXISTS device_setup (id INTEGER PRIMARY KEY CHECK(id = 1), mode TEXT NOT NULL, apps TEXT NOT NULL)");
    await db.execAsync('CREATE TABLE IF NOT EXISTS cloud_library_owner (id INTEGER PRIMARY KEY CHECK(id = 1), account_id TEXT NOT NULL); PRAGMA user_version = 8;');
  });
}
