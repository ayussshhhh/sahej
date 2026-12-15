import { beforeEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProfilePictureMenu } from '../../features/profile/ProfilePictureMenu';
import { ProfileEditor } from '../../features/profile/ProfileEditor';

const mockProfile = { displayName: 'Ayush', username: 'ayush', avatarData: 'data:image/jpeg;base64,/9j/AAAA', avatarEmoji: null as string | null, avatarColor: null as string | null };
const mockSetEmoji = jest.fn<(emoji: string, color: string) => Promise<void>>();
const mockRemove = jest.fn<() => Promise<void>>();
const mockRefresh = jest.fn<() => Promise<void>>();
jest.mock('../../features/capture/LibraryProvider', () => ({ useLibrary: () => ({ profile: mockProfile, repository: { setEmojiAvatar: mockSetEmoji, removeAvatar: mockRemove }, refresh: mockRefresh }) }));
jest.mock('../../features/profile/pickAvatar', () => ({ pickAvatar: async () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }) }));
beforeEach(() => { jest.clearAllMocks(); mockProfile.avatarData = 'data:image/jpeg;base64,/9j/AAAA'; mockSetEmoji.mockResolvedValue(undefined); mockRemove.mockResolvedValue(undefined); mockRefresh.mockResolvedValue(undefined); });

test('PERSONAL: emoji colour selection is only persisted on Save avatar, while closing keeps the current photo', async () => {
  const close = jest.fn(); await render(<ProfilePictureMenu onClose={close} />);
  expect(screen.getByRole('button', { name: 'Upload profile picture' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Remove picture' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Select Avatar' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'Emoji 🦊' })); await fireEvent.press(screen.getByRole('radio', { name: 'Lavender' }));
  await fireEvent.press(screen.getByLabelText('Dismiss Select Avatar'));
  expect(mockSetEmoji).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Select Avatar' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'Emoji 🦊' })); await fireEvent.press(screen.getByRole('radio', { name: 'Lavender' }));
  mockSetEmoji.mockRejectedValueOnce(new Error('Disk failure'));
  await fireEvent.press(screen.getByRole('button', { name: 'Save avatar' }));
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy()); expect(close).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Save avatar' }));
  await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1));
  expect(mockSetEmoji).toHaveBeenLastCalledWith('🦊', '#E6D3F5');
});

test('PERSONAL: photo removal reports failures and the profile picture menu preserves unsaved name input', async () => {
  const close = jest.fn(); await render(<ProfileEditor onClose={close} />);
  await fireEvent.changeText(screen.getByLabelText('Display name'), 'An unsaved name');
  await fireEvent.press(screen.getByRole('button', { name: 'Change profile picture' }));
  mockRemove.mockRejectedValueOnce(new Error('Disk failure'));
  await fireEvent.press(screen.getByRole('button', { name: 'Remove picture' }));
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy()); expect(mockRefresh).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Close Profile picture'));
  expect(screen.getByDisplayValue('An unsaved name')).toBeTruthy(); expect(close).not.toHaveBeenCalled();
});
