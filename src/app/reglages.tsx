import { router } from 'expo-router';
import { Linking, Switch, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Badge, Button, Header, IconButton, Screen, T, Tile } from '@/components/ui';
import { authenticate, useLockName } from '@/lib/auth';
import { inExpoGo } from '@/lib/scanner';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Settings() {
  const { settings, setSetting, people } = useStore();
  const lock = useLockName();
  const toggleLock = async (on: boolean) => {
    if (on || (await authenticate('Désactiver le verrouillage'))) setSetting('faceId', on ? '1' : '0');
  };
  // Quatre par ligne, complétées par des cases vides pour garder la même largeur.
  const rows = Array.from({ length: Math.ceil(people.length / 4) }, (_, i) => [0, 1, 2, 3].map((j) => people[i * 4 + j]));
  return (
    <Screen>
      <Header title="Réglages" onBack={() => router.back()} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T kind="heading">Personnes</T>
        <IconButton icon="userPlus" label="Ajouter une personne" tone="main" onPress={() => router.push('/personne')} />
      </View>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 9 }}>
          {row.map((p, j) =>
            p ? (
              <Tile key={p.id} icon="user" label={p.name} tint={C.brand} height={72} onPress={() => router.push({ pathname: '/personne', params: { id: p.id } })}>
                {p.drives && <View style={{ position: 'absolute', top: 6, right: 6 }}><Icon name="steering" size={18} color={C.accent} /></View>}
              </Tile>
            ) : (
              <View key={j} style={{ flex: 1 }} />
            ),
          )}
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
      <T kind="small" color={C.muted}>Vos documents sont enregistrés sur ce téléphone uniquement.</T>
    </Screen>
  );
}
