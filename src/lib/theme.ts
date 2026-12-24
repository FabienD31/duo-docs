import type { DocType, Validity } from './logic';

export const C = {
  blue: '#1240b8', deep: '#0b2c85', ink: '#12172b', muted: '#565c70', line: '#e3e5ec', field: '#eef0f6', border: '#8b91a5',
  white: '#ffffff', red: '#b3261e', orange: '#9a4600', green: '#24672b',
};

export const TINTS: Record<DocType, string> = {
  permis: '#f6c3cf', identite: '#bfe0ee', passeport: '#ecc0b6', carte_grise: '#dcdfcd', assurance: '#c9e8bd',
  controle_technique: '#f4dc9a', autre: '#d5cdf2',
};

export const FOLDER_TINTS = ['#f4dc9a', '#bfe0ee', '#f3cfa6', '#d5cdf2', '#f6c3cf', '#c9e8bd'];

export const STATUS_COLOR: Record<Validity, string> = { expired: C.red, soon: C.orange, ok: C.green, none: C.muted };

export const F = { regular: 'Overpass_400Regular', semi: 'Overpass_600SemiBold', bold: 'Overpass_700Bold', heavy: 'Overpass_800ExtraBold' };
