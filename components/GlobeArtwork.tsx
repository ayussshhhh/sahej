import { useId, useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { globePaths, projectCoordinates, type Coordinates } from '../features/map/globeGeometry';

export function GlobeArtwork({ size = 380, longitude = 65, latitude = 18, zoom = 1, location }: { size?: number; longitude?: number; latitude?: number; zoom?: number; location?: Coordinates | null }) {
  const unique = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ocean = `ocean${unique}`; const edge = `edge${unique}`; const clip = `clip${unique}`;
  const center = 200; const radius = 172;
  const paths = useMemo(() => globePaths({ longitude, latitude }), [longitude, latitude]);
  const marker = location ? projectCoordinates(location, { longitude, latitude }) : null;
  const span = 400 / zoom;
  return <View accessible accessibilityRole="image" accessibilityLabel="Offline globe illustration with world land outlines" style={{ width: size, height: size, overflow: 'hidden' }}><Svg width={size} height={size} viewBox={`${200 - span / 2} ${200 - span / 2} ${span} ${span}`}>
    <Defs>
      <RadialGradient id={ocean} cx="36%" cy="28%" r="78%"><Stop offset="0" stopColor="#275575" /><Stop offset="0.6" stopColor="#122B47" /><Stop offset="1" stopColor="#030B18" /></RadialGradient>
      <RadialGradient id={edge}><Stop offset="0.82" stopColor="#456F94" stopOpacity="0" /><Stop offset="0.96" stopColor="#729CC2" stopOpacity="0.16" /><Stop offset="1" stopColor="#729CC2" stopOpacity="0" /></RadialGradient>
      <ClipPath id={clip}><Circle cx={center} cy={center} r={radius} /></ClipPath>
    </Defs>
    <Circle cx={center} cy={center} r={190} fill={`url(#${edge})`} />
    <Circle cx={center} cy={center} r={radius} fill={`url(#${ocean})`} stroke="#557896" strokeWidth={0.8} />
    <G clipPath={`url(#${clip})`}>
      {paths.grid.map((d, index) => <Path key={`grid${index}`} d={d} fill="none" stroke="#7691AB" strokeWidth={0.4} opacity={0.2} />)}
      {paths.land.map((d, index) => <Path key={index} d={d} fill="#476B76" stroke="#6E8994" strokeWidth={0.25} />)}
      {marker?.visible && <G>
        <Circle cx={marker.x} cy={marker.y} r={12 / zoom} fill="#4F9EFF" opacity={0.2} />
        <Circle cx={marker.x} cy={marker.y} r={5 / zoom} fill="#5BA9FF" stroke="#F5F5F5" strokeWidth={2 / zoom} />
        <SvgText x={marker.x + 10 / zoom} y={marker.y - 9 / zoom} fill="#F5F5F5" fontSize={13 / zoom} fontFamily="BitcountGridSingle_500Medium">You</SvgText>
      </G>}
    </G>
    <Circle cx={center} cy={center} r={radius} fill="none" stroke="#82ABC6" strokeOpacity={0.4} strokeWidth={1} />
  </Svg></View>;
}
