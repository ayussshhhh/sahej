import { expect, jest, test } from '@jest/globals';
import { locateDevice, LocationError, type DevicePosition } from '../../features/map/deviceLocation';
import { DEFAULT_GLOBE, normalizeView, projectCoordinates } from '../../features/map/globeGeometry';
import { isPlaceLink, searchSavedPlaces } from '../../features/map/places';
import type { PermissionScope, GrantState, PermissionOperation, SavedLink } from '../../features/capture/links';

const fix: DevicePosition = { latitude: 26.8, longitude: 75.8, accuracy: 30, timestamp: 1 };
const permissionStore = (grant: GrantState) => ({
  getPermission: jest.fn<(operation: PermissionOperation, source: PermissionScope) => Promise<GrantState>>().mockResolvedValue(grant),
  setPermission: jest.fn<(operation: PermissionOperation, source: PermissionScope, state: Exclude<GrantState, 'unknown'>) => Promise<void>>().mockResolvedValue(undefined),
});

test('MAP: local consent denial prevents a device-location request', async () => {
  const repository = permissionStore('denied');
  const client = { getPosition: jest.fn<() => Promise<DevicePosition>>().mockResolvedValue(fix) };
  await expect(locateDevice(repository, client)).rejects.toThrow('Allow');
  expect(client.getPosition).not.toHaveBeenCalled();
  expect(repository.getPermission).toHaveBeenCalledWith('offline-capture', 'device-location');
  expect(repository.setPermission).not.toHaveBeenCalled();
});

test('MAP: OS denial records only device-location denial and creates no position', async () => {
  const repository = permissionStore('granted');
  const client = { getPosition: jest.fn<() => Promise<DevicePosition>>().mockRejectedValue(new LocationError('denied', 'Location denied')) };
  await expect(locateDevice(repository, client)).rejects.toThrow('Location denied');
  expect(repository.setPermission.mock.calls).toEqual([['offline-capture', 'device-location', 'denied']]);
});

test('MAP: a fresh position recenters correctly, while unavailable and invalid fixes produce no marker', async () => {
  const repository = permissionStore('granted');
  const client = { getPosition: jest.fn<() => Promise<DevicePosition>>().mockResolvedValue(fix) };
  const position = await locateDevice(repository, client);
  const point = projectCoordinates(position, position);
  expect(point.visible).toBe(true); expect(point.x).toBeCloseTo(200); expect(point.y).toBeCloseTo(200);
  expect(repository.setPermission).not.toHaveBeenCalled();
  client.getPosition.mockRejectedValueOnce(new LocationError('timeout', 'Location took too long'));
  await expect(locateDevice(repository, client)).rejects.toThrow('too long');
  client.getPosition.mockResolvedValueOnce({ ...fix, latitude: 120 });
  await expect(locateDevice(repository, client)).rejects.toThrow('usable location');
  await expect(locateDevice(repository, client, () => false)).rejects.toThrow('cancelled');
  expect(client.getPosition).toHaveBeenCalledTimes(3);
});

test('MAP: globe rotation wraps, zoom stays bounded, and points behind the globe stay hidden', () => {
  expect(normalizeView({ longitude: 425, latitude: 140, zoom: 9 })).toEqual({ longitude: 65, latitude: 90, zoom: 3 });
  expect(normalizeView({ ...DEFAULT_GLOBE, zoom: 0 })).toMatchObject({ zoom: 0.8 });
  expect(projectCoordinates({ latitude: 0, longitude: 180 }, { latitude: 0, longitude: 0 }).visible).toBe(false);
});

test('MAP: saved-place search matches local tags and folders without inventing locations', () => {
  const place: SavedLink = { id: 'cafe', url: 'https://instagram.com/p/cafe', title: 'A quiet café', category: 'Cafés', tags: ['japan', 'architecture'], capturedAt: '' };
  const hotel = { ...place, id: 'hotel', category: 'Hotels', title: 'Sleep well', tags: [] };
  const book = { ...place, id: 'book', category: 'Books' };
  expect(searchSavedPlaces([place, hotel, book], [{ id: 'f', name: 'Weekend ideas', linkIds: ['cafe'], noteIds: [] }], 'WEEKEND japan')).toEqual([place]);
  expect(isPlaceLink(hotel)).toBe(true);
  expect(isPlaceLink({ ...place, category: 'Place' })).toBe(true);
  expect(isPlaceLink(book)).toBe(false);
  expect(searchSavedPlaces([place], [], 'unknown')).toEqual([]);
  expect(place).not.toHaveProperty('latitude');
});
