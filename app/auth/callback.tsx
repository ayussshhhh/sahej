import { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../lib/auth/client';
import { authCallbackCode } from '../../lib/auth/callback';
import { Button } from '../../components/Button';
import { colors, typography } from '../../lib/theme/tokens';
import { useAuth } from '../../features/auth/AuthProvider';

export default function AuthCallbackScreen() {
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  useEffect(() => {
    // The in-flight native browser session exchanges its own callback exactly once.
    if (Platform.OS !== 'web') { if (auth.session) router.replace('/settings'); return; }
    if (started.current) return; started.current = true;
    async function complete() {
      try {
        if (Platform.OS !== 'web' || !supabase) throw new Error('Open sign-in from the app to continue.');
        const code = authCallbackCode(window.location.href, `${window.location.origin}/auth/callback`);
        const flowId = new URL(window.location.href).searchParams.get('sb_flow_id');
        // Remove OAuth parameters before any further navigation or rendering.
        window.history.replaceState({}, '', '/auth/callback');
        const result = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
        if (result.error || !result.data.session) throw new Error('Sign-in could not be completed. Return to Settings and try again.');
        router.replace('/settings');
      } catch (cause) { if (Platform.OS === 'web') window.history.replaceState({}, '', '/auth/callback'); setError(cause instanceof Error ? cause.message : 'Couldn’t complete sign-in.'); }
    }
    void complete();
  }, [auth.session]);
  const message = error || (Platform.OS !== 'web' && !auth.busy && !auth.session ? auth.error || 'Start Google sign-in from Settings to continue.' : null);
  return <View style={{ flex: 1, backgroundColor: colors.canvas, justifyContent: 'center', padding: 24, gap: 20 }}><Text accessibilityRole={message ? 'alert' : undefined} style={[typography.body, { color: message ? colors.error : colors.text.primary }]}>{message || 'Finishing Google sign-in…'}</Text>{message && <Button label="Back to Settings" onPress={() => router.replace('/settings')} />}</View>;
}
