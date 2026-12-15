import type { SqlDatabase } from './repository';

export async function readCloudLibrary(db: SqlDatabase) {
  const device = await db.getFirstAsync<{id:string}>('SELECT id FROM local_owner');
  if (!device) throw new Error('Missing local library');
  return {
    device: device.id,
    profile: await db.getFirstAsync<{display_name:string; username:string}>('SELECT display_name, username FROM local_profile'),
    links: await db.getAllAsync<{id:string;url:string;title:string|null;category:string|null;captured_at:string}>('SELECT l.id,url,title,c.name AS category,captured_at FROM links l LEFT JOIN categories c ON c.id=l.category_id'),
    tags: await db.getAllAsync<{link_id:string;name:string;state:string}>('SELECT link_id,name,state FROM link_tags JOIN tags ON tags.id=tag_id'),
    notes: await db.getAllAsync<{id:string;title:string;body:string;created_at:string}>('SELECT id,title,body,created_at FROM notes'),
    folders: await db.getAllAsync<{id:string;name:string;icon:string}>('SELECT id,name,icon FROM folders'),
    previews: await db.getAllAsync<{link_id:string;title:string|null;description:string|null;image_data:string|null;fetched_at:string}>('SELECT link_id,title,description,image_data,fetched_at FROM link_previews'),
    folderLinks: await db.getAllAsync<{folder_id:string;link_id:string}>('SELECT folder_id,link_id FROM folder_links'),
    folderNotes: await db.getAllAsync<{folder_id:string;note_id:string}>('SELECT folder_id,note_id FROM folder_notes'),
  };
}
