import { useRef, type ReactNode } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { isDrawerSwipe, type SwipePoint } from './drawerSwipe';

export type DrawerSwipeAreaProps = { children: ReactNode; onOpen: () => void };

export function DrawerSwipeArea({ children, onOpen }: DrawerSwipeAreaProps) {
  const start = useRef<SwipePoint | null>(null);
  const point = (event: GestureResponderEvent): SwipePoint => ({ x: event.nativeEvent.pageX, y: event.nativeEvent.pageY, time: Date.now() });
  return <View testID="home-drawer-swipe-area" style={{ flexGrow: 1 }} onTouchStart={event => { start.current = event.nativeEvent.touches.length === 1 ? point(event) : null; }} onTouchMove={event => { if (event.nativeEvent.touches.length !== 1) start.current = null; }} onTouchCancel={() => { start.current = null; }} onTouchEnd={event => {
    const first = start.current; start.current = null;
    if (first && isDrawerSwipe(first, point(event))) onOpen();
  }}>{children}</View>;
}
