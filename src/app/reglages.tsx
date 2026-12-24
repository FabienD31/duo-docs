import { router } from 'expo-router';
import { Linking, Switch, TextInput, View } from 'react-native';

import { BackButton, Button, inputStyle, Screen, T } from '@/components/ui';
import { authenticate } from '@/lib/auth';
import { inExpoGo } from '@/lib/scanner';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Settings() {
  const { settings, setSetting, owners } = useStore();
  const toggleFaceId = async (on: boolean) => {
    if (on || (await authenticate('Désactiver le verrouillage'))) setSetting('faceId', on ? '1' : '0');
  };
  return (
    <Screen>
      <BackButton onPress={() => router.back()} />
      <T kind="title">Réglages</T>
      {(['p1', 'p2'] as const).map((k, i) => (
        <View key={k} style={{ gap: 8 }}>
          <T kind="strong">{i === 0 ? 'Première personne' : 'Seconde personne'}</T>
          <TextInput value={settings[k] ?? ''} onChangeText={(v) => setSetting(k, v)} placeholder={owners[k]} placeholderTextColor={C.muted} accessibilityLabel={i === 0 ? 'Première personne' : 'Seconde personne'} style={inputStyle} />
        </View>
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T kind="strong">Déverrouiller avec Face ID</T>
          <T kind="small" color={C.muted}>{inExpoGo ? "Inactif dans Expo Go : utilisez des documents de test" : "Demandé à chaque ouverture de l'app"}</T>
        </View>
        <Switch accessibilityLabel="Déverrouiller avec Face ID" value={settings.faceId !== '0'} onValueChange={toggleFaceId} trackColor={{ true: C.green }} />
      </View>
      <Button label="Notifications et appareil photo" kind="soft" onPress={() => Linking.openSettings()} />
      <T kind="small" color={C.muted}>Vos documents sont enregistrés sur cet iPhone uniquement.</T>
    </Screen>
  );
}
