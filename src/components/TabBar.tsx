import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from '@/lib/theme';

import { Icon, type IconName } from './Icon';
import { raised } from './ui';

const TABS: { name: string; href: Href; label: string; icon: IconName }[] = [
  { name: 'index', href: '/', label: 'Accueil', icon: 'home' },
  { name: 'familles', href: { pathname: '/familles', params: { path: '' } }, label: 'Familles', icon: 'folder' },
  { name: 'scanner', href: '/scan', label: 'Scanner un document', icon: 'scan' },
  { name: 'echeances', href: '/echeances', label: 'Échéances', icon: 'calendar' },
  { name: 'recherche', href: '/recherche', label: 'Recherche', icon: 'search' },
];

export const TAB_NAMES = TABS.map((t) => t.name);

export function TabBar({ current }: { current: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 10, paddingTop: 7, paddingBottom: Math.max(insets.bottom, 8), borderTopWidth: 1.5, borderColor: C.line, backgroundColor: C.card }}>
      {TABS.map((t) => {
        const scan = t.name === 'scanner';
        const on = t.name === current;
        return (
          <Pressable
            key={t.name}
            accessibilityRole={scan ? 'button' : 'tab'}
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            onPress={() => (scan ? router.push(t.href) : router.navigate(t.href))}
            style={({ pressed }) => [
              { width: scan ? 68 : 58, height: scan ? 54 : 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
              scan ? raised('main', pressed) : { backgroundColor: on ? C.soft : 'transparent' },
            ]}>
            <Icon name={t.icon} size={29} weight={2.1} color={scan ? C.onBrand : on ? C.onSoft : C.muted} />
          </Pressable>
        );
      })}
    </View>
  );
}
