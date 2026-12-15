import { beforeEach, expect, jest, test } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { redirectSystemPath } from '../../app/+native-intent';
import HandleShareScreen from '../../app/handle-share';

const mockParams: { delivery: string } = { delivery: 'one' };
const mockReplace = jest.fn();
const mockPayloads = jest.fn<() => { shareType: string; value: string }[]>();
const mockClear = jest.fn();
const mockSave = jest.fn<(url: string, source: string) => Promise<{ id: string; url: string; title: null; category: null; tags: string[]; capturedAt: string }>>();
jest.mock('expo-router', () => ({ router: { replace: (...args: unknown[]) => mockReplace(...args) }, useLocalSearchParams: () => mockParams }));
jest.mock('expo-sharing', () => ({ getSharedPayloads: () => mockPayloads(), clearSharedPayloads: () => mockClear() }));
jest.mock('../../features/capture/LibraryProvider', () => ({ useLibrary: () => ({ repository: { getPermission: async () => 'granted', findDuplicateLink: async () => null, saveLink: mockSave }, refresh: async () => {}, folders: [], links: [] }) }));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View, useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }) }));
beforeEach(() => {
  jest.clearAllMocks(); mockParams.delivery = 'one';
  mockPayloads.mockReturnValue([{ shareType: 'text', value: 'Listen https://open.spotify.com/track/test' }]);
  mockSave.mockResolvedValue({ id: 'saved', url: 'https://open.spotify.com/track/test', title: null, category: null, tags: [], capturedAt: new Date().toISOString() });
});

test('RECEIVE: each native delivery routes separately and other deep links are preserved', () => {
  const first = redirectSystemPath({ path: 'sahej://expo-sharing', initial: true });
  const second = redirectSystemPath({ path: 'sahej://expo-sharing', initial: false });
  expect(first).toMatch(/^\/handle-share\?delivery=/); expect(second).not.toBe(first);
  expect(redirectSystemPath({ path: 'sahej://auth/callback?code=abc', initial: false })).toBe('sahej://auth/callback?code=abc');
  expect(redirectSystemPath({ path: 'https://expo-sharing', initial: false })).toBe('https://expo-sharing');
});

test('RECEIVE: shared URL is prefilled, stays manual/offline, and is consumed after a committed save', async () => {
  const original = Platform.OS; Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
  try {
    await render(<HandleShareScreen />);
    expect(screen.getByDisplayValue('https://open.spotify.com/track/test')).toBeTruthy();
    expect(mockSave).not.toHaveBeenCalled(); expect(mockClear).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Save link' }));
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith('https://open.spotify.com/track/test', 'share'));
    expect(mockClear).toHaveBeenCalledTimes(1); expect(screen.getByLabelText('Title (optional)')).toBeTruthy();
  } finally { Object.defineProperty(Platform, 'OS', { configurable: true, value: original }); }
});

test('RECEIVE: warm second delivery replaces the URL and unsupported attachments never save', async () => {
  const original = Platform.OS; Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
  try {
    const view = await render(<HandleShareScreen />);
    mockParams.delivery = 'two'; mockPayloads.mockReturnValue([{ shareType: 'url', value: 'https://example.com/second' }]);
    await view.rerender(<HandleShareScreen />); expect(screen.getByDisplayValue('https://example.com/second')).toBeTruthy();
    mockParams.delivery = 'three'; mockPayloads.mockReturnValue([{ shareType: 'image', value: 'file:///image.jpg' }]);
    await view.rerender(<HandleShareScreen />); expect(screen.getByRole('alert')).toHaveTextContent(/Images and files are not supported/);
    expect(mockSave).not.toHaveBeenCalled(); expect(mockClear).not.toHaveBeenCalled();
  } finally { Object.defineProperty(Platform, 'OS', { configurable: true, value: original }); }
});
