import type { SqlDatabase } from './repository';

export async function migrateEmojiAvatar(db: SqlDatabase): Promise<void> {
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(local_profile)');
  if (!columns.some(column => column.name === 'avatar_emoji')) await db.execAsync('ALTER TABLE local_profile ADD COLUMN avatar_emoji TEXT;');
  if (!columns.some(column => column.name === 'avatar_color')) await db.execAsync('ALTER TABLE local_profile ADD COLUMN avatar_color TEXT;');
}
