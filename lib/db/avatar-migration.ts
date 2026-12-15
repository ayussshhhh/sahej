import type { SqlDatabase } from './repository';

export async function migrateAvatar(db: SqlDatabase): Promise<void> {
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(local_profile)');
  if (!columns.some(column => column.name === 'avatar_data')) await db.execAsync('ALTER TABLE local_profile ADD COLUMN avatar_data TEXT;');
}
