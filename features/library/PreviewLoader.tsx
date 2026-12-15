import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { useLibrary } from '../capture/LibraryProvider';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../../lib/auth/client';
import type { SavedLink } from '../capture/links';
import { loadPreview } from './loadPreview';
import type { LinkMetadata } from './previewTypes';
import { colors, typography } from '../../lib/theme/tokens';

export function PreviewLoader({ link }: { link: SavedLink }) {
  const { repository, refresh } = useLibrary(); const auth = useAuth();
  const [consent, setConsent] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const running = useRef(false);
  async function load(grant = false) {
    if (running.current) return; running.current = true; setBusy(true); setError(null);
    try {
      if (!supabase || !auth.session) throw new Error('Sign in through Settings to load a website preview. Your link remains saved locally.');
      if (grant) await repository.setPermission('online-processing','link-previews','granted');
      if (await repository.getPermission('online-processing','link-previews') !== 'granted') { setConsent(true); return; }
      await loadPreview(link, repository, {
        allow: async () => { const result = await supabase!.from('permissions').upsert({ owner_id: auth.session!.user.id, operation: 'online-processing', scope: 'link-previews', grant_state: 'granted' }); if (result.error) throw new Error('Couldn’t record preview permission. No website was fetched.'); },
        fetch: async url => {
          const result = await supabase!.functions.invoke('link-preview', { body: { url } });
          const data: unknown = result.data;
          if (result.error || !data || typeof data !== 'object') throw new Error('Preview unavailable. Check the connection and preview-service deployment.');
          const field = (name: string) => name in data && typeof data[name as keyof typeof data] === 'string' ? String(data[name as keyof typeof data]) : null;
          const preview: Pick<LinkMetadata,'title'|'description'|'imageData'> = { title: field('title'), description: field('description'), imageData: field('imageData') };
          if (!preview.title && !preview.description && !preview.imageData) throw new Error('No preview is available for this source yet.');
          return preview;
        },
      });
      setConsent(false); await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Couldn’t load preview. Your saved link is unchanged.'); }
    finally { running.current = false; setBusy(false); }
  }
  return <View style={{ gap: 12 }}>{consent && <Text style={[typography.body, { color: colors.text.primary }]}>Allow online previews? This sends the link URL to your Supabase preview service and its source website. Eligible title, description and image are cached on this device. This grants no AI or sharing permission.</Text>}
    <Button label={busy ? 'Loading preview…' : consent ? 'Allow and load preview' : 'Load website preview'} disabled={busy} onPress={() => void load(consent)} />
    {consent && <Button label="Not now" secondary disabled={busy} onPress={() => { void repository.setPermission('online-processing','link-previews','denied').then(() => setConsent(false)).catch(() => setError('Couldn’t record your choice.')); }} />}
    {error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>{error}</Text>}
  </View>;
}
