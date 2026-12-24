import { router, Tabs } from 'expo-router';
import { SymbolView, type SFSymbol } from 'expo-symbols';

import { C, F } from '@/lib/theme';

const TABS: { name: string; title: string; icon: SFSymbol }[] = [
  { name: 'index', title: 'Accueil', icon: 'house' },
  { name: 'familles', title: 'Familles', icon: 'folder' },
  { name: 'scanner', title: 'Scanner', icon: 'doc.viewfinder' },
  { name: 'recherche', title: 'Recherche', icon: 'magnifyingglass' },
  { name: 'echeances', title: 'Échéances', icon: 'calendar' },
];

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.blue, tabBarInactiveTintColor: C.muted, tabBarLabelStyle: { fontFamily: F.bold, fontSize: 11 } }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color }) => <SymbolView name={t.icon} size={24} tintColor={color} /> }}
          listeners={
            t.name === 'scanner'
              ? { tabPress: (e) => { e.preventDefault(); router.push('/scan'); } }
              : undefined
          }
        />
      ))}
    </Tabs>
  );
}
