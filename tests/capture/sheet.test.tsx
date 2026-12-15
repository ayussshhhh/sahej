import { beforeEach, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { CaptureSheet } from '../../features/capture/CaptureSheet';
import { DuplicateLinkError } from '../../features/capture/duplicates';
import type { CaptureSource, GrantState, LinkDetails, PermissionOperation, SavedLink } from '../../features/capture/links';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const saved: SavedLink = { id: 'local-id', url: 'https://example.com/a', title: null, category: null, tags: [], capturedAt: '2026-12-12T00:00:00Z' };
const mockRepository = {
  findDuplicateLink: jest.fn<(url: string) => Promise<SavedLink | null>>(),
  getPermission: jest.fn<(operation: PermissionOperation, source: CaptureSource) => Promise<GrantState>>(),
  setPermission: jest.fn<(operation: PermissionOperation, source: CaptureSource, state: Exclude<GrantState, 'unknown'>) => Promise<void>>(),
  saveLink: jest.fn<(url: string, source: CaptureSource) => Promise<SavedLink>>(),
  updateDetails: jest.fn<(id: string, details: LinkDetails) => Promise<void>>(),
  deleteLink: jest.fn<(id: string) => Promise<void>>(),
};
const mockRefresh = jest.fn<() => Promise<void>>();
jest.mock('../../features/capture/LibraryProvider', () => ({
  useLibrary: () => ({ repository: mockRepository, refresh: mockRefresh }),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockRepository.getPermission.mockResolvedValue('granted');
  mockRepository.findDuplicateLink.mockResolvedValue(null);
  mockRepository.setPermission.mockResolvedValue(undefined);
  mockRepository.saveLink.mockResolvedValue(saved);
  mockRepository.updateDetails.mockResolvedValue(undefined);
  mockRepository.deleteLink.mockResolvedValue(undefined);
  mockRefresh.mockResolvedValue(undefined);
});

test('RECEIVE: an already-saved shared link alerts before capture and opens existing details without another save', async () => {
  mockRepository.findDuplicateLink.mockResolvedValue({ ...saved, title: 'My saved title', tags: ['keep'] });
  const consumed = jest.fn(); const close = jest.fn();
  await render(<CaptureSheet source="share" initialUrl={saved.url} onClose={close} onCaptured={consumed} />);
  await screen.findByRole('alert');
  expect(mockRepository.saveLink).not.toHaveBeenCalled(); expect(consumed).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'View saved link' }));
  expect(screen.getByDisplayValue('My saved title')).toBeTruthy(); expect(screen.getByDisplayValue('keep')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Later' }));
  expect(close).toHaveBeenCalledTimes(1); expect(mockRepository.updateDetails).not.toHaveBeenCalled();
});

test('CAP: transactional duplicate detection alerts manual capture and allows a different URL', async () => {
  mockRepository.saveLink.mockRejectedValueOnce(new DuplicateLinkError(saved));
  const consumed = jest.fn(); await render(<CaptureSheet source="manual" initialUrl={saved.url} onClose={jest.fn()} onCaptured={consumed} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Save link' })); await screen.findByRole('alert');
  expect(consumed).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Use a different link' }));
  expect(screen.getByLabelText('Link')).toHaveProp('value', '');
  await fireEvent.changeText(screen.getByLabelText('Link'), 'https://example.com/new');
  await fireEvent.press(screen.getByRole('button', { name: 'Save link' }));
  await screen.findByRole('button', { name: 'Save details' }); expect(consumed).toHaveBeenCalledTimes(1);
});

test('CAP: outside dismissal uses back and preserves unsaved details behind confirmation', async () => {
  const close = jest.fn(); await render(<CaptureSheet source="manual" initialSaved={saved} onClose={close} />);
  await fireEvent.changeText(screen.getByLabelText('Title (optional)'), 'An unsaved title');
  await fireEvent.press(screen.getByLabelText('Dismiss link saving'));
  expect(screen.getByText('Discard unsaved details?')).toBeTruthy(); expect(close).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Dismiss link saving'));
  expect(screen.getByDisplayValue('An unsaved title')).toBeTruthy(); expect(close).not.toHaveBeenCalled();
});

test('CAP: delete requires confirmation, can be cancelled, and preserves the source on failure', async () => {
  const close = jest.fn();
  await render(<CaptureSheet source="manual" initialSaved={saved} onClose={close} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Delete link' }));
  expect(mockRepository.deleteLink).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Keep link' }));
  expect(close).not.toHaveBeenCalled();
  mockRepository.deleteLink.mockRejectedValueOnce(new Error('write failed'));
  await fireEvent.press(screen.getByRole('button', { name: 'Delete link' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Delete permanently' }));
  await screen.findByRole('alert');
  expect(close).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Delete permanently' }));
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  expect(mockRepository.deleteLink).toHaveBeenLastCalledWith(saved.id);
});

test('CAP: declining consent prevents saving and records only local source denial', async () => {
  mockRepository.getPermission.mockResolvedValue('unknown');
  const close = jest.fn();
  await render(<CaptureSheet source="manual" initialUrl={saved.url} onClose={close} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Save link' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Not now' }));
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  expect(mockRepository.setPermission).toHaveBeenCalledWith('offline-capture', 'manual', 'denied');
  expect(mockRepository.saveLink).not.toHaveBeenCalled();
});

test('RECEIVE: repeated save taps consume a delivery once and Later preserves the raw link', async () => {
  let finishSave: (link: SavedLink) => void = () => { throw new Error('Save has not started'); };
  mockRepository.saveLink.mockImplementationOnce(() => new Promise(resolve => { finishSave = resolve; }));
  const close = jest.fn();
  const consumed = jest.fn();
  await render(<CaptureSheet source="share" initialUrl={saved.url} onClose={close} onCaptured={consumed} />);
  const button = screen.getByRole('button', { name: 'Save link' });
  await fireEvent.press(button);
  await fireEvent.press(screen.getByRole('button', { name: 'Saving…' }));
  await act(async () => { finishSave(saved); });
  await screen.findByRole('button', { name: 'Save details' });
  expect(mockRepository.saveLink).toHaveBeenCalledTimes(1);
  expect(consumed).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole('button', { name: 'Later' }));
  expect(close).toHaveBeenCalledTimes(1);
  expect(mockRepository.updateDetails).not.toHaveBeenCalled();
});

test('CAP: failed raw save preserves input and can be retried without consuming the share', async () => {
  mockRepository.saveLink.mockRejectedValueOnce(new Error("Couldn't save this link. Try again."));
  const consumed = jest.fn();
  await render(<CaptureSheet source="share" initialUrl={saved.url} onClose={jest.fn()} onCaptured={consumed} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Save link' }));
  await screen.findByRole('alert');
  expect(consumed).not.toHaveBeenCalled();
  expect(screen.queryByText('Saved on this device')).toBeNull();
  expect(screen.getByDisplayValue(saved.url)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Save link' }));
  await screen.findByRole('button', { name: 'Save details' });
  expect(consumed).toHaveBeenCalledTimes(1);
});

test('ORG: failed details preserve the saved link and unsaved edits require explicit discard', async () => {
  mockRepository.updateDetails.mockRejectedValueOnce(new Error('write failed'));
  const close = jest.fn();
  await render(<CaptureSheet source="manual" initialSaved={saved} onClose={close} />);
  await fireEvent.changeText(screen.getByLabelText('Title (optional)'), 'New title');
  await fireEvent.press(screen.getByRole('button', { name: 'Save details' }));
  await screen.findByRole('alert');
  expect(close).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue('New title')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Later' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Keep editing' }));
  expect(screen.getByDisplayValue('New title')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Later' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Discard edits' }));
  expect(close).toHaveBeenCalledTimes(1);
  expect(mockRepository.saveLink).not.toHaveBeenCalled();
});
