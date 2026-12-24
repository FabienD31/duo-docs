import { Tabs } from 'expo-router';

import { TAB_NAMES, TabBar } from '@/components/TabBar';
import { C } from '@/lib/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}
      tabBar={({ state }) => <TabBar current={state.routes[state.index].name} />}>
      {/* Sans cette liste, expo-router 58 n'affiche aucun onglet. */}
      {TAB_NAMES.map((name) => <Tabs.Screen key={name} name={name} />)}
    </Tabs>
  );
}
