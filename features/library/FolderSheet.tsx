import { useRef, useState } from 'react';
import { Text } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Field } from '../../components/Field';
import { ChoiceRow } from '../../components/ChoiceRow';
import { Button } from '../../components/Button';
import { colors, typography } from '../../lib/theme/tokens';
import { useLibrary } from '../capture/LibraryProvider';
import { domainFor } from '../capture/links';
import type { Folder } from './models';

export function FolderSheet({ folder, onClose }: { folder?: Folder; onClose: () => void }) {
  const { links, notes, repository, refresh } = useLibrary();
  const [name, setName] = useState('');
  const [linkIds, setLinkIds] = useState(folder?.linkIds ?? []);
  const [noteIds, setNoteIds] = useState(folder?.noteIds ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  const toggle = (ids: string[], id: string) => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];
  async function save() {
    if (running.current) return;
    running.current = true; setBusy(true); setError(null);
    try {
      if (folder) await repository.setFolderItems(folder.id, linkIds, noteIds);
      else await repository.createFolder(name);
      await refresh(); onClose();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't save this folder. Try again."); }
    finally { running.current = false; setBusy(false); }
  }
  return <Sheet title={folder ? `Add items to ${folder.name}` : 'New folder'} onClose={() => { if (!busy) onClose(); }}>
    {folder ? <>
      <Text style={[typography.metadata, { color: colors.text.muted }]}>Folders can contain links from any category and private notes.</Text>
      {links.map(link => <ChoiceRow key={link.id} label={link.title || domainFor(link.url)} selected={linkIds.includes(link.id)} onPress={() => setLinkIds(toggle(linkIds, link.id))} />)}
      {notes.map(note => <ChoiceRow key={note.id} label={note.title} privateItem selected={noteIds.includes(note.id)} onPress={() => setNoteIds(toggle(noteIds, note.id))} />)}
      {!links.length && !notes.length && <Text style={[typography.body, { color: colors.text.muted }]}>Save a link or create a note first.</Text>}
    </> : <Field label="Folder name" placeholder="Weekend ideas" value={name} onChangeText={setName} />}
    {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error}</Text>}
    <Button label={busy ? 'Saving…' : folder ? 'Save folder items' : 'Create folder'} onPress={() => void save()} disabled={busy || (!folder && !name.trim())} />
  </Sheet>;
}
