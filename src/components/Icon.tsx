import Svg, { Path } from 'react-native-svg';

/** Tracés des icônes, dans un carré de 24. */
const PATHS = {
  back: 'M15 5l-7 7 7 7',
  bell: 'M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 22h4',
  calendar: 'M4 6h16v14H4zM4 11h16M8 3v4M16 3v4',
  car: 'M4 17v-5l2-5h12l2 5v5zM4 12h16M6 17v2M18 17v2M7.5 14.5h.01M16.5 14.5h.01',
  check: 'M5 12l5 5L20 7',
  clipboard: 'M9 3h6v4H9zM9 5H5v16h14V5h-4M9 14l2 2 4-4',
  close: 'M6 6l12 12M18 6L6 18',
  double: 'M3 7h11v14H3zM8 7V3h13v14h-7M6 12h5M6 16h5',
  down: 'M5 9l7 7 7-7',
  edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  eye: 'M2 12c4-7 16-7 20 0-4 7-16 7-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  filePlus: 'M6 3h8l5 5v13H6zM14 3v5h5M12.5 11v6M9.5 14h6',
  file: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6',
  fingerprint: 'M12 11v3c0 3-1 5-2 6.5M8 19c.8-1.5 1-3 1-5v-3a3 3 0 0 1 6 0v3c0 2-.3 4-1 6M5.5 16c.4-1 .5-2 .5-5a6 6 0 0 1 12 0c0 3 0 5-.6 7.5M4 8a9 9 0 0 1 16 0',
  folderPlus: 'M3 6h7l2 3h9v11H3zM12 11.5v6M9 14.5h6',
  folder: 'M3 6h7l2 3h9v11H3z',
  globe: 'M5 3h14v18H5zM12 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM9 18h6M8.5 10.5h7',
  heart: 'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 12 19 15 12 20z',
  home: 'M4 11l8-7 8 7v9H4z',
  idCard: 'M3 5h18v14H3zM6.5 16c0-3 5-3 5 0M9 12a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6M14.5 10h3.5M14.5 14h3.5',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01',
  lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  move: 'M3 6h7l2 3h9v11H3zM9 14.5h6M13 12l2.5 2.5L13 17',
  phone: 'M7 2h10v20H7zM11 18.5h2',
  plus: 'M12 5v14M5 12h14',
  redo: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5',
  registration: 'M3 4h18v16H3zM7 16v-4l1.5-3h7L17 12v4zM7 12.5h10',
  right: 'M9 5l7 7-7 7',
  scan: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 12h8',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
  server: 'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',
  share: 'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
  single: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  sliders: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  steering: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3.5 10.5L10 12M20.5 10.5L14 12M12 14v7',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7',
  userPlus: 'M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21c0-5 4-7 8-7 2 0 4 .5 5.5 1.7M19 13v8M15 17h8',
  users: 'M8 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2 20c0-4 3-6 6-6s6 2 6 6M16 5.5a3.2 3.2 0 0 1 0 6.3M17.5 14.3c2.7.6 4.5 2.5 4.5 5.7',
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, color, weight = 2 }: { name: IconName; size?: number; color: string; weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden>
      <Path d={PATHS[name]} stroke={color} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
