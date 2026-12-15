import { useMemo, useRef, type ReactNode } from 'react';
import { PanResponder, View } from 'react-native';
import type { GlobeView } from './globeGeometry';

export type GlobeSurfaceProps = { size: number; width?: number; height?: number; children: ReactNode; getView: () => GlobeView; onChange: (view: GlobeView) => void; onInteract: () => void };

export function GlobeSurface({ size, width = size, height = size, children, getView, onChange, onInteract }: GlobeSurfaceProps) {
  const start = useRef(getView());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) + Math.abs(gesture.dy) > 3 || gesture.numberActiveTouches > 1,
    onPanResponderGrant: () => { onInteract(); start.current = getView(); pinch.current = null; },
    onPanResponderMove: (event, gesture) => {
      const touches = event.nativeEvent.touches;
      if (touches.length >= 2) {
        const distance = Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY);
        pinch.current ??= { distance: Math.max(1, distance), zoom: getView().zoom };
        onChange({ ...getView(), zoom: pinch.current.zoom * distance / pinch.current.distance });
      } else {
        pinch.current = null;
        onChange({ ...getView(), longitude: start.current.longitude - gesture.dx * 0.35 / start.current.zoom, latitude: start.current.latitude + gesture.dy * 0.35 / start.current.zoom });
      }
    },
  }), [getView, onChange, onInteract]);
  return <View {...pan.panHandlers} style={{ width, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{children}</View>;
}
