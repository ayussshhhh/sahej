import type { SqlDatabase } from './repository';
import { normalizeTags } from '../../features/capture/links';

export async function migrateLibrary(db: SqlDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE folders (
      id TEXT PRIMARY KEY NOT NULL DEFAULT (lower(hex(randomblob(16)))),
      owner_id TEXT NOT NULL REFERENCES local_owner(id),
      name TEXT COLLATE NOCASE NOT NULL,
      UNIQUE(owner_id, name)
    );
    CREATE TABLE notes (
      id TEXT PRIMARY KEY NOT NULL DEFAULT (lower(hex(randomblob(16)))),
      owner_id TEXT NOT NULL REFERENCES local_owner(id),
      title TEXT NOT NULL, body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE TABLE folder_links (
      folder_id TEXT NOT NULL REFERENCES folders(id),
      link_id TEXT NOT NULL REFERENCES links(id),
      PRIMARY KEY(folder_id, link_id)
    );
    CREATE TABLE folder_notes (
      folder_id TEXT NOT NULL REFERENCES folders(id),
      note_id TEXT NOT NULL REFERENCES notes(id),
      PRIMARY KEY(folder_id, note_id)
    );
    CREATE TABLE local_profile (
      owner_id TEXT PRIMARY KEY NOT NULL REFERENCES local_owner(id),
      display_name TEXT NOT NULL DEFAULT '', username TEXT NOT NULL DEFAULT ''
    );
    INSERT INTO local_profile(owner_id) SELECT id FROM local_owner;
  `);
  const tags = await db.getAllAsync<{ id: number; name: string }>('SELECT id, name FROM tags');
  for (const tag of tags) {
    const [name] = normalizeTags([tag.name]);
    if (name === tag.name) continue;
    if (name) {
      await db.runAsync('INSERT INTO tags(name) VALUES (?) ON CONFLICT(name) DO NOTHING', name);
      // Merging case variants must never downgrade confirmed associations.
      await db.runAsync(`INSERT INTO link_tags(link_id, tag_id, state)
        SELECT link_id, (SELECT id FROM tags WHERE name = ?), state FROM link_tags WHERE tag_id = ?
        ON CONFLICT(link_id, tag_id) DO UPDATE SET state = CASE
          WHEN link_tags.state = 'confirmed' OR excluded.state = 'confirmed' THEN 'confirmed'
          WHEN link_tags.state = 'uncertain' OR excluded.state = 'uncertain' THEN 'uncertain'
          ELSE 'unresolved' END`, name, tag.id);
    }
    await db.runAsync('DELETE FROM link_tags WHERE tag_id = ?', tag.id);
    await db.runAsync('DELETE FROM tags WHERE id = ?', tag.id);
  }
}
