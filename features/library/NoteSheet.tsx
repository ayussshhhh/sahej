import { Lock } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Field } from '../../components/Field';
import { Button } from '../../components/Button';
import { colors, typography } from '../../lib/theme/tokens';
import { useLibrary } from '../capture/LibraryProvider';
import type { PersonalNote } from './models';

export function NoteSheet({ note, onClose }: { note?: PersonalNote; onClose: () => void }) {
  const { repository, refresh } = useLibrary();
  const [title, setTitle] = useState(note?.title ?? '');
  const [body, setBody] = useState(note?.body ?? '');
  const [consent, setConsent] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  function close() {
    if (busy) return;
    if (discard) { setDiscard(false); return; }
    if (title !== (note?.title ?? '') || body !== (note?.body ?? '')) setDiscard(true);
    else onClose();
  }
  async function save(grant = false) {
    if (running.current) return;
    running.current = true; setBusy(true); setError(null);
    try {
      if (grant) await repository.setPermission('offline-capture', 'note', 'granted');
      if (!note && await repository.getPermission('offline-capture', 'note') !== 'granted') { setConsent(true); return; }
      await repository.saveNote({ id: note?.id, title, body }); await refresh(); onClose();
    } catch { setError("Couldn't save this note. Your text is still here; try again."); }
    finally { running.current = false; setBusy(false); }
  }
  async function deny() {
    if (running.current) return;
    running.current = true; setBusy(true);
    try { await repository.setPermission('offline-capture', 'note', 'denied'); setConsent(false); }
    catch { setError("Couldn't record your choice. Try again."); }
    finally { running.current = false; setBusy(false); }
  }
  return <Sheet title={discard ? 'Discard this draft?' : note ? 'Edit note' : 'New note'} onClose={close}>
    {discard ? <>
      <Text style={[typography.body, { color: colors.text.muted }]}>Your unsaved changes will be discarded.</Text>
      <Button label="Keep editing" onPress={() => setDiscard(false)} /><Button label="Discard draft" secondary onPress={onClose} />
    </> : <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Lock size={16} color={colors.text.muted} /><Text style={[typography.metadata, { color: colors.text.muted }]}>Private · visible only to you</Text></View>
      <Field label="Note title" value={title} onChangeText={setTitle} placeholder="A thought to keep" />
      <Field label="Note" value={body} onChangeText={setBody} placeholder="Write something…" multiline numberOfLines={6} />
      {consent && <Text style={[typography.body, { color: colors.text.primary }]}>Allow notes to be saved on this device? This grants no online, AI, or sharing access.</Text>}
      {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error}</Text>}
      <Button label={busy ? 'Saving…' : consent ? 'Allow and save note' : 'Save note'} onPress={() => void save(consent)} disabled={busy || (!title.trim() && !body.trim())} />
      {consent && <Button label="Not now" secondary onPress={() => void deny()} disabled={busy} />}
    </>}
  </Sheet>;
}
