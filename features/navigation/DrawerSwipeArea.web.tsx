import { useRef } from 'react';
import type { DrawerSwipeAreaProps } from './DrawerSwipeArea';
import { isDrawerSwipe, type SwipePoint } from './drawerSwipe';

export function DrawerSwipeArea({ children, onOpen }: DrawerSwipeAreaProps) {
  const start = useRef<(SwipePoint & { pointerId: number }) | null>(null);
  return <div data-testid="home-drawer-swipe-area" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, touchAction: 'pan-y' }} onPointerDown={event => {
    if (!event.isPrimary || event.button !== 0) { start.current = null; return; }
    start.current = { x: event.clientX, y: event.clientY, time: Date.now(), pointerId: event.pointerId };
  }} onPointerCancel={() => { start.current = null; }} onPointerUp={event => {
    const first = start.current; start.current = null;
    if (first?.pointerId === event.pointerId && isDrawerSwipe(first, { x: event.clientX, y: event.clientY, time: Date.now() })) onOpen();
  }}>{children}</div>;
}
