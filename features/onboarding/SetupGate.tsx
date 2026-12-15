import { useEffect, useState, type ReactNode } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { usePathname } from 'expo-router';
import { Button } from '../../components/Button';
import { useLibrary } from '../capture/LibraryProvider';
import { useAuth } from '../auth/AuthProvider';
import { OnboardingPreview } from './OnboardingPreview';

export function SetupGate({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const path = usePathname();
  const { session } = useAuth();
  const { refresh } = useLibrary();
  const [mode, setMode] = useState<string | null>();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setFailed(false);
    db.getFirstAsync<{mode: string}>('SELECT mode FROM device_setup WHERE id = 1').then(row => {
      if (active) setMode(row?.mode ?? null);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [db, attempt]);
  if (path === '/auth/callback') return children;
  if (failed) return <Button label="Retry loading setup" onPress={() => setAttempt(value => value + 1)} />;
  if (mode === undefined) return null;
  if (mode === 'local' || (session && mode === session.user.id)) return children;
  return <OnboardingPreview fullScreen onClose={() => {}} onFinish={async (choice, name, apps) => {
    if (choice !== 'local' && choice !== session?.user.id) throw new Error('Sign in again.');
    await db.withTransactionAsync(async () => {
      await db.runAsync('UPDATE local_profile SET display_name = ? WHERE owner_id = (SELECT id FROM local_owner)', name);
      await db.runAsync('INSERT OR REPLACE INTO device_setup(id, mode, apps) VALUES (1, ?, ?)', choice, JSON.stringify(apps));
    });
    await refresh();
    setMode(choice);
  }} />;
}
