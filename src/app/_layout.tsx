import { Overpass_400Regular } from '@expo-google-fonts/overpass/400Regular';
import { Overpass_600SemiBold } from '@expo-google-fonts/overpass/600SemiBold';
import { Overpass_700Bold } from '@expo-google-fonts/overpass/700Bold';
import { Overpass_800ExtraBold } from '@expo-google-fonts/overpass/800ExtraBold';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Gate } from '@/components/Gate';
import { StoreProvider } from '@/lib/store';
import { C } from '@/lib/theme';

// L'écran de démarrage reste affiché jusqu'au premier écran, sans passage par un écran vide.
SplashScreen.preventAutoHideAsync();

function useOpenFromReminder() {
  const response = Notifications.useLastNotificationResponse();
  const id = response?.notification.request.content.data?.docId;
  const key = response?.notification.request.identifier;
  useEffect(() => {
    if (typeof id === 'string') router.push({ pathname: '/document/[id]', params: { id } });
  }, [id, key]);
}

function Navigation() {
  useOpenFromReminder();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />;
}

export default function Layout() {
  const [loaded, error] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold });
  if (!loaded && !error) return null;
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1 }} onLayout={() => SplashScreen.hide()}>
        <Gate>
          <Navigation />
        </Gate>
      </View>
    </StoreProvider>
  );
}
