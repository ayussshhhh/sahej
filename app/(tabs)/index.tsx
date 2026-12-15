import { useCallback, useState } from 'react';
import { router, useFocusEffect, useIsFocused, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Bookmark, FolderOpen, Menu } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppLayout } from '../../lib/theme/layout';
import { PageHeader } from '../../components/PageHeader';
import { CategoryIcon } from '../../components/CategoryIcon';
import { LinkCard } from '../../components/LinkCard';
import { NoteCard } from '../../components/NoteCard';
import { CaptureSheet } from '../../features/capture/CaptureSheet';
import { useLibrary } from '../../features/capture/LibraryProvider';
import { CATEGORIES } from '../../features/capture/categories';
import type { SavedLink } from '../../features/capture/links';
import type { Folder, PersonalNote } from '../../features/library/models';
import { HomeToolbar } from '../../features/library/HomeToolbar';
import { FolderGrid } from '../../features/library/FolderGrid';
import { FolderSheet } from '../../features/library/FolderSheet';
import { NoteSheet } from '../../features/library/NoteSheet';
import { LinkPreview } from '../../features/library/LinkPreview';
import { colors, typography } from '../../lib/theme/tokens';
import { HomeDrawer } from '../../features/navigation/HomeDrawer';
import { DrawerSwipeArea } from '../../features/navigation/DrawerSwipeArea';
import { FolderEditor } from '../../features/library/FolderEditor';
import { detectPlatform, type PlatformId } from '../../features/capture/platforms';

type Panel = { kind: 'capture'; link?: SavedLink } | { kind: 'preview'; link: SavedLink } | { kind: 'note'; note?: PersonalNote } | { kind: 'folder'; folder?: Folder } | { kind: 'folder-edit'; folder: Folder };

export default function HomeScreen() {
  const focused = useIsFocused();
  const { links, previews = {}, folders = [], notes = [], error, refresh } = useLibrary();
  const params = useLocalSearchParams<{ folder?: string }>();
  const [tab, setTab] = useState<'Saved' | 'Folders'>('Saved');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [platform, setPlatform] = useState<PlatformId | 'all'>('all');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [drawer, setDrawer] = useState(false);
  const { columns, cardWidth, navHeight } = useAppLayout();
  useFocusEffect(useCallback(() => { if (params.folder) { setTab('Folders'); setActiveFolderId(params.folder); } }, [params.folder, setTab, setActiveFolderId]));
  const wide = columns === 1;
  const activeFolder = folders.find(folder => folder.id === activeFolderId);
  const categories = [...new Set([...CATEGORIES, ...links.map(link => link.category).filter((value): value is string => !!value)])];
  const filters = [{ id: 'all', label: 'All', count: links.length + notes.length }, { id: 'unresolved', label: 'Unresolved', count: links.filter(link => !link.category).length }, ...categories.map(name => ({ id: `category:${name}`, label: name, count: links.filter(link => link.category === name).length })), { id: 'notes', label: 'Notes', count: notes.length }];
  const search = query.trim().toLowerCase();
  const platforms = [...new Map(links.map(link => { const source = detectPlatform(link.url); return [source.id, source]; })).values()];
  const visibleLinks = links.filter(link => tab === 'Folders' ? !!activeFolder?.linkIds.includes(link.id) : filter === 'all' || (filter === 'unresolved' ? !link.category : `category:${link.category}` === filter))
    .filter(link => platform === 'all' || detectPlatform(link.url).id === platform)
    .filter(link => [link.url, link.title, link.category, detectPlatform(link.url).name, ...link.tags].filter(Boolean).join(' ').toLowerCase().includes(search));
  const visibleNotes = notes.filter(() => platform === 'all').filter(note => tab === 'Folders' ? !!activeFolder?.noteIds.includes(note.id) : ['all', 'notes'].includes(filter))
    .filter(note => note.title.toLowerCase().includes(search));
  if (!focused) return null;
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.canvas }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingTop: 8, paddingBottom: navHeight + 150 }}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 10 }}>
        <PageHeader title="Sahej" leading={<Pressable accessibilityRole="button" accessibilityLabel="Open menu" onPress={() => setDrawer(true)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Menu size={24} color={colors.text.primary} /></Pressable>} />
        <Text accessibilityLiveRegion="polite" style={[typography.metadata, { color: colors.text.muted, marginTop: 3 }]}>{links.length} {links.length === 1 ? 'link' : 'links'} · {notes.length} private {notes.length === 1 ? 'note' : 'notes'}</Text>
      </View>
      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginTop: 6, flexShrink: 0, backgroundColor: colors.surface, borderRadius: 30, padding: 5 }}>
        {(['Saved', 'Folders'] as const).map(name => <Pressable key={name} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{ selected: tab === name }}
          onPress={() => { router.setParams({ folder: undefined }); setTab(name); setActiveFolderId(null); setQuery(''); setPlatform('all'); }} style={{ flex: 1, minHeight: 48, borderRadius: 26, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === name ? colors.selected : 'transparent' }}>
          {name === 'Saved' ? <Bookmark size={15} color={colors.text.muted} /> : <FolderOpen size={15} color={colors.text.muted} />}
          <Text style={[typography.button, { color: tab === name ? colors.text.primary : colors.text.muted }]}>{name}</Text>
        </Pressable>)}
      </View>
      {tab === 'Saved' && <ScrollView horizontal style={{ flexGrow: 0, flexShrink: 0, minHeight: 64 }} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 16 }}>
        {filters.map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`${item.id.startsWith('category:') && ['All', 'Notes', 'Unresolved'].includes(item.label) ? 'Category ' : ''}${item.label} ${item.count}`} accessibilityState={{ selected: filter === item.id }} onPress={() => setFilter(item.id)}
          style={{ minHeight: 48, borderRadius: 24, paddingHorizontal: 14, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: filter === item.id ? colors.text.primary : colors.border, backgroundColor: filter === item.id ? colors.surface : 'transparent' }}>
          <CategoryIcon name={item.label} color={filter === item.id ? colors.text.primary : colors.text.muted} />
          <Text style={[typography.metadata, { color: filter === item.id ? colors.text.primary : colors.text.muted }]}>{item.label} {item.count}</Text>
        </Pressable>)}
      </ScrollView>}
      {(tab === 'Saved' || !!activeFolder) && (!!platforms.length || platform !== 'all') && <ScrollView horizontal style={{ flexGrow: 0, flexShrink: 0, minHeight: 64 }} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12, paddingBottom: 14 }}>
        {[{ id: 'all' as const, name: 'All platforms' }, ...platforms.map(source => ({ ...source, name: source.id === 'web' ? 'Web' : source.name }))].map(source => <Pressable key={source.id} accessibilityRole="button" accessibilityLabel={`Platform ${source.name}`} accessibilityState={{ selected: platform === source.id }} onPress={() => setPlatform(source.id)} style={{ minHeight: 48, borderRadius: 24, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: platform === source.id ? colors.selected : colors.surface }}><Text style={[typography.metadata, { color: colors.text.primary }]}>{source.name} {source.id === 'all' ? links.length : links.filter(link => detectPlatform(link.url).id === source.id).length}</Text></Pressable>)}
      </ScrollView>}
      <DrawerSwipeArea onOpen={() => setDrawer(true)}><View style={{ paddingHorizontal: 20, paddingTop: tab === 'Folders' ? 18 : 0, flexGrow: 1 }}>
        {error && <Pressable accessibilityRole="button" onPress={() => void refresh()} style={{ minHeight: 48 }}><Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{error} Tap to retry.</Text></Pressable>}
        {tab === 'Folders' && !activeFolder ? <FolderGrid folders={folders.filter(folder => folder.name.toLowerCase().includes(search))} onOpen={setActiveFolderId} onCreate={() => setPanel({ kind: 'folder' })} onEdit={folder => setPanel({ kind: 'folder-edit', folder })} wide={wide} cardWidth={cardWidth} /> : <>
          {activeFolder && <View style={{ gap: 8, marginBottom: 20 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back to folders" onPress={() => { router.setParams({ folder: undefined }); setActiveFolderId(null); setQuery(''); setPlatform('all'); }} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}><ArrowLeft size={18} color={colors.text.muted} /><Text style={[typography.metadata, { color: colors.text.muted }]}>Folders</Text></Pressable>
            <Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>{activeFolder.name}</Text>
            <Pressable accessibilityRole="button" onPress={() => setPanel({ kind: 'folder', folder: activeFolder })} style={{ minHeight: 48, justifyContent: 'center' }}><Text style={[typography.button, { color: colors.text.primary }]}>Add or remove items</Text></Pressable>
          </View>}
          {visibleLinks.length || visibleNotes.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>
            {visibleLinks.map(link => <LinkCard key={link.id} link={link} metadata={previews[link.id]} wide={wide} cardWidth={cardWidth} onPress={() => setPanel({ kind: 'capture', link })} onPreview={() => setPanel({ kind: 'preview', link })} />)}
            {visibleNotes.map(note => <NoteCard key={note.id} note={note} wide={wide} cardWidth={cardWidth} onPress={() => setPanel({ kind: 'note', note })} />)}
          </View> : <View style={{ paddingVertical: 48, alignItems: 'center', gap: 16 }}>
            <Bookmark size={32} color={colors.text.muted} />
            <Text style={[typography.sectionHeading, { color: colors.text.primary, textAlign: 'center' }]}>{activeFolder ? 'An empty folder, for now' : links.length || notes.length ? 'No matching saves' : 'Your saves start here'}</Text>
            <Text style={[typography.body, { color: colors.text.muted, textAlign: 'center', maxWidth: 280 }]}>{activeFolder ? 'Add items from your saved links and private notes.' : 'Save a link or write a note using the controls below.'}</Text>
          </View>}
        </>}
      </View></DrawerSwipeArea>
    </ScrollView>
    <HomeToolbar query={query} onQuery={setQuery} placeholder={tab === 'Folders' && !activeFolder ? 'Search folders…' : 'Search your saves…'} onAdd={() => setPanel({ kind: 'capture' })} onNote={() => setPanel({ kind: 'note' })} />
    {panel?.kind === 'capture' && <CaptureSheet source="manual" initialSaved={panel.link} onClose={() => setPanel(null)} />}
    {panel?.kind === 'preview' && <LinkPreview link={panel.link} onClose={() => setPanel(null)} onEdit={() => setPanel({ kind: 'capture', link: panel.link })} />}
    {panel?.kind === 'folder' && <FolderSheet folder={panel.folder} onClose={() => setPanel(null)} />}
    {panel?.kind === 'folder-edit' && <FolderEditor folder={panel.folder} onClose={() => setPanel(null)} />}
    {panel?.kind === 'note' && <NoteSheet note={panel.note} onClose={() => setPanel(null)} />}
    {drawer && <HomeDrawer onClose={() => setDrawer(false)} onSelect={destination => {
      if (destination === 'Settings') { router.push('/settings'); return; }
      router.setParams({ folder: undefined }); setActiveFolderId(null); setQuery('');
      setTab(destination === 'Folders' ? 'Folders' : 'Saved'); setFilter(destination === 'Notes' ? 'notes' : 'all');
    }} />}
  </SafeAreaView>;
}
