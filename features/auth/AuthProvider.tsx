import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import type { Session } from '@supabase/supabase-js';
import { supabase, authConfigurationError } from '../../lib/auth/client';
import { authCallbackCode } from '../../lib/auth/callback';

WebBrowser.maybeCompleteAuthSession();
type AuthState = { configured: boolean; session: Session | null; busy: boolean; error: string | null; signIn: () => Promise<void>; signOut: () => Promise<void> };
const missing = async () => {};
const AuthContext = createContext<AuthState>({ configured: false, session: null, busy: false, error: null, signIn: missing, signOut: missing });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(authConfigurationError);
  const running = useRef(false);
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    void supabase.auth.getSession().then(({ data, error: cause }) => { if (alive) { setSession(data.session); if (cause) setError('Couldn’t restore your account session. Sign in again.'); } }).catch(() => { if (alive) setError('Couldn’t read the saved account session.'); });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => { if (alive) setSession(next); });
    const app = AppState.addEventListener('change', state => { if (state === 'active') supabase?.auth.startAutoRefresh(); else supabase?.auth.stopAutoRefresh(); });
    return () => { alive = false; data.subscription.unsubscribe(); app.remove(); supabase?.auth.stopAutoRefresh(); };
  }, []);
  async function signIn() {
    if (running.current) return;
    if (!supabase) { setError('Connect a Supabase project before signing in. Local saving remains available.'); return; }
    running.current = true; setBusy(true); setError(null);
    try {
      const redirectTo = Platform.OS === 'web' ? `${window.location.origin}/auth/callback` : 'sahej://auth/callback';
      const { data, error: cause } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true, scopes: 'openid email profile' } });
      if (cause || !data.url) throw new Error('Couldn’t start Google sign-in. Check your connection and try again.');
      if (Platform.OS === 'web') { window.location.assign(data.url); return; }
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success') { setError('Sign-in cancelled. You can continue using Sahej locally.'); return; }
      const code = authCallbackCode(result.url, redirectTo);
      const exchanged = await supabase.auth.exchangeCodeForSession(code, data.flowId ? { flowId: data.flowId } : undefined);
      if (exchanged.error || !exchanged.data.session) throw new Error('Couldn’t complete sign-in. No account session was saved.');
      setSession(exchanged.data.session);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Couldn’t sign in. Try again.'); }
    finally { running.current = false; setBusy(false); }
  }
  async function signOut() {
    if (!supabase || running.current) return;
    running.current = true; setBusy(true); setError(null);
    try { const result = await supabase.auth.signOut({ scope: 'local' }); if (result.error) throw result.error; setSession(null); }
    catch { setError('Couldn’t finish signing out. Try again. Your local library has not been deleted.'); }
    finally { running.current = false; setBusy(false); }
  }
  return <AuthContext.Provider value={{ configured: !!supabase, session, busy, error, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
