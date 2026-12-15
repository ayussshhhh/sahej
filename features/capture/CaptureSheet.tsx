import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { ModalFrame } from '../../components/ModalFrame';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { ScreenHeading } from '../../components/ScreenHeading';
import { Sheet } from '../../components/Sheet';
import { CategorySelect } from './CategorySelect';
import { FolderSelect } from './FolderSelect';
import { colors, typography } from '../../lib/theme/tokens';
import { useLibrary } from './LibraryProvider';
import { domainFor, extractLink, type CaptureSource, type SavedLink } from './links';
import { DuplicateLinkError } from './duplicates';

type Props = { source: CaptureSource; initialUrl?: string; initialSaved?: SavedLink; onClose: () => void; onCaptured?: () => void };

export function CaptureSheet({ source, initialUrl = '', initialSaved, onClose, onCaptured }: Props) {
  const { repository, refresh, folders = [], links = [] } = useLibrary();
  const insets = useSafeAreaInsets();
  const [url, setUrl] = useState(initialUrl);
  const [saved, setSaved] = useState(initialSaved);
  const [title, setTitle] = useState(initialSaved?.title ?? '');
  const [category, setCategory] = useState(initialSaved?.category ?? '');
  const [tags, setTags] = useState(initialSaved?.tags.join(', ') ?? '');
  const [consentNeeded, setConsentNeeded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [folderBusy, setFolderBusy] = useState(false);
  const folderWorking = useRef(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [folderIds, setFolderIds] = useState(() => folders.filter(folder => initialSaved && folder.linkIds.includes(initialSaved.id)).map(folder => folder.id));
  const originalFolderIds = folders.filter(folder => initialSaved && folder.linkIds.includes(initialSaved.id)).map(folder => folder.id);
  const running = useRef(false);
  const [duplicate, setDuplicate] = useState<SavedLink | null>(null);
  const [editingDuplicate, setEditingDuplicate] = useState(false);
  const dirty = title !== (initialSaved?.title ?? '') || category !== (initialSaved?.category ?? '') || tags !== (initialSaved?.tags.join(', ') ?? '') || [...folderIds].sort().join(',') !== originalFolderIds.sort().join(',');

  useEffect(() => {
    if (source !== 'share' || saved || !url.trim()) return;
    try { extractLink(url); } catch { return; }
    let active = true;
    void repository.findDuplicateLink(url).then(existing => { if (active && !running.current) setDuplicate(existing); }).catch(() => {
      // Saving performs the same check transactionally; a read failure never allows an unchecked write.
    });
    return () => { active = false; };
  }, [repository, source, saved, url]);

  function close() {
    if (busy || folderWorking.current) return;
    if (confirmDelete || confirmDiscard) { setConfirmDelete(false); setConfirmDiscard(false); return; }
    if (saved && dirty) {
      setConfirmDiscard(true);
    } else onClose();
  }

  async function capture(grant = false) {
    if (running.current || saved) return;
    running.current = true; setBusy(true); setError(null);
    try {
      const validUrl = extractLink(url);
      if (grant) await repository.setPermission('offline-capture', source, 'granted');
      if (await repository.getPermission('offline-capture', source) !== 'granted') {
        setConsentNeeded(true); return;
      }
      const link = await repository.saveLink(validUrl, source);
      setSaved(link); setConsentNeeded(false);
      // A committed raw save consumes the delivery before optional organization.
      onCaptured?.();
      await refresh();
    } catch (cause) {
      if (cause instanceof DuplicateLinkError) { setDuplicate(cause.link); setConsentNeeded(false); }
      else setError(cause instanceof Error ? cause.message : "Couldn't save this link. Try again.");
    } finally { running.current = false; setBusy(false); }
  }

  async function deny() {
    if (running.current) return;
    running.current = true; setBusy(true);
    try { await repository.setPermission('offline-capture', source, 'denied'); onClose(); }
    catch { setError("Couldn't record your choice. Try again."); }
    finally { running.current = false; setBusy(false); }
  }

  async function saveDetails() {
    if (!saved || running.current || folderWorking.current) return;
    running.current = true; setBusy(true); setError(null);
    try {
      await repository.updateDetails(saved.id, { title, category, tags: tags.split(','), folderIds });
      await refresh(); onClose();
    } catch { setError("Your link is saved, but the details couldn't be saved. Try again."); }
    finally { running.current = false; setBusy(false); }
  }

  async function deleteLink() {
    if (!saved || running.current || folderWorking.current) return;
    running.current = true; setBusy(true); setError(null);
    try { await repository.deleteLink(saved.id); await refresh(); onClose(); }
    catch { setError("Couldn't delete this link. It is still saved; try again."); }
    finally { running.current = false; setBusy(false); }
  }

  if (duplicate && editingDuplicate) return <CaptureSheet key={duplicate.id} source={source} initialSaved={duplicate} onClose={onClose} />;
  if (duplicate) return <Sheet title="Already saved" onClose={() => setDuplicate(null)}>
    <Text accessibilityRole="alert" style={[typography.body, { color: colors.text.primary }]}>This link has already been saved. Your existing details and folders are unchanged.</Text>
    {!!duplicate.title && <Text style={[typography.linkTitle, { color: colors.text.primary }]}>{duplicate.title}</Text>}
    <Text selectable style={[typography.metadata, { color: colors.text.muted }]}>{duplicate.url}</Text>
    <Button label="View saved link" onPress={() => setEditingDuplicate(true)} />
    <Button label="Use a different link" secondary onPress={() => { setDuplicate(null); setUrl(''); setError(null); }} />
    <Button label="Done" secondary onPress={onClose} />
  </Sheet>;
  return <ModalFrame label="link saving" onClose={close}>
        <View style={{ width: 38, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginTop: 10 }} />
        <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingBottom: Math.max(insets.bottom, 20), gap: 20 }}>
          <ScreenHeading>{confirmDelete ? 'Delete this link?' : confirmDiscard ? 'Discard unsaved details?' : saved ? 'Link details' : 'Save a link'}</ScreenHeading>
          {confirmDelete ? <Text style={[typography.body, { color: colors.text.muted }]}>This permanently removes this link and its folder memberships from this device. Your other saves, folders, and notes stay.</Text> : confirmDiscard ? <Text style={[typography.body, { color: colors.text.muted }]}>Your saved link will stay on this device.</Text> : saved ? <>
            <Text accessibilityLiveRegion="polite" style={[typography.body, { color: colors.text.primary }]}>Saved on this device</Text>
            <Text selectable style={[typography.metadata, { color: colors.text.muted }]}>{domainFor(saved.url)}{'\n'}{saved.url}</Text>
            <Field label="Title (optional)" value={title} onChangeText={setTitle} placeholder="Give this link a name" />
            <CategorySelect value={category} onChange={setCategory} legacy={links.map(link => link.category).filter((value): value is string => !!value)} />
            <Field label="Tags (comma separated, optional)" value={tags} onChangeText={setTags} placeholder="Japan, architecture" />
            <Text style={[typography.metadata, { color: colors.text.muted }]}>Tags are stored in lowercase.</Text>
            <FolderSelect folders={folders} selected={folderIds} onChange={setFolderIds} onBusyChange={value => { folderWorking.current = value; setFolderBusy(value); }} onCreate={async name => {
              const id = await repository.createFolder(name);
              await refresh();
              return { id, name, linkIds: [], noteIds: [] };
            }} />
            <Text style={[typography.metadata, { color: colors.text.muted }]}>Without a category, this link stays unresolved. You can organize it later.</Text>
          </> : consentNeeded ? <>
            <Text style={[typography.body, { color: colors.text.primary }]}>Allow {source === 'share' ? 'shared links' : 'links you enter'} to be saved on this device?</Text>
            <Text style={[typography.body, { color: colors.text.muted }]}>Sahej will store the link locally. This does not allow fetching its contents, uploading it, AI processing, or sharing it with anyone.</Text>
          </> : <Field label="Link" autoCapitalize="none" autoCorrect={false} keyboardType="url" value={url} onChangeText={setUrl} placeholder="https://example.com" />}
          {error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error}</Text>}
          {confirmDelete ? <>
            <Button label={busy ? 'Deleting…' : 'Delete permanently'} onPress={() => void deleteLink()} disabled={busy} />
            <Button label="Keep link" secondary onPress={() => setConfirmDelete(false)} disabled={busy} />
          </> : confirmDiscard ? <>
            <Button label="Keep editing" onPress={() => setConfirmDiscard(false)} />
            <Button label="Discard edits" secondary onPress={onClose} />
          </> : saved ? <>
            <Button label={busy ? 'Saving…' : 'Save details'} onPress={() => void saveDetails()} disabled={busy || folderBusy} />
            <Button label="Later" secondary onPress={close} disabled={busy || folderBusy} />
            <Button label="Delete link" secondary onPress={() => { setError(null); setConfirmDelete(true); }} disabled={busy || folderBusy} />
          </> : consentNeeded ? <>
            <Button label={busy ? 'Saving…' : 'Allow and save'} onPress={() => void capture(true)} disabled={busy} />
            <Button label="Not now" secondary onPress={() => void deny()} disabled={busy} />
          </> : <>
            <Button label={busy ? 'Saving…' : 'Save link'} onPress={() => void capture()} disabled={busy || !url.trim()} />
            <Button label="Cancel" secondary onPress={close} disabled={busy} />
          </>}
        </ScrollView>
  </ModalFrame>;
}
