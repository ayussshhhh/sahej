import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { FolderEditor } from '../../features/library/FolderEditor';
import { FolderGrid } from '../../features/library/FolderGrid';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const mockUpdate = jest.fn<(id: string, input: { name: string; icon: string }) => Promise<void>>().mockResolvedValue(undefined);
const mockDelete = jest.fn<(id: string, deleteItems?: boolean, expectedItems?: { linkIds: string[]; noteIds: string[] }) => Promise<void>>().mockResolvedValue(undefined);
const mockRefresh = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);
jest.mock('../../features/capture/LibraryProvider', () => ({ useLibrary: () => ({ repository: { updateFolder: mockUpdate, deleteFolder: mockDelete }, refresh: mockRefresh }) }));
const folder = { id: 'folder', name: 'Weekend', icon: 'folder', linkIds: ['keep-link'], noteIds: ['keep-note'] };

test('LIST: long press and visible folder menu both offer editing without opening the folder', async () => {
  const open = jest.fn(); const edit = jest.fn();
  await render(<FolderGrid folders={[folder]} onOpen={open} onEdit={edit} onCreate={() => {}} wide={false} />);
  await fireEvent(screen.getByLabelText('Open folder Weekend'), 'longPress');
  expect(edit).toHaveBeenCalledWith(folder); expect(open).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Edit folder Weekend'));
  expect(edit).toHaveBeenCalledTimes(2);
});

test('LIST: folder editor saves name/icon, and cancellation never deletes the folder', async () => {
  mockUpdate.mockClear(); mockDelete.mockClear();
  const close = jest.fn();
  await render(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } }}><FolderEditor folder={folder} onClose={close} /></SafeAreaProvider>);
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder' }));
  expect(screen.getByText(/links and private notes will stay saved/)).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Also permanently delete the saved items', checked: false })).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Also permanently delete the saved items' }));
  await fireEvent.press(screen.getByLabelText('Dismiss Delete folder?'));
  expect(mockDelete).not.toHaveBeenCalled(); expect(close).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder' }));
  expect(screen.getByRole('checkbox', { name: 'Also permanently delete the saved items', checked: false })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Keep folder' }));
  await fireEvent.changeText(screen.getByLabelText('Folder name'), 'Next weekend');
  await fireEvent.press(screen.getByRole('radio', { name: 'travel folder icon' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Save folder' }));
  expect(mockUpdate).toHaveBeenCalledWith(folder.id, { name: 'Next weekend', icon: 'travel' });
  expect(close).toHaveBeenCalled();
});

test('LIST: deleting a folder defaults to keeping items, and deleting items requires checking the explicit option', async () => {
  mockDelete.mockClear();
  const wrapper = ({ children }: { children: React.ReactNode }) => <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } }}>{children}</SafeAreaProvider>;
  const view = await render(<FolderEditor folder={folder} onClose={() => {}} />, { wrapper });
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder permanently' }));
  expect(mockDelete).toHaveBeenLastCalledWith(folder.id);
  await view.unmount();
  await render(<FolderEditor folder={folder} onClose={() => {}} />, { wrapper });
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Also permanently delete the saved items' }));
  expect(screen.getByText(/every other folder containing them/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder and saved items' }));
  expect(mockDelete).toHaveBeenLastCalledWith(folder.id, true, { linkIds: folder.linkIds, noteIds: folder.noteIds });
});

test('LIST: failed deletion keeps confirmation open and refreshes membership before the editor is reopened', async () => {
  mockRefresh.mockClear();
  mockDelete.mockRejectedValueOnce(new Error('The folder contents changed. Close and reopen the folder editor to review them before deleting.'));
  const close = jest.fn();
  await render(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } }}><FolderEditor folder={folder} onClose={close} /></SafeAreaProvider>);
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Also permanently delete the saved items' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Delete folder and saved items' }));
  expect(screen.getByText(/folder contents changed/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Keep folder' })).toBeTruthy();
  expect(close).not.toHaveBeenCalled();
  expect(mockRefresh).toHaveBeenCalledTimes(1);
});
