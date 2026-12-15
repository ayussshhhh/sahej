import type { Folder } from '../../features/library/models';
import type { SqlDatabase, Serial } from './repository';
import { isFolderIcon } from '../../features/library/folderIcons';

export async function setLinkFolders(db: SqlDatabase, id: string, folderIds: string[]): Promise<void> {
  for (const folderId of new Set(folderIds)) {
    const found = await db.getFirstAsync('SELECT id FROM folders WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', folderId);
    if (!found) throw new Error('A selected folder is unavailable.');
  }
  await db.runAsync('DELETE FROM folder_links WHERE link_id = ?', id);
  for (const folderId of new Set(folderIds)) await db.runAsync('INSERT INTO folder_links(folder_id, link_id) VALUES (?, ?)', folderId, id);
}

export function folderRepository(db: SqlDatabase, serial: Serial) {
  return {
    getFolders: () => serial(async (): Promise<Folder[]> => {
      const folders = await db.getAllAsync<{ id: string; name: string; icon: string }>('SELECT id, name, icon FROM folders WHERE owner_id = (SELECT id FROM local_owner) ORDER BY name COLLATE NOCASE');
      const links = await db.getAllAsync<{ folder_id: string; link_id: string }>('SELECT folder_id, link_id FROM folder_links');
      const notes = await db.getAllAsync<{ folder_id: string; note_id: string }>('SELECT folder_id, note_id FROM folder_notes');
      return folders.map(folder => ({ ...folder, linkIds: links.filter(row => row.folder_id === folder.id).map(row => row.link_id), noteIds: notes.filter(row => row.folder_id === folder.id).map(row => row.note_id) }));
    }),
    createFolder: (input: string) => serial(async (): Promise<string> => {
      const name = input.trim();
      if (!name) throw new Error('Give your folder a name.');
      if (await db.getFirstAsync('SELECT id FROM folders WHERE owner_id = (SELECT id FROM local_owner) AND name = ? COLLATE NOCASE', name)) throw new Error('A folder with this name already exists.');
      const row = await db.getFirstAsync<{ id: string }>('INSERT INTO folders(owner_id, name) VALUES ((SELECT id FROM local_owner), ?) RETURNING id', name);
      if (!row) throw new Error("Couldn't create this folder.");
      return row.id;
    }),
    updateFolder: (id: string, input: { name: string; icon: string }) => serial(async (): Promise<void> => {
      const name = input.name.trim();
      if (!name) throw new Error('Give your folder a name.');
      if (!isFolderIcon(input.icon)) throw new Error('Choose an available folder icon.');
      await db.withTransactionAsync(async () => {
        if (!await db.getFirstAsync('SELECT id FROM folders WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id)) throw new Error('This folder is unavailable.');
        if (await db.getFirstAsync('SELECT id FROM folders WHERE owner_id = (SELECT id FROM local_owner) AND name = ? COLLATE NOCASE AND id != ?', name, id)) throw new Error('A folder with this name already exists.');
        await db.runAsync('UPDATE folders SET name = ?, icon = ? WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', name, input.icon, id);
      });
    }),
    deleteFolder: (id: string, deleteItems = false, expectedItems?: Pick<Folder, 'linkIds' | 'noteIds'>) => serial(async (): Promise<void> => {
      await db.withTransactionAsync(async () => {
        if (!await db.getFirstAsync('SELECT id FROM folders WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id)) throw new Error('This folder is unavailable.');
        if (deleteItems) {
          const links = await db.getAllAsync<{ id: string }>('SELECT l.id FROM links l JOIN folder_links f ON f.link_id = l.id WHERE f.folder_id = ? AND l.owner_id = (SELECT id FROM local_owner)', id);
          const notes = await db.getAllAsync<{ id: string }>('SELECT n.id FROM notes n JOIN folder_notes f ON f.note_id = n.id WHERE f.folder_id = ? AND n.owner_id = (SELECT id FROM local_owner)', id);
          const sameIds = (actual: string[], expected: string[]) => actual.length === expected.length && actual.every(value => expected.includes(value));
          if (expectedItems && (!sameIds(links.map(link => link.id), expectedItems.linkIds) || !sameIds(notes.map(note => note.id), expectedItems.noteIds))) {
            throw new Error('The folder contents changed. Close and reopen the folder editor to review them before deleting.');
          }
          for (const link of links) {
            await db.runAsync('DELETE FROM folder_links WHERE link_id = ?', link.id);
            await db.runAsync('DELETE FROM link_tags WHERE link_id = ?', link.id);
            await db.runAsync('DELETE FROM links WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', link.id);
          }
          for (const note of notes) {
            await db.runAsync('DELETE FROM folder_notes WHERE note_id = ?', note.id);
            await db.runAsync('DELETE FROM notes WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', note.id);
          }
        }
        await db.runAsync('DELETE FROM folder_links WHERE folder_id = ?', id);
        await db.runAsync('DELETE FROM folder_notes WHERE folder_id = ?', id);
        await db.runAsync('DELETE FROM folders WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id);
      });
    }),
    setFolderItems: (id: string, linkIds: string[], noteIds: string[]) => serial(async (): Promise<void> => {
      await db.withTransactionAsync(async () => {
        if (!await db.getFirstAsync('SELECT id FROM folders WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', id)) throw new Error('This folder is unavailable.');
        for (const linkId of new Set(linkIds)) if (!await db.getFirstAsync('SELECT id FROM links WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', linkId)) throw new Error('A selected link is unavailable.');
        for (const noteId of new Set(noteIds)) if (!await db.getFirstAsync('SELECT id FROM notes WHERE id = ? AND owner_id = (SELECT id FROM local_owner)', noteId)) throw new Error('A selected note is unavailable.');
        await db.runAsync('DELETE FROM folder_links WHERE folder_id = ?', id);
        await db.runAsync('DELETE FROM folder_notes WHERE folder_id = ?', id);
        for (const linkId of new Set(linkIds)) await db.runAsync('INSERT INTO folder_links(folder_id, link_id) VALUES (?, ?)', id, linkId);
        for (const noteId of new Set(noteIds)) await db.runAsync('INSERT INTO folder_notes(folder_id, note_id) VALUES (?, ?)', id, noteId);
      });
    }),
  };
}
