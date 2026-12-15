import { useEffect, useRef } from 'react';
import type { GlobeSurfaceProps } from './GlobeSurface';

export function GlobeSurface({ size, width = size, height = size, children, getView, onChange, onInteract }: GlobeSurfaceProps) {
  const root = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault(); onInteract();
      onChange({ ...getView(), zoom: getView().zoom * Math.exp(-event.deltaY * 0.0015) });
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [getView, onChange, onInteract]);
  return <div ref={root} data-testid="globe-interaction" style={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', touchAction: 'none', cursor: 'grab', userSelect: 'none' }}
    onPointerDown={event => {
      onInteract(); event.currentTarget.setPointerCapture(event.pointerId);
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }}
    onPointerMove={event => {
      const previous = pointers.current.get(event.pointerId);
      if (!previous) return;
      const old = [...pointers.current.values()];
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const current = [...pointers.current.values()];
      const view = getView();
      if (current.length >= 2) {
        const oldDistance = Math.hypot(old[0].x - old[1].x, old[0].y - old[1].y);
        const newDistance = Math.hypot(current[0].x - current[1].x, current[0].y - current[1].y);
        if (oldDistance > 0) onChange({ ...view, zoom: view.zoom * newDistance / oldDistance });
      } else onChange({ ...view, longitude: view.longitude - (event.clientX - previous.x) * 0.35 / view.zoom, latitude: view.latitude + (event.clientY - previous.y) * 0.35 / view.zoom });
    }}
    onPointerUp={event => pointers.current.delete(event.pointerId)} onPointerCancel={event => pointers.current.delete(event.pointerId)}
    onLostPointerCapture={event => pointers.current.delete(event.pointerId)}>{children}</div>;
}
