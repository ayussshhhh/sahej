import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { useLibrary } from '../capture/LibraryProvider';
import { pickAvatar } from './pickAvatar';
import { colors, typography } from '../../lib/theme/tokens';

export function ProfilePhotoButton({ onSaved, onBusyChange, disabled = false }: { onSaved?: () => void; onBusyChange?: (busy: boolean) => void; disabled?: boolean }) {
  const { repository, refresh } = useLibrary();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  async function choose() {
    if (running.current || disabled) return;
    running.current = true; setBusy(true); onBusyChange?.(true); setError(null);
    try { const data = await pickAvatar(); if (data) { await repository.setAvatar(data); await refresh(); onSaved?.(); } }
    catch { setError('Couldn’t update your picture. Check photo access or choose another image. Your current picture is unchanged.'); }
    finally { running.current = false; setBusy(false); onBusyChange?.(false); }
  }
  return <View style={{ gap: 10 }}><Button label={busy ? 'Saving picture…' : 'Upload profile picture'} disabled={busy || disabled} onPress={() => void choose()} />
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Choose a photo to crop to a square. Stored on this device only.</Text>
    {error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>{error}</Text>}
  </View>;
}
