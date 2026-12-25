import Svg, { Path, Rect } from 'react-native-svg';

import { C } from '@/lib/theme';

export const Logo = ({ size = 38, background = C.bg }: { size?: number; background?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 38 38" accessibilityElementsHidden>
    <Rect x={4} y={3} width={21} height={27} rx={5} fill={C.accent} />
    <Rect x={13} y={8} width={21} height={27} rx={5} fill={C.brand} stroke={background} strokeWidth={2.5} />
    <Path d="M19 21l4 4 7-8" fill="none" stroke={C.onBrand} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
