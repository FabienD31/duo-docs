import { router } from 'expo-router';
import { Linking, Switch, TextInput, View } from 'react-native';

import { Badge, Button, Header, inputStyle, Screen, T } from '@/components/ui';
import { authenticate, useLockName } from '@/lib/auth';
import { inExpoGo } from '@/lib/scanner';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Settings() {
  const { settings, setSetting, owners } = useStore();
  const lock = useLockName();
  const toggleLock = async (on: boolean) => {
    if (on || (await authenticate('Désactiver le verrouillage'))) setSetting('faceId', on ? '1' : '0');
  };
  return (
    <Screen>
      <Header title="Réglages" onBack={() => router.back()} />
      <T kind="heading">Vos deux prénoms</T>
      {(['p1', 'p2'] as const).map((k, i) => (
        <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Badge icon="user" />
          <TextInput value={settings[k] ?? ''} onChangeText={(v) => setSetting(k, v)} placeholder={owners[k]} placeholderTextColor={C.muted} keyboardAppearance="dark" accessibilityLabel={i === 0 ? 'Première personne' : 'Seconde personne'} style={[inputStyle, { flex: 1, minWidth: 0 }]} />
        </View>
      ))}
      <T kind="heading" style={{ marginTop: 8 }}>Protection</T>
      <View style={{ minHeight: 66, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.card, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Badge icon="fingerprint" />
        <View style={{ flex: 1 }}>
          <T kind="strong">{lock}</T>
          <T kind="small" color={C.muted}>{inExpoGo && lock === 'Face ID' ? 'Inactif dans Expo Go' : "À chaque ouverture de l'app"}</T>
        </View>
        <Switch accessibilityLabel={`Déverrouiller avec ${lock}`} value={settings.faceId !== '0'} onValueChange={toggleLock} trackColor={{ true: C.edge }} />
      </View>
      <Button label="Notifications et appareil photo" icon="bell" tone="soft" onPress={() => Linking.openSettings()} style={{ marginTop: 8 }} />
      <T kind="small" color={C.muted}>Vos documents sont enregistrés sur cet iPhone uniquement.</T>
    </Screen>
  );
}
