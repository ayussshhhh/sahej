import { afterAll, beforeAll, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable } from 'react-native';
import { cssInterop, interopComponents } from 'react-native-css-interop/dist/runtime/native/api';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { NativePressable } from '../../components/NativePressable';
import { Text } from 'react-native';
import { Field } from '../../components/Field';
import { NoteCard } from '../../components/NoteCard';

// The JSX runtime skips component registration under NODE_ENV=test. Explicitly
// enable the production Pressable adapter so native-only layout regressions fail.
const previous = interopComponents.get(Pressable);
beforeAll(() => { cssInterop(Pressable, { className: 'style' }); });
afterAll(() => { if (previous) interopComponents.set(Pressable, previous); else interopComponents.delete(Pressable); });

test('PLATFORM: native primary actions retain visible backgrounds, touch targets and disabled behavior with CSS interop enabled', async () => {
  const press = jest.fn();
  await render(<><Button label="Save link" onPress={press} /><IconButton label="Notifications" onPress={press}><Text>Bell</Text></IconButton><Button label="Unavailable" disabled onPress={press} /></>);
  expect(screen.getByRole('button', { name: 'Save link' })).toHaveStyle({ minHeight: 48, backgroundColor: '#F5F5F5', paddingHorizontal: 20 });
  expect(screen.getByRole('button', { name: 'Notifications' })).toHaveStyle({ minWidth: 48, minHeight: 48 });
  await fireEvent.press(screen.getByRole('button', { name: 'Save link' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Unavailable' }));
  expect(press).toHaveBeenCalledTimes(1);
});

test('PLATFORM: native tab and tile callbacks preserve flex, width and selected colour', async () => {
  await render(<NativePressable accessibilityRole="tab" accessibilityLabel="Home" style={({ pressed }) => ({ flex: 1, minHeight: 64, width: 160, backgroundColor: '#333333', opacity: pressed ? 0.65 : 1 })}><Text>Home</Text></NativePressable>);
  expect(screen.getByRole('tab', { name: 'Home' })).toHaveStyle({ flex: 1, minHeight: 64, width: 160, backgroundColor: '#333333', opacity: 1 });
});

test('PERSONAL: private note cards keep their paired-grid width and multiline editors expose writing space on Android', async () => {
  await render(<><NoteCard note={{ id: 'audit', title: 'A thought', body: 'Private text', createdAt: '' }} wide={false} cardWidth={170} onPress={() => {}} /><Field label="Note" multiline numberOfLines={6} /></>);
  expect(screen.getByRole('button', { name: 'Edit private note A thought' })).toHaveStyle({ width: 170, padding: 12, borderRadius: 24 });
  expect(screen.getByLabelText('Note')).toHaveStyle({ minHeight: 172, textAlignVertical: 'top' });
});
