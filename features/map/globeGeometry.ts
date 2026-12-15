import landRings from '../../assets/world-land.json';
import { geoArea, geoOrthographic, geoPath } from 'd3-geo';
import type { Polygon } from 'geojson';

export type GlobeView = { longitude: number; latitude: number; zoom: number };
export type Coordinates = { longitude: number; latitude: number };
export const DEFAULT_GLOBE: GlobeView = { longitude: 65, latitude: 18, zoom: 1 };
export const MIN_ZOOM = 0.8;
export const MAX_ZOOM = 3;
const rad = Math.PI / 180;
type Vector = { x: number; y: number; z: number };
type Projection = { x: number; y: number; visible: boolean };

export function normalizeView(view: GlobeView): GlobeView {
  return {
    longitude: ((view.longitude + 180) % 360 + 360) % 360 - 180,
    latitude: Math.max(-90, Math.min(90, view.latitude)),
    zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, view.zoom)),
  };
}

function vector(longitude: number, latitude: number): Vector {
  const lat = latitude * rad; const lon = longitude * rad;
  return { x: Math.cos(lat) * Math.cos(lon), y: Math.sin(lat), z: Math.cos(lat) * Math.sin(lon) };
}
// Precompute trigonometry once rather than for every land point on every animation frame.
// D3 uses clockwise small exterior rings; normalize the bundled GeoJSON winding.
const land: Polygon[] = landRings.map(ring => {
  const polygon: Polygon = { type: 'Polygon', coordinates: [ring] };
  if (geoArea(polygon) > 2 * Math.PI) polygon.coordinates = [[...ring].reverse()];
  return polygon;
});
const parallels = [-60, -30, 0, 30, 60].map(lat => Array.from({ length: 73 }, (_, i) => vector(i * 5 - 180, lat)));
const meridians = Array.from({ length: 12 }, (_, i) => Array.from({ length: 37 }, (_, j) => vector(i * 30 - 180, j * 5 - 90)));

function projector(view: Coordinates) {
  const sinLon = Math.sin(view.longitude * rad); const cosLon = Math.cos(view.longitude * rad);
  const sinLat = Math.sin(view.latitude * rad); const cosLat = Math.cos(view.latitude * rad);
  return (point: Vector): Projection => {
    const horizontal = point.x * cosLon + point.z * sinLon;
    const front = point.y * sinLat + horizontal * cosLat;
    const x = point.z * cosLon - point.x * sinLon;
    const y = point.y * cosLat - horizontal * sinLat;
    return { x: 200 + 172 * x, y: 200 - 172 * y, visible: front >= 0 };
  };
}

export function projectCoordinates(point: Coordinates, view: Coordinates): Projection {
  return projector(view)(vector(point.longitude, point.latitude));
}

export function globePaths(view: Coordinates): { land: string[]; grid: string[] } {
  const project = projector(view);
  const projection = geoOrthographic().rotate([-view.longitude, -view.latitude]).translate([200, 200]).scale(172).clipAngle(90).precision(0.3);
  const path = geoPath(projection);
  return {
    land: land.map(polygon => path(polygon)).filter((value): value is string => !!value),
    grid: [...parallels, ...meridians].map(ring => {
      let connected = false;
      return ring.map(point => {
        const p = project(point);
        if (!p.visible) { connected = false; return ''; }
        const result = `${connected ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        connected = true; return result;
      }).join('');
    }),
  };
}
