import { supabase } from '../../lib/auth/client';
import type { readCloudLibrary } from '../../lib/db/cloudLibrary';

type Library = Awaited<ReturnType<typeof readCloudLibrary>>;

export async function uploadLibrary(owner: string, library: Library) {
  const client = supabase;
  if (!client) throw new Error('Cloud unavailable');
  const scoped = <T extends object>(row: T) => ({ ...row, owner_id: owner });
  function check(result: {error: {message: string} | null}) {
    if (result.error) throw new Error(result.error.message);
  }
  if (library.profile) check(await client.from('profiles').upsert(scoped(library.profile)));
  const categoryIds = new Map<string,string>();
  for (const name of new Set(library.links.map(link => link.category))) {
    if (!name) continue;
    const result = await client.from('categories').upsert(scoped({name}), {onConflict:'owner_id,name'}).select('id').single();
    if (result.error) throw result.error;
    categoryIds.set(name,result.data.id);
  }
  if (library.links.length) check(await client.from('links').upsert(library.links.map(({category,...row}) => scoped({...row, category_id: category ? categoryIds.get(category) : null}))));
  if (library.notes.length) check(await client.from('notes').upsert(library.notes.map(scoped)));
  if (library.folders.length) check(await client.from('folders').upsert(library.folders.map(scoped)));
  const tagIds = new Map<string,string>();
  for (const name of new Set(library.tags.map(tag => tag.name))) {
    const result = await client.from('tags').upsert(scoped({name}), {onConflict:'owner_id,name'}).select('id').single();
    if (result.error) throw result.error;
    tagIds.set(name,result.data.id);
  }
  if (library.tags.length) check(await client.from('link_tags').upsert(library.tags.map(({name,...row}) => scoped({...row,tag_id:tagIds.get(name)!}))));
  for (const preview of library.previews) check(await client.from('link_previews').upsert(scoped(preview)));
  if (library.folderLinks.length) check(await client.from('folder_links').upsert(library.folderLinks.map(scoped)));
  if (library.folderNotes.length) check(await client.from('folder_notes').upsert(library.folderNotes.map(scoped)));
}
