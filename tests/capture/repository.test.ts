import { populateExportDatabase } from '../../features/export/sqliteExport';
import { formatExport } from '../../features/export/formats';
import { DatabaseSync } from 'node:sqlite';
import { expect, test } from '@jest/globals';
import { createRepository, type SqlDatabase } from '../../lib/db/repository';
import { migrateDatabase } from '../../lib/db/schema';
import { extractLink, linkFromPayloads } from '../../features/capture/links';
import type { LinkMetadata } from '../../features/library/previewTypes';
import { DuplicateLinkError } from '../../features/capture/duplicates';

function database(): SqlDatabase {
  const sql = new DatabaseSync(':memory:');
  return {
    async execAsync(query) { sql.exec(query); },
    async runAsync(query, ...params) { sql.prepare(query).run(...params); },
    async getFirstAsync<T>(query: string, ...params: (string | number | null)[]) {
      return (sql.prepare(query).get(...params) as T | undefined) ?? null;
    },
    async getAllAsync<T>(query: string, ...params: (string | number | null)[]) {
      return sql.prepare(query).all(...params) as T[];
    },
    async withTransactionAsync(action) {
      sql.exec('BEGIN');
      try { await action(); sql.exec('COMMIT'); }
      catch (error) { sql.exec('ROLLBACK'); throw error; }
    },
  };
}

test('CAP: duplicate capture is blocked atomically across manual and shared saves, preserving the original organization', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); await repo.setPermission('offline-capture', 'share', 'granted');
  const original = await repo.saveLink('https://EXAMPLE.com:443', 'manual');
  const folder = await repo.createFolder('Keep'); await repo.updateDetails(original.id, { title: 'Existing title', category: 'Books', tags: ['keep'], folderIds: [folder] });
  const duplicate = await repo.findDuplicateLink('https://example.com/'); expect(duplicate).toMatchObject({ id: original.id, title: 'Existing title', tags: ['keep'] });
  await expect(repo.saveLink('https://example.com/', 'share')).rejects.toBeInstanceOf(DuplicateLinkError);
  expect((await repo.getLinks()).length).toBe(1); expect((await repo.getFolders())[0].linkIds).toEqual([original.id]);
  const simultaneous = await Promise.allSettled([repo.saveLink('https://example.com/new', 'manual'), repo.saveLink('https://example.com/new', 'share')]);
  expect(simultaneous.filter(result => result.status === 'fulfilled')).toHaveLength(1);
  expect(simultaneous.filter(result => result.status === 'rejected')).toHaveLength(1);
  await repo.setPermission('offline-capture', 'share', 'denied');
  await expect(repo.saveLink(original.url, 'share')).rejects.toThrow('Allow local capture');
  expect((await repo.getLinks()).length).toBe(2);
});

test('CAP: duplicate matching preserves meaningful path, protocol, query and fragment differences', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db); await repo.setPermission('offline-capture', 'manual', 'granted');
  for (const url of ['https://example.com/Post?id=1', 'https://example.com/post?id=1', 'https://example.com/Post?id=2', 'https://example.com/Post?id=1#section', 'http://example.com/Post?id=1']) await repo.saveLink(url, 'manual');
  expect(await repo.getLinks()).toHaveLength(5); expect(await repo.findDuplicateLink('https://example.com/other')).toBeNull();
});

test('LIST: version-two upgrade preserves folders, items, and consent while adding default icons', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const link = await repo.saveLink('https://example.com/upgrade', 'manual');
  const id = await repo.createFolder('Keep on upgrade');
  await repo.setFolderItems(id, [link.id], []);
  await db.execAsync('DROP TABLE link_previews; ALTER TABLE folders DROP COLUMN icon; PRAGMA user_version = 2;');
  await migrateDatabase(db);
  expect((await repo.getFolders())[0]).toMatchObject({ id, name: 'Keep on upgrade', icon: 'folder', linkIds: [link.id] });
  expect((await repo.getLinks())[0].id).toBe(link.id);
  expect(await repo.getPermission('offline-capture', 'manual')).toBe('granted');
  await migrateDatabase(db);
  expect(await db.getFirstAsync('PRAGMA user_version')).toEqual({ user_version: 8 });
});

test('LIST: folder rename/icon persist and invalid, duplicate, or missing edits preserve existing values', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  const id = await repo.createFolder('First'); await repo.createFolder('Other');
  await repo.updateFolder(id, { name: ' Travel ideas ', icon: 'travel' });
  await expect(repo.updateFolder(id, { name: 'other', icon: 'heart' })).rejects.toThrow('already exists');
  await expect(repo.updateFolder(id, { name: '', icon: 'heart' })).rejects.toThrow('name');
  await expect(repo.updateFolder(id, { name: 'Bad', icon: 'unknown' })).rejects.toThrow('icon');
  await expect(repo.updateFolder('missing', { name: 'Missing', icon: 'folder' })).rejects.toThrow('unavailable');
  expect((await createRepository(db).getFolders()).find(folder => folder.id === id)).toMatchObject({ name: 'Travel ideas', icon: 'travel' });
});

test('LIST: deleting a folder preserves its links, private notes, other folders, and permissions', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); await repo.setPermission('offline-capture', 'note', 'granted');
  const link = await repo.saveLink('https://example.com/keep', 'manual'); await repo.saveNote({ title: 'Private', body: 'Keep me' });
  const note = (await repo.getNotes())[0]; const first = await repo.createFolder('Remove'); const second = await repo.createFolder('Keep');
  await repo.setFolderItems(first, [link.id], [note.id]); await repo.setFolderItems(second, [link.id], [note.id]);
  await repo.deleteFolder(first);
  expect((await repo.getFolders()).map(folder => folder.id)).toEqual([second]);
  expect((await repo.getFolders())[0]).toMatchObject({ linkIds: [link.id], noteIds: [note.id] });
  expect((await repo.getLinks())[0].id).toBe(link.id); expect((await repo.getNotes())[0].id).toBe(note.id);
  expect(await repo.getPermission('offline-capture', 'manual')).toBe('granted');
});

test('LIST: failed folder deletion rolls back memberships', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); const link = await repo.saveLink('https://example.com', 'manual');
  const id = await repo.createFolder('Keep'); await repo.setFolderItems(id, [link.id], []);
  await db.execAsync("CREATE TRIGGER reject_folder_delete BEFORE DELETE ON folders BEGIN SELECT RAISE(ABORT, 'disk error'); END;");
  await expect(repo.deleteFolder(id)).rejects.toThrow();
  expect((await repo.getFolders())[0].linkIds).toEqual([link.id]);
});

test('LIST: explicitly deleting folder items removes only its linked records across collections', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); await repo.setPermission('offline-capture', 'note', 'granted');
  const remove = await repo.saveLink('https://example.com/remove', 'manual'); const keep = await repo.saveLink('https://example.com/keep', 'manual');
  await repo.saveNote({ title: 'Remove', body: 'Selected' }); await repo.saveNote({ title: 'Keep', body: 'Unrelated' });
  const notes = await repo.getNotes(); const removeNote = notes.find(note => note.title === 'Remove')!; const keepNote = notes.find(note => note.title === 'Keep')!;
  const first = await repo.createFolder('Remove folder'); const second = await repo.createFolder('Keep folder');
  await repo.setFolderItems(first, [remove.id], [removeNote.id]); await repo.setFolderItems(second, [remove.id, keep.id], [removeNote.id, keepNote.id]);
  await repo.updateDetails(remove.id, { title: '', category: '', tags: ['remove'] });
  await repo.deleteFolder(first, true);
  expect((await repo.getLinks()).map(link => link.id)).toEqual([keep.id]);
  expect((await repo.getNotes()).map(note => note.id)).toEqual([keepNote.id]);
  expect((await repo.getFolders())[0]).toMatchObject({ id: second, linkIds: [keep.id], noteIds: [keepNote.id] });
  expect(await db.getAllAsync('SELECT * FROM link_tags')).toEqual([]);
  expect(await repo.getPermission('offline-capture', 'manual')).toBe('granted');
});

test('LIST: failed optional item deletion restores sources and all collection memberships', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); await repo.setPermission('offline-capture', 'note', 'granted');
  const link = await repo.saveLink('https://example.com/keep', 'manual'); await repo.saveNote({ title: 'Keep', body: 'Keep' }); const note = (await repo.getNotes())[0];
  const id = await repo.createFolder('Keep'); await repo.setFolderItems(id, [link.id], [note.id]);
  await db.execAsync("CREATE TRIGGER reject_note_delete BEFORE DELETE ON notes BEGIN SELECT RAISE(ABORT, 'disk error'); END;");
  await expect(repo.deleteFolder(id, true)).rejects.toThrow();
  expect((await repo.getLinks())[0].id).toBe(link.id); expect((await repo.getNotes())[0].id).toBe(note.id);
  expect((await repo.getFolders())[0]).toMatchObject({ linkIds: [link.id], noteIds: [note.id] });
});

test('LIST: destructive folder confirmation rejects changed membership and keeps every source', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); await repo.setPermission('offline-capture', 'note', 'granted');
  const link = await repo.saveLink('https://example.com/original', 'manual');
  await repo.saveNote({ title: 'Unconfirmed', body: 'Added from another window' }); const note = (await repo.getNotes())[0];
  const id = await repo.createFolder('Changed'); await repo.setFolderItems(id, [link.id], []);
  const shown = (await repo.getFolders())[0];
  await repo.setFolderItems(id, [link.id], [note.id]);
  await expect(repo.deleteFolder(id, true, shown)).rejects.toThrow('contents changed');
  expect((await repo.getLinks())[0].id).toBe(link.id); expect((await repo.getNotes())[0].id).toBe(note.id);
  expect((await repo.getFolders())[0]).toMatchObject({ linkIds: [link.id], noteIds: [note.id] });
  await repo.deleteFolder(id, true, (await repo.getFolders())[0]);
  expect(await repo.getFolders()).toEqual([]); expect(await repo.getLinks()).toEqual([]); expect(await repo.getNotes()).toEqual([]);
});

test('CAP: offline capture requires its own consent and persists without network', async () => {
  const db = database();
  await migrateDatabase(db);
  const repo = createRepository(db);
  await expect(repo.saveLink('https://example.com/a', 'manual')).rejects.toThrow('Allow');
  await repo.setPermission('online-capture', 'manual', 'granted');
  await expect(repo.saveLink('https://example.com/a', 'manual')).rejects.toThrow('Allow');
  await repo.setPermission('offline-capture', 'manual', 'denied');
  await expect(repo.saveLink('https://example.com/a', 'manual')).rejects.toThrow('Allow');
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const saved = await repo.saveLink('https://example.com/a', 'manual');
  expect(saved.category).toBeNull();
  expect(saved.tags).toEqual([]);
  const reopened = createRepository(db);
  expect((await reopened.getLinks())[0].url).toBe('https://example.com/a');
  expect(await reopened.getPermission('ai-processing', 'manual')).toBe('unknown');
  expect(await reopened.getPermission('offline-capture', 'share')).toBe('unknown');
});

test('ORG: manual category and tags survive repository reopening with confirmed state', async () => {
  const db = database();
  await migrateDatabase(db);
  const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const saved = await repo.saveLink('https://example.com', 'manual');
  await repo.updateDetails(saved.id, { title: 'My link', category: 'Reading', tags: ['Japan', 'Japan', ' architecture '] });
  const [item] = await createRepository(db).getLinks();
  expect(item.title).toBe('My link');
  expect(item.category).toBe('Reading');
  expect(item.tags).toEqual(['japan', 'architecture']);
  expect(await db.getAllAsync('SELECT state FROM link_tags')).toEqual([{ state: 'confirmed' }, { state: 'confirmed' }]);
  await migrateDatabase(db);
  expect((await repo.getLinks()).length).toBe(1);
});

test('CAP: failed organization rolls back and preserves the saved source', async () => {
  const db = database();
  await migrateDatabase(db);
  const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const saved = await repo.saveLink('https://example.com', 'manual');
  await db.execAsync("CREATE TRIGGER reject_tags BEFORE INSERT ON tags BEGIN SELECT RAISE(ABORT, 'disk error'); END;");
  await expect(repo.updateDetails(saved.id, { title: 'Unsaved', category: 'Books', tags: ['Fail'] })).rejects.toThrow();
  expect((await repo.getLinks())[0]).toMatchObject({ url: saved.url, title: null, category: null, tags: [] });
});

test('RECEIVE: plain shared text extracts a link and rejects files or ambiguous links', () => {
  expect(linkFromPayloads([{ shareType: 'text', value: 'Read this https://example.com/book' }])).toBe('https://example.com/book');
  expect(() => linkFromPayloads([{ shareType: 'image', value: 'https://example.com/file' }])).toThrow();
  expect(() => extractLink('javascript:alert(1)')).toThrow();
  expect(() => extractLink('https://a.com https://b.com')).toThrow('one link');
  expect(() => extractLink('https://user:pass@example.com')).toThrow();
  expect(extractLink('https://example.com/a?q=1#notes')).toBe('https://example.com/a?q=1#notes');
});

test('ORG: lowercase tags deduplicate case variants including Unicode', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const saved = await repo.saveLink('https://example.com/tags', 'manual');
  await repo.updateDetails(saved.id, { title: '', category: 'Books', tags: [' JAPAN ', 'japan', 'CAFÉ', 'café', '', '   '] });
  expect((await repo.getLinks())[0].tags).toEqual(['japan', 'café']);
});

test('CAP: version-one migration preserves links and merges tag associations without downgrading confirmation', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const a = await repo.saveLink('https://example.com/a', 'manual');
  const b = await repo.saveLink('https://example.com/b', 'manual');
  // An isolated in-memory fixture with the exact pre-feature tables and legacy case variants.
  await db.execAsync('DROP TABLE link_previews; DROP TABLE folder_notes; DROP TABLE folder_links; DROP TABLE folders; DROP TABLE notes; DROP TABLE local_profile; PRAGMA user_version = 1;');
  await db.runAsync("INSERT INTO tags(id, name) VALUES (1, 'Japan'), (2, 'japan'), (3, 'CAFÉ')");
  await db.runAsync("INSERT INTO link_tags VALUES (?, 1, 'confirmed'), (?, 2, 'uncertain'), (?, 3, 'confirmed')", a.id, a.id, b.id);
  await migrateDatabase(db);
  const links = await createRepository(db).getLinks();
  expect(links.find(link => link.id === a.id)?.tags).toEqual(['japan']);
  expect(links.find(link => link.id === b.id)?.tags).toEqual(['café']);
  expect(await db.getFirstAsync('SELECT state FROM link_tags WHERE link_id = ?', a.id)).toEqual({ state: 'confirmed' });
  expect(await repo.getPermission('offline-capture', 'manual')).toBe('granted');
  expect(await repo.getFolders()).toEqual([]);
});

test('LIST: folders preserve cross-category membership after reopen and reject duplicate or missing items atomically', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const a = await repo.saveLink('https://example.com/a', 'manual');
  const b = await repo.saveLink('https://example.com/b', 'manual');
  await repo.updateDetails(a.id, { title: '', category: 'Books', tags: [] });
  await repo.updateDetails(b.id, { title: '', category: 'Places', tags: [] });
  const folder = await repo.createFolder(' Japan trip ');
  await repo.setFolderItems(folder, [a.id, b.id, a.id], []);
  expect((await createRepository(db).getFolders())[0].linkIds.sort()).toEqual([a.id, b.id].sort());
  await expect(repo.createFolder('japan TRIP')).rejects.toThrow('already exists');
  await expect(repo.createFolder('  ')).rejects.toThrow('name');
  await expect(repo.setFolderItems(folder, ['missing'], [])).rejects.toThrow('unavailable');
  expect((await repo.getFolders())[0].linkIds.length).toBe(2);
});

test('CAP: deleting one link removes its memberships while preserving other saves, folders, and consent', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const a = await repo.saveLink('https://example.com/a', 'manual');
  const b = await repo.saveLink('https://example.com/b', 'manual');
  const folder = await repo.createFolder('Keep folder');
  await repo.updateDetails(a.id, { title: '', category: 'Books', tags: ['same'], folderIds: [folder] });
  await repo.updateDetails(b.id, { title: '', category: 'Places', tags: ['same'], folderIds: [folder] });
  await repo.deleteLink(a.id);
  expect((await repo.getLinks()).map(link => link.id)).toEqual([b.id]);
  expect((await repo.getFolders())[0].linkIds).toEqual([b.id]);
  expect((await repo.getLinks())[0].tags).toEqual(['same']);
  expect(await repo.getPermission('offline-capture', 'manual')).toBe('granted');
});

test('CAP: failed delete rolls back memberships and preserves the source', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  const item = await repo.saveLink('https://example.com/a', 'manual');
  const folder = await repo.createFolder('Keep');
  await repo.updateDetails(item.id, { title: '', category: '', tags: ['keep'], folderIds: [folder] });
  await db.execAsync("CREATE TRIGGER reject_delete BEFORE DELETE ON links BEGIN SELECT RAISE(ABORT, 'disk error'); END;");
  await expect(repo.deleteLink(item.id)).rejects.toThrow();
  expect((await repo.getLinks())[0].tags).toEqual(['keep']);
  expect((await repo.getFolders())[0].linkIds).toEqual([item.id]);
});

test('PERSONAL: notes require their own local consent and remain separate from link deletion', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted');
  await expect(repo.saveNote({ title: 'Private', body: 'Only me' })).rejects.toThrow('Allow');
  await repo.setPermission('offline-capture', 'note', 'denied');
  await expect(repo.saveNote({ title: 'Private', body: 'Only me' })).rejects.toThrow('Allow');
  await repo.setPermission('offline-capture', 'note', 'granted');
  await repo.saveNote({ title: 'Private', body: 'Only me' });
  const note = (await createRepository(db).getNotes())[0];
  const folder = await repo.createFolder('Personal');
  await repo.setFolderItems(folder, [], [note.id]);
  expect((await repo.getFolders())[0].noteIds).toEqual([note.id]);
  expect(await repo.getPermission('sharing', 'note')).toBe('unknown');
  await repo.updateProfile({ displayName: 'Ayush', username: '@ayush' });
  expect(await createRepository(db).getProfile()).toEqual({ displayName: 'Ayush', username: 'ayush', avatarData: null, avatarEmoji: null, avatarColor: null });
});

test('CAP: preview cache requires its own grant, preserves manual details, and cascades only with its source', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture','manual','granted');
  const link = await repo.saveLink('https://example.com/preview','manual');
  await repo.updateDetails(link.id,{ title: 'Manual title', category: 'Books', tags: ['manual'] });
  const preview: LinkMetadata = { linkId: link.id,url: link.url,title: 'Fetched title',description: 'Fetched description',imageData: null,fetchedAt: new Date().toISOString() };
  await expect(repo.cachePreview(preview)).rejects.toThrow('Allow');
  await repo.setPermission('online-processing','link-previews','granted'); await repo.cachePreview(preview);
  expect(await createRepository(db).getPreviews()).toEqual([preview]);
  expect((await repo.getLinks())[0]).toMatchObject({ title: 'Manual title',category: 'Books',tags: ['manual'] });
  await expect(repo.cachePreview({ ...preview,imageData: 'https://remote.example/image.png' })).rejects.toThrow('not supported');
  await repo.deleteLink(link.id); expect(await repo.getPreviews()).toEqual([]);
  await expect(repo.cachePreview(preview)).rejects.toThrow('unavailable');
});

test('CAP: version-three upgrade preserves existing saves and adds an empty preview cache', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture','manual','granted'); const link = await repo.saveLink('https://example.com/keep','manual');
  await db.execAsync('DROP TABLE link_previews; PRAGMA user_version = 3;');
  await migrateDatabase(db); expect(await repo.getPreviews()).toEqual([]); expect((await repo.getLinks())[0].id).toBe(link.id);
  expect(await db.getFirstAsync('PRAGMA user_version')).toEqual({ user_version: 8 });
});

test('PERSONAL: version-four avatar upgrade preserves sources and name edits preserve the local picture', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); const link = await repo.saveLink('https://example.com/keep', 'manual');
  await db.execAsync('ALTER TABLE local_profile DROP COLUMN avatar_data; PRAGMA user_version = 4;');
  await migrateDatabase(db);
  const image = 'data:image/jpeg;base64,/9j/AAAA';
  await repo.setAvatar(image); await repo.updateProfile({ displayName: 'Me', username: 'me' });
  expect(await createRepository(db).getProfile()).toEqual({ displayName: 'Me', username: 'me', avatarData: image, avatarEmoji: null, avatarColor: null });
  await expect(repo.setAvatar('https://remote.example/photo.jpg')).rejects.toThrow();
  await expect(repo.setAvatar('data:image/jpeg;base64,/9j/' + 'A'.repeat(350000))).rejects.toThrow();
  expect((await repo.getProfile()).avatarData).toBe(image);
  expect((await repo.getLinks())[0].id).toBe(link.id);
  expect(await repo.getPermission('offline-capture', 'manual')).toBe('granted');
});

test('PERSONAL: version-five upgrade preserves photos; emoji avatars and removal affect only the local picture', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  const photo = 'data:image/jpeg;base64,/9j/AAAA'; await repo.setAvatar(photo);
  await repo.updateProfile({ displayName: 'Ayush', username: 'ayush' });
  await db.execAsync('ALTER TABLE local_profile DROP COLUMN avatar_emoji; ALTER TABLE local_profile DROP COLUMN avatar_color; PRAGMA user_version = 5;');
  await migrateDatabase(db); expect((await repo.getProfile()).avatarData).toBe(photo);
  await repo.setEmojiAvatar('🌻', '#D9E8C4');
  expect(await createRepository(db).getProfile()).toEqual({ displayName: 'Ayush', username: 'ayush', avatarData: null, avatarEmoji: '🌻', avatarColor: '#D9E8C4' });
  await expect(repo.setEmojiAvatar('not an emoji', '#000000')).rejects.toThrow();
  expect((await repo.getProfile()).avatarEmoji).toBe('🌻');
  await repo.setAvatar(photo); expect((await repo.getProfile()).avatarEmoji).toBeNull();
  await db.execAsync("CREATE TRIGGER reject_avatar BEFORE UPDATE ON local_profile BEGIN SELECT RAISE(ABORT, 'disk failure'); END;");
  await expect(repo.removeAvatar()).rejects.toThrow(); expect((await repo.getProfile()).avatarData).toBe(photo);
  await db.execAsync('DROP TRIGGER reject_avatar;'); await repo.removeAvatar();
  expect(await repo.getProfile()).toEqual({ displayName: 'Ayush', username: 'ayush', avatarData: null, avatarEmoji: null, avatarColor: null });
});

test('PERSONAL: all export formats preserve link organization and exclude private notes/profile/consent', async () => {
  const db = database(); await migrateDatabase(db); const repo = createRepository(db);
  await repo.setPermission('offline-capture', 'manual', 'granted'); await repo.setPermission('offline-capture', 'note', 'granted');
  const link = await repo.saveLink('https://example.com/?q=1&b=2', 'manual'); const folder = await repo.createFolder('Trips <private>');
  await repo.updateDetails(link.id, { title: '=HYPERLINK("bad")', category: 'Books', tags: ['travel', 'one,two'], folderIds: [folder] });
  await repo.saveNote({ title: 'Secret note', body: 'NEVER_EXPORT_ME' }); await repo.updateProfile({ displayName: 'SECRET_NAME', username: 'SECRET_USERNAME' });
  const snapshot = await repo.exportLinks();
  expect(snapshot.links[0]).toMatchObject({ id: link.id, tags: ['travel', 'one,two'], folderIds: [folder] });
  for (const format of ['json', 'csv', 'html'] as const) {
    const output = formatExport(snapshot, format);
    expect(output).not.toMatch(/NEVER_EXPORT_ME|SECRET_NAME|SECRET_USERNAME|offline-capture|avatarData|noteIds/);
  }
  const csv = formatExport(snapshot, 'csv'); expect(csv).toContain("'=HYPERLINK"); expect(csv).toContain('one,two');
  const html = formatExport(snapshot, 'html'); expect(html).toContain('Trips &lt;private&gt;'); expect(html).toContain('?q=1&amp;b=2');
  const exported = database(); await populateExportDatabase(exported, snapshot);
  expect(await exported.getFirstAsync('SELECT category FROM links')).toEqual({ category: 'Books' });
  expect(await exported.getAllAsync('SELECT tag FROM link_tags ORDER BY tag')).toEqual([{ tag: 'one,two' }, { tag: 'travel' }]);
  expect(await exported.getAllAsync('SELECT * FROM folder_links')).toEqual([{ folder_id: folder, link_id: link.id }]);
  const tables = await exported.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table'");
  expect(tables.map(row => row.name).sort()).toEqual(['export_info', 'folder_links', 'folders', 'link_tags', 'links']);
  expect((await repo.getNotes())[0].body).toBe('NEVER_EXPORT_ME');
});

test('PERSONAL: automatic uploads bind an existing library to its first account', async () => {
  const db = database();
  await migrateDatabase(db);
  const repo = createRepository(db);
  await repo.createFolder('Weekend');
  expect((await repo.cloudLibrary('first')).folders[0].name).toBe('Weekend');
  await expect(repo.cloudLibrary('second')).rejects.toThrow('another account');
  expect((await repo.cloudLibrary('first')).folders).toHaveLength(1);
});
