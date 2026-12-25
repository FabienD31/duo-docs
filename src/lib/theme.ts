import type { IconName } from '@/components/Icon';

import type { DocType, Validity } from './logic';

/** Thème « Minuit » : fond sombre, actions en rose, repères en menthe. */
export const C = {
  bg: '#17151f', card: '#26232f', ink: '#f7f3f8', muted: '#b5aebf', line: '#47424f',
  brand: '#ffa3bd', onBrand: '#3a0a1b', edge: '#c4607e', soft: '#46303d', onSoft: '#ffc6d6',
  accent: '#a9e5d3', onAccent: '#0b2c23', hero: '#4a2438',
  bad: '#ffb0a8', badBg: '#5a201f', warn: '#ffd08a', warnBg: '#50360f', ok: '#a5e6bd', okBg: '#1d4430',
  white: '#ffffff', black: '#14161f', glass: 'rgba(255,255,255,0.16)', glassLine: 'rgba(255,255,255,0.4)', shade: 'rgba(0,0,0,0.3)',
};

export const TINTS: Record<DocType, string> = {
  permis: '#f6c3cf', identite: '#bfe0ee', passeport: '#ecc0b6', carte_grise: '#dcdfcd', assurance: '#c9e8bd',
  controle_technique: '#f4dc9a', mutuelle: '#d5cdf2', autre: '#f3cfa6',
};

export const TYPE_ICONS: Record<DocType, IconName> = {
  permis: 'steering', identite: 'idCard', passeport: 'globe', carte_grise: 'registration', assurance: 'shield',
  controle_technique: 'clipboard', mutuelle: 'heart', autre: 'file',
};

export const STATUS: Record<Validity, { color: string; background: string }> = {
  expired: { color: C.bad, background: C.badBg },
  soon: { color: C.warn, background: C.warnBg },
  ok: { color: C.ok, background: C.okBg },
  none: { color: C.onSoft, background: C.soft },
};

export const F = { regular: 'Overpass_400Regular', semi: 'Overpass_600SemiBold', bold: 'Overpass_700Bold', heavy: 'Overpass_800ExtraBold' };
