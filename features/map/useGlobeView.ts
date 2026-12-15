import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { DEFAULT_GLOBE, normalizeView, type GlobeView } from './globeGeometry';

export function useGlobeView() {
  const [view, setView] = useState(DEFAULT_GLOBE);
  const current = useRef(DEFAULT_GLOBE);
  const frame = useRef<number | null>(null);
  const reducedMotion = useRef(true);
  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) reducedMotion.current = value; });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => { reducedMotion.current = value; });
    return () => { active = false; subscription.remove(); stop(); };
  }, [stop]);
  const getView = useCallback(() => current.current, []);
  const dragTo = useCallback((next: GlobeView) => {
    current.current = normalizeView(next);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { frame.current = null; setView(current.current); });
  }, []);
  const animateTo = useCallback((target: Partial<GlobeView>) => {
    stop();
    const start = current.current; const end = normalizeView({ ...start, ...target });
    if (reducedMotion.current) { current.current = end; setView(end); return; }
    const delta = ((end.longitude - start.longitude + 540) % 360) - 180;
    let started: number | undefined;
    function tick(time: number) {
      started ??= time;
      const progress = Math.min(1, (time - started) / 360);
      const ease = 1 - (1 - progress) ** 3;
      current.current = normalizeView({ longitude: start.longitude + delta * ease, latitude: start.latitude + (end.latitude - start.latitude) * ease, zoom: start.zoom + (end.zoom - start.zoom) * ease });
      setView(current.current);
      frame.current = progress < 1 ? requestAnimationFrame(tick) : null;
    }
    frame.current = requestAnimationFrame(tick);
  }, [stop]);
  return { view, getView, dragTo, animateTo, stop };
}
