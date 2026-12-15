import { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Field } from '../../components/Field';
import { Button } from '../../components/Button';
import { ChoiceRow } from '../../components/ChoiceRow';
import { FolderIcon } from '../../components/FolderIcon';
import { FOLDER_ICONS } from './folderIcons';
import type { Folder } from './models';
import { useLibrary } from '../capture/LibraryProvider';
import { colors, typography } from '../../lib/theme/tokens';

export function FolderEditor({ folder, onClose }: { folder: Folder; onClose: () => void }) {
  const { repository, refresh } = useLibrary();
  const [name, setName] = useState(folder.name);
  const [icon, setIcon] = useState(folder.icon || 'folder');
  const [confirm, setConfirm] = useState(false);
  const [deleteItems, setDeleteItems] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  async function save(remove = false) {
    if (running.current) return;
    running.current = true; setBusy(true); setError(null);
    try {
      if (remove) {
        if (deleteItems) await repository.deleteFolder(folder.id, true, { linkIds: folder.linkIds, noteIds: folder.noteIds });
        else await repository.deleteFolder(folder.id);
      } else await repository.updateFolder(folder.id, { name, icon });
      await refresh(); onClose();
    }
    catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Couldn’t update this folder. Try again.');
      // Reload memberships so closing/reopening after a stale confirmation shows the new set.
      await refresh();
    }
    finally { running.current = false; setBusy(false); }
  }
  return <Sheet title={confirm ? 'Delete folder?' : 'Edit folder'} onClose={() => {
    if (running.current) return;
    if (confirm) { setConfirm(false); setDeleteItems(false); setError(null); }
    else onClose();
  }}>
    {confirm ? <><Text style={[typography.body, { color: colors.text.primary }]}>Delete “{folder.name}”? By default, its links and private notes will stay saved in your library.</Text><ChoiceRow label="Also permanently delete the saved items" selected={deleteItems} disabled={busy} onPress={() => setDeleteItems(value => !value)} />
      {deleteItems && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>This also deletes {folder.linkIds.length} links and {folder.noteIds.length} private notes from your library and every other folder containing them. This cannot be undone.</Text>}
      <Button label="Keep folder" secondary disabled={busy} onPress={() => { setConfirm(false); setDeleteItems(false); }} /><Button label={busy ? 'Deleting…' : deleteItems ? 'Delete folder and saved items' : 'Delete folder permanently'} disabled={busy} onPress={() => void save(true)} /></> : <>
      <Field label="Folder name" value={name} onChangeText={setName} editable={!busy} maxLength={120} />
      <Text style={[typography.metadata, { color: colors.text.muted }]}>Folder icon</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{FOLDER_ICONS.map(value => <Pressable key={value} accessibilityRole="radio" accessibilityLabel={`${value} folder icon`} accessibilityState={{ checked: icon === value, disabled: busy }} disabled={busy} onPress={() => setIcon(value)} style={{ minWidth: 56, minHeight: 56, borderRadius: 18, borderWidth: 1, borderColor: icon === value ? colors.text.primary : colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}><FolderIcon name={value} size={23} /></Pressable>)}</View>
      <Button label={busy ? 'Saving…' : 'Save folder'} disabled={busy || !name.trim()} onPress={() => void save()} /><Button label="Delete folder" secondary disabled={busy} onPress={() => setConfirm(true)} />
    </>}
    {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error}</Text>}
  </Sheet>;
}
