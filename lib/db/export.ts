import type { ExportSnapshot } from '../../features/export/formats';
import type { SavedLink } from '../../features/capture/links';
import type { Serial, SqlDatabase } from './repository';

export function exportRepository(db: SqlDatabase, serial: Serial, readLinks: () => Promise<SavedLink[]>) {
  return { exportLinks: () => serial(async (): Promise<ExportSnapshot> => {
    let snapshot: ExportSnapshot | undefined;
    await db.withTransactionAsync(async () => {
      const links = await readLinks();
      const folders = await db.getAllAsync<{ id: string; name: string; icon: string }>('SELECT id, name, icon FROM folders WHERE owner_id = (SELECT id FROM local_owner) ORDER BY name COLLATE NOCASE');
      const memberships = await db.getAllAsync<{ folder_id: string; link_id: string }>('SELECT fl.folder_id, fl.link_id FROM folder_links fl JOIN folders f ON f.id = fl.folder_id WHERE f.owner_id = (SELECT id FROM local_owner)');
      snapshot = { version: 1, exportedAt: new Date().toISOString(), folders, links: links.map(link => ({ ...link, folderIds: memberships.filter(row => row.link_id === link.id).map(row => row.folder_id) })) };
    });
    if (!snapshot) throw new Error('Couldn’t read saved links for export.');
    return snapshot;
  }) };
}
