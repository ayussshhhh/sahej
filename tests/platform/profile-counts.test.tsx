import { expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { CategoryTiles } from '../../features/profile/CategoryTiles';
import type { SavedLink } from '../../features/capture/links';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }) }));

test('ORG: Profile category tiles update after saves, reclassification, and deletion', async () => {
  const first: SavedLink = { id: '1', url: 'https://example.com/1', title: 'First', category: 'Books', tags: [], capturedAt: '' };
  const second = { ...first, id: '2', title: 'Second' };
  const view = await render(<CategoryTiles links={[first]} />);
  expect(screen.getByLabelText('Books: 1 saved link')).toBeTruthy();
  await view.rerender(<CategoryTiles links={[second, first]} />);
  expect(screen.getByLabelText('Books: 2 saved links')).toBeTruthy();
  await view.rerender(<CategoryTiles links={[{ ...second, category: 'Hotels' }, first]} />);
  expect(screen.getByLabelText('Books: 1 saved link')).toBeTruthy();
  expect(screen.getByLabelText('Hotels: 1 saved link')).toBeTruthy();
  await view.rerender(<CategoryTiles links={[{ ...second, category: 'Hotels' }]} />);
  expect(screen.queryByLabelText('Books: 1 saved link')).toBeNull();
});
