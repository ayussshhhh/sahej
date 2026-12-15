import { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { ChoiceRow } from '../../components/ChoiceRow';
import type { Folder } from '../library/models';
import { colors, typography } from '../../lib/theme/tokens';

type Props = {
  folders: Folder[];
  selected: string[];
  onChange: (ids: string[]) => void;
  onCreate: (name: string) => Promise<Folder>;
  onBusyChange: (busy: boolean) => void;
};

export function FolderSelect({ folders, selected, onChange, onCreate, onBusyChange }: Props) {
  const [query, setQuery] = useState('');
  const [created, setCreated] = useState<Folder[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);
  const running = useRef(false);
  const all = [...folders, ...created.filter(folder => !folders.some(existing => existing.id === folder.id))];
  const search = query.trim().toLowerCase();
  const visible = all.filter(folder => folder.name.toLowerCase().includes(search));
  const exact = all.some(folder => folder.name.toLowerCase() === search);

  async function create() {
    if (!query.trim() || exact || running.current) return;
    running.current = true; setBusy(true); onBusyChange(true); setError(null);
    try {
      const folder = await onCreate(query.trim());
      setCreated(previous => [...previous, folder]);
      onChange([...new Set([...selected, folder.id])]);
      setQuery(''); setNotice(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't create this folder. Try again."); }
    finally { running.current = false; setBusy(false); onBusyChange(false); }
  }

  return <View style={{ gap: 10 }}>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Folders (optional)</Text>
    {!!selected.length && <Text style={[typography.metadata, { color: colors.text.primary }]}>Selected: {all.filter(folder => selected.includes(folder.id)).map(folder => folder.name).join(', ')}</Text>}
    <Field label="Search or create a folder" value={query} onChangeText={setQuery} placeholder="Find or name a folder" editable={!busy} />
    <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={{ maxHeight: 210 }}>
      {visible.map(folder => <ChoiceRow key={folder.id} label={folder.name} selected={selected.includes(folder.id)} disabled={busy}
        onPress={() => onChange(selected.includes(folder.id) ? selected.filter(id => id !== folder.id) : [...selected, folder.id])} />)}
    </ScrollView>
    {!visible.length && <Text style={[typography.metadata, { color: colors.text.muted }]}>{all.length ? 'No folders match this name.' : 'Type a name to create your first folder.'}</Text>}
    {!!search && !exact && <Button label={busy ? 'Creating folder…' : `Create folder "${query.trim()}"`} secondary disabled={busy} onPress={() => void create()} />}
    {notice && <Text accessibilityLiveRegion="polite" style={[typography.metadata, { color: colors.text.muted }]}>Folder created and selected. Save details to add this link.</Text>}
    {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error}</Text>}
  </View>;
}
