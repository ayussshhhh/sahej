import * as Location from 'expo-location';
import { LocationError, type LocationClient, type DevicePosition } from './deviceLocation';

export const locationClient: LocationClient = {
  async getPosition(isActive = () => true) {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) throw new LocationError('denied', 'Location access was denied. You can allow it in device settings and try again.');
    if (!isActive()) throw new LocationError('unavailable', 'Location request cancelled.');
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).then(({ coords, timestamp }): DevicePosition => ({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy, timestamp })),
        new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new LocationError('timeout', 'Location took too long. Move somewhere with a clearer signal and try again.')), 15000); }),
      ]);
    } catch (error) {
      if (error instanceof LocationError) throw error;
      throw new LocationError('unavailable', "Couldn't get your location. Check location services and try again.");
    } finally { if (timeout) clearTimeout(timeout); }
  },
};
