import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { FolderSelect } from '../../features/capture/FolderSelect';
import type { Folder } from '../../features/library/models';

test('LIST: link folder search creates and selects a folder even when no folders exist', async () => {
  const folder: Folder = { id: 'new', name: 'Japan trip', linkIds: [], noteIds: [] };
  const create = jest.fn<(name: string) => Promise<Folder>>().mockResolvedValue(folder);
  const change = jest.fn(); const busy = jest.fn();
  await render(<FolderSelect folders={[]} selected={[]} onChange={change} onCreate={create} onBusyChange={busy} />);
  await fireEvent.changeText(screen.getByLabelText('Search or create a folder'), 'Japan trip');
  await fireEvent.press(screen.getByRole('button', { name: 'Create folder "Japan trip"' }));
  await waitFor(() => expect(change).toHaveBeenCalledWith(['new']));
  expect(screen.getByRole('checkbox', { name: 'Japan trip' })).toBeTruthy();
  expect(busy.mock.calls).toEqual([[true], [false]]);
});

test('LIST: searching folders preserves selections and creation failure preserves the query', async () => {
  const folders: Folder[] = [{ id: 'one', name: 'Reading', linkIds: [], noteIds: [] }, { id: 'two', name: 'Weekend', linkIds: [], noteIds: [] }];
  const create = jest.fn<(name: string) => Promise<Folder>>().mockRejectedValue(new Error('Could not create folder'));
  const change = jest.fn();
  await render(<FolderSelect folders={folders} selected={['one']} onChange={change} onCreate={create} onBusyChange={jest.fn()} />);
  await fireEvent.changeText(screen.getByLabelText('Search or create a folder'), 'week');
  expect(screen.queryByRole('checkbox', { name: 'Reading' })).toBeNull();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Weekend' }));
  expect(change).toHaveBeenCalledWith(['one', 'two']);
  await fireEvent.changeText(screen.getByLabelText('Search or create a folder'), 'New folder');
  await fireEvent.press(screen.getByRole('button', { name: 'Create folder "New folder"' }));
  await screen.findByRole('alert');
  expect(screen.getByDisplayValue('New folder')).toBeTruthy();
  expect(change).toHaveBeenCalledTimes(1);
});
