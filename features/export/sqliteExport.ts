import type { SqlDatabase } from '../../lib/db/repository';
import type { ExportSnapshot } from './formats';

// Build a portable link-only database, never a copy of the private application DB.
export async function populateExportDatabase(db: SqlDatabase, data: ExportSnapshot): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(`PRAGMA foreign_keys = ON;
      CREATE TABLE export_info (format_version INTEGER NOT NULL, exported_at TEXT NOT NULL);
      CREATE TABLE links (id TEXT PRIMARY KEY, url TEXT NOT NULL, title TEXT, category TEXT, captured_at TEXT NOT NULL);
      CREATE TABLE link_tags (link_id TEXT REFERENCES links(id), tag TEXT NOT NULL, PRIMARY KEY(link_id, tag));
      CREATE TABLE folders (id TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL);
      CREATE TABLE folder_links (folder_id TEXT REFERENCES folders(id), link_id TEXT REFERENCES links(id), PRIMARY KEY(folder_id, link_id));
      PRAGMA user_version = 1;`);
    await db.runAsync('INSERT INTO export_info VALUES (?, ?)', data.version, data.exportedAt);
    for (const folder of data.folders) await db.runAsync('INSERT INTO folders VALUES (?, ?, ?)', folder.id, folder.name, folder.icon);
    for (const link of data.links) {
      await db.runAsync('INSERT INTO links VALUES (?, ?, ?, ?, ?)', link.id, link.url, link.title, link.category, link.capturedAt);
      for (const tag of link.tags) await db.runAsync('INSERT INTO link_tags VALUES (?, ?)', link.id, tag);
      for (const folder of link.folderIds) await db.runAsync('INSERT INTO folder_links VALUES (?, ?)', folder, link.id);
    }
  });
}
