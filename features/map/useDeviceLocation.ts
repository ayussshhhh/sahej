import { useCallback, useEffect, useRef, useState } from 'react';
import { useLibrary } from '../capture/LibraryProvider';
import { locateDevice, type DevicePosition } from './deviceLocation';
import { locationClient } from './locationClient';

export function useDeviceLocation(onLocated: (position: DevicePosition) => void) {
  const { repository } = useLibrary();
  const [position, setPosition] = useState<DevicePosition | null>(null);
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  const running = useRef(false);
  const located = useRef(onLocated);
  useEffect(() => { located.current = onLocated; }, [onLocated]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const locate = useCallback(async (grant = false) => {
    if (running.current) return;
    running.current = true; setBusy(true); setError(null);
    try {
      if (grant) await repository.setPermission('offline-capture', 'device-location', 'granted');
      if (!alive.current) return;
      if (await repository.getPermission('offline-capture', 'device-location') !== 'granted') { if (alive.current) setConsent(true); return; }
      if (!alive.current) return;
      setConsent(false);
      const fix = await locateDevice(repository, locationClient, () => alive.current);
      if (alive.current) { setPosition(fix); located.current(fix); }
    } catch (cause) {
      if (alive.current) setError(cause instanceof Error ? cause.message : "Couldn't get your location. Try again.");
    } finally { running.current = false; if (alive.current) setBusy(false); }
  }, [repository]);
  const decline = useCallback(async () => {
    if (running.current) return;
    running.current = true; setBusy(true); setError(null);
    try { await repository.setPermission('offline-capture', 'device-location', 'denied'); if (alive.current) setConsent(false); }
    catch { if (alive.current) setError("Couldn't record your choice. Try again."); }
    finally { running.current = false; if (alive.current) setBusy(false); }
  }, [repository]);
  return { position, busy, consent, error, locate, decline, dismissConsent: () => setConsent(false) };
}
