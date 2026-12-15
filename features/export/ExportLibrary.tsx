import { useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { openDatabaseAsync } from 'expo-sqlite';
import { Button } from '../../components/Button';
import { Sheet } from '../../components/Sheet';
import { useLibrary } from '../capture/LibraryProvider';
import { EXPORT_FORMATS, formatExport, type ExportFormat } from './formats';
import { populateExportDatabase } from './sqliteExport';
import { saveExport } from './saveExport';
import { colors, typography } from '../../lib/theme/tokens';

export function ExportLibrary() {
  const { repository } = useLibrary();
  const [selected, setSelected] = useState<ExportFormat | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const running = useRef(false);
  async function download() {
    if (running.current || !selected) return;
    running.current = true; setBusy(true); setMessage(null);
    try {
      const snapshot = await repository.exportLinks();
      const format = EXPORT_FORMATS.find(item => item.id === selected)!;
      let output: string | Uint8Array;
      if (selected === 'sqlite') {
        const db = await openDatabaseAsync(':memory:', { useNewConnection: true });
        try { await populateExportDatabase(db, snapshot); output = await db.serializeAsync(); } finally { await db.closeAsync(); }
      } else output = formatExport(snapshot, selected);
      await saveExport(output, `sahej-links-${Date.now()}.${selected}`, format.mime, format.uti);
      setSelected(null); setMessage(Platform.OS === 'web' ? 'Download requested. Check your browser downloads.' : 'Export prepared. The device save dialog has closed.');
    } catch { setMessage('Couldn’t export your links. Your saved data is unchanged. Try again.'); }
    finally { running.current = false; setBusy(false); }
  }
  return <View style={{ gap: 12 }}><Button label="Export data" onPress={() => { setSelected('json'); setMessage(null); }} />
    {message && !selected && <Text accessibilityLiveRegion="polite" style={[typography.metadata, { color: colors.text.muted }]}>{message}</Text>}
    {selected && <Sheet title="Export data" onClose={() => { if (!running.current) setSelected(null); }}>
      <Text style={[typography.body, { color: colors.text.primary }]}>Export all saved links with categories, tags and folder memberships. Private notes, pictures, preview images, permissions and sign-in details are excluded.</Text>
      <Text style={[typography.metadata, { color: colors.text.muted }]}>Links and folder names can contain personal information. Keep the downloaded file somewhere private. This does not enable cloud sync or change any permissions.</Text>
      <View style={{ gap: 8 }}>{EXPORT_FORMATS.map(format => <Button key={format.id} label={`${selected === format.id ? '✓ ' : ''}${format.label}`} secondary={selected !== format.id} disabled={busy} onPress={() => setSelected(format.id)} />)}</View>
      <Text style={[typography.metadata, { color: colors.text.muted }]}>{selected === 'html' ? 'Import bookmarks into a browser. Categories remain available in JSON, CSV and SQLite.' : selected === 'sqlite' ? 'Portable link-only SQLite database, not a full app backup. Restore/import is not implemented.' : selected === 'csv' ? 'Spreadsheet-friendly rows. Tags and folder names use JSON arrays within their cells.' : 'Structured links and folders, with stable IDs and dates.'}</Text>
      {message && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>{message}</Text>}
      <Button label={busy ? 'Preparing export…' : Platform.OS === 'web' ? 'Download export' : 'Save export to file'} disabled={busy} onPress={() => void download()} />
    </Sheet>}
  </View>;
}
