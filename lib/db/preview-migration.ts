import type { SqlDatabase } from './repository';
export async function migratePreviews(db: SqlDatabase): Promise<void> {
  await db.execAsync(`CREATE TABLE link_previews (
    link_id TEXT PRIMARY KEY NOT NULL REFERENCES links(id) ON DELETE CASCADE,
    url TEXT NOT NULL, title TEXT, description TEXT, image_data TEXT, fetched_at TEXT NOT NULL
  );`);
}
