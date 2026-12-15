import { expect, test } from '@jest/globals';
import { detectPlatform } from '../../features/capture/platforms';
test('ORG: platforms are detected offline from exact hosts and legitimate subdomains', () => {
  expect(detectPlatform('https://open.spotify.com/track/abc').id).toBe('spotify');
  expect(detectPlatform('https://spotify.link/abc').name).toBe('Spotify');
  expect(detectPlatform('https://m.youtube.com/watch?v=abc').id).toBe('youtube');
  expect(detectPlatform('https://instagram.com.evil.example/p/abc').id).toBe('web');
  expect(detectPlatform('https://spotify.com@evil.example/').id).toBe('web');
  expect(detectPlatform('javascript:spotify.com').id).toBe('web');
  expect(detectPlatform('https://example.com/spotify.com').id).toBe('web');
});
