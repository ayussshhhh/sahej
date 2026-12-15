import { beforeEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProfilePhotoButton } from '../../features/profile/ProfilePhotoButton';
import { ProfileAvatar } from '../../components/ProfileAvatar';

const mockPick = jest.fn<() => Promise<string | null>>();
const mockSet = jest.fn<(data: string) => Promise<void>>();
const mockRefresh = jest.fn<() => Promise<void>>();
jest.mock('../../features/profile/pickAvatar', () => ({ pickAvatar: () => mockPick() }));
jest.mock('../../features/capture/LibraryProvider', () => ({ useLibrary: () => ({ repository: { setAvatar: mockSet }, refresh: mockRefresh }) }));
beforeEach(() => { jest.clearAllMocks(); mockSet.mockResolvedValue(undefined); mockRefresh.mockResolvedValue(undefined); });
test('PERSONAL: cancelling or denying photo selection leaves the stored picture unchanged', async () => {
  mockPick.mockResolvedValue(null); await render(<ProfilePhotoButton />);
  await fireEvent.press(screen.getByRole('button', { name: 'Upload profile picture' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Upload profile picture', disabled: false })).toBeTruthy());
  expect(mockSet).not.toHaveBeenCalled(); expect(mockRefresh).not.toHaveBeenCalled();
  mockPick.mockRejectedValue(new Error('Permission denied'));
  await fireEvent.press(screen.getByRole('button', { name: 'Upload profile picture' }));
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy()); expect(mockSet).not.toHaveBeenCalled();
});
test('PERSONAL: a chosen picture persists then refreshes shared identity; invalid remote avatars fall back locally', async () => {
  const data = 'data:image/jpeg;base64,/9j/AAAA'; mockPick.mockResolvedValue(data);
  await render(<ProfilePhotoButton />); await fireEvent.press(screen.getByRole('button', { name: 'Upload profile picture' }));
  await waitFor(() => expect(mockSet).toHaveBeenCalledWith(data)); expect(mockRefresh).toHaveBeenCalledTimes(1);
  const view = await render(<ProfileAvatar name="Ayush" imageData={data} />);
  expect(screen.getByLabelText("Ayush's profile picture")).toHaveProp('source', { uri: data });
  await view.rerender(<ProfileAvatar name="Ayush" imageData="https://remote.example/photo.jpg" />);
  expect(screen.getByText('A')).toBeTruthy();
});
