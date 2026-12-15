import Svg, { Circle, Rect } from 'react-native-svg';
import { colors } from '../lib/theme/tokens';

export function InstagramMark() {
  return <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={3} width={18} height={18} rx={5} stroke={colors.text.muted} strokeWidth={2} />
    <Circle cx={12} cy={12} r={4} stroke={colors.text.muted} strokeWidth={2} />
    <Circle cx={17.5} cy={6.5} r={1.2} fill={colors.text.muted} />
  </Svg>;
}
