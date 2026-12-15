import type { SqlDatabase } from './repository';

export async function migrateFolderIcons(db: SqlDatabase): Promise<void> {
  await db.execAsync("ALTER TABLE folders ADD COLUMN icon TEXT NOT NULL DEFAULT 'folder';");
}
