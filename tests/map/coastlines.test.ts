import { expect, test } from '@jest/globals';
import { globePaths, projectCoordinates, type Coordinates } from '../../features/map/globeGeometry';

// Check the filled SVG paths at known geography, independently of the projection library.
function filled(paths: string[], x: number, y: number): boolean {
  return paths.some(path => path.split('Z').some(ring => {
    const points = [...ring.matchAll(/[ML](-?[\d.e+-]+),(-?[\d.e+-]+)/g)].map(match => [Number(match[1]), Number(match[2])]);
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i]; const [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }));
}

test.each([
  { longitude: -150, latitude: 0 }, { longitude: -30, latitude: 0 },
  { longitude: 75, latitude: -20 }, { longitude: 179, latitude: 0 }, { longitude: 0, latitude: 85 },
])('MAP: ocean stays unfilled at $longitude/$latitude as coastlines cross the horizon', view => {
  const paths = globePaths(view).land;
  expect(paths.join('')).not.toMatch(/NaN|Infinity/);
  expect(filled(paths, 200, 200)).toBe(false);
});

test.each([{ longitude: 77, latitude: 28 }, { longitude: -60, latitude: -5 }, { longitude: 135, latitude: -25 }])('MAP: visible land stays filled at $longitude/$latitude', view => {
  expect(filled(globePaths(view).land, 200, 200)).toBe(true);
});

test('MAP: Atlantic water near the globe edge is not covered by a hidden continent', () => {
  const view: Coordinates = { longitude: 35, latitude: 18 };
  const point = projectCoordinates({ longitude: -30, latitude: 0 }, view);
  expect(point.visible).toBe(true);
  expect(filled(globePaths(view).land, point.x, point.y)).toBe(false);
});

test.each([
  { view: { longitude: 90, latitude: 45 }, water: { longitude: 5, latitude: 0 } },
  { view: { longitude: 180, latitude: 0 }, water: { longitude: -105, latitude: 80 } },
])('MAP: horizon regression keeps known water clear at $water.longitude/$water.latitude', ({ view, water }) => {
  const point = projectCoordinates(water, view);
  expect(point.visible).toBe(true);
  expect(filled(globePaths(view).land, point.x, point.y)).toBe(false);
});
