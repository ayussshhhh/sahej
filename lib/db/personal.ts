import type { LocalProfile, PersonalNote } from '../../features/library/models';
import type { SqlDatabase, Serial } from './repository';
import { validateAvatar } from '../../features/profile/avatar';
import { validateEmojiAvatar } from '../../features/profile/emojiAvatars';

export function personalRepository(db: SqlDatabase, serial: Serial) {
  return {
    getNotes: () => serial(() => db.getAllAsync<PersonalNote>('SELECT id, title, body, created_at AS createdAt FROM notes WHERE owner_id = (SELECT id FROM local_owner) ORDER BY created_at DESC')),
    saveNote: (note: { id?: string; title: string; body: string }) => serial(async (): Promise<void> => {
      if (!note.title.trim() && !note.body.trim()) throw new Error('Write a title or some note text.');
      await db.withTransactionAsync(async () => {
        if (!note.id) {
          const permission = await db.getFirstAsync<{ grant_state: string }>("SELECT grant_state FROM permissions WHERE owner_id = (SELECT id FROM local_owner) AND operation = 'offline-capture' AND scope = 'note'");
          if (permission?.grant_state !== 'granted') throw new Error('Allow local note capture before saving.');
          await db.runAsync('INSERT INTO notes(owner_id, title, body) VALUES ((SELECT id FROM local_owner), ?, ?)', note.title.trim() || 'Untitled note', note.body);
        } else {
          if (!await db.getFirstAsync('SELECT id FROM notes WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', note.id)) throw new Error('This note is unavailable.');
          await db.runAsync('UPDATE notes SET title = ?, body = ? WHERE id = ?', note.title.trim() || 'Untitled note', note.body, note.id);
        }
      });
    }),
    getProfile: () => serial(async (): Promise<LocalProfile> => {
      const profile = await db.getFirstAsync<LocalProfile>('SELECT display_name AS displayName, username, avatar_data AS avatarData, avatar_emoji AS avatarEmoji, avatar_color AS avatarColor FROM local_profile WHERE owner_id = (SELECT id FROM local_owner)');
      if (!profile) throw new Error("Couldn't load your local profile.");
      return profile;
    }),
    updateProfile: (profile: LocalProfile) => serial(async (): Promise<void> => {
      await db.runAsync('UPDATE local_profile SET display_name = ?, username = ? WHERE owner_id = (SELECT id FROM local_owner)', profile.displayName.trim(), profile.username.trim().replace(/^@/, ''));
    }),
    setAvatar: (data: string) => serial(async (): Promise<void> => {
      validateAvatar(data);
      await db.runAsync('UPDATE local_profile SET avatar_data = ?, avatar_emoji = NULL, avatar_color = NULL WHERE owner_id = (SELECT id FROM local_owner)', data);
    }),
    setEmojiAvatar: (emoji: string, color: string) => serial(async (): Promise<void> => {
      validateEmojiAvatar(emoji, color);
      await db.runAsync('UPDATE local_profile SET avatar_data = NULL, avatar_emoji = ?, avatar_color = ? WHERE owner_id = (SELECT id FROM local_owner)', emoji, color);
    }),
    removeAvatar: () => serial(async (): Promise<void> => {
      await db.runAsync('UPDATE local_profile SET avatar_data = NULL, avatar_emoji = NULL, avatar_color = NULL WHERE owner_id = (SELECT id FROM local_owner)');
    }),
  };
}
