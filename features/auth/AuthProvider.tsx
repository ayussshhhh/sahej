import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase, authConfigurationError } from '../../lib/auth/client';



type AuthState = { uploadStatus: string; setUploadStatus: (value: string) => void; configured: boolean; session: Session | null; busy: boolean; error: string | null; signIn: (email: string, password: string, register: boolean) => Promise<'confirmed' | 'pending' | undefined>; signOut: () => Promise<void> };
const missing = async () => undefined;
const AuthContext = createContext<AuthState>({ uploadStatus: "", setUploadStatus: () => {}, configured: false, session: null, busy: false, error: null, signIn: missing, signOut: missing });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(authConfigurationError);
  const [uploadStatus, setUploadStatus] = useState("");
  const running = useRef(false);
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    void supabase.auth.getSession().then(({ data, error: cause }) => { if (alive) { setSession(data.session); if (cause) setError('Couldn’t restore your account session. Sign in again.'); } }).catch(() => { if (alive) setError('Couldn’t read the saved account session.'); });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => { if (alive) setSession(next); });
    const app = AppState.addEventListener('change', state => { if (state === 'active') supabase?.auth.startAutoRefresh(); else supabase?.auth.stopAutoRefresh(); });
    return () => { alive = false; data.subscription.unsubscribe(); app.remove(); supabase?.auth.stopAutoRefresh(); };
  }, []);
  async function signIn(email: string, password: string, register: boolean) {
    if (running.current || !supabase) return;
    running.current = true; setBusy(true); setError(null);
    try {
      const credentials = { email: email.trim(), password };
      const result = register ? await supabase.auth.signUp(credentials) : await supabase.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (!result.data.session) {
        if (register) return 'pending' as const;
        throw new Error('Please confirm your email and try logging in again.');
      }
      setSession(result.data.session);
      return 'confirmed' as const;
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Email login failed. Please try again.'); }
    finally { running.current = false; setBusy(false); }
  }
  async function signOut() {
    if (!supabase || running.current) return;
    running.current = true; setBusy(true); setError(null);
    try { const result = await supabase.auth.signOut({ scope: 'local' }); if (result.error) throw result.error; setSession(null); }
    catch { setError('Couldn’t finish signing out. Try again. Your local library has not been deleted.'); }
    finally { running.current = false; setBusy(false); }
  }
  return <AuthContext.Provider value={{ uploadStatus, setUploadStatus, configured: !!supabase, session, busy, error, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
