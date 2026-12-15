import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ExportLibrary } from '../../features/export/ExportLibrary';
import type { ExportSnapshot } from '../../features/export/formats';

const mockRead = jest.fn<() => Promise<ExportSnapshot>>();
const mockSave = jest.fn<() => Promise<void>>();
jest.mock('../../features/capture/LibraryProvider', () => ({ useLibrary: () => ({ repository: { exportLinks: mockRead } }) }));
jest.mock('../../features/export/saveExport', () => ({ saveExport: () => mockSave() }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }) }));
test('PERSONAL: closing export does not read or share data; export failure never reports success', async () => {
  await render(<ExportLibrary />); await fireEvent.press(screen.getByRole('button', { name: 'Export data' }));
  await fireEvent.press(screen.getByLabelText('Dismiss Export data'));
  expect(mockRead).not.toHaveBeenCalled(); expect(mockSave).not.toHaveBeenCalled();
  mockRead.mockRejectedValue(new Error('Disk failure'));
  await fireEvent.press(screen.getByRole('button', { name: 'Export data' }));
  await fireEvent.press(screen.getByRole('button', { name: /Download export|Save export to file/ }));
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Couldn’t export/));
  expect(mockSave).not.toHaveBeenCalled(); expect(screen.queryByText(/Download requested/)).toBeNull();
});
