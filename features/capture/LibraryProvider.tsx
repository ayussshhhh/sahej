import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { createRepository, type LinkRepository } from '../../lib/db/repository';
import type { SavedLink } from './links';
import type { Folder, LocalProfile, PersonalNote } from '../library/models';
import type { LinkMetadata } from '../library/previewTypes';

type LibraryState = { links: SavedLink[]; previews: Record<string, LinkMetadata>; folders: Folder[]; notes: PersonalNote[]; profile: LocalProfile; repository: LinkRepository; refresh: () => Promise<void>; error: string | null };
const LibraryContext = createContext<LibraryState | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [repository] = useState(() => createRepository(db));
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [previews, setPreviews] = useState<Record<string, LinkMetadata>>({});
  const [folders, setFolders] = useState<Folder[]>([]);
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [profile, setProfile] = useState<LocalProfile>({ displayName: '', username: '' });
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    try {
      const [savedLinks, savedFolders, savedNotes, savedProfile, cached] = await Promise.all([repository.getLinks(), repository.getFolders(), repository.getNotes(), repository.getProfile(), repository.getPreviews()]);
      setPreviews(Object.fromEntries(cached.map(preview => [preview.linkId, preview])));
      setLinks(savedLinks); setFolders(savedFolders); setNotes(savedNotes); setProfile(savedProfile); setError(null);
    }
    catch { setError("Couldn't load saved links. Try again."); }
  }, [repository]);
  useEffect(() => { void refresh(); }, [refresh]);
  return <LibraryContext.Provider value={{ links, previews, folders, notes, profile, repository, refresh, error }}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryState {
  const state = useContext(LibraryContext);
  if (!state) throw new Error('LibraryProvider is required.');
  return state;
}
