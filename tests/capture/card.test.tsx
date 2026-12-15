import { afterEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { LinkCard } from '../../components/LinkCard';
import { sourceName } from '../../components/SourceBadge';
import { CategorySelect } from '../../features/capture/CategorySelect';
import type { SavedLink } from '../../features/capture/links';

afterEach(() => { jest.restoreAllMocks(); });

test('CAP: rendering and previewing a card never opens its destination; Open is explicit', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const preview = jest.fn();
  const edit = jest.fn();
  const link: SavedLink = { id: '1', title: 'A reel', url: 'https://instagram.com/p/test', category: 'Books', tags: [], capturedAt: '' };
  await render(<LinkCard link={link} wide={false} onPreview={preview} onPress={edit} />);
  expect(open).not.toHaveBeenCalled();
  expect(screen.queryByText('Open')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Half preview A reel' }));
  expect(preview).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Open A reel' }));
  expect(open).toHaveBeenCalledWith(link.url);
  expect(sourceName('https://www.instagram.com/p/test')).toBe('Instagram');
  expect(sourceName('https://instagram.com.example.org')).toBe('instagram.com.example.org');
});

test('ORG: category dropdown searches the source catalog and preserves a legacy category', async () => {
  const change = jest.fn();
  await render(<CategorySelect value="Reading" legacy={['Reading']} onChange={change} />);
  await fireEvent.press(screen.getByRole('combobox', { name: 'Category' }));
  expect(screen.getByRole('button', { name: 'Choose Reading' })).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Search categories'), 'books');
  await fireEvent.press(screen.getByRole('button', { name: 'Choose Books' }));
  expect(change).toHaveBeenCalledWith('Books');
  expect(screen.queryByRole('button', { name: 'Choose Books' })).toBeNull();
});
