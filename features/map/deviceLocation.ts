import type { LinkRepository } from '../../lib/db/repository';

export type DevicePosition = { latitude: number; longitude: number; accuracy: number | null; timestamp: number };
export class LocationError extends Error {
  constructor(public readonly code: 'denied' | 'unavailable' | 'timeout', message: string) { super(message); }
}
export type LocationClient = { getPosition: (isActive?: () => boolean) => Promise<DevicePosition> };
type PermissionStore = Pick<LinkRepository, 'getPermission' | 'setPermission'>;

export async function locateDevice(repository: PermissionStore, client: LocationClient, isActive: () => boolean = () => true): Promise<DevicePosition> {
  if (await repository.getPermission('offline-capture', 'device-location') !== 'granted') {
    throw new LocationError('denied', 'Allow local location use before locating your position.');
  }
  try {
    if (!isActive()) throw new LocationError('unavailable', 'Location request cancelled.');
    const position = await client.getPosition(isActive);
    if (!Number.isFinite(position.latitude) || !Number.isFinite(position.longitude) || Math.abs(position.latitude) > 90 || Math.abs(position.longitude) > 180) {
      throw new LocationError('unavailable', "Couldn't get a usable location. Try again.");
    }
    return { ...position, accuracy: position.accuracy !== null && Number.isFinite(position.accuracy) && position.accuracy >= 0 ? position.accuracy : null };
  } catch (error) {
    if (error instanceof LocationError && error.code === 'denied') await repository.setPermission('offline-capture', 'device-location', 'denied');
    throw error;
  }
}
