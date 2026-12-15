import { LocationError, type LocationClient } from './deviceLocation';

export const locationClient: LocationClient = {
  async getPosition() {
    if (!window.isSecureContext || !navigator.geolocation) throw new LocationError('unavailable', 'Location requires a supported browser on HTTPS or localhost.');
    return new Promise((resolve, reject) => {
      // One explicit browser request prompts for foreground access and returns a fresh fix.
      navigator.geolocation.getCurrentPosition(position => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy, timestamp: position.timestamp }), error => {
        if (error.code === 1) reject(new LocationError('denied', 'Location access was denied. Allow location in your browser’s site settings to try again.'));
        else if (error.code === 3) reject(new LocationError('timeout', 'Location took too long. Try again when a location signal is available.'));
        else reject(new LocationError('unavailable', "Couldn't get your location. Check location services and try again."));
      }, { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
    });
  },
};
