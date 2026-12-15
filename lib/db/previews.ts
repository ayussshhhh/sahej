import type { LinkMetadata } from '../../features/library/previewTypes';
import type { SqlDatabase, Serial } from './repository';
export function previewRepository(db: SqlDatabase, serial: Serial) {
  return {
    getPreviews: () => serial(() => db.getAllAsync<LinkMetadata>('SELECT p.link_id AS linkId,p.url,p.title,p.description,p.image_data AS imageData,p.fetched_at AS fetchedAt FROM link_previews p JOIN links l ON l.id=p.link_id WHERE l.owner_id=(SELECT id FROM local_owner)')),
    cachePreview: (preview: LinkMetadata) => serial(async () => {
      await db.withTransactionAsync(async () => {
        const grant = await db.getFirstAsync<{ grant_state: string }>("SELECT grant_state FROM permissions WHERE owner_id=(SELECT id FROM local_owner) AND operation='online-processing' AND scope='link-previews'");
        if (grant?.grant_state !== 'granted') throw new Error('Allow online previews before caching fetched data.');
        if (!await db.getFirstAsync('SELECT id FROM links WHERE id=? AND url=? AND owner_id=(SELECT id FROM local_owner)', preview.linkId, preview.url)) throw new Error('This saved link is unavailable.');
        if (preview.imageData && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(preview.imageData) || preview.imageData.length > 350000)) throw new Error('This preview image is not supported.');
        await db.runAsync(`INSERT INTO link_previews(link_id,url,title,description,image_data,fetched_at) VALUES(?,?,?,?,?,?)
          ON CONFLICT(link_id) DO UPDATE SET url=excluded.url,title=excluded.title,description=excluded.description,image_data=excluded.image_data,fetched_at=excluded.fetched_at`, preview.linkId, preview.url, preview.title?.slice(0,500) || null, preview.description?.slice(0,2000) || null, preview.imageData, preview.fetchedAt);
      });
    }),
  };
}
