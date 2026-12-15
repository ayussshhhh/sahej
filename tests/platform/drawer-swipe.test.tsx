import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { DrawerSwipeArea } from '../../features/navigation/DrawerSwipeArea';
import { isDrawerSwipe } from '../../features/navigation/drawerSwipe';

test('PLATFORM: Home left swipe opens the drawer, while taps, vertical scroll, short or slow gestures do not', () => {
  const start = { x: 240, y: 200, time: 100 };
  expect(isDrawerSwipe(start, { x: 100, y: 215, time: 400 })).toBe(true);
  for (const end of [
    { x: 240, y: 200, time: 180 },
    { x: 230, y: 390, time: 400 },
    { x: 210, y: 200, time: 400 },
    { x: 100, y: 215, time: 1200 },
    { x: 320, y: 200, time: 400 },
    { x: 100, y: 290, time: 400 },
  ]) expect(isDrawerSwipe(start, end)).toBe(false);
});

test('PLATFORM: cancelled and multi-touch Home gestures never open the drawer', async () => {
  const onOpen = jest.fn();
  await render(<DrawerSwipeArea onOpen={onOpen}><Text>Home content</Text></DrawerSwipeArea>);
  const area = screen.getByTestId('home-drawer-swipe-area');
  const start = { nativeEvent: { pageX: 250, pageY: 200, touches: [{}] } };
  const end = { nativeEvent: { pageX: 80, pageY: 210, touches: [] } };
  await fireEvent(area, 'touchStart', start);
  await fireEvent(area, 'touchEnd', end);
  expect(onOpen).toHaveBeenCalledTimes(1);
  await fireEvent(area, 'touchStart', start);
  await fireEvent(area, 'touchCancel');
  await fireEvent(area, 'touchEnd', end);
  await fireEvent(area, 'touchStart', start);
  await fireEvent(area, 'touchMove', { nativeEvent: { touches: [{}, {}] } });
  await fireEvent(area, 'touchEnd', end);
  expect(onOpen).toHaveBeenCalledTimes(1);
});
